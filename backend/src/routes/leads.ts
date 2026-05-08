import { Router } from "express";
import { z } from "zod";
import { db } from "../db/client.js";
import { HttpError } from "../middleware/errorHandler.js";
import { getLeadById, listLeads } from "../services/leadService.js";
import { LEAD_STATUSES, type LeadStatus } from "../types.js";

const leadStatusEnum = z.enum(LEAD_STATUSES);

const createLeadSchema = z.object({
  name: z.string().trim().min(1),
  company: z.string().trim().optional().nullable(),
  phone: z.string().trim().optional().nullable(),
  status: leadStatusEnum.optional(),
});

const discussionSchema = z.object({
  note: z.string().trim().min(1),
  followUpAt: z.string().datetime().optional().nullable(),
});

const patchLeadSchema = z.object({
  status: leadStatusEnum.optional(),
  followUpAt: z.string().datetime().optional().nullable(),
});

const router = Router();

router.get("/", (req, res) => {
  const statusParam = req.query.status;
  const searchParam = req.query.search;

  if (statusParam && !LEAD_STATUSES.includes(String(statusParam) as LeadStatus)) {
    throw new HttpError(400, "Invalid status filter.");
  }

  const leads = listLeads(
    statusParam ? (String(statusParam) as LeadStatus) : undefined,
    searchParam ? String(searchParam) : undefined,
  );

  res.status(200).json({ leads });
});

router.post("/", (req, res) => {
  const parsed = createLeadSchema.safeParse(req.body);
  if (!parsed.success) {
    throw new HttpError(400, "Invalid lead payload.");
  }

  const lead = parsed.data;
  const status = lead.status ?? "New";
  const company = lead.company?.trim() ? lead.company.trim() : null;
  const phone = lead.phone?.trim() ? lead.phone.trim() : null;

  const insertResult = db
    .prepare(
      `
      INSERT INTO leads (name, company, phone, status)
      VALUES (?, ?, ?, ?)
      `,
    )
    .run(lead.name.trim(), company, phone, status);

  const created = getLeadById(Number(insertResult.lastInsertRowid));
  res.status(201).json(created);
});

router.get("/:id", (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    throw new HttpError(400, "Lead id must be a number.");
  }
  const detail = getLeadById(id);
  res.status(200).json(detail);
});

router.patch("/:id", (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    throw new HttpError(400, "Lead id must be a number.");
  }

  const parsed = patchLeadSchema.safeParse(req.body);
  if (!parsed.success || (parsed.data.status === undefined && parsed.data.followUpAt === undefined)) {
    throw new HttpError(400, "Invalid lead update payload.");
  }

  const existing = db.prepare("SELECT id FROM leads WHERE id = ?").get(id) as
    | { id: number }
    | undefined;
  if (!existing) {
    throw new HttpError(404, "Lead not found.");
  }

  const fields: string[] = [];
  const values: unknown[] = [];

  if (parsed.data.status !== undefined) {
    fields.push("status = ?");
    values.push(parsed.data.status);
  }
  if (parsed.data.followUpAt !== undefined) {
    fields.push("follow_up_at = ?");
    values.push(parsed.data.followUpAt);
  }

  fields.push("updated_at = datetime('now')");

  db.prepare(`UPDATE leads SET ${fields.join(", ")} WHERE id = ?`).run(...values, id);
  const updated = getLeadById(id);
  res.status(200).json(updated);
});

router.post("/:id/discussions", (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    throw new HttpError(400, "Lead id must be a number.");
  }

  const parsed = discussionSchema.safeParse(req.body);
  if (!parsed.success) {
    throw new HttpError(400, "Invalid discussion payload.");
  }

  const existing = db.prepare("SELECT id FROM leads WHERE id = ?").get(id) as
    | { id: number }
    | undefined;
  if (!existing) {
    throw new HttpError(404, "Lead not found.");
  }

  const followUpAt = parsed.data.followUpAt ?? null;

  db.prepare(
    `
    INSERT INTO discussions (lead_id, note, follow_up_at)
    VALUES (?, ?, ?)
    `,
  ).run(id, parsed.data.note, followUpAt);

  db.prepare(
    `
    UPDATE leads
    SET follow_up_at = COALESCE(?, follow_up_at), updated_at = datetime('now')
    WHERE id = ?
    `,
  ).run(followUpAt, id);

  const detail = getLeadById(id);
  res.status(201).json(detail);
});

export const leadsRouter = router;
