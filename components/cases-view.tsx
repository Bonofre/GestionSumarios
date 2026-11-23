"use client";
import { useState } from "react";
import { Search, Plus, FolderOpen, Clock, AlertTriangle } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useAppStore } from "@/lib/store";
import {
  STATUS_LABELS,
  STATUS_COLORS,
  TYPE_LABELS,
  CaseStatus,
  CaseType,
} from "@/lib/data";
import { cn } from "@/lib/utils";

export function CasesView() {
  const { cases, setSelectedCase, setActiveView, currentUser } = useAppStore();
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState<CaseStatus | "all">("all");
  const [filterType, setFilterType] = useState<CaseType | "all">("all");

  // Filter cases by role visibility
  const canSeeAllCases = currentUser?.role === "juridica" || currentUser?.role === "direccion";

  const visibleCases = canSeeAllCases
    ? cases
    : cases.filter(
        (c) =>
          c.directorId === currentUser?.id ||
          c.fiscalId === currentUser?.id ||
          c.actuarioId === currentUser?.id ||
          c.members.some((m) => m.userId === currentUser?.id)
      );

  const filtered = visibleCases.filter((c) => {
    const matchSearch =
      !search ||
      c.number.toLowerCase().includes(search.toLowerCase()) ||
      c.subject.toLowerCase().includes(search.toLowerCase()) ||
      c.accused.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === "all" || c.status === filterStatus;
    const matchType = filterType === "all" || c.type === filterType;
    return matchSearch && matchStatus && matchType;
  });

  return (
    <div className="p-6 flex flex-col gap-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-foreground">Casos</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {filtered.length} caso{filtered.length !== 1 ? "s" : ""} encontrado
            {filtered.length !== 1 ? "s" : ""}
            {!canSeeAllCases && " (solo casos asignados)"}
          </p>
        </div>
        {(currentUser?.role === "administrativo" || currentUser?.role === "juridica") && (
          <Button
            size="sm"
            className="bg-primary hover:bg-primary/90 gap-2"
            onClick={() => setActiveView("nuevo_caso")}
          >
            <Plus className="w-4 h-4" />
            Nuevo Caso
          </Button>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
          <Input
            placeholder="Buscar por N° caso, tema o imputado..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value as CaseStatus | "all")}
          className="h-9 rounded-md border border-input bg-card px-3 py-1 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
        >
          <option value="all">Todos los estados</option>
          {(Object.keys(STATUS_LABELS) as CaseStatus[]).map((s) => (
            <option key={s} value={s}>
              {STATUS_LABELS[s]}
            </option>
          ))}
        </select>
        <select
          value={filterType}
          onChange={(e) => setFilterType(e.target.value as CaseType | "all")}
          className="h-9 rounded-md border border-input bg-card px-3 py-1 text-sm text-foreground focus:outline-none focus:ring-1 focus:ring-ring"
        >
          <option value="all">Todos los tipos</option>
          <option value="investigacion_sumaria">Investigación Sumaria</option>
          <option value="sumario_administrativo">Sumario Administrativo</option>
        </select>
      </div>

      {/* Cases grid */}
      {filtered.length === 0 ? (
        <div className="text-center py-16">
          <FolderOpen className="w-10 h-10 text-muted-foreground/40 mx-auto mb-3" />
          <p className="text-sm text-muted-foreground">No se encontraron casos</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-3">
          {filtered.map((c) => {
            const pct = Math.min((c.daysElapsed / c.maxDays) * 100, 100);
            const isOverdue = c.daysElapsed > c.maxDays && c.status !== "cerrado";
            const isUrgent =
              !isOverdue &&
              c.daysElapsed / c.maxDays > 0.8 &&
              c.status !== "cerrado";

            return (
              <button
                key={c.id}
                onClick={() => {
                  setSelectedCase(c.id);
                  setActiveView("caso_detalle");
                }}
                className={cn(
                  "w-full text-left bg-card border rounded-xl p-5 hover:shadow-md transition-all hover:border-accent/30",
                  isOverdue
                    ? "border-orange-300 bg-orange-50/40"
                    : isUrgent
                    ? "border-amber-200"
                    : "border-border"
                )}
              >
                <div className="flex items-start justify-between gap-4 mb-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1.5">
                      <span className="text-xs font-mono font-medium text-muted-foreground">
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
                      <span
                        className={cn(
                          "text-[10px] px-2 py-0.5 rounded font-medium",
                          c.type === "sumario_administrativo"
                            ? "bg-primary/10 text-primary"
                            : "bg-accent/10 text-accent"
                        )}
                      >
                        {TYPE_LABELS[c.type]}
                      </span>
                    </div>
                    <h3 className="text-sm font-semibold text-foreground leading-snug text-balance">
                      {c.subject}
                    </h3>
                    <p className="text-xs text-muted-foreground mt-1">
                      Imputado:{" "}
                      <span className="text-foreground font-medium">{c.accused}</span>{" "}
                      — {c.accusedDepartment}
                    </p>
                    {(c.director || c.fiscal || c.actuario) && (
                      <div className="flex flex-wrap gap-x-4 mt-1">
                        {c.director && (
                          <p className="text-[11px] text-muted-foreground">
                            Dir.:{" "}
                            <span className="text-foreground/80 font-medium">{c.director.name}</span>
                          </p>
                        )}
                        {c.fiscal && (
                          <p className="text-[11px] text-muted-foreground">
                            Fiscal:{" "}
                            <span className="text-foreground/80 font-medium">{c.fiscal.name}</span>
                          </p>
                        )}
                        {c.actuario && (
                          <p className="text-[11px] text-muted-foreground">
                            Actuario:{" "}
                            <span className="text-foreground/80 font-medium">{c.actuario.name}</span>
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                  <div className="flex-shrink-0 text-right">
                    {isOverdue && (
                      <div className="flex items-center gap-1 text-orange-600 mb-1">
                        <AlertTriangle className="w-3 h-3" />
                        <span className="text-[10px] font-bold">VENCIDO</span>
                      </div>
                    )}
                    <p className="text-xs text-muted-foreground">
                      {c.documents.length} doc.
                    </p>
                  </div>
                </div>

                {c.status !== "cerrado" && (
                  <div className="flex items-center gap-3">
                    <div className="flex-1 h-1.5 bg-secondary rounded-full overflow-hidden">
                      <div
                        className={cn(
                          "h-full rounded-full transition-all",
                          isOverdue
                            ? "bg-orange-500"
                            : isUrgent
                            ? "bg-amber-500"
                            : "bg-accent"
                        )}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <div className="flex items-center gap-1 flex-shrink-0">
                      <Clock className="w-3 h-3 text-muted-foreground" />
                      <span
                        className={cn(
                          "text-[11px]",
                          isOverdue ? "text-orange-600 font-semibold" : "text-muted-foreground"
                        )}
                      >
                        {c.daysElapsed}/{c.maxDays} días hábiles
                      </span>
                    </div>
                  </div>
                )}
                {c.status === "cerrado" && c.closedAt && (
                  <p className="text-[11px] text-muted-foreground mt-1">
                    Cerrado: {new Date(c.closedAt).toLocaleDateString("es-CL")}
                  </p>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}