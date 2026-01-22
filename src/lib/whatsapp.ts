export const generateWhatsAppLink = (phone: string, message: string) => {
  // Clean phone number (remove +, spaces, etc)
  const cleanPhone = phone.replace(/\D/g, "");
  const encodedMessage = encodeURIComponent(message);
  return `https://wa.me/${cleanPhone}?text=${encodedMessage}`;
};

export const formatInvoiceMessage = (
  customerName: string, 
  invoiceNumber: string, 
  totalAmount: number, 
  businessName: string
) => {
  return `Dear ${customerName},

Thank you for shopping at *${businessName}*!

*Invoice Details:*
📄 Invoice #: ${invoiceNumber}
💰 Total Amount: ₹${totalAmount.toLocaleString()}
📅 Date: ${new Date().toLocaleDateString()}

You can view or download your invoice here: [LINK]

For any queries, please contact us.

Warm regards,
${businessName}`;
};
