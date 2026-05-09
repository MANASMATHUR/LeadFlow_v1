export const LEAD_STATUSES = [
  "New",
  "Contacted",
  "Qualified",
  "Proposal Sent",
  "Won",
  "Lost",
] as const;

export type LeadStatus = (typeof LEAD_STATUSES)[number];

export interface Lead {
  id: number;
  name: string;
  company: string | null;
  phone: string | null;
  status: LeadStatus;
  followUpAt: string | null;
  updatedAt: string;
  createdAt: string;
  lastNote: string | null;
  lastDiscussionAt: string | null;
}

export interface Discussion {
  id: number;
  leadId: number;
  note: string;
  followUpAt: string | null;
  createdAt: string;
}

export interface LeadDetailResponse {
  lead: Lead;
  discussions: Discussion[];
}

export interface AuthUser {
  id: number;
  email: string;
}
