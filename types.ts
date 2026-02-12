
export enum Severity {
  LOW = 'Low',
  MEDIUM = 'Medium',
  HIGH = 'High'
}

export interface Complaint {
  id: string;
  timestamp: string;
  category: string;
  summary: string;
  studentName?: string;
  studentClass?: string;
  severity: Severity;
  suggestedAction: string;
}

export interface Message {
  role: 'user' | 'model';
  text: string;
  isComplaintDetected?: boolean;
}

export interface EmailConfig {
  serviceId: string;
  templateId: string;
  publicKey: string;
}

export interface SchoolKnowledge {
  content: string;
  updatedAt: string;
  sourceUrl?: string;
  emailConfig?: EmailConfig;
}

export type View = 'parent' | 'inquiry' | 'settings';
