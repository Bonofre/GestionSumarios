"use client";
import { useState } from "react";
import { X, Plus, Calendar, FileText, Bell, AlertTriangle, RefreshCw, CheckCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useAppStore } from "@/lib/store";
import { Case, TimelineEvent } from "@/lib/store";
import { cn } from "@/lib/utils";
import { UserSelector } from "@/components/user-selector";

interface AddEventDialogProps {
  caso: Case;
  onClose: () => void;
}

const EVENT_TYPE_OPTIONS: { value: TimelineEvent["type"]; label: string; icon: React.ElementType; color: string }[] = [
  { value: "action", label: "Acción realizada", icon: CheckCircle, color: "text-emerald-600" },
  { value: "document", label: "Documento", icon: FileText, color: "text-accent" },
  { value: "notification", label: "Notificación", icon: Bell, color: "text-blue-600" },
  { value: "status_change", label: "Cambio de estado", icon: RefreshCw, color: "text-primary" },
  { value: "deadline", label: "Plazo / Vencimiento", icon: AlertTriangle, color: "text-orange-600" },
];

export function AddEventDialog({ caso, onClose }: AddEventDialogProps) {
  const { updateCase, currentUser } = useAppStore();
  const [eventType, setEventType] = useState<TimelineEvent["type"]>("action");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState(new Date().toISOString().split("T")[0]);
  const [involvedUser, setInvolvedUser] = useState<{
    id: string; name: string; rut: string; department: string;
    role: string; estamento?: string | null; email: string;
  } | null>(null);

  const handleSubmit = () => {
    if (!title.trim() || !currentUser) return;

    const newEvent: TimelineEvent = {
      id: `ev-${Date.now()}`,
      caseId: caso.id,
      date,
      title: title.trim(),
      description: description.trim() || title.trim(),
      type: eventType,
      actorId: currentUser.id,
      actor: { id: currentUser.id, name: currentUser.name },
    };

    updateCase({
      ...caso,
      timeline: [...caso.timeline, newEvent],
      updatedAt: new Date().toISOString(),
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 bg-foreground/50 z-50 flex items-center justify-center p-4">
      <div className="bg-card rounded-xl shadow-2xl w-full max-w-md">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <div>
            <h2 className="text-lg font-semibold text-foreground">
              Agregar evento
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              Línea de tiempo - {caso.number}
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
        <div className="p-6 flex flex-col gap-4">
          {/* Event type */}
          <div className="flex flex-col gap-2">
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
              Tipo de evento
            </label>
            <div className="grid grid-cols-2 gap-2">
              {EVENT_TYPE_OPTIONS.map((opt) => {
                const Icon = opt.icon;
                const isSelected = eventType === opt.value;
                return (
                  <button
                    key={opt.value}
                    onClick={() => setEventType(opt.value)}
                    className={cn(
                      "flex items-center gap-2 px-3 py-2 rounded-lg border text-left transition-all",
                      isSelected
                        ? "border-accent bg-accent/10"
                        : "border-border hover:border-accent/50"
                    )}
                  >
                    <Icon className={cn("w-4 h-4", opt.color)} />
                    <span className="text-xs font-medium">{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Date */}
          <div className="flex flex-col gap-2">
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
              Fecha
            </label>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="pl-9"
              />
            </div>
          </div>

          {/* Involved funcionario */}
          <UserSelector
            label="Funcionario involucrado (opcional)"
            placeholder="Buscar funcionario por nombre, RUT o departamento..."
            selectedUser={involvedUser}
            onSelect={setInvolvedUser}
          />

          {/* Title */}
          <div className="flex flex-col gap-2">
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
              Título del evento
            </label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ej: Citación a declarar enviada"
            />
          </div>

          {/* Description */}
          <div className="flex flex-col gap-2">
            <label className="text-xs font-semibold text-muted-foreground uppercase tracking-wide">
              Descripción (opcional)
            </label>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Detalles adicionales del evento..."
              className="min-h-[80px]"
            />
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 px-6 py-4 border-t border-border bg-secondary/30">
          <Button variant="outline" onClick={onClose}>
            Cancelar
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={!title.trim()}
            className="gap-2 bg-accent hover:bg-accent/90"
          >
            <Plus className="w-4 h-4" />
            Agregar evento
          </Button>
        </div>
      </div>
    </div>
  );
}
