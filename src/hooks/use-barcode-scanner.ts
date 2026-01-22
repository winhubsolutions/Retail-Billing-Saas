import { useEffect, useRef } from 'react';

interface UseBarcodeScannerProps {
  onScan: (barcode: string) => void;
  enabled?: boolean;
  timeOut?: number; // Time to wait between keystrokes before resetting
}

/**
 * Hook to listen for barcode scanner input.
 * Scanners typically act as a keyboard that types very quickly and ends with Enter.
 */
export const useBarcodeScanner = ({
  onScan,
  enabled = true,
  timeOut = 50
}: UseBarcodeScannerProps) => {
  const barcodeBuffer = useRef<string>('');
  const lastKeyTime = useRef<number>(0);

  useEffect(() => {
    if (!enabled) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      // Ignore if user is typing in an input field (unless it's specifically for scanning, 
      // but usually barcode scanners fire regardless of focus if we attach to window)
      const target = event.target as HTMLElement;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable) {
        // If we want to allow scanning while in an input (like search bar), we might need to filter.
        // But usually, scanners are used when NO input is focused, or a specific hidden one.
        // Let's assume for now we only block if it's a typing-heavy field.
        // If the timing is fast enough, it's likely a scanner.
      }

      const currentTime = Date.now();
      
      // If the time between keystrokes is too long, it's a human typing, reset buffer
      if (currentTime - lastKeyTime.current > timeOut) {
        barcodeBuffer.current = '';
      }

      lastKeyTime.current = currentTime;

      if (event.key === 'Enter') {
        if (barcodeBuffer.current.length > 3) { // Most barcodes are > 3 chars
          onScan(barcodeBuffer.current);
          barcodeBuffer.current = '';
          event.preventDefault();
        }
      } else if (event.key.length === 1) {
        // Only append single characters (ignore Shift, Ctrl, etc.)
        barcodeBuffer.current += event.key;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onScan, enabled, timeOut]);
};
