import bcrypt from "bcryptjs";
import type Database from "better-sqlite3";
import { db } from "../db/client.js";

export type SeedLead = {
  name: string;
  company: string;
  phone: string;
  status: string;
  followUpAt: string | null;
  discussions: Array<{ note: string; createdAt: string; followUpAt: string | null }>;
};

/** Same calendar day as `d`, at given local wall-clock time (server timezone). */
function atSameDay(d: Date, hour: number, minute: number): string {
  const x = new Date(d);
  x.setHours(hour, minute, 0, 0);
  return x.toISOString();
}

function baseSeedLeads(): SeedLead[] {
  const now = new Date();
  const today14 = atSameDay(now, 14, 0);
  const today1130 = atSameDay(now, 11, 30);

  return [
    {
      name: "Sarah Connor",
      company: "Acme Corp",
      phone: "555-0199",
      status: "Proposal Sent",
      followUpAt: today14,
      discussions: [
        {
          note: "Sent pricing tier PDF. Said she would review with her boss.",
          createdAt: daysAgoIso(now, 4),
          followUpAt: today14,
        },
        {
          note: "Initial discovery call. Team needs CRM for 60 reps.",
          createdAt: daysAgoIso(now, 9),
          followUpAt: null,
        },
      ],
    },
    {
      name: "Hank Scorpio",
      company: "Globex",
      phone: "555-0104",
      status: "New",
      followUpAt: today1130,
      discussions: [
        {
          note: "Inbound lead from website contact form.",
          createdAt: daysAgoIso(now, 1),
          followUpAt: today1130,
        },
      ],
    },
    {
      name: "Bill Lumbergh",
      company: "Initech",
      phone: "555-0123",
      status: "Contacted",
      followUpAt: daysAgoIso(now, 4),
      discussions: [
        {
          note: "Left voicemail with his assistant.",
          createdAt: daysAgoIso(now, 5),
          followUpAt: daysAgoIso(now, 4),
        },
      ],
    },
    {
      name: "Bruce Wayne",
      company: "Wayne Enterprises",
      phone: "555-0101",
      status: "Won",
      followUpAt: null,
      discussions: [
        {
          note: "Contract signed. Sending onboarding welcome package.",
          createdAt: daysAgoIso(now, 10),
          followUpAt: null,
        },
      ],
    },
    {
      name: "Diana Prince",
      company: "Themyscira Labs",
      phone: "555-0168",
      status: "Qualified",
      followUpAt: daysAgoIso(now, -2),
      discussions: [
        {
          note: "Great demo call. Asked for integration details.",
          createdAt: daysAgoIso(now, 4),
          followUpAt: daysAgoIso(now, -2),
        },
      ],
    },
  ];
}

function daysAgoIso(from: Date, days: number): string {
  const d = new Date(from);
  d.setDate(d.getDate() - days);
  return d.toISOString();
}

function insertLeadsInto(database: Database.Database, leads: SeedLead[]) {
  const insertLead = database.prepare(`
    INSERT INTO leads (name, company, phone, status, follow_up_at, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
  `);
  const insertDiscussion = database.prepare(`
    INSERT INTO discussions (lead_id, note, follow_up_at, created_at)
    VALUES (?, ?, ?, ?)
  `);

  for (const lead of leads) {
    const createdAt =
      lead.discussions[lead.discussions.length - 1]?.createdAt ?? new Date().toISOString();
    const updatedAt = lead.discussions[0]?.createdAt ?? createdAt;
    const result = insertLead.run(
      lead.name,
      lead.company,
      lead.phone,
      lead.status,
      lead.followUpAt,
      createdAt,
      updatedAt,
    );
    const leadId = Number(result.lastInsertRowid);
    for (const discussion of lead.discussions) {
      insertDiscussion.run(leadId, discussion.note, discussion.followUpAt, discussion.createdAt);
    }
  }
}

/** Full reset: wipe tables and insert admin + demo leads (npm run seed). */
export function wipeAndFullSeed(): void {
  db.exec(`
    DELETE FROM discussions;
    DELETE FROM leads;
    DELETE FROM users;
  `);

  const adminPasswordHash = bcrypt.hashSync("leadflow123", 10);
  db.prepare("INSERT INTO users (email, password_hash) VALUES (?, ?)").run(
    "admin@leadflow.local",
    adminPasswordHash,
  );

  insertLeadsInto(db, baseSeedLeads());
  // eslint-disable-next-line no-console
  console.log("Seeded database with sample user and 5 leads.");
}

/**
 * Production / hosted: if DB was never seeded (empty tables), insert admin + demo data.
 * Safe for Render cold starts with ephemeral SQLite — fixes empty UI without manual seed CLI.
 */
export function ensureDemoDataIfEmpty(): void {
  const userCount = (db.prepare("SELECT COUNT(*) AS c FROM users").get() as { c: number }).c;
  const leadCount = (db.prepare("SELECT COUNT(*) AS c FROM leads").get() as { c: number }).c;

  if (userCount === 0) {
    const adminPasswordHash = bcrypt.hashSync("leadflow123", 10);
    db.prepare("INSERT INTO users (email, password_hash) VALUES (?, ?)").run(
      "admin@leadflow.local",
      adminPasswordHash,
    );
    // eslint-disable-next-line no-console
    console.log("Bootstrap: created default admin user (admin@leadflow.local).");
  }

  if (leadCount === 0) {
    insertLeadsInto(db, baseSeedLeads());
    // eslint-disable-next-line no-console
    console.log("Bootstrap: inserted 5 demo leads with discussions.");
  }
}
