export const LEAD_STATUSES = [
  "New",
  "Contacted",
  "Qualified",
  "Proposal Sent",
  "Won",
  "Lost",
] as const;

export type LeadStatus = (typeof LEAD_STATUSES)[number];

export interface LeadListItem {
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
  createdAt: string;
  followUpAt: string | null;
}

export interface LeadDetail {
  lead: LeadListItem;
  discussions: Discussion[];
}
