/**
 * Generates a standard UPI Intent URL for QR code generation
 * Format: upi://pay?pa=address@upi&pn=Name&am=Amount&tn=Note&cu=INR
 */
export const generateUPILink = (
  vpa: string, 
  name: string, 
  amount: number, 
  transactionNote: string
) => {
  const params = new URLSearchParams({
    pa: vpa,
    pn: name,
    am: amount.toString(),
    tn: transactionNote,
    cu: "INR",
  });
  
  return `upi://pay?${params.toString()}`;
};

export const generateQRCodeURL = (upiLink: string) => {
  // Use a free QR code generator API (goqr.me is reliable for simple needs)
  return `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(upiLink)}`;
};
