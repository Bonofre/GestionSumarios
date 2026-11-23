"use client";
import { useState } from "react";
import { FileText, Download, Search, Filter } from "lucide-react";
import { Input } from "@/components/ui/input";
import { useAppStore } from "@/lib/store";
import { DOC_TYPE_LABELS, DocumentType } from "@/lib/data";
import { cn } from "@/lib/utils";

export function DocumentsView() {
  const { cases, setSelectedCase, setActiveView } = useAppStore();
  const [search, setSearch] = useState("");

  // Aggregate all documents across all cases
  const allDocuments = cases.flatMap((c) =>
    c.documents.map((d) => ({ ...d, caseNumber: c.number, caseSubject: c.subject, caseId: c.id }))
  );

  const filtered = allDocuments.filter(
    (d) =>
      !search ||
      d.title.toLowerCase().includes(search.toLowerCase()) ||
      d.number.toLowerCase().includes(search.toLowerCase()) ||
      d.caseNumber.toLowerCase().includes(search.toLowerCase())
  );

  const docStatusStyle: Record<string, string> = {
    firmado: "bg-emerald-100 text-emerald-700",
    notificado: "bg-blue-100 text-blue-700",
    emitido: "bg-amber-100 text-amber-700",
    borrador: "bg-gray-100 text-gray-600",
  };

  return (
    <div className="p-6 flex flex-col gap-5">
      <div>
        <h1 className="text-xl font-bold text-foreground">Documentos</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          {filtered.length} documento{filtered.length !== 1 ? "s" : ""} en total
        </p>
      </div>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
        <Input
          placeholder="Buscar documentos..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9"
        />
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-16">
          <FileText className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
          <p className="text-sm text-muted-foreground">No se encontraron documentos</p>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {filtered.map((doc) => (
            <div
              key={doc.id}
              className="bg-card border border-border rounded-xl p-4 flex items-start gap-4 hover:shadow-sm transition-all"
            >
              <div className="w-10 h-10 rounded-lg bg-accent/10 flex items-center justify-center flex-shrink-0">
                <FileText className="w-5 h-5 text-accent" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-foreground text-balance">{doc.title}</p>
                    <p className="text-xs font-mono text-muted-foreground mt-0.5">{doc.number}</p>
                  </div>
                  <button className="flex-shrink-0 text-muted-foreground hover:text-accent p-1 transition-colors">
                    <Download className="w-4 h-4" />
                  </button>
                </div>
                <div className="flex items-center gap-2 mt-2 flex-wrap">
                  <span className="text-[10px] bg-secondary text-muted-foreground px-2 py-0.5 rounded">
                    {DOC_TYPE_LABELS[doc.type]}
                  </span>
                  <span
                    className={cn(
                      "text-[10px] px-2 py-0.5 rounded font-medium",
                      docStatusStyle[doc.status] ?? "bg-gray-100 text-gray-600"
                    )}
                  >
                    {doc.status.charAt(0).toUpperCase() + doc.status.slice(1)}
                  </span>
                  <button
                    onClick={() => {
                      setSelectedCase(doc.caseId);
                      setActiveView("caso_detalle");
                    }}
                    className="text-[10px] text-accent hover:underline"
                  >
                    {doc.caseNumber}
                  </button>
                  <span className="text-[10px] text-muted-foreground">
                    {new Date(doc.createdAt).toLocaleDateString("es-CL")}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Document generation info */}
      <div className="bg-secondary border border-border rounded-xl p-4 mt-2">
        <h3 className="text-xs font-semibold text-foreground mb-1">Generación de documentos</h3>
        <p className="text-xs text-muted-foreground leading-relaxed">
          Cada documento generado incluye automáticamente el encabezado con el N° de caso,
          nombre de la institución y número de folio (FS 1, FS 2, etc.), conforme al
          Estatuto Administrativo.
        </p>
      </div>
    </div>
  );
}
