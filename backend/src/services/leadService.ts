import { db } from "../db/client.js";
import { HttpError } from "../middleware/errorHandler.js";
import type { Discussion, LeadDetail, LeadListItem, LeadStatus } from "../types.js";

function mapLeadRow(row: Record<string, unknown>): LeadListItem {
  return {
    id: Number(row.id),
    name: String(row.name),
    company: (row.company as string | null) ?? null,
    phone: (row.phone as string | null) ?? null,
    status: row.status as LeadStatus,
    followUpAt: (row.follow_up_at as string | null) ?? null,
    updatedAt: String(row.updated_at),
    createdAt: String(row.created_at),
    lastNote: (row.last_note as string | null) ?? null,
    lastDiscussionAt: (row.last_discussion_at as string | null) ?? null,
  };
}

function mapDiscussionRow(row: Record<string, unknown>): Discussion {
  return {
    id: Number(row.id),
    leadId: Number(row.lead_id),
    note: String(row.note),
    followUpAt: (row.follow_up_at as string | null) ?? null,
    createdAt: String(row.created_at),
  };
}

export function listLeads(status?: LeadStatus, search?: string): LeadListItem[] {
  const where: string[] = [];
  const params: unknown[] = [];

  if (status) {
    where.push("l.status = ?");
    params.push(status);
  }

  if (search) {
    where.push("LOWER(l.name) LIKE ?");
    params.push(`%${search.toLowerCase()}%`);
  }

  const whereClause = where.length > 0 ? `WHERE ${where.join(" AND ")}` : "";
  const rows = db
    .prepare(
      `
      SELECT
        l.*,
        d.note AS last_note,
        d.created_at AS last_discussion_at
      FROM leads l
      LEFT JOIN discussions d
        ON d.id = (
          SELECT d2.id
          FROM discussions d2
          WHERE d2.lead_id = l.id
          ORDER BY datetime(d2.created_at) DESC
          LIMIT 1
        )
      ${whereClause}
      ORDER BY datetime(l.updated_at) DESC, l.id DESC
      `,
    )
    .all(...params) as Record<string, unknown>[];

  return rows.map(mapLeadRow);
}

export function getLeadById(id: number): LeadDetail {
  const lead = db
    .prepare(
      `
      SELECT
        l.*,
        d.note AS last_note,
        d.created_at AS last_discussion_at
      FROM leads l
      LEFT JOIN discussions d
        ON d.id = (
          SELECT d2.id
          FROM discussions d2
          WHERE d2.lead_id = l.id
          ORDER BY datetime(d2.created_at) DESC
          LIMIT 1
        )
      WHERE l.id = ?
      `,
    )
    .get(id) as Record<string, unknown> | undefined;

  if (!lead) {
    throw new HttpError(404, "Lead not found.");
  }

  const discussions = db
    .prepare(
      `
      SELECT * FROM discussions
      WHERE lead_id = ?
      ORDER BY datetime(created_at) DESC, id DESC
      `,
    )
    .all(id) as Record<string, unknown>[];

  return {
    lead: mapLeadRow(lead),
    discussions: discussions.map(mapDiscussionRow),
  };
}
