"use client";
import { User, Mail, Building } from "lucide-react";
import { useAppStore } from "@/lib/store";
import { ROLE_LABELS } from "@/lib/data";
import { cn } from "@/lib/utils";

const ROLE_COLORS: Record<string, string> = {
  juridica: "bg-blue-100 text-blue-800",
  direccion: "bg-primary/10 text-primary",
  administrativo: "bg-secondary text-foreground",
  fiscal: "bg-accent/10 text-accent",
  actuario: "bg-emerald-100 text-emerald-800",
};

export function PersonnelView() {
  const { users, cases } = useAppStore();

  const getUserCaseCount = (userId: string) =>
    cases.filter((c) => c.fiscalId === userId || c.actuarioId === userId).length;

  const grouped = users.reduce<Record<string, typeof users>>((acc, user) => {
    if (!acc[user.role]) acc[user.role] = [];
    acc[user.role].push(user);
    return acc;
  }, {});

  const roleOrder: (keyof typeof ROLE_LABELS)[] = [
    "juridica",
    "direccion",
    "administrativo",
    "fiscal",
    "actuario",
  ];

  return (
    <div className="p-6 flex flex-col gap-5">
      <div>
        <h1 className="text-xl font-bold text-foreground">Personal</h1>
        <p className="text-sm text-muted-foreground mt-0.5">
          Usuarios registrados en la plataforma
        </p>
      </div>

      {roleOrder.map((role) => {
        const roleUsers = grouped[role];
        if (!roleUsers?.length) return null;
        return (
          <div key={role}>
            <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide mb-3 flex items-center gap-2">
              <span className={cn("px-2 py-0.5 rounded text-[10px]", ROLE_COLORS[role])}>
                {ROLE_LABELS[role]}
              </span>
              <span className="text-muted-foreground/50">({roleUsers.length})</span>
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {roleUsers.map((u) => {
                const casesCount = getUserCaseCount(u.id);
                return (
                  <div
                    key={u.id}
                    className="bg-card border border-border rounded-xl p-4 flex items-start gap-3"
                  >
                    <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center flex-shrink-0">
                      <User className="w-4 h-4 text-muted-foreground" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-foreground truncate">{u.name}</p>
                      <p className="text-xs text-muted-foreground font-mono truncate">
                        {u.rut}
                      </p>
                      <div className="flex items-center gap-1 mt-1">
                        <Mail className="w-3 h-3 text-muted-foreground" />
                        <p className="text-[11px] text-muted-foreground truncate">{u.email}</p>
                      </div>
                      <div className="flex items-center gap-1 mt-0.5">
                        <Building className="w-3 h-3 text-muted-foreground" />
                        <p className="text-[11px] text-muted-foreground truncate">{u.department}</p>
                      </div>
                      {casesCount > 0 && (
                        <p className="text-[10px] text-accent mt-1.5 font-medium">
                          {casesCount} caso{casesCount !== 1 ? "s" : ""} asignado{casesCount !== 1 ? "s" : ""}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
