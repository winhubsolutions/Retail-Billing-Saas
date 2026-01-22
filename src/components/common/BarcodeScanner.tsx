"use client";

import { useState, useRef, useEffect } from "react";
import { Camera, X, Barcode } from "lucide-react";
import { generateBarcode, validateBarcode, generateBarcodeSVG } from "@/lib/barcode";

interface BarcodeScannerProps {
  onScan: (barcode: string) => void;
  onClose: () => void;
}

export const BarcodeScanner = ({ onScan, onClose }: BarcodeScannerProps) => {
  const [manualBarcode, setManualBarcode] = useState("");
  const [scanning, setScanning] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    return () => {
      // Cleanup camera stream on unmount
      if (streamRef.current) {
        streamRef.current.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const startCamera = async () => {
    try {
      setScanning(true);
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: "environment" } 
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (error) {
      console.error("Camera access denied:", error);
      alert("Camera access is required for scanning. Please enable camera permissions.");
      setScanning(false);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setScanning(false);
  };

  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validateBarcode(manualBarcode)) {
      onScan(manualBarcode);
      onClose();
    } else {
      alert("Invalid barcode format. Please enter a valid 13-digit EAN barcode.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="bg-card w-full max-w-2xl rounded-[2rem] p-8 border shadow-2xl relative">
        <button
          onClick={() => {
            stopCamera();
            onClose();
          }}
          className="absolute top-4 right-4 p-2 bg-black/5 hover:bg-black/10 rounded-full z-10"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="space-y-6">
          <div className="text-center">
            <div className="h-16 w-16 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-4">
              <Barcode className="h-8 w-8 text-primary" />
            </div>
            <h2 className="text-2xl font-black mb-2">Scan Barcode</h2>
            <p className="text-muted-foreground">
              Use your camera or enter the barcode manually
            </p>
          </div>

          {/* Camera Scanner */}
          <div className="bg-muted/30 rounded-2xl p-6 space-y-4">
            {!scanning ? (
              <button
                onClick={startCamera}
                className="w-full py-4 bg-primary text-primary-foreground rounded-2xl font-black flex items-center justify-center gap-2 hover:scale-105 active:scale-95 transition-all"
              >
                <Camera className="h-5 w-5" />
                Start Camera Scanner
              </button>
            ) : (
              <div className="space-y-4">
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  className="w-full rounded-2xl bg-black"
                />
                <button
                  onClick={stopCamera}
                  className="w-full py-3 border-2 rounded-2xl font-black hover:bg-muted transition-all"
                >
                  Stop Camera
                </button>
                <p className="text-xs text-center text-muted-foreground">
                  Position the barcode within the camera view
                </p>
              </div>
            )}
          </div>

          {/* Manual Entry */}
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t"></div>
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-card px-4 text-muted-foreground font-black">Or enter manually</span>
            </div>
          </div>

          <form onSubmit={handleManualSubmit} className="space-y-4">
            <input
              type="text"
              value={manualBarcode}
              onChange={(e) => setManualBarcode(e.target.value)}
              placeholder="Enter 13-digit barcode"
              maxLength={13}
              className="w-full px-4 py-3 rounded-2xl border bg-background focus:outline-none focus:ring-2 focus:ring-primary/20 font-mono text-center text-lg tracking-wider"
            />
            <button
              type="submit"
              className="w-full py-3 bg-primary text-primary-foreground rounded-2xl font-black hover:scale-105 active:scale-95 transition-all"
            >
              Submit Barcode
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

// Barcode Display Component
interface BarcodeDisplayProps {
  barcode: string;
  size?: "sm" | "md" | "lg";
}

export const BarcodeDisplay = ({ barcode, size = "md" }: BarcodeDisplayProps) => {
  if (!validateBarcode(barcode)) return null;

  const sizes = {
    sm: { width: 150, height: 75 },
    md: { width: 200, height: 100 },
    lg: { width: 300, height: 150 }
  };

  const svgString = generateBarcodeSVG(barcode);
  const dataUrl = `data:image/svg+xml;base64,${btoa(svgString)}`;

  return (
    <div className="inline-block">
      <img
        src={dataUrl}
        alt={`Barcode: ${barcode}`}
        width={sizes[size].width}
        height={sizes[size].height}
        className="border rounded-lg bg-white p-2"
      />
    </div>
  );
};

// Barcode Generator Component
export const BarcodeGenerator = () => {
  const [barcode, setBarcode] = useState("");

  const handleGenerate = () => {
    const newBarcode = generateBarcode();
    setBarcode(newBarcode);
  };

  return (
    <div className="space-y-4">
      <button
        onClick={handleGenerate}
        className="px-6 py-3 bg-primary text-primary-foreground rounded-2xl font-black flex items-center gap-2 hover:scale-105 active:scale-95 transition-all"
      >
        <Barcode className="h-5 w-5" />
        Generate Barcode
      </button>

      {barcode && (
        <div className="space-y-4 p-6 bg-muted/30 rounded-2xl">
          <div className="flex items-center justify-between">
            <span className="font-mono text-lg font-black">{barcode}</span>
            <button
              onClick={() => navigator.clipboard.writeText(barcode)}
              className="px-4 py-2 text-sm bg-background border rounded-xl hover:bg-muted transition-colors font-bold"
            >
              Copy
            </button>
          </div>
          <BarcodeDisplay barcode={barcode} size="md" />
        </div>
      )}
    </div>
  );
};
