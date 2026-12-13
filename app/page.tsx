"use client";
import { useEffect, useState } from "react";
import { LoginPage } from "@/components/login-page";
import { SidebarNav } from "@/components/sidebar-nav";
import { DashboardView } from "@/components/dashboard-view";
import { CasesView } from "@/components/cases-view";
import { CaseDetailView } from "@/components/case-detail-view";
import { NotificationsView } from "@/components/notifications-view";
import { DocumentsView } from "@/components/documents-view";
import { PersonnelView } from "@/components/personnel-view";
import { NewCaseView } from "@/components/new-case-view";
import { useAppStore } from "@/lib/store";

function AppShell() {
  const { activeView, fetchCases, setCurrentUser } = useAppStore();
  const [loggedIn, setLoggedIn] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);

  const handleLogin = async () => {
    setLoggedIn(true);
    await fetchCases();
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setLoggedIn(false);
  };

  // Si ya hay una sesión válida (cookie httpOnly), retomarla al recargar
  useEffect(() => {
    fetch("/api/auth/me")
      .then((res) => (res.ok ? res.json() : null))
      .then(async (data) => {
        if (data?.user) {
          setCurrentUser(data.user);
          await handleLogin();
        }
      })
      .finally(() => setCheckingSession(false));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (checkingSession) return null;

  if (!loggedIn) {
    return <LoginPage onLogin={handleLogin} />;
  }

  const renderView = () => {
    switch (activeView) {
      case "dashboard":
        return <DashboardView />;
      case "casos":
        return <CasesView />;
      case "caso_detalle":
        return <CaseDetailView />;
      case "notificaciones":
        return <NotificationsView />;
      case "documentos":
        return <DocumentsView />;
      case "personal":
        return <PersonnelView />;
      case "nuevo_caso":
        return <NewCaseView />;
      default:
        return <DashboardView />;
    }
  };

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      <SidebarNav onLogout={handleLogout} />
      <main className="flex-1 overflow-auto">{renderView()}</main>
    </div>
  );
}

export default function Page() {
  return <AppShell />;
}