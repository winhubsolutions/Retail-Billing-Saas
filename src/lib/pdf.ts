// PDF Generation Library using jsPDF
// This will be implemented on the client side due to jsPDF browser dependency

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function generateInvoicePDF(invoice: any): Promise<Buffer> {
  // For server-side PDF generation, we'll use a different approach
  // This is a placeholder - actual implementation will use puppeteer or similar
  
  const html = generateInvoiceHTML(invoice);
  
  // In production, you would use puppeteer or similar to convert HTML to PDF
  // For now, we'll return the HTML as a simple implementation
  return Buffer.from(html, 'utf-8');
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function generateInvoiceHTML(invoice: any): string {
  const business = invoice.business;
  const customer = invoice.customer;
  
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const subtotal = invoice.items.reduce((sum: number, item: any) => 
    sum + (item.price * item.quantity), 0
  );

  return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Invoice ${invoice.invoiceNumber}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
      padding: 40px;
      color: #333;
    }
    .invoice-container {
      max-width: 800px;
      margin: 0 auto;
      background: white;
      padding: 40px;
      border: 1px solid #e0e0e0;
    }
    .header {
      display: flex;
      justify-content: space-between;
      margin-bottom: 40px;
      padding-bottom: 20px;
      border-bottom: 3px solid #2563eb;
    }
    .company-info h1 {
      color: #2563eb;
      font-size: 28px;
      margin-bottom: 10px;
    }
    .company-info p {
      color: #666;
      line-height: 1.6;
    }
    .invoice-info {
      text-align: right;
    }
    .invoice-info h2 {
      font-size: 32px;
      color: #333;
      margin-bottom: 10px;
    }
    .invoice-info p {
      color: #666;
      margin: 5px 0;
    }
    .billing-info {
      display: flex;
      justify-content: space-between;
      margin-bottom: 40px;
    }
    .billing-section h3 {
      font-size: 14px;
      text-transform: uppercase;
      color: #999;
      margin-bottom: 10px;
      letter-spacing: 1px;
    }
    .billing-section p {
      margin: 5px 0;
      color: #333;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 30px;
    }
    thead {
      background: #f8f9fa;
    }
    th {
      text-align: left;
      padding: 15px;
      font-weight: 600;
      text-transform: uppercase;
      font-size: 12px;
      color: #666;
      letter-spacing: 0.5px;
    }
    td {
      padding: 15px;
      border-bottom: 1px solid #e0e0e0;
    }
    .text-right {
      text-align: right;
    }
    .totals {
      margin-left: auto;
      width: 300px;
    }
    .totals-row {
      display: flex;
      justify-content: space-between;
      padding: 10px 0;
      font-size: 14px;
    }
    .totals-row.total {
      border-top: 2px solid #333;
      margin-top: 10px;
      padding-top: 15px;
      font-size: 18px;
      font-weight: bold;
      color: #2563eb;
    }
    .footer {
      margin-top: 60px;
      padding-top: 20px;
      border-top: 1px solid #e0e0e0;
      text-align: center;
      color: #999;
      font-size: 12px;
    }
    .payment-status {
      display: inline-block;
      padding: 8px 16px;
      background: #10b981;
      color: white;
      border-radius: 20px;
      font-size: 12px;
      font-weight: bold;
      text-transform: uppercase;
      letter-spacing: 1px;
    }
  </style>
</head>
<body>
  <div class="invoice-container">
    <div class="header">
      <div class="company-info">
        <h1>${business.name}</h1>
        <p>${business.email || ''}</p>
        <p>${business.phone || ''}</p>
        <p>${business.address || ''}</p>
      </div>
      <div class="invoice-info">
        <h2>INVOICE</h2>
        <p><strong>#${invoice.invoiceNumber}</strong></p>
        <p>${new Date(invoice.createdAt).toLocaleDateString()}</p>
        <p class="payment-status">${invoice.status}</p>
      </div>
    </div>

    <div class="billing-info">
      <div class="billing-section">
        <h3>Bill To</h3>
        ${customer ? `
          <p><strong>${customer.name}</strong></p>
          <p>${customer.email || ''}</p>
          <p>${customer.phone || ''}</p>
          <p>${customer.address || ''}</p>
        ` : '<p>Walk-in Customer</p>'}
      </div>
      <div class="billing-section">
        <h3>Payment Method</h3>
        <p><strong>${invoice.paymentMethod}</strong></p>
      </div>
    </div>

    <table>
      <thead>
        <tr>
          <th>Item</th>
          <th class="text-right">Qty</th>
          <th class="text-right">Price</th>
          <th class="text-right">Tax</th>
          <th class="text-right">Total</th>
        </tr>
      </thead>
      <tbody>
        ${/* eslint-disable-next-line @typescript-eslint/no-explicit-any */ ""}
        ${invoice.items.map((item: any) => `
          <tr>
            <td>
              <strong>${item.product.name}</strong>
              ${item.product.description ? `<br><small style="color: #999;">${item.product.description}</small>` : ''}
            </td>
            <td class="text-right">${item.quantity}</td>
            <td class="text-right">₹${item.price.toFixed(2)}</td>
            <td class="text-right">₹${item.taxAmount.toFixed(2)}</td>
            <td class="text-right">₹${(item.price * item.quantity + item.taxAmount).toFixed(2)}</td>
          </tr>
        `).join('')}
      </tbody>
    </table>

    <div class="totals">
      <div class="totals-row">
        <span>Subtotal:</span>
        <span>₹${subtotal.toFixed(2)}</span>
      </div>
      <div class="totals-row">
        <span>Tax:</span>
        <span>₹${invoice.taxAmount.toFixed(2)}</span>
      </div>
      ${invoice.discount > 0 ? `
        <div class="totals-row">
          <span>Discount:</span>
          <span>-₹${invoice.discount.toFixed(2)}</span>
        </div>
      ` : ''}
      <div class="totals-row total">
        <span>Total:</span>
        <span>₹${invoice.totalAmount.toFixed(2)}</span>
      </div>
    </div>

    <div class="footer">
      <p>Thank you for your business!</p>
      <p>This is a computer-generated invoice and does not require a signature.</p>
    </div>
  </div>
</body>
</html>
  `;
}

// Client-side PDF generation function
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function generatePDFClient(invoice: any): void {
  // This will be called from the client side
  const printWindow = window.open('', '_blank');
  if (printWindow) {
    printWindow.document.write(generateInvoiceHTML(invoice));
    printWindow.document.close();
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
    }, 250);
  }
}
