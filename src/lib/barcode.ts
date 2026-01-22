// Barcode Generation and Scanning Utilities

// Generate a random barcode (EAN-13 format)
export function generateBarcode(): string {
  const prefix = '890'; // Country code for India
  const random = Math.floor(Math.random() * 1000000000).toString().padStart(9, '0');
  const code = prefix + random;
  
  // Calculate check digit
  let sum = 0;
  for (let i = 0; i < 12; i++) {
    const digit = parseInt(code[i]);
    sum += i % 2 === 0 ? digit : digit * 3;
  }
  const checkDigit = (10 - (sum % 10)) % 10;
  
  return code + checkDigit;
}

// Validate barcode format
export function validateBarcode(barcode: string): boolean {
  if (!barcode || barcode.length !== 13) return false;
  
  let sum = 0;
  for (let i = 0; i < 12; i++) {
    const digit = parseInt(barcode[i]);
    if (isNaN(digit)) return false;
    sum += i % 2 === 0 ? digit : digit * 3;
  }
  
  const checkDigit = (10 - (sum % 10)) % 10;
  return checkDigit === parseInt(barcode[12]);
}

// Format barcode for display
export function formatBarcode(barcode: string): string {
  if (!barcode || barcode.length !== 13) return barcode;
  return `${barcode.slice(0, 1)} ${barcode.slice(1, 7)} ${barcode.slice(7, 13)}`;
}

// Generate SVG barcode for display
export function generateBarcodeSVG(barcode: string): string {
  if (!validateBarcode(barcode)) {
    throw new Error('Invalid barcode');
  }

  // EAN-13 encoding patterns
  const L_CODES = [
    '0001101', '0011001', '0010011', '0111101', '0100011',
    '0110001', '0101111', '0111011', '0110111', '0001011'
  ];
  
  const G_CODES = [
    '0100111', '0110011', '0011011', '0100001', '0011101',
    '0111001', '0000101', '0010001', '0001001', '0010111'
  ];
  
  const R_CODES = [
    '1110010', '1100110', '1101100', '1000010', '1011100',
    '1001110', '1010000', '1000100', '1001000', '1110100'
  ];

  const FIRST_DIGIT_PATTERN = [
    'LLLLLL', 'LLGLGG', 'LLGGLG', 'LLGGGL', 'LGLLGG',
    'LGGLLG', 'LGGGLL', 'LGLGLG', 'LGLGGL', 'LGGLGL'
  ];

  const firstDigit = parseInt(barcode[0]);
  const pattern = FIRST_DIGIT_PATTERN[firstDigit];
  
  let encoding = '101'; // Start guard
  
  // Left side (6 digits)
  for (let i = 0; i < 6; i++) {
    const digit = parseInt(barcode[i + 1]);
    encoding += pattern[i] === 'L' ? L_CODES[digit] : G_CODES[digit];
  }
  
  encoding += '01010'; // Center guard
  
  // Right side (6 digits including check digit)
  for (let i = 0; i < 6; i++) {
    const digit = parseInt(barcode[i + 7]);
    encoding += R_CODES[digit];
  }
  
  encoding += '101'; // End guard

  // Generate SVG
  const width = 200;
  const height = 100;
  const barWidth = width / encoding.length;
  
  let svg = `<svg width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">`;
  svg += '<rect width="100%" height="100%" fill="white"/>';
  
  let x = 0;
  for (const bit of encoding) {
    if (bit === '1') {
      svg += `<rect x="${x}" y="0" width="${barWidth}" height="${height - 20}" fill="black"/>`;
    }
    x += barWidth;
  }
  
  // Add text
  svg += `<text x="${width / 2}" y="${height - 5}" text-anchor="middle" font-family="monospace" font-size="12">${formatBarcode(barcode)}</text>`;
  svg += '</svg>';
  
  return svg;
}

// Convert SVG to Data URL for display
export function barcodeToDataURL(barcode: string): string {
  const svg = generateBarcodeSVG(barcode);
  return `data:image/svg+xml;base64,${btoa(svg)}`;
}
