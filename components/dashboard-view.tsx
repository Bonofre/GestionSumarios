"use client";
import {
  FolderOpen,
  Clock,
  AlertTriangle,
  CheckCircle,
  ChevronRight,
  Bell,
} from "lucide-react";
import { useAppStore } from "@/lib/store";
import { STATUS_LABELS, STATUS_COLORS, ROLE_LABELS } from "@/lib/data";
import { cn } from "@/lib/utils";

export function DashboardView() {
  const { currentUser, cases, setActiveView, setSelectedCase, notifications } = useAppStore();

  const userNotifications = notifications.filter(
    (n) => n.userId === currentUser?.id && !n.read
  );

  // Filter cases by role visibility
  const canSeeAllCases = currentUser?.role === "direccion" || currentUser?.role === "juridica";

  const visibleCases = canSeeAllCases
    ? cases
    : cases.filter(
        (c) =>
          c.fiscalId === currentUser?.id ||
          c.actuarioId === currentUser?.id ||
          c.members.some((m) => m.userId === currentUser?.id)
      );

  const activeCases = visibleCases.filter((c) => c.status !== "cerrado");
  const closedCases = visibleCases.filter((c) => c.status === "cerrado");
  const overdueCount = visibleCases.filter(
    (c) => c.daysElapsed > c.maxDays && c.status !== "cerrado"
  ).length;
  const urgentCases = visibleCases.filter(
    (c) => c.daysElapsed / c.maxDays > 0.8 && c.status !== "cerrado"
  );

  const stats = [
    {
      label: "Casos Activos",
      value: activeCases.length,
      icon: FolderOpen,
      color: "text-accent bg-accent/10",
    },
    {
      label: "En Plazo",
      value: activeCases.filter((c) => c.daysElapsed <= c.maxDays).length,
      icon: Clock,
      color: "text-emerald-600 bg-emerald-50",
    },
    {
      label: "Plazo Vencido",
      value: overdueCount,
      icon: AlertTriangle,
      color: "text-orange-600 bg-orange-50",
    },
    {
      label: "Cerrados",
      value: closedCases.length,
      icon: CheckCircle,
      color: "text-gray-500 bg-gray-100",
    },
  ];

  return (
    <div className="p-6 flex flex-col gap-6">
      {/* Header */}
      <div>
        <h1 className="text-xl font-bold text-foreground">Panel Principal</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Bienvenido/a, {currentUser?.name} —{" "}
          <span className="font-medium text-accent">{ROLE_LABELS[currentUser?.role ?? ""]}</span>
          {!canSeeAllCases && (
            <span className="text-muted-foreground"> (solo casos asignados)</span>
          )}
        </p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="bg-card border border-border rounded-xl p-4">
              <div className="flex items-start justify-between mb-3">
                <div className={cn("w-9 h-9 rounded-lg flex items-center justify-center", stat.color)}>
                  <Icon className="w-4 h-4" />
                </div>
              </div>
              <p className="text-2xl font-bold text-foreground">{stat.value}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{stat.label}</p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
        {/* Recent cases */}
        <div className="lg:col-span-2 bg-card border border-border rounded-xl">
          <div className="flex items-center justify-between px-5 py-4 border-b border-border">
            <div className="flex items-center gap-2">
              <FolderOpen className="w-4 h-4 text-accent" />
              <h2 className="font-semibold text-sm text-foreground">Casos Recientes</h2>
            </div>
            <button
              onClick={() => setActiveView("casos")}
              className="text-xs text-accent hover:underline flex items-center gap-1"
            >
              Ver todos <ChevronRight className="w-3 h-3" />
            </button>
          </div>
          <div className="divide-y divide-border">
            {visibleCases.slice(0, 4).map((c) => {
              const pct = Math.min((c.daysElapsed / c.maxDays) * 100, 100);
              const isOverdue = c.daysElapsed > c.maxDays;
              return (
                <button
                  key={c.id}
                  onClick={() => {
                    setSelectedCase(c.id);
                    setActiveView("caso_detalle");
                  }}
                  className="w-full text-left px-5 py-3.5 hover:bg-secondary transition-colors"
                >
                  <div className="flex items-start justify-between gap-3 mb-2">
                    <div>
                      <div className="flex items-center gap-2 mb-0.5">
                        <span className="text-xs font-mono text-muted-foreground">
                          {c.number}
                        </span>
                        <span
                          className={cn(
                            "text-[10px] px-2 py-0.5 rounded-full font-medium",
                            STATUS_COLORS[c.status]
                          )}
                        >
                          {STATUS_LABELS[c.status]}
                        </span>
                      </div>
                      <p className="text-sm font-medium text-foreground leading-snug text-balance">
                        {c.subject}
                      </p>
                    </div>
                    <span
                      className={cn(
                        "text-xs px-2 py-0.5 rounded font-medium flex-shrink-0",
                        c.type === "sumario_administrativo"
                          ? "bg-primary/10 text-primary"
                          : "bg-accent/10 text-accent"
                      )}
                    >
                      {c.type === "sumario_administrativo" ? "SA" : "IS"}
                    </span>
                  </div>
                  {c.status !== "cerrado" && (
                    <div className="flex items-center gap-2">
                      <div className="flex-1 h-1.5 bg-secondary rounded-full overflow-hidden">
                        <div
                          className={cn(
                            "h-full rounded-full transition-all",
                            isOverdue
                              ? "bg-orange-500"
                              : pct > 80
                              ? "bg-amber-500"
                              : "bg-accent"
                          )}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span
                        className={cn(
                          "text-[10px] font-medium whitespace-nowrap",
                          isOverdue ? "text-orange-600" : "text-muted-foreground"
                        )}
                      >
                        {isOverdue ? "Vencido" : `${c.daysElapsed}/${c.maxDays} días`}
                      </span>
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Notifications + Urgent */}
        <div className="flex flex-col gap-4">
          {/* Notifications */}
          <div className="bg-card border border-border rounded-xl">
            <div className="flex items-center justify-between px-4 py-3.5 border-b border-border">
              <div className="flex items-center gap-2">
                <Bell className="w-4 h-4 text-accent" />
                <h2 className="font-semibold text-sm">Notificaciones</h2>
              </div>
              {userNotifications.length > 0 && (
                <span className="w-5 h-5 rounded-full bg-accent text-primary-foreground text-[10px] font-bold flex items-center justify-center">
                  {userNotifications.length}
                </span>
              )}
            </div>
            <div className="divide-y divide-border">
              {userNotifications.length === 0 ? (
                <p className="text-xs text-muted-foreground px-4 py-4 text-center">
                  Sin notificaciones pendientes
                </p>
              ) : (
                userNotifications.slice(0, 3).map((n) => (
                  <div key={n.id} className="px-4 py-3">
                    <p className="text-xs font-medium text-foreground">{n.title}</p>
                    <p className="text-[11px] text-muted-foreground mt-0.5 leading-relaxed">
                      {n.message}
                    </p>
                  </div>
                ))
              )}
            </div>
            <div className="px-4 py-2.5 border-t border-border">
              <button
                onClick={() => setActiveView("notificaciones")}
                className="text-xs text-accent hover:underline"
              >
                Ver todas
              </button>
            </div>
          </div>

          {/* Urgent */}
          {urgentCases.length > 0 && (
            <div className="bg-orange-50 border border-orange-200 rounded-xl">
              <div className="flex items-center gap-2 px-4 py-3.5 border-b border-orange-200">
                <AlertTriangle className="w-4 h-4 text-orange-600" />
                <h2 className="font-semibold text-sm text-orange-800">Casos Urgentes</h2>
              </div>
              <div className="divide-y divide-orange-100">
                {urgentCases.slice(0, 3).map((c) => (
                  <button
                    key={c.id}
                    onClick={() => {
                      setSelectedCase(c.id);
                      setActiveView("caso_detalle");
                    }}
                    className="w-full text-left px-4 py-3 hover:bg-orange-100/50 transition-colors"
                  >
                    <p className="text-xs font-mono text-orange-600">{c.number}</p>
                    <p className="text-xs text-orange-900 font-medium mt-0.5 leading-snug text-balance">
                      {c.subject}
                    </p>
                    <p className="text-[10px] text-orange-600 mt-1">
                      {c.daysElapsed > c.maxDays
                        ? `Vencido hace ${c.daysElapsed - c.maxDays} días`
                        : `Quedan ${c.maxDays - c.daysElapsed} días`}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
