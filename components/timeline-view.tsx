"use client";
import {
  FileText,
  Bell,
  AlertTriangle,
  RefreshCw,
  CheckCircle,
  Plus,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Case, TimelineEvent } from "@/lib/store";
import { cn } from "@/lib/utils";
import { useAppStore } from "@/lib/store";

interface TimelineViewProps {
  caso: Case;
  onAddEvent?: () => void;
}

const EVENT_STYLES: Record<
  TimelineEvent["type"],
  { icon: React.ElementType; color: string; bg: string; borderColor: string }
> = {
  document: {
    icon: FileText,
    color: "text-accent",
    bg: "bg-accent/10",
    borderColor: "border-accent/20",
  },
  action: {
    icon: CheckCircle,
    color: "text-emerald-600",
    bg: "bg-emerald-50",
    borderColor: "border-emerald-200",
  },
  notification: {
    icon: Bell,
    color: "text-blue-600",
    bg: "bg-blue-50",
    borderColor: "border-blue-200",
  },
  deadline: {
    icon: AlertTriangle,
    color: "text-orange-600",
    bg: "bg-orange-50",
    borderColor: "border-orange-200",
  },
  status_change: {
    icon: RefreshCw,
    color: "text-primary",
    bg: "bg-primary/10",
    borderColor: "border-primary/20",
  },
};

export function TimelineView({ caso, onAddEvent }: TimelineViewProps) {
  const { currentUser } = useAppStore();
  const events = [...caso.timeline].sort(
    (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  const canAddEvent =
    currentUser?.role === "juridica" ||
    currentUser?.role === "direccion" ||
    currentUser?.role === "fiscal" ||
    currentUser?.role === "actuario";

  if (events.length === 0) {
    return (
      <div className="p-6 flex flex-col items-center justify-center text-center text-muted-foreground">
        <p className="text-sm mb-4">No hay eventos registrados en la línea de tiempo.</p>
        {canAddEvent && onAddEvent && (
          <Button size="sm" onClick={onAddEvent} className="gap-2 bg-accent hover:bg-accent/90">
            <Plus className="w-4 h-4" />
            Agregar primer evento
          </Button>
        )}
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-sm font-semibold text-foreground">
          Línea de tiempo — {caso.number}
        </h2>
        {canAddEvent && onAddEvent && (
          <Button size="sm" onClick={onAddEvent} className="gap-2 bg-accent hover:bg-accent/90">
            <Plus className="w-4 h-4" />
            Agregar evento
          </Button>
        )}
      </div>
      <div className="relative">
        {/* Vertical line */}
        <div className="absolute left-[19px] top-0 bottom-0 w-px bg-border" />

        <div className="flex flex-col gap-6">
          {events.map((event) => {
            const style = EVENT_STYLES[event.type];
            const Icon = style.icon;
            return (
              <div key={event.id} className="flex gap-4 relative">
                {/* Icon */}
                <div
                  className={cn(
                    "w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 z-10 border",
                    style.bg,
                    style.borderColor
                  )}
                >
                  <Icon className={cn("w-4 h-4", style.color)} />
                </div>

                {/* Content */}
                <div
                  className={cn(
                    "flex-1 bg-card border rounded-xl p-4 min-w-0",
                    style.borderColor
                  )}
                >
                  <div className="flex items-start justify-between gap-3 mb-1">
                    <h3 className="text-sm font-semibold text-foreground text-balance">{event.title}</h3>
                    <time className="text-[10px] text-muted-foreground whitespace-nowrap flex-shrink-0">
                      {new Date(event.date).toLocaleDateString("es-CL", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })}
                    </time>
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed mb-2">
                    {event.description}
                  </p>
                  <div className="flex items-center gap-3">
                    <span className="text-[10px] text-muted-foreground">
                      Por: <span className="font-medium text-foreground">{event.actor?.name ?? event.actorId}</span>
                    </span>
                    {event.documentId && (
                      <span
                        className={cn(
                          "text-[10px] px-2 py-0.5 rounded font-medium",
                          style.bg,
                          style.color
                        )}
                      >
                        Ver documento
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
