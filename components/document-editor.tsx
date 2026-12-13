"use client";
import { useState, useRef, useEffect } from "react";
import {
  X,
  FileText,
  Save,
  Eye,
  CheckCircle,
  Upload,
  Paperclip,
  User,
  Building2,
  Search,
  Wand2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { useAppStore, Case, Document } from "@/lib/store";
import { DocumentType, DOC_TYPE_LABELS, DOC_RECIPIENT_TYPE } from "@/lib/data";

interface DocumentEditorProps {
  caso: Case;
  onClose: () => void;
  editingDocument?: Document;
  initialType?: DocumentType;
}

const DOC_TEMPLATES: Record<DocumentType, string> = {
  acusacion: `INFORME N° [NÚMERO]

A: [DESTINATARIO]
DE: [REMITENTE]
REF: [ASUNTO]
FECHA: [FECHA]

Por medio del presente, vengo en informar a Ud. que se han detectado las siguientes irregularidades:

[DESCRIPCIÓN DE LOS HECHOS]

En virtud de lo anterior, se solicita la apertura de [investigación sumaria/sumario administrativo] en contra de [NOMBRE DEL FUNCIONARIO], RUT [RUT], quien se desempeña como [CARGO] en [UNIDAD].

Saluda atentamente,

_______________________
[NOMBRE Y FIRMA]
[CARGO]`,
  resolucion_apertura: `RESOLUCIÓN EXENTA N° [NÚMERO]

[CIUDAD], [FECHA]

VISTOS:

1. El informe N° [NÚMERO_INFORME] de fecha [FECHA_INFORME].
2. La normativa aplicable al procedimiento disciplinario.
3. Las facultades que me confiere la ley.

CONSIDERANDO:

Que, de conformidad con los antecedentes aportados, resulta procedente instruir [investigación sumaria/sumario administrativo] en contra de [NOMBRE DEL FUNCIONARIO].

RESUELVO:

1. Instrúyase [investigación sumaria/sumario administrativo] en contra de [NOMBRE DEL FUNCIONARIO], RUT [RUT].

2. Desígnese como Fiscal a [NOMBRE DEL FISCAL].

3. Notifíquese al Fiscal designado dentro del plazo de 5 días hábiles.

ANÓTESE Y COMUNÍQUESE.

_______________________
[NOMBRE AUTORIDAD]
[CARGO]`,
  notificacion_fiscal: `NOTIFICACIÓN DE DESIGNACIÓN

[CIUDAD], [FECHA]

A: [NOMBRE DEL FISCAL]
    [CARGO]
    [UNIDAD]

De mi consideración:

Por medio de la presente, cumplo con notificar a Ud. que mediante Resolución Exenta N° [NÚMERO] de fecha [FECHA_RESOLUCIÓN], ha sido designado(a) como Fiscal en el [investigación sumaria/sumario administrativo] N° [NÚMERO_CASO] instruido en contra de [NOMBRE DEL INCULPADO].

De conformidad con lo establecido en el Estatuto Administrativo, dispone de un plazo de 5 días hábiles contados desde la fecha de esta notificación para manifestar su aceptación o, en su caso, para formular excusa fundada.

Saluda atentamente,

_______________________
[NOMBRE NOTIFICADOR]
[CARGO]

_______________________
NOTIFICADO:
Nombre: ________________
Firma: _________________
Fecha: _________________`,
  acuse_recibo_fiscal: `ACUSE DE RECIBO

[CIUDAD], [FECHA]

A: [AUTORIDAD]
    [CARGO]

De mi consideración:

Por medio de la presente, [ACEPTO / ME EXCUSO DE] la designación como Fiscal en el [investigación sumaria/sumario administrativo] N° [NÚMERO_CASO], notificada con fecha [FECHA_NOTIFICACIÓN].

[EN CASO DE EXCUSA: Los fundamentos de mi excusa son los siguientes:
_____________________________]

Saluda atentamente,

_______________________
[NOMBRE DEL FISCAL]
[CARGO]`,
  excusa_fiscal: `EXCUSA DE DESIGNACIÓN

[CIUDAD], [FECHA]

A: [AUTORIDAD]
    [CARGO]

De mi consideración:

Por medio de la presente, vengo en excusarme de la designación como Fiscal en el [investigación sumaria/sumario administrativo] N° [NÚMERO_CASO].

Los fundamentos de mi excusa son los siguientes:

[FUNDAMENTOS]

Saluda atentamente,

_______________________
[NOMBRE DEL FISCAL]
[CARGO]`,
  notificacion_actuario: `NOTIFICACIÓN DE DESIGNACIÓN - ACTUARIO

[CIUDAD], [FECHA]

A: [NOMBRE DEL ACTUARIO]
    [CARGO]
    [UNIDAD]

De mi consideración:

Por medio de la presente, notifico a Ud. que ha sido designado(a) como Actuario(a) en el [investigación sumaria/sumario administrativo] N° [NÚMERO_CASO].

Saluda atentamente,

_______________________
[NOMBRE DEL FISCAL]
Fiscal`,
  citacion_testigo: `CITACIÓN

[CIUDAD], [FECHA]

A: [NOMBRE DEL TESTIGO]
    [CARGO]
    [UNIDAD]

De mi consideración:

En mi calidad de Fiscal del [investigación sumaria/sumario administrativo] N° [NÚMERO_CASO], cito a Ud. a prestar declaración testimonial el día [DÍA] de [MES] de [AÑO], a las [HORA] horas, en [LUGAR].

Se hace presente que su asistencia es obligatoria y que deberá comparecer provisto de su cédula de identidad.

Saluda atentamente,

_______________________
[NOMBRE DEL FISCAL]
Fiscal`,
  notificacion_imputado: `NOTIFICACIÓN AL IMPUTADO

[CIUDAD], [FECHA]

A: [NOMBRE DEL IMPUTADO]
    RUT: [RUT_IMPUTADO]
    [UNIDAD/DEPARTAMENTO]

De mi consideración:

En mi calidad de Fiscal del [investigación sumaria/sumario administrativo] N° [NÚMERO_CASO], por medio de la presente le notifico que:

[DESCRIPCIÓN DE LO QUE SE NOTIFICA]

De conformidad con lo establecido en el Estatuto Administrativo, Ud. tiene derecho a:
- Conocer los cargos formulados en su contra.
- Hacer sus descargos y presentar prueba dentro del plazo de 5 días hábiles.
- Ser representado por un abogado.

Cualquier consulta al respecto, puede dirigirla al suscrito.

Saluda atentamente,

_______________________
[NOMBRE DEL FISCAL]
Fiscal

_______________________
NOTIFICADO:
Nombre: ________________
Firma: _________________
Fecha: _________________`,
  solicitud_documentacion_rrhh: `SOLICITUD DE DOCUMENTACIÓN

[CIUDAD], [FECHA]

A: DEPARTAMENTO DE RECURSOS HUMANOS
    [INSTITUCIÓN]

De mi consideración:

En mi calidad de Fiscal del [investigación sumaria/sumario administrativo] N° [NÚMERO_CASO], instruido en contra de [NOMBRE DEL IMPUTADO], RUT [RUT_IMPUTADO], solicito a Ud. tenga a bien remitir a la brevedad los siguientes antecedentes del funcionario individualizado:

1. [TIPO DE DOCUMENTO SOLICITADO]
2. [TIPO DE DOCUMENTO SOLICITADO]
3. [TIPO DE DOCUMENTO SOLICITADO]

Lo anterior, con el fin de incorporar dichos antecedentes al proceso investigativo en curso.

Agradeciendo la atención prestada, saluda atentamente,

_______________________
[NOMBRE DEL FISCAL]
Fiscal`,
  declaracion: `ACTA DE DECLARACIÓN

En [CIUDAD], a [FECHA], siendo las [HORA] horas, ante el Fiscal [NOMBRE DEL FISCAL] y el Actuario [NOMBRE DEL ACTUARIO], comparece don(ña) [NOMBRE DEL DECLARANTE], RUT [RUT], quien presta declaración en los siguientes términos:

PREGUNTA 1:
[PREGUNTA]

RESPUESTA:
[RESPUESTA]

[CONTINUAR CON PREGUNTAS Y RESPUESTAS]

Leída que le fue su declaración, se ratifica en todo su contenido, firmando para constancia.

_______________________
DECLARANTE

_______________________
FISCAL

_______________________
ACTUARIO`,
  informe_fiscal: `INFORME DEL FISCAL

[CIUDAD], [FECHA]

A: [AUTORIDAD]
    [CARGO]

REF: [INVESTIGACIÓN SUMARIA/SUMARIO ADMINISTRATIVO] N° [NÚMERO_CASO]

De mi consideración:

En mi calidad de Fiscal del proceso de la referencia, cumplo con informar a Ud. lo siguiente:

I. ANTECEDENTES:
[RESUMEN DE LOS HECHOS INVESTIGADOS]

II. DILIGENCIAS PRACTICADAS:
[LISTADO DE DILIGENCIAS]

III. ANÁLISIS:
[ANÁLISIS DE LOS HECHOS Y PRUEBAS]

IV. CONCLUSIONES:
[CONCLUSIONES]

V. PROPOSICIÓN:
[PROPUESTA DE RESOLUCIÓN]

Saluda atentamente,

_______________________
[NOMBRE DEL FISCAL]
Fiscal`,
  resolucion_cierre: `RESOLUCIÓN EXENTA N° [NÚMERO]

[CIUDAD], [FECHA]

VISTOS:

1. El [investigación sumaria/sumario administrativo] N° [NÚMERO_CASO].
2. El informe del Fiscal de fecha [FECHA_INFORME].
3. Los demás antecedentes del proceso.

CONSIDERANDO:

[CONSIDERANDOS]

RESUELVO:

1. [DECISIÓN: SOBRESEER / APLICAR MEDIDA DISCIPLINARIA / ABSOLVER]

2. [OTRAS DISPOSICIONES]

ANÓTESE Y COMUNÍQUESE.

_______________________
[NOMBRE AUTORIDAD]
[CARGO]`,
};

// Tipos que requieren selección de destinatario
const TYPES_WITH_RECIPIENT: DocumentType[] = [
  "citacion_testigo",
  "notificacion_imputado",
  "solicitud_documentacion_rrhh",
];

export function DocumentEditor({ caso, onClose, editingDocument, initialType }: DocumentEditorProps) {
  const { createDocument, fetchUsers } = useAppStore();
  const [docType, setDocType] = useState<DocumentType>(
    (editingDocument?.type as DocumentType) || initialType || "acusacion"
  );
  const [title, setTitle] = useState(editingDocument?.title || "");
  const [content, setContent] = useState(
    editingDocument?.content || DOC_TEMPLATES[initialType || "acusacion"]
  );
  const [isPreview, setIsPreview] = useState(false);
  const [saving, setSaving] = useState(false);
  const [generating, setGenerating] = useState(false);

  // File upload state
  const [mode, setMode] = useState<"texto" | "archivo">(
    editingDocument?.fileUrl ? "archivo" : "texto"
  );
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [existingFileUrl, setExistingFileUrl] = useState<string | undefined>(
    editingDocument?.fileUrl
  );
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Destinatario
  const [recipientName, setRecipientName] = useState(editingDocument?.recipientName || "");
  const [recipientRut, setRecipientRut] = useState(editingDocument?.recipientRut || "");
  const [recipientDepartment, setRecipientDepartment] = useState(editingDocument?.recipientDepartment || "");

  // Plazo de respuesta (solo para notificacion_imputado)
  const [dueDate, setDueDate] = useState(editingDocument?.dueDate?.slice(0, 10) || "");

  // Búsqueda de usuario para citación a testigo
  const [userSearch, setUserSearch] = useState("");
  const [userResults, setUserResults] = useState<{ id: string; name: string; rut: string; department: string }[]>([]);
  const [searchingUsers, setSearchingUsers] = useState(false);

  const recipientTypeForDoc = DOC_RECIPIENT_TYPE[docType] ?? null;
  const needsRecipient = TYPES_WITH_RECIPIENT.includes(docType);

  // Auto-rellenar destinatario según tipo
  useEffect(() => {
    if (editingDocument) return;
    if (docType === "notificacion_imputado") {
      setRecipientName(caso.accused);
      setRecipientRut(caso.accusedRut);
      setRecipientDepartment(caso.accusedDepartment);
    } else if (docType === "solicitud_documentacion_rrhh") {
      setRecipientName("Recursos Humanos");
      setRecipientRut("");
      setRecipientDepartment("Departamento de Recursos Humanos");
    } else if (docType === "citacion_testigo") {
      setRecipientName("");
      setRecipientRut("");
      setRecipientDepartment("");
    }
  }, [docType, editingDocument, caso.accused, caso.accusedRut, caso.accusedDepartment]);

  const handleTypeChange = (newType: DocumentType) => {
    setDocType(newType);
    if (!editingDocument) {
      setContent(DOC_TEMPLATES[newType]);
    }
  };

  const handleUserSearch = async (q: string) => {
    setUserSearch(q);
    if (q.trim().length < 2) {
      setUserResults([]);
      return;
    }
    setSearchingUsers(true);
    try {
      const results = await fetchUsers({ search: q });
      setUserResults(
        results.map((u) => ({ id: u.id, name: u.name, rut: u.rut, department: u.department }))
      );
    } finally {
      setSearchingUsers(false);
    }
  };

  const selectUser = (u: { id: string; name: string; rut: string; department: string }) => {
    setRecipientName(u.name);
    setRecipientRut(u.rut);
    setRecipientDepartment(u.department);
    setUserSearch("");
    setUserResults([]);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      setExistingFileUrl(undefined);
    }
  };

  const uploadFile = async (): Promise<string | undefined> => {
    if (!selectedFile) return existingFileUrl;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", selectedFile);
      formData.append("caseId", caso.id);
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const json = await res.json();
      if (res.ok) return json.url as string;
      toast.error(json.error ?? "Error al subir el archivo");
      return undefined;
    } finally {
      setUploading(false);
    }
  };

  const handleGenerateWithAI = async () => {
    setGenerating(true);
    try {
      const res = await fetch("/api/ai/generate-document", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          docType,
          caseId: caso.id,
          recipientName: needsRecipient ? recipientName : undefined,
          recipientRut: needsRecipient ? recipientRut : undefined,
          recipientDepartment: needsRecipient ? recipientDepartment : undefined,
        }),
      });
      const json = await res.json();
      if (res.ok && json.content) {
        setContent(json.content);
        setIsPreview(false);
      } else {
        toast.error(json.error ?? "Error al generar el documento con IA");
      }
    } catch {
      toast.error("No se pudo conectar con el servicio de IA");
    } finally {
      setGenerating(false);
    }
  };

  const handleSave = async (status: "borrador" | "emitido") => {
    setSaving(true);
    let fileUrl: string | undefined;
    if (mode === "archivo") {
      fileUrl = await uploadFile();
      if (selectedFile && !fileUrl) {
        setSaving(false);
        return;
      }
    }
    await createDocument(caso.id, {
      type: docType,
      title: title || DOC_TYPE_LABELS[docType],
      content: mode === "texto" ? content : undefined,
      fileUrl,
      status,
      recipientName: needsRecipient && recipientName ? recipientName : undefined,
      recipientRut: needsRecipient && recipientRut ? recipientRut : undefined,
      recipientDepartment: needsRecipient && recipientDepartment ? recipientDepartment : undefined,
      recipientType: needsRecipient ? (recipientTypeForDoc ?? "otro") : undefined,
      dueDate: docType === "notificacion_imputado" && dueDate ? dueDate : undefined,
    });
    setSaving(false);
    onClose();
  };

  const isBusy = saving || uploading;

  return (
    <div className="fixed inset-0 bg-foreground/50 z-50 flex items-center justify-center p-4">
      <div className="bg-card rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <div>
            <h2 className="text-lg font-semibold text-foreground">
              {editingDocument ? "Editar documento" : "Redactar documento"}
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Caso {caso.number}
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-muted-foreground hover:text-foreground transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-auto p-6">
          <div className="flex flex-col gap-4">
            {/* Document type */}
            <div className="flex flex-col gap-2">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                Tipo de documento
              </label>
              <select
                value={docType}
                onChange={(e) => handleTypeChange(e.target.value as DocumentType)}
                className="h-9 rounded-md border border-input bg-background px-3 py-1 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
                disabled={!!editingDocument}
              >
                {(Object.keys(DOC_TYPE_LABELS) as DocumentType[]).map((type) => (
                  <option key={type} value={type}>
                    {DOC_TYPE_LABELS[type]}
                  </option>
                ))}
              </select>
            </div>

            {/* Sección de destinatario (sólo para ciertos tipos) */}
            {needsRecipient && (
              <div className="bg-accent/5 border border-accent/20 rounded-lg p-4 flex flex-col gap-3">
                <div className="flex items-center gap-2">
                  {recipientTypeForDoc === "rrhh" ? (
                    <Building2 className="w-4 h-4 text-accent" />
                  ) : (
                    <User className="w-4 h-4 text-accent" />
                  )}
                  <span className="text-xs font-semibold text-accent uppercase tracking-wide">
                    {recipientTypeForDoc === "imputado"
                      ? "Destinatario: Imputado"
                      : recipientTypeForDoc === "rrhh"
                      ? "Destinatario: Recursos Humanos"
                      : "Destinatario: Testigo / Declarante"}
                  </span>
                </div>

                {/* Buscador de usuario (sólo para testigos) */}
                {docType === "citacion_testigo" && (
                  <div className="relative flex flex-col gap-1.5">
                    <label className="text-xs text-muted-foreground">
                      Buscar funcionario
                    </label>
                    <div className="relative">
                      <Search className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-muted-foreground pointer-events-none" />
                      <Input
                        value={userSearch}
                        onChange={(e) => handleUserSearch(e.target.value)}
                        placeholder="Nombre o RUT..."
                        className="pl-8 h-8 text-sm"
                      />
                    </div>
                    {userResults.length > 0 && (
                      <div className="absolute z-10 mt-16 w-full bg-card border border-border rounded-lg shadow-lg overflow-hidden">
                        {userResults.map((u) => (
                          <button
                            key={u.id}
                            type="button"
                            onClick={() => selectUser(u)}
                            className="w-full text-left px-3 py-2 text-sm hover:bg-accent/10 flex items-center gap-2 border-b border-border last:border-0"
                          >
                            <User className="w-3.5 h-3.5 text-muted-foreground flex-shrink-0" />
                            <span className="font-medium">{u.name}</span>
                            <span className="text-muted-foreground text-xs ml-auto">{u.rut}</span>
                          </button>
                        ))}
                      </div>
                    )}
                    {searchingUsers && (
                      <p className="text-xs text-muted-foreground">Buscando...</p>
                    )}
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div className="flex flex-col gap-1">
                    <label className="text-xs text-muted-foreground">Nombre</label>
                    <Input
                      value={recipientName}
                      onChange={(e) => setRecipientName(e.target.value)}
                      placeholder="Nombre completo"
                      className="h-8 text-sm"
                      readOnly={docType === "notificacion_imputado" || docType === "solicitud_documentacion_rrhh"}
                    />
                  </div>
                  {recipientTypeForDoc !== "rrhh" && (
                    <div className="flex flex-col gap-1">
                      <label className="text-xs text-muted-foreground">RUT</label>
                      <Input
                        value={recipientRut}
                        onChange={(e) => setRecipientRut(e.target.value)}
                        placeholder="RUT"
                        className="h-8 text-sm"
                        readOnly={docType === "notificacion_imputado"}
                      />
                    </div>
                  )}
                  <div className={recipientTypeForDoc === "rrhh" ? "sm:col-span-2" : ""}>
                    <div className="flex flex-col gap-1">
                      <label className="text-xs text-muted-foreground">Departamento / Unidad</label>
                      <Input
                        value={recipientDepartment}
                        onChange={(e) => setRecipientDepartment(e.target.value)}
                        placeholder="Departamento"
                        className="h-8 text-sm"
                        readOnly={docType === "notificacion_imputado" || docType === "solicitud_documentacion_rrhh"}
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Plazo de respuesta (solo notificacion_imputado) */}
            {docType === "notificacion_imputado" && (
              <div className="flex flex-col gap-2">
                <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                  Plazo para acusar recibo
                </label>
                <div className="flex items-center gap-2">
                  <Input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-48 h-9 text-sm"
                    min={new Date().toISOString().slice(0, 10)}
                  />
                  <span className="text-xs text-muted-foreground">
                    Si no responde antes de esta fecha, la investigación continúa de oficio.
                  </span>
                </div>
              </div>
            )}

            {/* Title */}
            <div className="flex flex-col gap-2">
              <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                Título del documento
              </label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder={DOC_TYPE_LABELS[docType]}
              />
            </div>

            {/* Mode toggle */}
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mr-1">
                Contenido
              </span>
              <Button
                size="sm"
                variant={mode === "texto" ? "default" : "outline"}
                onClick={() => setMode("texto")}
                className="gap-2"
                type="button"
              >
                <FileText className="w-4 h-4" />
                Redactar texto
              </Button>
              <Button
                size="sm"
                variant={mode === "archivo" ? "default" : "outline"}
                onClick={() => setMode("archivo")}
                className="gap-2"
                type="button"
              >
                <Paperclip className="w-4 h-4" />
                Subir archivo
              </Button>
            </div>

            {mode === "texto" ? (
              <>
                {/* Toggle preview/edit + AI generate */}
                <div className="flex items-center gap-2 flex-wrap">
                  <Button
                    size="sm"
                    variant={!isPreview ? "default" : "outline"}
                    onClick={() => setIsPreview(false)}
                    className="gap-2"
                    type="button"
                  >
                    <FileText className="w-4 h-4" />
                    Editar
                  </Button>
                  <Button
                    size="sm"
                    variant={isPreview ? "default" : "outline"}
                    onClick={() => setIsPreview(true)}
                    className="gap-2"
                    type="button"
                  >
                    <Eye className="w-4 h-4" />
                    Vista previa
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={handleGenerateWithAI}
                    disabled={generating}
                    className="gap-2 ml-auto border-violet-400 text-violet-600 hover:bg-violet-50 dark:hover:bg-violet-950"
                    type="button"
                  >
                    <Wand2 className="w-4 h-4" />
                    {generating ? "Generando..." : "Generar con IA"}
                  </Button>
                </div>

                {/* Editor/Preview */}
                {isPreview ? (
                  <div className="bg-background border border-border rounded-lg p-6 min-h-[300px]">
                    <pre className="text-sm text-foreground whitespace-pre-wrap font-mono leading-relaxed">
                      {content}
                    </pre>
                  </div>
                ) : (
                  <Textarea
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    placeholder="Contenido del documento..."
                    className="min-h-[300px] font-mono text-sm leading-relaxed"
                  />
                )}
              </>
            ) : (
              /* File upload area */
              <div className="flex flex-col gap-3">
                <input
                  ref={fileInputRef}
                  type="file"
                  className="hidden"
                  onChange={handleFileSelect}
                  accept=".pdf,.doc,.docx,.jpg,.jpeg,.png,.tiff,.bmp"
                />
                {selectedFile || existingFileUrl ? (
                  <div className="bg-accent/5 border border-accent/20 rounded-lg p-4 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <Paperclip className="w-5 h-5 text-accent flex-shrink-0" />
                      <div>
                        <p className="text-sm font-medium text-foreground">
                          {selectedFile ? selectedFile.name : existingFileUrl?.split("/").pop()}
                        </p>
                        {selectedFile && (
                          <p className="text-xs text-muted-foreground">
                            {(selectedFile.size / 1024).toFixed(1)} KB
                          </p>
                        )}
                        {existingFileUrl && !selectedFile && (
                          <p className="text-xs text-muted-foreground">Archivo adjunto actual</p>
                        )}
                      </div>
                    </div>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => fileInputRef.current?.click()}
                      type="button"
                    >
                      Cambiar
                    </Button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="border-2 border-dashed border-border rounded-lg p-8 flex flex-col items-center gap-3 hover:border-accent/50 hover:bg-accent/5 transition-colors"
                  >
                    <Upload className="w-8 h-8 text-muted-foreground/50" />
                    <div className="text-center">
                      <p className="text-sm font-medium text-foreground">
                        Seleccionar archivo
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        PDF, Word, imagen (JPG, PNG, TIFF)
                      </p>
                    </div>
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-border bg-secondary/30">
          <Button variant="outline" onClick={onClose} type="button">
            Cancelar
          </Button>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              disabled={isBusy || (mode === "archivo" && !selectedFile && !existingFileUrl)}
              onClick={() => handleSave("borrador")}
              className="gap-2"
              type="button"
            >
              <Save className="w-4 h-4" />
              {isBusy ? "Guardando..." : "Guardar borrador"}
            </Button>
            <Button
              disabled={isBusy || (mode === "archivo" && !selectedFile && !existingFileUrl)}
              onClick={() => handleSave("emitido")}
              className="gap-2 bg-accent hover:bg-accent/90"
              type="button"
            >
              <CheckCircle className="w-4 h-4" />
              {isBusy ? "Guardando..." : "Emitir documento"}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
