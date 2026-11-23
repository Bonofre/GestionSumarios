export type Role = "juridica" | "direccion" | "administrativo" | "fiscal" | "actuario";

export type CaseType = "investigacion_sumaria" | "sumario_administrativo";

export type CaseStatus =
  | "ingresado"
  | "validado"
  | "requiere_modificacion"
  | "asignado_director"
  | "asignado_fiscal"
  | "acuse_recibo"
  | "excusa_pendiente"
  | "en_investigacion"
  | "cerrado";

export type DocumentType =
  | "acusacion"
  | "resolucion_apertura"
  | "notificacion_fiscal"
  | "acuse_recibo_fiscal"
  | "excusa_fiscal"
  | "notificacion_actuario"
  | "citacion_testigo"
  | "notificacion_imputado"
  | "solicitud_documentacion_rrhh"
  | "declaracion"
  | "informe_fiscal"
  | "resolucion_cierre";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  department: string;
  rut: string;
}

export interface Document {
  id: string;
  caseId: string;
  type: DocumentType;
  title: string;
  number: string;
  createdAt: string;
  createdBy: string;
  status: "borrador" | "emitido" | "firmado" | "notificado";
  content?: string;
  fileUrl?: string;
  dueDate?: string;
  respondedAt?: string;
}

export interface TimelineEvent {
  id: string;
  caseId: string;
  date: string;
  title: string;
  description: string;
  type: "document" | "action" | "notification" | "deadline" | "status_change";
  actor: string;
  documentId?: string;
}

export interface CaseMember {
  userId: string;
  role: "fiscal" | "actuario";
  assignedAt: string;
  status: "pendiente" | "aceptado" | "excusado";
}

export interface Case {
  id: string;
  number: string;
  institution: string;
  type: CaseType;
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
  assignedFiscalId?: string;
  assignedActuarioId?: string;
  notes?: string;
}

// ---------- MOCK DATA ----------

export const CURRENT_USER: User = {
  id: "u1",
  name: "María González Soto",
  email: "m.gonzalez@municipalidad.cl",
  role: "administrativo",
  department: "Dirección de Administración",
  rut: "12.345.678-9",
};

export const USERS: User[] = [
  CURRENT_USER,
  {
    id: "u2",
    name: "Carlos Pérez Muñoz",
    email: "c.perez@municipalidad.cl",
    role: "juridica",
    department: "Unidad Jurídica",
    rut: "9.876.543-2",
  },
  {
    id: "u3",
    name: "Ana Rojas Vargas",
    email: "a.rojas@municipalidad.cl",
    role: "direccion",
    department: "Dirección",
    rut: "11.222.333-4",
  },
  {
    id: "u4",
    name: "Luis Martínez Ríos",
    email: "l.martinez@municipalidad.cl",
    role: "fiscal",
    department: "Unidad Jurídica",
    rut: "14.555.666-7",
  },
  {
    id: "u5",
    name: "Patricia Vega Sáez",
    email: "p.vega@municipalidad.cl",
    role: "fiscal",
    department: "Unidad Jurídica",
    rut: "16.888.999-0",
  },
  {
    id: "u6",
    name: "Roberto Silva Mora",
    email: "r.silva@municipalidad.cl",
    role: "actuario",
    department: "Administración",
    rut: "13.111.222-3",
  },
  {
    id: "u7",
    name: "Carmen López Díaz",
    email: "c.lopez@municipalidad.cl",
    role: "actuario",
    department: "Administración",
    rut: "15.444.555-6",
  },
];

export const CASES: Case[] = [
  {
    id: "c1",
    number: "IS-2024-001",
    institution: "Municipalidad de Santiago",
    type: "investigacion_sumaria",
    status: "en_investigacion",
    subject: "Irregularidades en adquisiciones de suministros",
    description:
      "Se investigan presuntas irregularidades en el proceso de adquisición de materiales de oficina durante el primer semestre 2024.",
    accused: "Juan Antonio Fuentes Bravo",
    accusedRut: "10.123.456-7",
    accusedDepartment: "Unidad de Abastecimiento",
    createdAt: "2024-10-01",
    updatedAt: "2024-10-28",
    openedAt: "2024-10-05",
    daysElapsed: 23,
    maxDays: 20,
    documents: [
      {
        id: "d1",
        caseId: "c1",
        type: "acusacion",
        title: "Informe de Irregularidades en Adquisiciones",
        number: "IS-2024-001 / FS 1",
        createdAt: "2024-10-01",
        createdBy: "Carlos Pérez Muñoz",
        status: "firmado",
      },
      {
        id: "d2",
        caseId: "c1",
        type: "resolucion_apertura",
        title: "Resolución de Apertura de Investigación Sumaria",
        number: "IS-2024-001 / FS 2",
        createdAt: "2024-10-05",
        createdBy: "Ana Rojas Vargas",
        status: "firmado",
      },
      {
        id: "d3",
        caseId: "c1",
        type: "notificacion_fiscal",
        title: "Notificación de Designación Fiscal",
        number: "IS-2024-001 / FS 3",
        createdAt: "2024-10-07",
        createdBy: "María González Soto",
        status: "notificado",
        dueDate: "2024-10-12",
        respondedAt: "2024-10-09",
      },
      {
        id: "d4",
        caseId: "c1",
        type: "acuse_recibo_fiscal",
        title: "Acuse de Recibo - Fiscal Designado",
        number: "IS-2024-001 / FS 4",
        createdAt: "2024-10-09",
        createdBy: "Luis Martínez Ríos",
        status: "firmado",
      },
    ],
    timeline: [
      {
        id: "t1",
        caseId: "c1",
        date: "2024-10-01",
        title: "Ingreso de denuncia",
        description: "Unidad Jurídica ingresa informe de irregularidades.",
        type: "document",
        actor: "Carlos Pérez Muñoz",
        documentId: "d1",
      },
      {
        id: "t2",
        caseId: "c1",
        date: "2024-10-05",
        title: "Validación por Dirección",
        description: "Director firma resolución de apertura de investigación sumaria.",
        type: "status_change",
        actor: "Ana Rojas Vargas",
        documentId: "d2",
      },
      {
        id: "t3",
        caseId: "c1",
        date: "2024-10-07",
        title: "Asignación de Fiscal",
        description: "Se designa a Luis Martínez Ríos como Fiscal del caso.",
        type: "notification",
        actor: "María González Soto",
        documentId: "d3",
      },
      {
        id: "t4",
        caseId: "c1",
        date: "2024-10-09",
        title: "Acuse de recibo del Fiscal",
        description: "Fiscal Luis Martínez Ríos acepta la designación.",
        type: "action",
        actor: "Luis Martínez Ríos",
        documentId: "d4",
      },
      {
        id: "t5",
        caseId: "c1",
        date: "2024-10-25",
        title: "Vencimiento de plazo",
        description: "Investigación Sumaria excede plazo de 20 días hábiles.",
        type: "deadline",
        actor: "Sistema",
      },
    ],
    members: [
      {
        userId: "u4",
        role: "fiscal",
        assignedAt: "2024-10-07",
        status: "aceptado",
      },
    ],
    assignedFiscalId: "u4",
    notes: "Caso urgente - requiere elevación a Sumario Administrativo por vencimiento de plazo.",
  },
  {
    id: "c2",
    number: "SA-2024-003",
    institution: "Municipalidad de Santiago",
    type: "sumario_administrativo",
    status: "asignado_fiscal",
    subject: "Abandono de funciones reiterado",
    description:
      "Funcionario registra 8 ausencias injustificadas durante el período agosto-septiembre 2024.",
    accused: "Pedro Ignacio Mora Castro",
    accusedRut: "17.654.321-0",
    accusedDepartment: "Departamento de Obras",
    createdAt: "2024-09-15",
    updatedAt: "2024-10-20",
    openedAt: "2024-09-20",
    daysElapsed: 30,
    maxDays: 60,
    documents: [
      {
        id: "d5",
        caseId: "c2",
        type: "acusacion",
        title: "Informe de Abandono de Funciones",
        number: "SA-2024-003 / FS 1",
        createdAt: "2024-09-15",
        createdBy: "Carlos Pérez Muñoz",
        status: "firmado",
      },
      {
        id: "d6",
        caseId: "c2",
        type: "resolucion_apertura",
        title: "Resolución de Apertura de Sumario Administrativo",
        number: "SA-2024-003 / FS 2",
        createdAt: "2024-09-20",
        createdBy: "Ana Rojas Vargas",
        status: "firmado",
      },
    ],
    timeline: [
      {
        id: "t6",
        caseId: "c2",
        date: "2024-09-15",
        title: "Ingreso de denuncia",
        description: "Unidad Jurídica ingresa informe de abandono de funciones.",
        type: "document",
        actor: "Carlos Pérez Muñoz",
        documentId: "d5",
      },
      {
        id: "t7",
        caseId: "c2",
        date: "2024-09-20",
        title: "Validación por Dirección",
        description: "Director firma resolución de apertura de sumario administrativo.",
        type: "status_change",
        actor: "Ana Rojas Vargas",
        documentId: "d6",
      },
    ],
    members: [
      {
        userId: "u5",
        role: "fiscal",
        assignedAt: "2024-10-01",
        status: "pendiente",
      },
    ],
    assignedFiscalId: "u5",
  },
  {
    id: "c3",
    number: "IS-2024-005",
    institution: "Municipalidad de Santiago",
    type: "investigacion_sumaria",
    status: "ingresado",
    subject: "Uso indebido de recursos institucionales",
    description:
      "Denuncia por presunto uso de vehículos institucionales para fines particulares.",
    accused: "Sandra Beatriz Núñez Pinto",
    accusedRut: "12.987.654-3",
    accusedDepartment: "Secretaría Municipal",
    createdAt: "2024-10-25",
    updatedAt: "2024-10-25",
    daysElapsed: 3,
    maxDays: 20,
    documents: [
      {
        id: "d7",
        caseId: "c3",
        type: "acusacion",
        title: "Denuncia por Uso Indebido de Recursos",
        number: "IS-2024-005 / FS 1",
        createdAt: "2024-10-25",
        createdBy: "Carlos Pérez Muñoz",
        status: "emitido",
      },
    ],
    timeline: [
      {
        id: "t8",
        caseId: "c3",
        date: "2024-10-25",
        title: "Ingreso de denuncia",
        description: "Unidad Jurídica ingresa denuncia. Pendiente validación por Dirección.",
        type: "document",
        actor: "Carlos Pérez Muñoz",
        documentId: "d7",
      },
    ],
    members: [],
  },
  {
    id: "c4",
    number: "SA-2024-001",
    institution: "Municipalidad de Santiago",
    type: "sumario_administrativo",
    status: "cerrado",
    subject: "Falsificación de documentos oficiales",
    description: "Funcionario falsificó certificados médicos para justificar ausencias.",
    accused: "Héctor Ramón Castillo Fuentes",
    accusedRut: "8.765.432-1",
    accusedDepartment: "Recursos Humanos",
    createdAt: "2024-06-01",
    updatedAt: "2024-09-30",
    openedAt: "2024-06-05",
    closedAt: "2024-09-28",
    daysElapsed: 82,
    maxDays: 60,
    documents: [],
    timeline: [],
    members: [],
  },
];

export const STATUS_LABELS: Record<string, string> = {
  ingresado: "Ingresado",
  validado: "Validado",
  requiere_modificacion: "Requiere Modificación",
  asignado_director: "Director Asignado",
  asignado_fiscal: "Fiscal Asignado",
  acuse_recibo: "Acuse de Recibo",
  excusa_pendiente: "Excusa Pendiente",
  en_investigacion: "En Investigación",
  cerrado: "Cerrado",
};

export const STATUS_COLORS: Record<string, string> = {
  ingresado: "bg-amber-100 text-amber-800",
  validado: "bg-blue-100 text-blue-800",
  requiere_modificacion: "bg-red-100 text-red-800",
  asignado_director: "bg-purple-100 text-purple-800",
  asignado_fiscal: "bg-indigo-100 text-indigo-800",
  acuse_recibo: "bg-cyan-100 text-cyan-800",
  excusa_pendiente: "bg-orange-100 text-orange-800",
  en_investigacion: "bg-emerald-100 text-emerald-800",
  cerrado: "bg-gray-100 text-gray-700",
};

export const TYPE_LABELS: Record<CaseType, string> = {
  investigacion_sumaria: "Investigación Sumaria",
  sumario_administrativo: "Sumario Administrativo",
};

export const ROLE_LABELS: Record<string, string> = {
  juridica: "Unidad Jurídica",
  direccion: "Dirección",
  administrativo: "Administrativo",
  fiscal: "Fiscal",
  actuario: "Actuario",
  funcionario: "Funcionario",
};

export const DOC_TYPE_LABELS: Record<string, string> = {
  acusacion: "Acusación / Denuncia",
  resolucion_apertura: "Resolución de Apertura",
  notificacion_fiscal: "Notificación al Fiscal",
  acuse_recibo_fiscal: "Acuse de Recibo (Fiscal)",
  excusa_fiscal: "Excusa del Fiscal",
  notificacion_actuario: "Notificación al Actuario",
  citacion_testigo: "Citación a Testigo / Declarante",
  notificacion_imputado: "Notificación al Imputado",
  solicitud_documentacion_rrhh: "Solicitud Documentación a RRHH",
  declaracion: "Declaración",
  informe_fiscal: "Informe del Fiscal",
  resolucion_cierre: "Resolución de Cierre",
};

// Tipos de documento que el fiscal puede usar durante la investigación
export const FISCAL_DOC_TYPES: DocumentType[] = [
  "citacion_testigo",
  "notificacion_imputado",
  "solicitud_documentacion_rrhh",
  "declaracion",
  "informe_fiscal",
];

// Destinatario automático por tipo de documento
export const DOC_RECIPIENT_TYPE: Record<string, "imputado" | "testigo" | "rrhh" | "otro" | null> = {
  notificacion_imputado: "imputado",
  citacion_testigo: "testigo",
  solicitud_documentacion_rrhh: "rrhh",
  notificacion_fiscal: "otro",
  notificacion_actuario: "otro",
};
