"use client";
import { useState } from "react";
import { ArrowLeft, FileText, Save, Plus, X, ChevronDown, ChevronUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAppStore } from "@/lib/store";
import { CaseType, DOC_TYPE_LABELS, DocumentType } from "@/lib/data";
import { UserSelector } from "@/components/user-selector";

interface StagedDoc {
  type: DocumentType;
  title: string;
  content: string;
  status: "borrador" | "emitido";
  expanded: boolean;
}

export function NewCaseView() {
  const { setActiveView, cases, createCase, createDocument } = useAppStore();
  const [form, setForm] = useState({
    subject: "",
    description: "",
    type: "investigacion_sumaria" as CaseType,
  });
  const [accusedUser, setAccusedUser] = useState<{
    id: string; name: string; rut: string; department: string;
    role: string; estamento?: string | null; email: string;
  } | null>(null);
  const [stagedDocs, setStagedDocs] = useState<StagedDoc[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [createdNumber, setCreatedNumber] = useState("");

  const nextNumber = () => {
    const year = new Date().getFullYear();
    const prefix = form.type === "investigacion_sumaria" ? "IS" : "SA";
    const count = cases.filter((c) => c.type === form.type).length + 1;
    return `${prefix}-${year}-${String(count).padStart(3, "0")}`;
  };

  const addDoc = () => {
    setStagedDocs((prev) => [
      ...prev,
      { type: "acusacion", title: "", content: "", status: "borrador", expanded: true },
    ]);
  };

  const removeDoc = (idx: number) => {
    setStagedDocs((prev) => prev.filter((_, i) => i !== idx));
  };

  const updateDoc = (idx: number, patch: Partial<StagedDoc>) => {
    setStagedDocs((prev) => prev.map((d, i) => (i === idx ? { ...d, ...patch } : d)));
  };

  const handleSubmit = async (e: React.SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!accusedUser) return;
    setLoading(true);

    const result = await createCase({
      type: form.type,
      subject: form.subject,
      description: form.description,
      accused: accusedUser.name,
      accusedRut: accusedUser.rut,
      accusedDepartment: accusedUser.department,
    });

    if (result) {
      // Subir documentos en orden
      for (const doc of stagedDocs) {
        await createDocument(result.id, {
          type: doc.type,
          title: doc.title || DOC_TYPE_LABELS[doc.type],
          content: doc.content,
          status: doc.status,
        });
      }
      setCreatedNumber(result.number);
      setSubmitted(true);
      setTimeout(() => setActiveView("casos"), 1500);
    }

    setLoading(false);
  };

  if (submitted) {
    return (
      <div className="flex flex-col items-center justify-center h-full p-6 text-center">
        <div className="w-14 h-14 rounded-full bg-emerald-100 flex items-center justify-center mb-4">
          <FileText className="w-6 h-6 text-emerald-600" />
        </div>
        <h2 className="text-lg font-bold text-foreground">Caso registrado</h2>
        <p className="text-sm text-muted-foreground mt-1">
          El caso <strong>{createdNumber}</strong> ha sido ingresado correctamente.
          {stagedDocs.length > 0 && (
            <> Se adjuntaron <strong>{stagedDocs.length}</strong> documento{stagedDocs.length !== 1 ? "s" : ""}.</>
          )}
          <br />
          Pendiente validación por la Dirección.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center gap-3 px-6 py-4 border-b border-border bg-card flex-shrink-0">
        <button
          onClick={() => setActiveView("casos")}
          className="text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div>
          <h1 className="text-sm font-bold text-foreground">Ingresar nuevo caso</h1>
          <p className="text-xs text-muted-foreground">
            Complete los antecedentes del caso a investigar
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="flex-1 overflow-auto p-6">
        <div className="max-w-3xl w-full mx-auto flex flex-col gap-5">
          {/* Type selection */}
          <div className="flex flex-col gap-2">
            <Label className="text-sm font-medium">Tipo de proceso</Label>
            <div className="grid grid-cols-2 gap-3">
              {(
                [
                  ["investigacion_sumaria", "Investigación Sumaria", "Hasta 20 días hábiles"],
                  ["sumario_administrativo", "Sumario Administrativo", "Hasta 60 días hábiles"],
                ] as const
              ).map(([value, label, subtitle]) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, type: value }))}
                  className={`text-left p-4 rounded-xl border-2 transition-all ${
                    form.type === value
                      ? "border-accent bg-accent/5"
                      : "border-border bg-card hover:border-accent/40"
                  }`}
                >
                  <p className="text-sm font-semibold text-foreground">{label}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">{subtitle}</p>
                </button>
              ))}
            </div>
          </div>

          {/* Subject */}
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="subject">Materia del caso</Label>
            <Input
              id="subject"
              placeholder="Ej: Presuntas irregularidades en adquisición de materiales"
              value={form.subject}
              onChange={(e) => setForm((f) => ({ ...f, subject: e.target.value }))}
              required
            />
          </div>

          {/* Description */}
          <div className="flex flex-col gap-1.5">
            <Label htmlFor="description">Descripción y antecedentes</Label>
            <textarea
              id="description"
              rows={4}
              placeholder="Describa los hechos, fechas y antecedentes relevantes del caso..."
              value={form.description}
              onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              required
              className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring resize-none"
            />
          </div>

          {/* Accused */}
          <div className="bg-secondary rounded-xl p-4 flex flex-col gap-4">
            <h3 className="text-sm font-semibold text-foreground">Datos del imputado</h3>
            <UserSelector
              label="Funcionario investigado"
              placeholder="Buscar funcionario por nombre, RUT o departamento..."
              selectedUser={accusedUser}
              onSelect={setAccusedUser}
            />
            {accusedUser && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <div className="flex flex-col gap-1">
                  <span className="text-xs text-muted-foreground">RUT</span>
                  <span className="text-sm font-medium">{accusedUser.rut}</span>
                </div>
                <div className="flex flex-col gap-1">
                  <span className="text-xs text-muted-foreground">Unidad / Departamento</span>
                  <span className="text-sm font-medium">{accusedUser.department}</span>
                </div>
              </div>
            )}
          </div>

          {/* Documents section */}
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-foreground">
                  Documentos adjuntos
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Opcional — se guardarán vinculados al caso al ingresar
                </p>
              </div>
              <Button type="button" size="sm" variant="outline" onClick={addDoc} className="gap-2">
                <Plus className="w-4 h-4" />
                Añadir documento
              </Button>
            </div>

            {stagedDocs.length === 0 ? (
              <div className="border border-dashed border-border rounded-xl p-5 text-center">
                <FileText className="w-7 h-7 text-muted-foreground/40 mx-auto mb-2" />
                <p className="text-xs text-muted-foreground">
                  Sin documentos adjuntos — puede agregarlos ahora o desde el detalle del caso
                </p>
              </div>
            ) : (
              <div className="flex flex-col gap-2">
                {stagedDocs.map((doc, idx) => (
                  <div key={idx} className="border border-border rounded-xl overflow-hidden">
                    {/* Doc header */}
                    <div className="flex items-center gap-3 px-4 py-3 bg-secondary/40">
                      <FileText className="w-4 h-4 text-accent flex-shrink-0" />
                      <select
                        value={doc.type}
                        onChange={(e) => updateDoc(idx, { type: e.target.value as DocumentType })}
                        className="flex-1 bg-transparent text-sm font-medium text-foreground focus:outline-none"
                      >
                        {(Object.keys(DOC_TYPE_LABELS) as DocumentType[]).map((t) => (
                          <option key={t} value={t}>{DOC_TYPE_LABELS[t]}</option>
                        ))}
                      </select>
                      <select
                        value={doc.status}
                        onChange={(e) => updateDoc(idx, { status: e.target.value as "borrador" | "emitido" })}
                        className="bg-transparent text-xs text-muted-foreground focus:outline-none"
                      >
                        <option value="borrador">Borrador</option>
                        <option value="emitido">Emitido</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => updateDoc(idx, { expanded: !doc.expanded })}
                        className="text-muted-foreground hover:text-foreground"
                      >
                        {doc.expanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                      </button>
                      <button
                        type="button"
                        onClick={() => removeDoc(idx)}
                        className="text-muted-foreground hover:text-destructive"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Doc body */}
                    {doc.expanded && (
                      <div className="p-4 flex flex-col gap-3">
                        <Input
                          placeholder={`Título — ${DOC_TYPE_LABELS[doc.type]}`}
                          value={doc.title}
                          onChange={(e) => updateDoc(idx, { title: e.target.value })}
                        />
                        <textarea
                          rows={5}
                          placeholder="Contenido del documento (opcional)..."
                          value={doc.content}
                          onChange={(e) => updateDoc(idx, { content: e.target.value })}
                          className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm font-mono placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring resize-none"
                        />
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Preview number */}
          <div className="bg-accent/5 border border-accent/20 rounded-xl p-4">
            <p className="text-xs text-accent font-semibold mb-1">Número asignado</p>
            <p className="text-xs text-muted-foreground">
              El caso se registrará como <strong>{nextNumber()}</strong> — Hospital Arica.
              {stagedDocs.length > 0 && (
                <> Se adjuntarán <strong>{stagedDocs.length}</strong> documento{stagedDocs.length !== 1 ? "s" : ""} al ingresar.</>
              )}
            </p>
          </div>

          <div className="flex gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setActiveView("casos")}
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={!accusedUser || loading}
              className="bg-primary hover:bg-primary/90 gap-2"
            >
              <Save className="w-4 h-4" />
              {loading ? "Ingresando..." : "Ingresar caso"}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
