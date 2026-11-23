"use client";
import { useState } from "react";
import {
  ArrowLeft,
  FileText,
  Clock,
  AlertTriangle,
  User,
  Building,
  CheckCircle,
  XCircle,
  Plus,
  Download,
  Eye,
  RefreshCw,
  Bell,
  UserSearch,
  FolderSearch,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAppStore, Document } from "@/lib/store";
import {
  STATUS_LABELS,
  STATUS_COLORS,
  TYPE_LABELS,
  DOC_TYPE_LABELS,
  DocumentType,
} from "@/lib/data";
import { cn } from "@/lib/utils";
import { TimelineView } from "./timeline-view";
import { DocumentEditor } from "./document-editor";
import { DocumentViewer } from "./document-viewer";
import { AddEventDialog } from "./add-event-dialog";
import { AssignUserDialog } from "./assign-user-dialog";

export function CaseDetailView() {
  const {
    cases, selectedCaseId, setActiveView, currentUser,
    authorizeAndAssignFiscal, rejectCase, resubmitCase,
    assignDirector, assignFiscal, assignActuario, acuseRecibo,
    registrarRespuestaImputado,
  } = useAppStore();
  const [activeTab, setActiveTab] = useState<"resumen" | "documentos" | "timeline" | "partes">(
    "resumen"
  );
  const [showDocEditor, setShowDocEditor] = useState(false);
  const [initialDocType, setInitialDocType] = useState<DocumentType | undefined>(undefined);
  const [showAddEvent, setShowAddEvent] = useState(false);
  const [showAssignDirector, setShowAssignDirector] = useState(false);
  const [showAssignFiscalForAuth, setShowAssignFiscalForAuth] = useState(false);
  const [showAssignFiscal, setShowAssignFiscal] = useState(false);
  const [showAssignActuario, setShowAssignActuario] = useState(false);
  const [showRejectDialog, setShowRejectDialog] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [viewingDoc, setViewingDoc] = useState<Document | null>(null);

  const caso = cases.find((c) => c.id === selectedCaseId);
  if (!caso) {
    return (
      <div className="p-6 text-center text-muted-foreground">
        Caso no encontrado.{" "}
        <button
          className="text-accent hover:underline"
          onClick={() => setActiveView("casos")}
        >
          Volver a casos
        </button>
      </div>
    );
  }

  const isOverdue = caso.daysElapsed > caso.maxDays && caso.status !== "cerrado";
  const pct = Math.min((caso.daysElapsed / caso.maxDays) * 100, 100);
  const fiscal = caso.fiscal;
  const actuario = caso.actuario;
  const director = caso.director;

  const canAcuseRecibo =
    caso.fiscalId === currentUser?.id &&
    caso.status === "asignado_fiscal";

  const canAuthorize =
    currentUser?.role === "direccion" &&
    caso.status === "ingresado";

  const canReject =
    currentUser?.role === "direccion" &&
    caso.status === "ingresado";

  const canResubmit =
    currentUser?.role === "juridica" &&
    caso.status === "requiere_modificacion";

  const canAssignDirector =
    currentUser?.role === "juridica" &&
    caso.status === "ingresado" &&
    !caso.directorId;

  const canAssignFiscal =
    currentUser?.role === "direccion" &&
    currentUser?.id === caso.directorId &&
    caso.status === "asignado_director";

  const canAssignActuario =
    caso.fiscalId === currentUser?.id &&
    (caso.status === "acuse_recibo" || caso.status === "en_investigacion") &&
    !caso.actuarioId;

  const [acusandoRecibo, setAcusandoRecibo] = useState(false);
  const [procesandoRespuesta, setProcesandoRespuesta] = useState<string | null>(null);

  const handleAcuseRecibo = async () => {
    setAcusandoRecibo(true);
    await acuseRecibo(caso.id);
    setAcusandoRecibo(false);
  };

  const isFiscalOfCase =
    caso.fiscalId === currentUser?.id &&
    (caso.status === "acuse_recibo" || caso.status === "en_investigacion");

  const openDocEditor = (type: DocumentType) => {
    setInitialDocType(type);
    setShowDocEditor(true);
  };

  const handleReject = async () => {
    if (!rejectReason.trim()) return;
    await rejectCase(caso.id, rejectReason.trim());
    setShowRejectDialog(false);
    setRejectReason("");
  };

  const TABS = [
    { id: "resumen", label: "Resumen" },
    { id: "documentos", label: `Documentos (${caso.documents.length})` },
    { id: "timeline", label: "Línea de Tiempo" },
    { id: "partes", label: "Partes" },
  ];

  return (
    <div className="flex flex-col h-full">
      {/* Top bar */}
      <div className="flex items-center gap-3 px-6 py-4 border-b border-border bg-card flex-shrink-0">
        <button
          onClick={() => setActiveView("casos")}
          className="text-muted-foreground hover:text-foreground transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-xs font-mono text-muted-foreground">{caso.number}</span>
            <span
              className={cn(
                "text-[10px] px-2 py-0.5 rounded-full font-medium",
                STATUS_COLORS[caso.status]
              )}
            >
              {STATUS_LABELS[caso.status]}
            </span>
            <span
              className={cn(
                "text-[10px] px-2 py-0.5 rounded font-medium",
                caso.type === "sumario_administrativo"
                  ? "bg-primary/10 text-primary"
                  : "bg-accent/10 text-accent"
              )}
            >
              {TYPE_LABELS[caso.type]}
            </span>
          </div>
          <h1 className="text-sm font-semibold text-foreground mt-0.5 text-balance leading-snug">
            {caso.subject}
          </h1>
        </div>
        {isOverdue && (
          <div className="flex items-center gap-1 bg-orange-100 text-orange-700 px-3 py-1.5 rounded-lg flex-shrink-0">
            <AlertTriangle className="w-3.5 h-3.5" />
            <span className="text-xs font-semibold">Plazo vencido</span>
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex border-b border-border bg-card flex-shrink-0 px-6">
        {TABS.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as typeof activeTab)}
            className={cn(
              "px-4 py-3 text-sm font-medium border-b-2 transition-colors",
              activeTab === tab.id
                ? "border-accent text-accent"
                : "border-transparent text-muted-foreground hover:text-foreground"
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto">
        {activeTab === "resumen" && (
          <div className="p-6 flex flex-col xl:flex-row gap-5">
            {/* Columna principal */}
            <div className="flex-1 flex flex-col gap-5 min-w-0">
              {/* Day counter */}
              <div
                className={cn(
                  "rounded-xl border p-4",
                  isOverdue
                    ? "bg-orange-50 border-orange-200"
                    : "bg-card border-border"
                )}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Clock className={cn("w-4 h-4", isOverdue ? "text-orange-600" : "text-accent")} />
                    <span className="text-sm font-semibold">
                      Contador de días hábiles
                    </span>
                  </div>
                  <span
                    className={cn(
                      "text-xs font-bold",
                      isOverdue ? "text-orange-700" : "text-accent"
                    )}
                  >
                    {caso.daysElapsed}/{caso.maxDays} días
                  </span>
                </div>
                <div className="h-2.5 bg-secondary rounded-full overflow-hidden mb-2">
                  <div
                    className={cn(
                      "h-full rounded-full transition-all",
                      isOverdue ? "bg-orange-500" : pct > 80 ? "bg-amber-500" : "bg-accent"
                    )}
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <div className="flex justify-between items-center">
                  <p className="text-xs text-muted-foreground">
                    {isOverdue
                      ? `Excede el plazo en ${caso.daysElapsed - caso.maxDays} días hábiles`
                      : `Quedan ${caso.maxDays - caso.daysElapsed} días hábiles`}
                  </p>
                  {isOverdue && caso.type === "investigacion_sumaria" && (
                    <span className="text-[10px] font-bold text-orange-700 bg-orange-200 px-2 py-0.5 rounded">
                      Debe elevar a Sumario Administrativo
                    </span>
                  )}
                </div>
              </div>

              {/* Description */}
              <div className="bg-card border border-border rounded-xl p-4">
                <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-2">
                  Descripción del caso
                </h3>
                <p className="text-sm text-foreground leading-relaxed">{caso.description}</p>
              </div>

              {/* Rejection notice for juridica */}
              {caso.status === "requiere_modificacion" && caso.notes && (
                <div className="bg-red-50 border border-red-200 rounded-xl p-4">
                  <h3 className="text-xs font-semibold text-red-800 uppercase tracking-wide mb-1">
                    Dirección solicitó modificaciones
                  </h3>
                  <p className="text-sm text-red-900 leading-relaxed">{caso.notes}</p>
                </div>
              )}

              {/* Notes (non-rejection) */}
              {caso.notes && caso.status !== "requiere_modificacion" && (
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-4">
                  <h3 className="text-xs font-semibold text-amber-800 uppercase tracking-wide mb-1">
                    Nota
                  </h3>
                  <p className="text-xs text-amber-900 leading-relaxed">{caso.notes}</p>
                </div>
              )}
            </div>

            {/* Panel lateral derecho */}
            <div className="xl:w-72 flex flex-col gap-5 flex-shrink-0">
              {/* Imputado */}
              <div className="bg-card border border-border rounded-xl p-4 flex flex-col gap-3">
                <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                  Imputado
                </h3>
                <div className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-full bg-secondary flex items-center justify-center flex-shrink-0">
                    <User className="w-4 h-4 text-muted-foreground" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground">{caso.accused}</p>
                    <p className="text-xs text-muted-foreground">RUT: {caso.accusedRut}</p>
                    <p className="text-xs text-muted-foreground mt-0.5 flex items-center gap-1">
                      <Building className="w-3 h-3" /> {caso.accusedDepartment}
                    </p>
                  </div>
                </div>
              </div>

              {/* Fechas */}
              <div className="bg-card border border-border rounded-xl p-4 flex flex-col gap-3">
                <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                  Fechas
                </h3>
                <div className="flex flex-col gap-2">
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-muted-foreground">Ingresado</span>
                    <span className="text-xs font-medium">
                      {new Date(caso.createdAt).toLocaleDateString("es-CL")}
                    </span>
                  </div>
                  {caso.openedAt && (
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-muted-foreground">Apertura</span>
                      <span className="text-xs font-medium">
                        {new Date(caso.openedAt).toLocaleDateString("es-CL")}
                      </span>
                    </div>
                  )}
                  {caso.closedAt && (
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-muted-foreground">Cierre</span>
                      <span className="text-xs font-medium text-emerald-600">
                        {new Date(caso.closedAt).toLocaleDateString("es-CL")}
                      </span>
                    </div>
                  )}
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-muted-foreground">Última actualización</span>
                    <span className="text-xs font-medium">
                      {new Date(caso.updatedAt).toLocaleDateString("es-CL")}
                    </span>
                  </div>
                </div>
              </div>

              {/* Equipo del caso */}
              {(director || fiscal || actuario) && (
                <div className="bg-card border border-border rounded-xl p-4 flex flex-col gap-3">
                  <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                    Equipo del caso
                  </h3>
                  {director && (
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                        <User className="w-3.5 h-3.5 text-primary" />
                      </div>
                      <div>
                        <p className="text-[10px] text-muted-foreground">Director</p>
                        <p className="text-xs font-medium text-foreground">{director.name}</p>
                      </div>
                    </div>
                  )}
                  {fiscal && (
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-accent/10 flex items-center justify-center flex-shrink-0">
                        <User className="w-3.5 h-3.5 text-accent" />
                      </div>
                      <div>
                        <p className="text-[10px] text-muted-foreground">Fiscal</p>
                        <p className="text-xs font-medium text-foreground">{fiscal.name}</p>
                      </div>
                    </div>
                  )}
                  {actuario && (
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-secondary flex items-center justify-center flex-shrink-0">
                        <User className="w-3.5 h-3.5 text-muted-foreground" />
                      </div>
                      <div>
                        <p className="text-[10px] text-muted-foreground">Actuario</p>
                        <p className="text-xs font-medium text-foreground">{actuario.name}</p>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Actions */}
              {(canAuthorize || canReject || canResubmit || canAcuseRecibo || canAssignDirector || canAssignFiscal || canAssignActuario) && (
                <div className="bg-accent/5 border border-accent/20 rounded-xl p-4">
                  <h3 className="text-xs font-semibold text-accent uppercase tracking-wide mb-3">
                    Acciones pendientes
                  </h3>
                  <div className="flex flex-col gap-2">
                    {canAuthorize && (
                      <Button
                        size="sm"
                        className="bg-accent hover:bg-accent/90 gap-2 w-full"
                        onClick={() => setShowAssignFiscalForAuth(true)}
                      >
                        <CheckCircle className="w-4 h-4" />
                        Autorizar y asignar fiscal
                      </Button>
                    )}
                    {canReject && (
                      <Button
                        size="sm"
                        variant="outline"
                        className="border-red-300 text-red-700 hover:bg-red-50 hover:text-red-700 gap-2 w-full"
                        onClick={() => setShowRejectDialog(true)}
                      >
                        <XCircle className="w-4 h-4" />
                        Solicitar modificaciones
                      </Button>
                    )}
                    {canResubmit && (
                      <Button
                        size="sm"
                        className="bg-accent hover:bg-accent/90 gap-2 w-full"
                        onClick={() => resubmitCase(caso.id)}
                      >
                        <RefreshCw className="w-4 h-4" />
                        Reenviar para revisión
                      </Button>
                    )}
                    {canAssignDirector && (
                      <Button
                        size="sm"
                        className="bg-accent hover:bg-accent/90 gap-2 w-full"
                        onClick={() => setShowAssignDirector(true)}
                      >
                        <User className="w-4 h-4" />
                        Asignar Director
                      </Button>
                    )}
                    {canAssignFiscal && (
                      <Button
                        size="sm"
                        className="bg-accent hover:bg-accent/90 gap-2 w-full"
                        onClick={() => setShowAssignFiscal(true)}
                      >
                        <User className="w-4 h-4" />
                        Asignar Fiscal
                      </Button>
                    )}
                    {canAcuseRecibo && (
                      <>
                        <Button
                          size="sm"
                          className="bg-accent hover:bg-accent/90 gap-2 w-full"
                          onClick={handleAcuseRecibo}
                          disabled={acusandoRecibo}
                        >
                          <CheckCircle className="w-4 h-4" />
                          {acusandoRecibo ? "Guardando..." : "Acusar recibo"}
                        </Button>
                        <Button size="sm" variant="outline" className="gap-2 w-full">
                          <XCircle className="w-4 h-4" />
                          Excusarse
                        </Button>
                      </>
                    )}
                    {canAssignActuario && (
                      <Button
                        size="sm"
                        className="bg-accent hover:bg-accent/90 gap-2 w-full"
                        onClick={() => setShowAssignActuario(true)}
                      >
                        <User className="w-4 h-4" />
                        Asignar Actuario
                      </Button>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === "documentos" && (
          <div className="p-6 flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-foreground">
                Documentos del caso
              </h2>
              {(currentUser?.role === "administrativo" ||
                currentUser?.role === "juridica" ||
                currentUser?.role === "fiscal") && (
                <Button
                  size="sm"
                  className="gap-2 bg-primary hover:bg-primary/90"
                  onClick={() => { setInitialDocType(undefined); setShowDocEditor(true); }}
                >
                  <Plus className="w-4 h-4" />
                  Redactar documento
                </Button>
              )}
            </div>

            {/* Panel de acciones rápidas del fiscal */}
            {isFiscalOfCase && (
              <div className="bg-accent/5 border border-accent/20 rounded-xl p-4">
                <h3 className="text-xs font-semibold text-accent uppercase tracking-wide mb-3">
                  Acciones del Fiscal
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    className="gap-2 justify-start border-accent/30 hover:bg-accent/10 hover:text-accent"
                    onClick={() => openDocEditor("notificacion_imputado")}
                  >
                    <Bell className="w-4 h-4 text-accent flex-shrink-0" />
                    <div className="text-left min-w-0">
                      <p className="font-medium text-xs leading-tight">Notificar al Imputado</p>
                      <p className="text-[10px] text-muted-foreground truncate">{caso.accused}</p>
                    </div>
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="gap-2 justify-start border-accent/30 hover:bg-accent/10 hover:text-accent"
                    onClick={() => openDocEditor("citacion_testigo")}
                  >
                    <UserSearch className="w-4 h-4 text-accent flex-shrink-0" />
                    <div className="text-left">
                      <p className="font-medium text-xs leading-tight">Citar a Declarar</p>
                      <p className="text-[10px] text-muted-foreground">Testigo o declarante</p>
                    </div>
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="gap-2 justify-start border-accent/30 hover:bg-accent/10 hover:text-accent"
                    onClick={() => openDocEditor("solicitud_documentacion_rrhh")}
                  >
                    <FolderSearch className="w-4 h-4 text-accent flex-shrink-0" />
                    <div className="text-left">
                      <p className="font-medium text-xs leading-tight">Solicitar docs a RRHH</p>
                      <p className="text-[10px] text-muted-foreground">Recursos Humanos</p>
                    </div>
                  </Button>
                </div>
              </div>
            )}
            {/* Seguimiento de notificaciones al imputado */}
            {(() => {
              const notifs = caso.documents.filter(
                (d) => d.type === "notificacion_imputado" && d.status !== "borrador"
              );
              if (!notifs.length || !isFiscalOfCase) return null;
              const today = new Date();
              today.setHours(0, 0, 0, 0);
              return (
                <div className="flex flex-col gap-2">
                  <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
                    Seguimiento — Notificación al Imputado
                  </h3>
                  {notifs.map((doc) => {
                    const due = doc.dueDate ? new Date(doc.dueDate) : null;
                    if (due) due.setHours(0, 0, 0, 0);
                    const isVencido = due ? due < today : false;
                    const diasRestantes = due
                      ? Math.round((due.getTime() - today.getTime()) / 86400000)
                      : null;
                    const yaRespondio = doc.status === "notificado" && !!doc.respondedAt;
                    const sinAcuse = doc.status === "emitido" && isVencido;

                    return (
                      <div
                        key={doc.id}
                        className={cn(
                          "rounded-xl border p-4 flex flex-col gap-3",
                          yaRespondio
                            ? "bg-emerald-50 border-emerald-200"
                            : sinAcuse
                            ? "bg-orange-50 border-orange-200"
                            : "bg-card border-border"
                        )}
                      >
                        <div className="flex items-start justify-between gap-3">
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-foreground">{doc.title}</p>
                            <p className="text-xs text-muted-foreground mt-0.5">
                              Destinatario: <span className="font-medium">{doc.recipientName ?? caso.accused}</span>
                              {doc.recipientDepartment && ` — ${doc.recipientDepartment}`}
                            </p>
                            <p className="text-xs text-muted-foreground mt-0.5">
                              Emitido: {new Date(doc.createdAt).toLocaleDateString("es-CL")}
                              {due && (
                                <> · Plazo: {due.toLocaleDateString("es-CL")}</>
                              )}
                            </p>
                          </div>
                          {yaRespondio && (
                            <span className="text-[10px] font-semibold bg-emerald-100 text-emerald-700 px-2 py-1 rounded-full flex-shrink-0">
                              Acuse recibido
                            </span>
                          )}
                          {sinAcuse && (
                            <span className="text-[10px] font-semibold bg-orange-100 text-orange-700 px-2 py-1 rounded-full flex-shrink-0">
                              Sin acuse · Plazo vencido
                            </span>
                          )}
                          {!yaRespondio && !sinAcuse && diasRestantes !== null && (
                            <span className={cn(
                              "text-[10px] font-semibold px-2 py-1 rounded-full flex-shrink-0",
                              diasRestantes <= 2
                                ? "bg-amber-100 text-amber-700"
                                : "bg-blue-100 text-blue-700"
                            )}>
                              {diasRestantes === 0 ? "Vence hoy" : `${diasRestantes} día${diasRestantes !== 1 ? "s" : ""} restante${diasRestantes !== 1 ? "s" : ""}`}
                            </span>
                          )}
                        </div>

                        {/* Acciones solo si no está resuelto */}
                        {!yaRespondio && caso.status !== "cerrado" && (
                          <div className="flex items-center gap-2 flex-wrap">
                            <Button
                              size="sm"
                              className="gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white"
                              disabled={procesandoRespuesta === doc.id}
                              onClick={async () => {
                                setProcesandoRespuesta(doc.id);
                                await registrarRespuestaImputado(caso.id, doc.id, "acuse");
                                setProcesandoRespuesta(null);
                              }}
                            >
                              <CheckCircle className="w-3.5 h-3.5" />
                              {procesandoRespuesta === doc.id ? "Guardando..." : "Registrar acuse del imputado"}
                            </Button>
                            {(sinAcuse || isVencido) && (
                              <Button
                                size="sm"
                                variant="outline"
                                className="gap-1.5 border-orange-300 text-orange-700 hover:bg-orange-50"
                                disabled={procesandoRespuesta === doc.id}
                                onClick={async () => {
                                  setProcesandoRespuesta(doc.id);
                                  await registrarRespuestaImputado(caso.id, doc.id, "plazo_vencido");
                                  setProcesandoRespuesta(null);
                                }}
                              >
                                <AlertTriangle className="w-3.5 h-3.5" />
                                Continuar sin acuse
                              </Button>
                            )}
                          </div>
                        )}

                        {yaRespondio && (
                          <p className="text-xs text-emerald-700">
                            Acuse registrado el {new Date(doc.respondedAt!).toLocaleDateString("es-CL")}. La investigación está en curso.
                          </p>
                        )}
                        {sinAcuse && caso.status === "en_investigacion" && (
                          <p className="text-xs text-orange-700">
                            El imputado no respondió dentro del plazo. La investigación continúa de oficio con registro de envío.
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              );
            })()}

            {caso.documents.length === 0 ? (
              <div className="text-center py-12">
                <FileText className="w-8 h-8 text-muted-foreground/40 mx-auto mb-2" />
                <p className="text-sm text-muted-foreground">Sin documentos</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                {caso.documents.map((doc) => (
                  <div
                    key={doc.id}
                    className="bg-card border border-border rounded-xl p-4 flex items-start justify-between gap-4"
                  >
                    <div className="flex items-start gap-3 flex-1 min-w-0">
                      <div className="w-9 h-9 rounded-lg bg-accent/10 flex items-center justify-center flex-shrink-0">
                        <FileText className="w-4 h-4 text-accent" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-foreground text-balance">{doc.title}</p>
                        <p className="text-xs font-mono text-muted-foreground mt-0.5">{doc.number}</p>
                        <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                          <span className="text-[10px] text-muted-foreground bg-secondary px-2 py-0.5 rounded">
                            {DOC_TYPE_LABELS[doc.type]}
                          </span>
                          <span
                            className={cn(
                              "text-[10px] px-2 py-0.5 rounded font-medium",
                              doc.status === "firmado"
                                ? "bg-emerald-100 text-emerald-700"
                                : doc.status === "notificado"
                                ? "bg-blue-100 text-blue-700"
                                : doc.status === "emitido"
                                ? "bg-amber-100 text-amber-700"
                                : "bg-gray-100 text-gray-600"
                            )}
                          >
                            {doc.status.charAt(0).toUpperCase() + doc.status.slice(1)}
                          </span>
                          <span className="text-[10px] text-muted-foreground">
                            {new Date(doc.createdAt).toLocaleDateString("es-CL")} — {doc.createdBy?.name ?? doc.createdById}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 flex-shrink-0">
                      {(doc.fileUrl || doc.content) && (
                        <button
                          className="text-muted-foreground hover:text-accent transition-colors p-1"
                          title="Visualizar documento"
                          onClick={() => setViewingDoc(doc)}
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      )}
                      {doc.fileUrl ? (
                        <a
                          href={doc.fileUrl}
                          download
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-muted-foreground hover:text-accent transition-colors p-1"
                          title="Descargar archivo"
                        >
                          <Download className="w-4 h-4" />
                        </a>
                      ) : doc.content ? (
                        <button
                          className="text-muted-foreground hover:text-accent transition-colors p-1"
                          title="Descargar como texto"
                          onClick={() => {
                            const blob = new Blob([doc.content!], { type: "text/plain;charset=utf-8" });
                            const url = URL.createObjectURL(blob);
                            const a = document.createElement("a");
                            a.href = url;
                            a.download = `${doc.number.replace(/\//g, "-")}.txt`;
                            a.click();
                            URL.revokeObjectURL(url);
                          }}
                        >
                          <Download className="w-4 h-4" />
                        </button>
                      ) : (
                        <span className="p-1 text-muted-foreground/30">
                          <Download className="w-4 h-4" />
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === "timeline" && (
          <TimelineView 
            caso={caso} 
            onAddEvent={() => setShowAddEvent(true)} 
          />
        )}

        {activeTab === "partes" && (
          <div className="p-6 flex flex-col gap-4">
            <h2 className="text-sm font-semibold text-foreground">Partes del caso</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
              {/* Fiscal */}
              <div className="bg-card border border-border rounded-xl p-4">
                <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">
                  Fiscal
                </h3>
                {fiscal ? (
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-accent/10 flex items-center justify-center">
                      <User className="w-4 h-4 text-accent" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">{fiscal.name}</p>
                      <p className="text-xs text-muted-foreground">{fiscal.email}</p>
                      <p className="text-xs text-muted-foreground">{fiscal.department}</p>
                      <span className={cn(
                        "text-[10px] px-2 py-0.5 rounded font-medium mt-1 inline-block",
                        caso.members.find(m => m.userId === fiscal.id)?.status === "aceptado"
                          ? "bg-emerald-100 text-emerald-700"
                          : "bg-amber-100 text-amber-700"
                      )}>
                        {caso.members.find(m => m.userId === fiscal.id)?.status === "aceptado"
                          ? "Aceptado"
                          : "Pendiente"}
                      </span>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-muted-foreground">Sin fiscal asignado</p>
                )}
              </div>

              {/* Actuario */}
              <div className="bg-card border border-border rounded-xl p-4">
                <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">
                  Actuario
                </h3>
                {actuario ? (
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-secondary flex items-center justify-center">
                      <User className="w-4 h-4 text-muted-foreground" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">{actuario.name}</p>
                      <p className="text-xs text-muted-foreground">{actuario.email}</p>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-muted-foreground">Sin actuario asignado</p>
                )}
              </div>

              {/* Director */}
              <div className="bg-card border border-border rounded-xl p-4">
                <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">
                  Director
                </h3>
                {director ? (
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center">
                      <User className="w-4 h-4 text-primary" />
                    </div>
                    <div>
                      <p className="text-sm font-medium">{director.name}</p>
                      <p className="text-xs text-muted-foreground">{director.email}</p>
                      <p className="text-xs text-muted-foreground">{director.department}</p>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-muted-foreground">Sin director asignado</p>
                )}
              </div>

              {/* Imputado */}
              <div className="bg-card border border-border rounded-xl p-4 md:col-span-2 xl:col-span-3">
                <h3 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3">
                  Imputado
                </h3>
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-full bg-secondary flex items-center justify-center">
                    <User className="w-4 h-4 text-muted-foreground" />
                  </div>
                  <div>
                    <p className="text-sm font-medium">{caso.accused}</p>
                    <p className="text-xs text-muted-foreground">RUT: {caso.accusedRut}</p>
                    <p className="text-xs text-muted-foreground">{caso.accusedDepartment}</p>
                    <p className="text-xs text-muted-foreground">{caso.institution}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Reject dialog */}
      {showRejectDialog && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-card rounded-xl shadow-xl w-full max-w-md flex flex-col">
            <div className="flex items-center justify-between p-4 border-b border-border">
              <h2 className="text-sm font-semibold">Solicitar modificaciones</h2>
              <button onClick={() => setShowRejectDialog(false)} className="text-muted-foreground hover:text-foreground">
                <XCircle className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 flex flex-col gap-3">
              <p className="text-xs text-muted-foreground">
                Indique a Jurídica qué debe modificar antes de autorizar el caso.
              </p>
              <textarea
                rows={4}
                placeholder="Describa las modificaciones requeridas..."
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm placeholder:text-muted-foreground focus:outline-none focus:ring-1 focus:ring-ring resize-none"
              />
            </div>
            <div className="flex justify-end gap-2 p-4 border-t border-border">
              <Button size="sm" variant="outline" onClick={() => setShowRejectDialog(false)}>
                Cancelar
              </Button>
              <Button
                size="sm"
                disabled={!rejectReason.trim()}
                className="bg-red-600 hover:bg-red-700 text-white gap-2"
                onClick={handleReject}
              >
                <XCircle className="w-4 h-4" />
                Enviar solicitud
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Dialogs */}
      {showDocEditor && (
        <DocumentEditor
          caso={caso}
          onClose={() => { setShowDocEditor(false); setInitialDocType(undefined); }}
          initialType={initialDocType}
        />
      )}
      {showAddEvent && (
        <AddEventDialog caso={caso} onClose={() => setShowAddEvent(false)} />
      )}
      {showAssignDirector && (
        <AssignUserDialog
          title="Asignar Director"
          role="direccion"
          onAssign={(id) => assignDirector(caso.id, id)}
          onClose={() => setShowAssignDirector(false)}
        />
      )}
      {showAssignFiscalForAuth && (
        <AssignUserDialog
          title="Seleccionar Fiscal"
          onAssign={(fiscalId) => authorizeAndAssignFiscal(caso.id, fiscalId)}
          onClose={() => setShowAssignFiscalForAuth(false)}
        />
      )}
      {showAssignFiscal && (
        <AssignUserDialog
          title="Asignar Fiscal"
          onAssign={(id) => assignFiscal(caso.id, id)}
          onClose={() => setShowAssignFiscal(false)}
        />
      )}
      {showAssignActuario && (
        <AssignUserDialog
          title="Asignar Actuario"
          onAssign={(id) => assignActuario(caso.id, id)}
          onClose={() => setShowAssignActuario(false)}
        />
      )}
      {viewingDoc && (
        <DocumentViewer doc={viewingDoc} onClose={() => setViewingDoc(null)} />
      )}
    </div>
  );
}
