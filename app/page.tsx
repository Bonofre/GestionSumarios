"use client";
import { useState } from "react";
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
  const { activeView, fetchCases } = useAppStore();
  const [loggedIn, setLoggedIn] = useState(false);

  const handleLogin = async () => {
    setLoggedIn(true);
    await fetchCases();
  };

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
      <SidebarNav onLogout={() => setLoggedIn(false)} />
      <main className="flex-1 overflow-auto">{renderView()}</main>
    </div>
  );
}

export default function Page() {
  return <AppShell />;
}