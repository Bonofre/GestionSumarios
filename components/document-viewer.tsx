"use client";
import { X, Download, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Document } from "@/lib/store";
import { DOC_TYPE_LABELS } from "@/lib/data";

interface DocumentViewerProps {
  doc: Document;
  onClose: () => void;
}

function getFileType(url: string): "pdf" | "image" | "other" {
  const ext = url.split("?")[0].split(".").pop()?.toLowerCase();
  if (ext === "pdf") return "pdf";
  if (["jpg", "jpeg", "png", "tiff", "bmp", "webp", "gif"].includes(ext ?? "")) return "image";
  return "other";
}

export function DocumentViewer({ doc, onClose }: DocumentViewerProps) {
  const handleDownload = () => {
    if (doc.fileUrl) {
      window.open(doc.fileUrl, "_blank");
    } else if (doc.content) {
      const blob = new Blob([doc.content], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${doc.number.replace(/\//g, "-")}.txt`;
      a.click();
      URL.revokeObjectURL(url);
    }
  };

  return (
    <div className="fixed inset-0 bg-foreground/50 z-50 flex items-center justify-center p-4">
      <div className="bg-card rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border flex-shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-accent/10 flex items-center justify-center flex-shrink-0">
              <FileText className="w-4 h-4 text-accent" />
            </div>
            <div className="min-w-0">
              <h2 className="text-sm font-semibold text-foreground truncate">{doc.title}</h2>
              <p className="text-xs text-muted-foreground">
                {DOC_TYPE_LABELS[doc.type] ?? doc.type} · {doc.number}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 flex-shrink-0">
            <Button size="sm" variant="outline" className="gap-2" onClick={handleDownload}>
              <Download className="w-4 h-4" />
              Descargar
            </Button>
            <button
              onClick={onClose}
              className="text-muted-foreground hover:text-foreground transition-colors p-1"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-auto min-h-0">
          {doc.content && !doc.fileUrl && (
            <div className="p-6">
              <pre className="text-sm text-foreground whitespace-pre-wrap font-mono leading-relaxed bg-background border border-border rounded-lg p-6">
                {doc.content}
              </pre>
            </div>
          )}

          {doc.fileUrl && (() => {
            const type = getFileType(doc.fileUrl);
            if (type === "pdf") {
              return (
                <iframe
                  src={doc.fileUrl}
                  className="w-full h-full min-h-[600px]"
                  title={doc.title}
                />
              );
            }
            if (type === "image") {
              return (
                <div className="flex items-center justify-center p-6 h-full">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={doc.fileUrl}
                    alt={doc.title}
                    className="max-w-full max-h-[700px] object-contain rounded-lg shadow"
                  />
                </div>
              );
            }
            return (
              <div className="flex flex-col items-center justify-center gap-4 py-16 text-center px-6">
                <FileText className="w-12 h-12 text-muted-foreground/40" />
                <div>
                  <p className="text-sm font-medium text-foreground">
                    Este tipo de archivo no se puede previsualizar
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Usa el botón Descargar para abrirlo en tu dispositivo
                  </p>
                </div>
                <Button className="gap-2" onClick={handleDownload}>
                  <Download className="w-4 h-4" />
                  Descargar archivo
                </Button>
              </div>
            );
          })()}

          {!doc.content && !doc.fileUrl && (
            <div className="flex flex-col items-center justify-center gap-2 py-16 text-center px-6">
              <FileText className="w-10 h-10 text-muted-foreground/30" />
              <p className="text-sm text-muted-foreground">Este documento no tiene contenido</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
