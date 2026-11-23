"use client";
import { useState, useEffect, useRef } from "react";
import { Search, User, ChevronDown, X } from "lucide-react";
import { cn } from "@/lib/utils";

interface DBUser {
  id: string;
  name: string;
  rut: string;
  department: string;
  role: string;
  estamento?: string | null;
  email: string;
}

interface UserSelectorProps {
  label: string;
  placeholder?: string;
  onSelect: (user: DBUser | null) => void;
  selectedUser?: DBUser | null;
  filterRole?: string;
}

export function UserSelector({
  label,
  placeholder = "Buscar funcionario...",
  onSelect,
  selectedUser,
  filterRole,
}: UserSelectorProps) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [users, setUsers] = useState<DBUser[]>([]);
  const [loading, setLoading] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    if (!open) return;
    setLoading(true);
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (filterRole) params.set("role", filterRole);

    const timer = setTimeout(() => {
      fetch(`/api/users?${params}`)
        .then((r) => r.json())
        .then((data) => setUsers(data.users ?? []))
        .finally(() => setLoading(false));
    }, 200);

    return () => clearTimeout(timer);
  }, [open, search, filterRole]);

  const handleSelect = (user: DBUser) => {
    onSelect(user);
    setOpen(false);
    setSearch("");
  };

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onSelect(null);
    setSearch("");
  };

  return (
    <div ref={ref} className="flex flex-col gap-1.5 relative">
      <label className="text-sm font-medium text-foreground">{label}</label>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={cn(
          "flex items-center justify-between gap-2 w-full rounded-md border bg-background px-3 py-2 text-sm transition-colors",
          open ? "border-ring ring-1 ring-ring" : "border-input hover:border-ring/50"
        )}
      >
        {selectedUser ? (
          <div className="flex items-center gap-2 flex-1 min-w-0 text-left">
            <User className="w-4 h-4 text-muted-foreground flex-shrink-0" />
            <div className="min-w-0">
              <p className="text-sm font-medium truncate">{selectedUser.name}</p>
              <p className="text-xs text-muted-foreground truncate">
                {selectedUser.email} · {selectedUser.rut} · {selectedUser.department}
              </p>
            </div>
          </div>
        ) : (
          <span className="text-muted-foreground">{placeholder}</span>
        )}
        <div className="flex items-center gap-1 flex-shrink-0">
          {selectedUser && (
            <span
              role="button"
              onClick={handleClear}
              className="text-muted-foreground hover:text-foreground"
            >
              <X className="w-3.5 h-3.5" />
            </span>
          )}
          <ChevronDown className={cn("w-4 h-4 text-muted-foreground transition-transform", open && "rotate-180")} />
        </div>
      </button>

      {open && (
        <div className="absolute top-full left-0 right-0 mt-1 bg-card border border-border rounded-xl shadow-lg z-50 overflow-hidden">
          <div className="p-2 border-b border-border">
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
              <input
                autoFocus
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Nombre, RUT o departamento..."
                className="w-full pl-8 pr-3 py-1.5 text-sm bg-background border border-input rounded-lg focus:outline-none focus:ring-1 focus:ring-ring"
              />
            </div>
          </div>

          <div className="max-h-56 overflow-y-auto">
            {loading ? (
              <div className="py-6 text-center text-xs text-muted-foreground">Cargando...</div>
            ) : users.length === 0 ? (
              <div className="py-6 text-center text-xs text-muted-foreground">
                No se encontraron funcionarios
              </div>
            ) : (
              users.map((user) => (
                <button
                  key={user.id}
                  type="button"
                  onClick={() => handleSelect(user)}
                  className={cn(
                    "w-full flex items-center gap-3 px-3 py-2.5 text-left hover:bg-accent/10 transition-colors",
                    selectedUser?.id === user.id && "bg-accent/10"
                  )}
                >
                  <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center flex-shrink-0">
                    <User className="w-4 h-4 text-muted-foreground" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-foreground truncate">{user.name}</p>
                    <p className="text-xs text-muted-foreground truncate">{user.email}</p>
                    <p className="text-xs text-muted-foreground truncate">
                      {user.rut} · {user.department}
                    </p>
                  </div>
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
