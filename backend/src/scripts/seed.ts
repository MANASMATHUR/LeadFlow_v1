import bcrypt from "bcryptjs";
import { db } from "../db/client.js";

type SeedLead = {
  name: string;
  company: string;
  phone: string;
  status: string;
  followUpAt: string | null;
  discussions: Array<{ note: string; createdAt: string; followUpAt: string | null }>;
};

const seedLeads: SeedLead[] = [
  {
    name: "Sarah Connor",
    company: "Acme Corp",
    phone: "555-0199",
    status: "Proposal Sent",
    followUpAt: "2026-05-08T14:00:00.000Z",
    discussions: [
      {
        note: "Sent pricing tier PDF. Said she would review with her boss.",
        createdAt: "2026-05-04T10:30:00.000Z",
        followUpAt: "2026-05-08T14:00:00.000Z",
      },
      {
        note: "Initial discovery call. Team needs CRM for 60 reps.",
        createdAt: "2026-05-01T11:00:00.000Z",
        followUpAt: null,
      },
    ],
  },
  {
    name: "Hank Scorpio",
    company: "Globex",
    phone: "555-0104",
    status: "New",
    followUpAt: "2026-05-08T11:30:00.000Z",
    discussions: [
      {
        note: "Inbound lead from website contact form.",
        createdAt: "2026-05-07T08:10:00.000Z",
        followUpAt: "2026-05-08T11:30:00.000Z",
      },
    ],
  },
  {
    name: "Bill Lumbergh",
    company: "Initech",
    phone: "555-0123",
    status: "Contacted",
    followUpAt: "2026-05-06T15:30:00.000Z",
    discussions: [
      {
        note: "Left voicemail with his assistant.",
        createdAt: "2026-05-05T12:20:00.000Z",
        followUpAt: "2026-05-06T15:30:00.000Z",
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
        createdAt: "2026-04-30T16:40:00.000Z",
        followUpAt: null,
      },
    ],
  },
  {
    name: "Diana Prince",
    company: "Themyscira Labs",
    phone: "555-0168",
    status: "Qualified",
    followUpAt: "2026-05-10T09:00:00.000Z",
    discussions: [
      {
        note: "Great demo call. Asked for integration details.",
        createdAt: "2026-05-06T09:20:00.000Z",
        followUpAt: "2026-05-10T09:00:00.000Z",
      },
    ],
  },
];

db.exec(`
  DELETE FROM discussions;
  DELETE FROM leads;
  DELETE FROM users;
`);

const adminPasswordHash = bcrypt.hashSync("leadflow123", 10);
db.prepare("INSERT INTO users (email, password_hash) VALUES (?, ?)")
  .run("admin@leadflow.local", adminPasswordHash);

const insertLead = db.prepare(`
  INSERT INTO leads (name, company, phone, status, follow_up_at, created_at, updated_at)
  VALUES (?, ?, ?, ?, ?, ?, ?)
`);

const insertDiscussion = db.prepare(`
  INSERT INTO discussions (lead_id, note, follow_up_at, created_at)
  VALUES (?, ?, ?, ?)
`);

for (const lead of seedLeads) {
  const createdAt = lead.discussions[lead.discussions.length - 1]?.createdAt ?? new Date().toISOString();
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

// eslint-disable-next-line no-console
console.log("Seeded database with sample user and 5 leads.");
