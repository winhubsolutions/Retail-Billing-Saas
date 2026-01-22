import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";

interface InvoiceData {
  invoiceNumber: string;
  date: string;
  businessName: string;
  businessAddress?: string;
  businessGstin?: string;
  customerName: string;
  customerPhone?: string;
  customerGstin?: string;
  items: Array<{
    name: string;
    hsnCode?: string;
    quantity: number;
    price: number;
    gstRate: number;
    taxAmount: number;
    total: number;
  }>;
  subtotal: number;
  taxAmount: number;
  cgstAmount: number;
  sgstAmount: number;
  igstAmount: number;
  totalAmount: number;
  paymentMethod: string;
}

export const generateInvoicePDF = (data: InvoiceData) => {
  const doc = new jsPDF();
  const pageHeight = doc.internal.pageSize.height;
  const pageWidth = doc.internal.pageSize.width;

  // --- Header Branding ---
  // Background Accent
  doc.setFillColor(37, 99, 235); // primary-600
  doc.rect(0, 0, pageWidth, 40, "F");

  // Logo / Brand Name
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(24);
  doc.text(data.businessName.toUpperCase(), 15, 22);

  // Invoice Label
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text("OFFICIAL TAX INVOICE", 15, 28);

  // Business Details (Right aligned in header)
  doc.setFontSize(9);
  doc.text(data.businessAddress || "", pageWidth - 15, 18, { align: "right" });
  if (data.businessGstin) {
    doc.text(`GSTIN: ${data.businessGstin}`, pageWidth - 15, 23, { align: "right" });
  }

  // --- Document Details ---
  doc.setTextColor(50, 50, 50);
  doc.setFontSize(10);
  doc.setFont("helvetica", "bold");
  doc.text("INVOICE TO:", 15, 55);
  
  doc.setFont("helvetica", "normal");
  doc.setFontSize(12);
  doc.text(data.customerName, 15, 62);
  doc.setFontSize(10);
  if (data.customerPhone) doc.text(`Phone: ${data.customerPhone}`, 15, 68);
  if (data.customerGstin) doc.text(`GSTIN: ${data.customerGstin}`, 15, 74);

  // Right Side: Specs
  doc.setFont("helvetica", "bold");
  doc.text("INVOICE #:", pageWidth - 70, 55);
  doc.text("DATE:", pageWidth - 70, 61);
  doc.text("METHOD:", pageWidth - 70, 67);

  doc.setFont("helvetica", "normal");
  doc.text(data.invoiceNumber, pageWidth - 40, 55);
  doc.text(data.date, pageWidth - 40, 61);
  doc.text(data.paymentMethod, pageWidth - 40, 67);

  // --- Items Table ---
  const tableData = data.items.map((item, index) => [
    index + 1,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    { content: item.name, styles: { fontStyle: 'bold' as any } },
    item.hsnCode || "-",
    item.quantity,
    item.price.toFixed(2),
    `${item.gstRate}%`,
    item.taxAmount.toFixed(2),
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    { content: item.total.toFixed(2), styles: { fontStyle: 'bold' as any, halign: 'right' as any } },
  ]);

  autoTable(doc, {
    startY: 85,
    head: [["#", "Product Description", "HSN", "Qty", "Rate", "GST %", "Tax Amt", "Total"]],
    body: tableData,
    theme: "striped",
    headStyles: { 
        fillColor: [30, 41, 59], // slate-800
        textColor: [255, 255, 255],
        fontSize: 10,
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        fontStyle: 'bold' as any,
        cellPadding: 4
    },
    bodyStyles: { 
        fontSize: 9,
        cellPadding: 3
    },
    alternateRowStyles: {
        fillColor: [248, 250, 252] // slate-50
    },
    columnStyles: {
      0: { cellWidth: 10 },
      1: { cellWidth: 'auto' },
      2: { cellWidth: 15 },
      3: { cellWidth: 15, halign: 'center' },
      4: { cellWidth: 25, halign: 'right' },
      5: { cellWidth: 15, halign: 'center' },
      6: { cellWidth: 25, halign: 'right' },
      7: { cellWidth: 30, halign: 'right' },
    },
  });

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const finalY = (doc as any).lastAutoTable.finalY + 10;

  // --- Calculation Block ---
  const summaryX = pageWidth - 80;
  
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.setTextColor(100);

  const stats = [
    { label: "Subtotal", value: data.subtotal },
    { label: "Tax Amount", value: data.taxAmount },
  ];

  if (data.cgstAmount > 0) {
    stats.push({ label: "CGST", value: data.cgstAmount });
    stats.push({ label: "SGST", value: data.sgstAmount });
  } else if (data.igstAmount > 0) {
    stats.push({ label: "IGST", value: data.igstAmount });
  }

  let currentY = finalY;
  stats.forEach(s => {
      doc.text(s.label, summaryX, currentY);
      doc.text(`INR ${s.value.toFixed(2)}`, pageWidth - 15, currentY, { align: "right" });
      currentY += 7;
  });

  // Grand Total Box
  doc.setFillColor(241, 245, 249); // slate-100
  doc.rect(summaryX - 5, currentY - 2, 75, 12, "F");
  
  doc.setFontSize(12);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(37, 99, 235);
  doc.text("GRAND TOTAL", summaryX, currentY + 6);
  doc.text(`INR ${data.totalAmount.toFixed(2)}`, pageWidth - 15, currentY + 6, { align: "right" });

  // --- Footer ---
  doc.setFontSize(9);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(30, 41, 59);
  doc.text("Terms & Conditions", 15, pageHeight - 30);
  
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.setTextColor(100);
  doc.text("1. All items are inclusive of GST as per the rates mentioned.", 15, pageHeight - 25);
  doc.text("2. Goods once sold will not be taken back or exchanged.", 15, pageHeight - 21);
  
  doc.setDrawColor(241, 245, 249);
  doc.line(15, pageHeight - 15, pageWidth - 15, pageHeight - 15);
  
  doc.setFontSize(7);
  doc.text("This is a digitally generated invoice. No signature required.", pageWidth / 2, pageHeight - 10, { align: "center" });

  return doc;
};
