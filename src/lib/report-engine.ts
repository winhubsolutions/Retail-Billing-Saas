import jsPDF from 'jspdf';
import 'jspdf-autotable';
import { format } from 'date-fns';

// Add type support for autoTable
declare module 'jspdf' {
  interface jsPDF {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    autoTable: (options: any) => jsPDF;
  }
}

interface ReportConfig {
  title: string;
  businessName: string;
  storeName?: string;
  period?: string;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export const generatePDFReport = (config: ReportConfig, columns: string[], data: any[][]) => {
  const doc = new jsPDF();
  const pageWidth = doc.internal.pageSize.width;

  // Header - Premium Style
  doc.setFillColor(15, 23, 42); // slate-900
  doc.rect(0, 0, pageWidth, 40, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(22);
  doc.setFont('helvetica', 'bold');
  doc.text(config.businessName.toUpperCase(), 15, 18);
  
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(148, 163, 184); // slate-400
  doc.text(config.title.toUpperCase(), 15, 28);

  if (config.storeName) {
    doc.text(`STORE: ${config.storeName.toUpperCase()}`, pageWidth - 15, 28, { align: 'right' });
  }

  // Body Header
  doc.setTextColor(30, 41, 59); // slate-800
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text(`GENERATED ON: ${format(new Date(), 'PPP p')}`, 15, 52);
  
  if (config.period) {
    doc.text(`REPORT PERIOD: ${config.period}`, 15, 58);
  }

  // Draw a thin line
  doc.setDrawColor(226, 232, 240); // slate-200
  doc.line(15, 65, pageWidth - 15, 65);

  // Table
  doc.autoTable({
    startY: 70,
    head: [columns],
    body: data,
    theme: 'striped',
    headStyles: { 
      fillColor: [15, 23, 42], 
      textColor: [255, 255, 255], 
      fontSize: 8, 
      fontStyle: 'bold',
      halign: 'center'
    },
    bodyStyles: { 
      fontSize: 7, 
      textColor: [51, 65, 85],
      cellPadding: 4
    },
    alternateRowStyles: { 
      fillColor: [248, 250, 252] 
    },
    margin: { top: 70, left: 15, right: 15 },
    didDrawPage: () => {
      // Footer
      const str = "Page " + doc.getNumberOfPages();
      doc.setFontSize(8);
      doc.setTextColor(148, 163, 184);
      doc.text(str, pageWidth - 25, doc.internal.pageSize.height - 10);
      doc.text("RETAIL CORE - INTELLIGENCE ENGINE", 15, doc.internal.pageSize.height - 10);
    }
  });

  const fileName = `${config.title.toLowerCase().replace(/\s+/g, '_')}_${format(new Date(), 'yyyyMMdd')}.pdf`;
  doc.save(fileName);
};
