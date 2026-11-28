import React, { useCallback, useEffect, useRef, useState } from 'react';
import jsQR from 'jsqr';
import { Camera, ImagePlus, QrCode, RefreshCw, X } from 'lucide-react';
import { ParsedQrPayment, parsePaymentQr } from '../utils/qrParser';

interface QrScannerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onScanSuccess: (parsed: ParsedQrPayment) => void;
}

export const QrScannerModal: React.FC<QrScannerModalProps> = ({
  isOpen,
  onClose,
  onScanSuccess,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [cameraError, setCameraError] = useState<string | null>(null);
  const [isStarting, setIsStarting] = useState(false);
  const [scanMessage, setScanMessage] = useState<string>('Point camera at a payment QR code');

  const stopCamera = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  }, []);

  const handleDecoded = useCallback(
    (rawData: string) => {
      stopCamera();
      const parsed = parsePaymentQr(rawData);
      onScanSuccess(parsed);
      onClose();
    },
    [onClose, onScanSuccess, stopCamera]
  );

  const startCamera = useCallback(async () => {
    stopCamera();
    setCameraError(null);
    setIsStarting(true);

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setIsStarting(false);
      setCameraError('Camera API is unavailable on this browser. You can upload a QR image below.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: 'environment' },
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      });

      streamRef.current = stream;
      const video = videoRef.current;
      if (!video) {
        stopCamera();
        return;
      }

      video.srcObject = stream;
      await video.play();
      setIsStarting(false);

      const scanFrame = () => {
        const currentVideo = videoRef.current;
        const canvas = canvasRef.current;
        if (!currentVideo || !canvas || currentVideo.readyState < 2) {
          rafRef.current = requestAnimationFrame(scanFrame);
          return;
        }

        const w = currentVideo.videoWidth;
        const h = currentVideo.videoHeight;
        if (w > 0 && h > 0) {
          canvas.width = w;
          canvas.height = h;
          const ctx = canvas.getContext('2d', { willReadFrequently: true });
          if (ctx) {
            ctx.drawImage(currentVideo, 0, 0, w, h);
            const imgData = ctx.getImageData(0, 0, w, h);
            const result = jsQR(imgData.data, w, h, {
              inversionAttempts: 'dontInvert',
            });
            if (result && result.data) {
              handleDecoded(result.data);
              return;
            }
          }
        }
        rafRef.current = requestAnimationFrame(scanFrame);
      };

      rafRef.current = requestAnimationFrame(scanFrame);
    } catch {
      setIsStarting(false);
      setCameraError(
        'Camera permission was denied or no camera was detected. You can upload a QR image from your device instead.'
      );
    }
  }, [handleDecoded, stopCamera]);

  useEffect(() => {
    if (isOpen) {
      setScanMessage('Point camera at a payment QR code');
      startCamera();
    } else {
      stopCamera();
    }
    return () => stopCamera();
  }, [isOpen, startCamera, stopCamera]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = canvasRef.current || document.createElement('canvas');
        canvas.width = img.width;
        canvas.height = img.height;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.drawImage(img, 0, 0);
        const imageData = ctx.getImageData(0, 0, img.width, img.height);
        const code = jsQR(imageData.data, img.width, img.height, {
          inversionAttempts: 'attemptBoth',
        });
        if (code && code.data) {
          handleDecoded(code.data);
        } else {
          setScanMessage('No QR code detected in that image. Please try a clearer QR image.');
        }
      };
      if (typeof reader.result === 'string') {
        img.src = reader.result;
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/85 backdrop-blur-xs flex flex-col justify-between"
      role="dialog"
      aria-modal="true"
      aria-labelledby="qr-scanner-title"
    >
      {/* Top Bar */}
      <div className="w-full max-w-md mx-auto px-4 pt-4 pb-3 flex items-center justify-between text-white">
        <div className="flex items-center gap-2.5">
          <QrCode className="w-5 h-5 text-[#08B665]" />
          <h2 id="qr-scanner-title" className="text-base font-bold">
            Scan Payment QR
          </h2>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close QR scanner"
          className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Camera Viewport */}
      <div className="flex-1 w-full max-w-md mx-auto px-4 flex flex-col items-center justify-center">
        <div className="relative w-full aspect-square max-h-[380px] rounded-3xl overflow-hidden bg-slate-900 border border-white/15 flex items-center justify-center">
          <video
            ref={videoRef}
            playsInline
            muted
            autoPlay
            className={`w-full h-full object-cover ${cameraError ? 'hidden' : 'block'}`}
          />
          <canvas ref={canvasRef} className="hidden" />

          {/* Scanning Frame Reticle */}
          {!cameraError && (
            <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
              <div className="w-56 h-56 relative">
                <span className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-[#08B665] rounded-tl-xl" />
                <span className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-[#08B665] rounded-tr-xl" />
                <span className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-[#08B665] rounded-bl-xl" />
                <span className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-[#08B665] rounded-br-xl" />
              </div>
            </div>
          )}

          {isStarting && !cameraError && (
            <div className="absolute inset-0 bg-slate-950/70 flex flex-col items-center justify-center text-white gap-2">
              <Camera className="w-7 h-7 text-[#08B665] animate-pulse" />
              <p className="text-xs font-medium text-slate-200">Opening camera...</p>
            </div>
          )}

          {cameraError && (
            <div className="p-6 text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center mx-auto">
                <Camera className="w-6 h-6 text-slate-300" />
              </div>
              <p className="text-sm font-medium text-white leading-relaxed">{cameraError}</p>
              <button
                type="button"
                onClick={startCamera}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/15 text-xs font-semibold text-white hover:bg-white/25 transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                <span>Retry Camera</span>
              </button>
            </div>
          )}
        </div>

        <p className="mt-4 text-xs text-slate-300 text-center px-4">{scanMessage}</p>
      </div>

      {/* Bottom Gallery Upload & Cancel */}
      <div className="w-full max-w-md mx-auto px-4 pb-7 pt-3 flex items-center gap-3">
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleImageUpload}
          className="hidden"
        />
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="flex-1 h-12 rounded-xl bg-[#08B665] hover:bg-[#079E57] text-white text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
        >
          <ImagePlus className="w-4 h-4" />
          <span>Upload QR Image</span>
        </button>
        <button
          type="button"
          onClick={onClose}
          className="h-12 px-5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-sm font-semibold transition-colors"
        >
          Cancel
        </button>
      </div>
    </div>
  );
};
