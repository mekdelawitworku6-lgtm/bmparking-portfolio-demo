"use client";

import { useRef, useEffect, useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Printer, Loader2, X } from "lucide-react";
import QRCode from "qr.js/lib/QRCode";
import ErrorCorrectLevel from "qr.js/lib/ErrorCorrectLevel";

interface QrCodeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  parkingId: string;
  parkingName: string;
}

function useQRDataURL(value: string, size: number): string | null {
  const [dataUrl, setDataUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!value) return;

    const canvas = document.createElement("canvas");
    const qr = new QRCode(-1, ErrorCorrectLevel.L);
    qr.addData(value);
    qr.make();

    const moduleCount = qr.getModuleCount();
    const cellSize = Math.floor(size / moduleCount);
    const actualSize = cellSize * moduleCount;
    const off = Math.floor((size - actualSize) / 2);

    canvas.width = size;
    canvas.height = size;

    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, size, size);

    ctx.fillStyle = "#000000";
    for (let r = 0; r < moduleCount; r++) {
      for (let c = 0; c < moduleCount; c++) {
        if (qr.isDark(r, c)) {
          ctx.fillRect(off + c * cellSize, off + r * cellSize, cellSize, cellSize);
        }
      }
    }

    setDataUrl(canvas.toDataURL("image/png"));
  }, [value, size]);

  return dataUrl;
}

export function QrCodeDialog({
  open,
  onOpenChange,
  parkingId,
  parkingName,
}: QrCodeDialogProps) {
  const origin = typeof window !== "undefined" ? window.location.origin : "";
  const url = `${origin}/portal?parkingId=${parkingId}`;
  const qrSrc = useQRDataURL(open && url ? url : "", 200);

  const close = useCallback(() => onOpenChange(false), [onOpenChange]);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && open) close();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [open, close]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center"
      onClick={close}
    >
      <div className="absolute inset-0 bg-black/50" />
      <div
        className="relative bg-white rounded-lg border shadow-xl w-[90vw] max-w-sm p-6 flex flex-col items-center gap-4"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={close}
          className="absolute top-3 right-3 p-1 rounded hover:bg-slate-100 transition-colors"
        >
          <X className="w-4 h-4 text-slate-400" />
        </button>

        <h2 className="text-sm font-bold uppercase tracking-widest text-slate-800 text-center mt-2">
          QR Code for {parkingName}
        </h2>
        <p className="text-[11px] text-slate-400 -mt-2">
          Scan this code to enter the parking portal.
        </p>

        <div className="bg-white p-3 rounded border">
          {qrSrc ? (
            <img src={qrSrc} alt="QR Code" width={200} height={200} />
          ) : (
            <Loader2 className="w-8 h-8 animate-spin text-slate-300" />
          )}
        </div>

        <div className="flex justify-end gap-2 w-full mt-2">
          <Button variant="outline" size="sm" onClick={() => window.print()}>
            <Printer className="mr-1.5 h-3.5 w-3.5" /> Print
          </Button>
          <Button size="sm" onClick={close}>
            Close
          </Button>
        </div>
      </div>
    </div>
  );
}
