export enum AgentType {
  ORCHESTRATOR = 'ORCHESTRATOR',
  REGISTRATION = 'REGISTRATION',
  APPOINTMENTS = 'APPOINTMENTS',
  EMR = 'EMR',
  BILLING = 'BILLING'
}

export interface Message {
  id: string;
  role: 'user' | 'model' | 'system';
  content: string;
  agent?: AgentType;
  timestamp: Date;
  metadata?: {
    isBiometricSuccess?: boolean;
    isDocumentGenerated?: boolean;
    documentType?: string;
  };
}

export interface SystemMetric {
  name: string;
  value: string | number;
  status: 'healthy' | 'warning' | 'critical';
  trend?: 'up' | 'down' | 'stable';
}

export interface Prescription {
  name: string;
  dosage: string;
  instructions: string;
  price: number;
}

export interface MedicalRecord {
  bloodPressure: string;
  temperature: string;
  diagnosis: string;
  doctorName: string;
  notes: string;
  prescriptions: Prescription[];
  lastVisit: Date;
}

export interface BillingItem {
  description: string;
  amount: number;
}

export interface BillingInfo {
  invoiceId: string;
  status: 'LUNAS' | 'BELUM LUNAS';
  items: BillingItem[];
  total: number;
}

export interface PatientDetails {
  nik: string;
  firstName: string;
  lastName: string;
  dob: string;
  gender: string;
  registeredAt: Date;
  // New Dynamic Fields
  medicalRecord?: MedicalRecord;
  billing?: BillingInfo;
}

export interface Doctor {
  id: string;
  name: string;
  specialty: string;
  available: boolean;
  slots: number;
}