import nodemailer from "nodemailer";

export const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || "smtp.gmail.com",
  port: parseInt(process.env.SMTP_PORT || "587"),
  secure: false, // true for 465, false for other ports
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

interface MailInvoiceItem {
  product: { name: string };
  quantity: number;
  price: number;
}

interface MailInvoice {
  invoiceNumber: string;
  createdAt: Date | string;
  totalAmount: number;
  status: string;
  items: MailInvoiceItem[];
}

interface MailBusiness {
  name: string;
  address?: string;
}

export const sendInvoiceEmail = async (to: string, invoice: MailInvoice, business: MailBusiness) => {
  const html = `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #e2e8f0; border-radius: 10px;">
      <div style="text-align: center; margin-bottom: 20px;">
        <h1 style="color: #0f172a; margin: 0;">${business.name}</h1>
        <p style="color: #64748b; font-size: 14px;">Retail Billing & POS</p>
      </div>

      <div style="background-color: #f8fafc; padding: 20px; border-radius: 10px; margin-bottom: 20px;">
        <h2 style="color: #0f172a; margin-top: 0;">Invoice #${invoice.invoiceNumber}</h2>
        <p style="color: #64748b; margin: 0;">Date: ${new Date(invoice.createdAt).toLocaleDateString()}</p>
        <h1 style="color: #2563eb; margin: 10px 0;">₹${invoice.totalAmount.toFixed(2)}</h1>
        <span style="background-color: #dcfce7; color: #166534; padding: 5px 10px; border-radius: 99px; font-size: 12px; font-weight: bold;">${invoice.status}</span>
      </div>

      <div style="margin-bottom: 30px;">
        <h3 style="border-bottom: 2px solid #e2e8f0; padding-bottom: 10px; color: #334155;">Items</h3>
        <table style="width: 100%; border-collapse: collapse;">
          ${invoice.items.map((item) => `
            <tr style="border-bottom: 1px solid #f1f5f9;">
              <td style="padding: 10px 0; color: #334155;">${item.product.name} <span style="color: #94a3b8; font-size: 12px;">x${item.quantity}</span></td>
              <td style="padding: 10px 0; text-align: right; font-weight: bold; color: #0f172a;">₹${(item.price * item.quantity).toFixed(2)}</td>
            </tr>
          `).join('')}
        </table>
      </div>

      <div style="text-align: center; color: #94a3b8; font-size: 12px; margin-top: 40px;">
        <p>Thank you for your business!</p>
        <p>${business.name} • ${business.address || ''}</p>
      </div>
    </div>
  `;

  await transporter.sendMail({
    from: `"${business.name}" <${process.env.SMTP_USER}>`,
    to,
    subject: `Invoice ${invoice.invoiceNumber} from ${business.name}`,
    html,
  });
};
