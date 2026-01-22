import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: process.env.EMAIL_HOST || "smtp.gmail.com",
  port: parseInt(process.env.EMAIL_PORT || "587"),
  secure: false, // true for 465, false for other ports
  auth: {
    user: process.env.EMAIL_USER || "test@gmail.com",
    pass: process.env.EMAIL_PASSWORD || "password",
  },
});

interface InvoiceEmailData {
  invoiceNumber: string;
  totalAmount: number;
  status: string;
  createdAt: string | Date;
}

export const sendInvoiceEmail = async (to: string, invoiceData: InvoiceEmailData) => {
  const mailOptions = {
    from: `"Restro SaaS" <${process.env.EMAIL_USER || "test@gmail.com"}>`,
    to,
    subject: `Invoice #${invoiceData.invoiceNumber} - Restro SaaS`,
    html: `
      <div style="font-family: sans-serif; max-width: 600px; margin: auto; border: 1px solid #eee; padding: 30px; border-radius: 10px;">
        <h2 style="color: #3b82f6;">Restro SaaS</h2>
        <p>Dear Customer,</p>
        <p>Your order has been successfully processed. Here are the details of your invoice:</p>
        
        <div style="background: #f9fafb; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <p><strong>Invoice Number:</strong> ${invoiceData.invoiceNumber}</p>
          <p><strong>Total Amount:</strong> ₹${invoiceData.totalAmount}</p>
          <p><strong>Status:</strong> ${invoiceData.status}</p>
          <p><strong>Date:</strong> ${new Date(invoiceData.createdAt).toLocaleDateString()}</p>
        </div>

        <p>Thank you for choosing Restro SaaS!</p>
        <hr style="border: 0; border-top: 1px solid #eee;" />
        <p style="font-size: 12px; color: #6b7280; text-align: center;">This is an automated message. Please do not reply.</p>
      </div>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    return { success: true };
  } catch (error) {
    console.error("Email error:", error);
    return { success: false, error };
  }
};

