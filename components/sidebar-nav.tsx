"use client";
import {
  LayoutDashboard,
  FolderOpen,
  Bell,
  FileText,
  Users,
  Settings,
  LogOut,
  Shield,
  ChevronRight,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAppStore, Notification } from "@/lib/store";
import { ROLE_LABELS } from "@/lib/data";
import { Badge } from "@/components/ui/badge";

interface SidebarNavProps {
  onLogout: () => void;
}

function getNavItems(role: string) {
  const dashboard = { id: "dashboard", label: "Panel Principal", icon: LayoutDashboard };
  const casos = { id: "casos", label: "Casos", icon: FolderOpen };
  const misCasos = { id: "casos", label: "Mis Casos", icon: FolderOpen };
  const notificaciones = { id: "notificaciones", label: "Notificaciones", icon: Bell };
  const documentos = { id: "documentos", label: "Documentos", icon: FileText };
  const personal = { id: "personal", label: "Personal", icon: Users };

  if (role === "juridica" || role === "direccion") {
    return [dashboard, casos, notificaciones, documentos, personal];
  }
  if (role === "fiscal") {
    return [dashboard, misCasos, notificaciones, documentos];
  }
  if (role === "actuario") {
    return [dashboard, misCasos, notificaciones];
  }
  if (role === "administrativo") {
    return [dashboard, casos, notificaciones];
  }
  return [dashboard, notificaciones];
}

export function SidebarNav({ onLogout }: SidebarNavProps) {
  const { currentUser, activeView, setActiveView, notifications } = useAppStore();
  const navItems = getNavItems(currentUser?.role ?? "");
  const unreadCount = notifications.filter(
    (n: Notification) => !n.read && n.userId === currentUser?.id
  ).length;

  return (
    <aside className="w-60 min-h-screen bg-sidebar flex flex-col border-r border-sidebar-border">
      {/* Logo */}
      <div className="px-5 py-5 border-b border-sidebar-border">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-accent flex items-center justify-center flex-shrink-0">
            <Shield className="w-4 h-4 text-primary-foreground" />
          </div>
          <div>
            <p className="text-sm font-bold text-sidebar-foreground leading-none">SumarIA</p>
            <p className="text-[10px] text-sidebar-foreground/50 mt-0.5 leading-none">
              Procesos Disciplinarios
            </p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 flex flex-col gap-0.5">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveView(item.id)}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors w-full text-left relative",
                isActive
                  ? "bg-sidebar-primary text-primary-foreground font-medium"
                  : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-foreground"
              )}
            >
              <Icon className="w-4 h-4 flex-shrink-0" />
              <span className="flex-1">{item.label}</span>
              {item.id === "notificaciones" && unreadCount > 0 && (
                <span className="w-5 h-5 rounded-full bg-accent text-primary-foreground text-[10px] font-bold flex items-center justify-center">
                  {unreadCount}
                </span>
              )}
              {isActive && <ChevronRight className="w-3.5 h-3.5 opacity-60" />}
            </button>
          );
        })}
      </nav>

      {/* Footer */}
      <div className="px-3 pb-4 flex flex-col gap-1 border-t border-sidebar-border pt-4">
        <div className="px-3 py-2.5 rounded-lg bg-sidebar-accent mb-1">
          <p className="text-xs font-medium text-sidebar-foreground truncate">{currentUser?.name}</p>
          <p className="text-[10px] text-sidebar-foreground/50 mt-0.5">
            {currentUser ? ROLE_LABELS[currentUser.role] : null}
          </p>
        </div>
        <button
          onClick={() => setActiveView("configuracion")}
          className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-sidebar-foreground/60 hover:bg-sidebar-accent hover:text-sidebar-foreground transition-colors"
        >
          <Settings className="w-4 h-4" />
          <span>Configuración</span>
        </button>
        <button
          onClick={onLogout}
          className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm text-sidebar-foreground/60 hover:bg-red-900/30 hover:text-red-300 transition-colors"
        >
          <LogOut className="w-4 h-4" />
          <span>Cerrar sesión</span>
        </button>
      </div>
    </aside>
  );
}
