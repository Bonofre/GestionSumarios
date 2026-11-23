"use client";
import { create } from "zustand";

export type Role = "juridica" | "direccion" | "administrativo" | "funcionario" | "fiscal" | "actuario";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  estamento?: string | null;
  department: string;
  rut: string;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  caseId?: string;
  createdAt: string;
  read: boolean;
  type: "assignment" | "deadline" | "action_required" | "info";
}

export interface Document {
  id: string;
  caseId: string;
  type: string;
  title: string;
  number: string;
  createdAt: string;
  createdById: string;
  createdBy?: { id: string; name: string };
  status: "borrador" | "emitido" | "firmado" | "notificado";
  content?: string;
  fileUrl?: string;
  dueDate?: string;
  respondedAt?: string;
  recipientName?: string | null;
  recipientRut?: string | null;
  recipientDepartment?: string | null;
  recipientType?: string | null;
}

export interface TimelineEvent {
  id: string;
  caseId: string;
  date: string;
  title: string;
  description: string;
  type: "document" | "action" | "notification" | "deadline" | "status_change";
  actorId: string;
  actor?: { id: string; name: string };
  documentId?: string;
}

export interface CaseMember {
  id: string;
  userId: string;
  caseId: string;
  role: "fiscal" | "actuario";
  assignedAt: string;
  status: "pendiente" | "aceptado" | "excusado";
  user?: User;
}

export interface Case {
  id: string;
  number: string;
  institution: string;
  type: "investigacion_sumaria" | "sumario_administrativo";
  status: string;
  subject: string;
  description: string;
  accused: string;
  accusedRut: string;
  accusedDepartment: string;
  createdAt: string;
  updatedAt: string;
  openedAt?: string;
  closedAt?: string;
  daysElapsed: number;
  maxDays: number;
  documents: Document[];
  timeline: TimelineEvent[];
  members: CaseMember[];
  fiscalId?: string | null;
  fiscal?: User | null;
  actuarioId?: string | null;
  actuario?: User | null;
  directorId?: string | null;
  director?: User | null;
  notes?: string | null;
}

interface AppState {
  currentUser: User | null;
  cases: Case[];
  users: User[];
  selectedCaseId: string | null;
  activeView: string;
  notifications: Notification[];
  loadingCases: boolean;
  loadingUsers: boolean;

  setCurrentUser: (user: User) => void;
  setSelectedCase: (id: string | null) => void;
  setActiveView: (view: string) => void;
  updateCase: (updatedCase: Case) => void;
  addNotification: (notification: Notification) => void;
  markNotificationRead: (id: string) => void;

  // API actions
  fetchCases: () => Promise<void>;
  fetchUsers: (params?: { role?: string; estamento?: string; search?: string }) => Promise<User[]>;
  authorizeAndAssignFiscal: (caseId: string, fiscalId: string) => Promise<void>;
  rejectCase: (caseId: string, reason: string) => Promise<void>;
  resubmitCase: (caseId: string) => Promise<void>;
  createDocument: (caseId: string, data: {
    type: string;
    title: string;
    content?: string;
    fileUrl?: string;
    status: "borrador" | "emitido";
    recipientName?: string;
    recipientRut?: string;
    recipientDepartment?: string;
    recipientType?: string;
    dueDate?: string;
  }) => Promise<Document | null>;
  registrarRespuestaImputado: (caseId: string, docId: string, type: "acuse" | "plazo_vencido") => Promise<void>;
  createCase: (data: {
    type: string;
    subject: string;
    description: string;
    accused: string;
    accusedRut: string;
    accusedDepartment: string;
  }) => Promise<Case | null>;
  acuseRecibo: (caseId: string) => Promise<void>;
  assignFiscal: (caseId: string, fiscalId: string) => Promise<void>;
  assignActuario: (caseId: string, actuarioId: string) => Promise<void>;
  assignDirector: (caseId: string, directorId: string) => Promise<void>;
}

export const useAppStore = create<AppState>((set, get) => ({
  currentUser: null,
  cases: [],
  users: [],
  selectedCaseId: null,
  activeView: "dashboard",
  notifications: [],
  loadingCases: false,
  loadingUsers: false,

  setCurrentUser: (user) => set({ currentUser: user }),
  setSelectedCase: (id) => set({ selectedCaseId: id }),
  setActiveView: (view) => set({ activeView: view }),

  updateCase: (updatedCase) =>
    set((state) => ({
      cases: state.cases.map((c) => (c.id === updatedCase.id ? updatedCase : c)),
    })),

  addNotification: (notification) =>
    set((state) => ({
      notifications: [notification, ...state.notifications],
    })),

  markNotificationRead: (id) =>
    set((state) => ({
      notifications: state.notifications.map((n) =>
        n.id === id ? { ...n, read: true } : n
      ),
    })),

  fetchCases: async () => {
    const { currentUser } = get();
    if (!currentUser) return;

    set({ loadingCases: true });
    try {
      const params = new URLSearchParams({
        userId: currentUser.id,
        role: currentUser.role,
      });
      const res = await fetch(`/api/cases?${params}`);
      const data = await res.json();
      if (res.ok) {
        set({ cases: data.cases });
      }
    } catch (error) {
      console.error("Error fetching cases:", error);
    } finally {
      set({ loadingCases: false });
    }
  },

  fetchUsers: async (params = {}) => {
    set({ loadingUsers: true });
    try {
      const searchParams = new URLSearchParams();
      if (params.role) searchParams.set("role", params.role);
      if (params.estamento) searchParams.set("estamento", params.estamento);
      if (params.search) searchParams.set("search", params.search);

      const res = await fetch(`/api/users?${searchParams}`);
      const data = await res.json();
      if (res.ok) {
        set({ users: data.users });
        return data.users;
      }
      return [];
    } catch (error) {
      console.error("Error fetching users:", error);
      return [];
    } finally {
      set({ loadingUsers: false });
    }
  },

  authorizeAndAssignFiscal: async (caseId: string, fiscalId: string) => {
    const { currentUser, fetchCases } = get();
    if (!currentUser) return;

    // Paso 1: director se asigna a sí mismo y autoriza
    await fetch(`/api/cases/${caseId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ directorId: currentUser.id, status: 'asignado_director' }),
    });

    // Paso 2: asignar fiscal
    await fetch(`/api/cases/${caseId}/assign-fiscal`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fiscalId, actorId: currentUser.id }),
    });

    await fetchCases();
  },

  rejectCase: async (caseId: string, reason: string) => {
    const { currentUser, fetchCases } = get();
    if (!currentUser) return;

    await fetch(`/api/cases/${caseId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'requiere_modificacion', notes: reason }),
    });

    // Registrar en timeline
    await fetch(`/api/cases/${caseId}/timeline`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        actorId: currentUser.id,
        title: 'Caso rechazado por Dirección',
        description: reason,
        type: 'status_change',
      }),
    });

    await fetchCases();
  },

  resubmitCase: async (caseId: string) => {
    const { currentUser, fetchCases } = get();
    if (!currentUser) return;

    await fetch(`/api/cases/${caseId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: 'ingresado', notes: null }),
    });

    await fetchCases();
  },

  createDocument: async (caseId, data) => {
    const { currentUser, fetchCases } = get();
    if (!currentUser) return null;

    try {
      const res = await fetch(`/api/cases/${caseId}/documents`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, createdById: currentUser.id }),
      });
      const json = await res.json();
      if (res.ok) {
        await fetchCases();
        return json.document;
      }
      return null;
    } catch (error) {
      console.error('Error creating document:', error);
      return null;
    }
  },

  createCase: async (data) => {
    const { currentUser, fetchCases } = get();
    if (!currentUser) return null;

    try {
      const res = await fetch('/api/cases', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, createdById: currentUser.id }),
      });
      const json = await res.json();
      if (res.ok) {
        await fetchCases();
        return json.case;
      }
      return null;
    } catch (error) {
      console.error('Error creating case:', error);
      return null;
    }
  },

  registrarRespuestaImputado: async (caseId, docId, type) => {
    const { currentUser, fetchCases } = get();
    if (!currentUser) return;

    await fetch(`/api/cases/${caseId}/documents/${docId}/respuesta-imputado`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type, actorId: currentUser.id }),
    });

    await fetchCases();
  },

  acuseRecibo: async (caseId) => {
    const { currentUser, fetchCases } = get();
    if (!currentUser) return;

    await fetch(`/api/cases/${caseId}/acuse-recibo`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fiscalId: currentUser.id }),
    });

    await fetchCases();
  },

  assignFiscal: async (caseId, fiscalId) => {
    const { currentUser, fetchCases } = get();
    if (!currentUser) return;

    const res = await fetch(`/api/cases/${caseId}/assign-fiscal`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fiscalId, actorId: currentUser.id }),
    });

    if (res.ok) {
      await fetchCases();
    }
  },

  assignActuario: async (caseId, actuarioId) => {
    const { currentUser, fetchCases } = get();
    if (!currentUser) return;

    const res = await fetch(`/api/cases/${caseId}/assign-actuario`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ actuarioId, fiscalId: currentUser.id }),
    });

    if (res.ok) {
      await fetchCases();
    }
  },

  assignDirector: async (caseId, directorId) => {
    const { currentUser, fetchCases } = get();
    if (!currentUser) return;

    const res = await fetch(`/api/cases/${caseId}/assign-director`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ directorId, actorId: currentUser.id }),
    });

    if (res.ok) {
      await fetchCases();
    }
  },
}));