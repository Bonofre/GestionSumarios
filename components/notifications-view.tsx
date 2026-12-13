"use client";
import { Bell, BellOff, FolderOpen, AlertTriangle, Info, CheckCircle } from "lucide-react";
import { useAppStore, Notification } from "@/lib/store";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";

const TYPE_CONFIG: Record<
  Notification["type"],
  { icon: React.ElementType; color: string; bg: string }
> = {
  assignment: { icon: FolderOpen, color: "text-accent", bg: "bg-accent/10" },
  deadline: { icon: AlertTriangle, color: "text-orange-600", bg: "bg-orange-50" },
  action_required: { icon: CheckCircle, color: "text-blue-600", bg: "bg-blue-50" },
  info: { icon: Info, color: "text-muted-foreground", bg: "bg-secondary" },
};

export function NotificationsView() {
  const { notifications, currentUser, markNotificationRead, setSelectedCase, setActiveView } =
    useAppStore();

  const userNotifs = notifications
    .filter((n) => n.userId === currentUser?.id)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const unreadCount = userNotifs.filter((n) => !n.read).length;

  const handleOpen = (n: Notification) => {
    markNotificationRead(n.id);
    if (n.caseId) {
      setSelectedCase(n.caseId);
      setActiveView("caso_detalle");
    }
  };

  return (
    <div className="p-6 flex flex-col gap-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-foreground">Notificaciones</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {unreadCount > 0 ? `${unreadCount} sin leer` : "Todo al día"}
          </p>
        </div>
        {unreadCount > 0 && (
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              userNotifs
                .filter((n) => !n.read)
                .forEach((n) => markNotificationRead(n.id));
            }}
          >
            Marcar todas como leídas
          </Button>
        )}
      </div>

      {userNotifs.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-center">
          <BellOff className="w-10 h-10 text-muted-foreground/30 mb-3" />
          <p className="text-sm text-muted-foreground">Sin notificaciones</p>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {userNotifs.map((n) => {
            const config = TYPE_CONFIG[n.type];
            const Icon = config.icon;
            return (
              <button
                key={n.id}
                onClick={() => handleOpen(n)}
                className={cn(
                  "w-full text-left bg-card border rounded-xl p-4 flex items-start gap-4 hover:shadow-sm transition-all",
                  n.read ? "border-border opacity-70" : "border-accent/30 shadow-sm"
                )}
              >
                <div
                  className={cn(
                    "w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0",
                    config.bg
                  )}
                >
                  <Icon className={cn("w-4 h-4", config.color)} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <p className={cn("text-sm font-medium", n.read ? "text-muted-foreground" : "text-foreground")}>
                      {n.title}
                    </p>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <span className="text-[10px] text-muted-foreground whitespace-nowrap">
                        {new Date(n.createdAt).toLocaleDateString("es-CL")}
                      </span>
                      {!n.read && (
                        <span className="w-2 h-2 rounded-full bg-accent flex-shrink-0" />
                      )}
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
                    {n.message}
                  </p>
                  {n.caseId && (
                    <span className="text-[10px] text-accent mt-1 inline-block hover:underline">
                      Ver caso →
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
