import jsPDF from "jspdf";
import autoTable, { type CellInput } from "jspdf-autotable";

interface CreditNoteData {
  noteNumber: string;
  invoiceNumber: string; // Reference
  date: string;
  businessName: string;
  businessAddress?: string;
  businessGstin?: string;
  customerName: string;
  customerPhone?: string;
  reason: string;
  refundAmount: number;
  items: Array<{
    name: string;
    quantity: number;
    price: number;
    total: number;
  }>;
}

/**
 * ✅ Add type support for lastAutoTable (No any)
 */
type JsPDFWithAutoTable = jsPDF & {
  lastAutoTable?: {
    finalY: number;
  };
};

export const generateCreditNotePDF = (data: CreditNoteData) => {
  const doc = new jsPDF() as JsPDFWithAutoTable;

  const pageHeight = doc.internal.pageSize.height;
  const pageWidth = doc.internal.pageSize.width;

  // --- Header Branding (RED for Credit Note) ---
  doc.setFillColor(220, 38, 38); // red-600
  doc.rect(0, 0, pageWidth, 40, "F");

  // Logo / Brand Name
  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(24);
  doc.text(data.businessName.toUpperCase(), 15, 22);

  // Label
  doc.setFontSize(10);
  doc.setFont("helvetica", "normal");
  doc.text("SALES RETURN / CREDIT NOTE", 15, 28);

  // Business Details (Right aligned in header)
  doc.setFontSize(9);
  doc.text(data.businessAddress || "", pageWidth - 15, 18, { align: "right" });

  if (data.businessGstin) {
    doc.text(`GSTIN: ${data.businessGstin}`, pageWidth - 15, 23, {
      align: "right",
    });
  }

  // --- Document Details ---
  doc.setTextColor(50, 50, 50);
  doc.setFontSize(10);
  doc.setFont("helvetica", "bold");
  doc.text("ISSUED TO:", 15, 55);

  doc.setFont("helvetica", "normal");
  doc.setFontSize(12);
  doc.text(data.customerName, 15, 62);

  doc.setFontSize(10);
  if (data.customerPhone) doc.text(`Phone: ${data.customerPhone}`, 15, 68);

  // Right Side: Specs
  doc.setFont("helvetica", "bold");
  doc.text("NOTE #:", pageWidth - 70, 55);
  doc.text("REF INVOICE:", pageWidth - 70, 61);
  doc.text("DATE:", pageWidth - 70, 67);

  doc.setFont("helvetica", "normal");
  doc.text(data.noteNumber || "-", pageWidth - 40, 55);
  doc.text(data.invoiceNumber, pageWidth - 40, 61);
  doc.text(data.date, pageWidth - 40, 67);

  // Reason
  doc.setFont("helvetica", "bold");
  doc.text("REASON:", 15, 80);
  doc.setFont("helvetica", "normal");
  doc.text(data.reason || "Return", 35, 80);

  // --- Items Table ---
  const tableData: CellInput[][] = data.items.map((item, index) => [
    index + 1,
    { content: item.name, styles: { fontStyle: "bold" } },
    item.quantity,
    item.price.toFixed(2),
    {
      content: item.total.toFixed(2),
      styles: { fontStyle: "bold", halign: "right" },
    },
  ]);

  autoTable(doc, {
    startY: 85,
    head: [["#", "Product Description", "Ret Qty", "Ref Rate", "Refund Total"]],
    body: tableData,
    theme: "striped",
    headStyles: {
      fillColor: [127, 29, 29], // red-900
      textColor: [255, 255, 255],
      fontSize: 10,
      fontStyle: "bold",
      cellPadding: 4,
    },
    bodyStyles: {
      fontSize: 9,
      cellPadding: 3,
    },
    columnStyles: {
      0: { cellWidth: 10 },
      1: { cellWidth: "auto" },
      2: { cellWidth: 25, halign: "center" },
      3: { cellWidth: 30, halign: "right" },
      4: { cellWidth: 40, halign: "right" },
    },
  });

  // ✅ Proper finalY without any
  const finalY = (doc.lastAutoTable?.finalY ?? 85) + 10;
  const summaryX = pageWidth - 80;

  // Grand Total Box
  doc.setFillColor(254, 242, 242); // red-50
  doc.rect(summaryX - 5, finalY - 2, 75, 12, "F");

  doc.setFontSize(12);
  doc.setFont("helvetica", "bold");
  doc.setTextColor(220, 38, 38);
  doc.text("TOTAL REFUND", summaryX, finalY + 6);
  doc.text(`INR ${data.refundAmount.toFixed(2)}`, pageWidth - 15, finalY + 6, {
    align: "right",
  });

  // --- Footer ---
  doc.setDrawColor(241, 245, 249);
  doc.line(15, pageHeight - 15, pageWidth - 15, pageHeight - 15);

  doc.setFontSize(7);
  doc.setTextColor(150);
  doc.text(
    "This credit note is electronically generated.",
    pageWidth / 2,
    pageHeight - 10,
    { align: "center" }
  );

  return doc;
};
