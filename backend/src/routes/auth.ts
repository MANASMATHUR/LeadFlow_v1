import { Router } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";
import { env } from "../config/env.js";
import { db } from "../db/client.js";
import { HttpError } from "../middleware/errorHandler.js";

const router = Router();

const authSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

router.post("/register", (req, res) => {
  const parsed = authSchema.safeParse(req.body);
  if (!parsed.success) {
    throw new HttpError(400, "Invalid registration payload.");
  }

  const existing = db
    .prepare("SELECT id FROM users WHERE email = ?")
    .get(parsed.data.email) as { id: number } | undefined;

  if (existing) {
    throw new HttpError(409, "User already exists.");
  }

  const hash = bcrypt.hashSync(parsed.data.password, 10);
  const result = db
    .prepare("INSERT INTO users (email, password_hash) VALUES (?, ?)")
    .run(parsed.data.email, hash);

  res.status(201).json({ id: result.lastInsertRowid, email: parsed.data.email });
});

router.post("/login", (req, res) => {
  const parsed = authSchema.safeParse(req.body);
  if (!parsed.success) {
    throw new HttpError(400, "Invalid login payload.");
  }

  const user = db
    .prepare("SELECT id, email, password_hash FROM users WHERE email = ?")
    .get(parsed.data.email) as
    | { id: number; email: string; password_hash: string }
    | undefined;

  if (!user || !bcrypt.compareSync(parsed.data.password, user.password_hash)) {
    throw new HttpError(401, "Invalid credentials.");
  }

  const token = jwt.sign({ id: user.id, email: user.email }, env.JWT_SECRET, {
    expiresIn: "12h",
  });

  res.status(200).json({
    token,
    user: { id: user.id, email: user.email },
  });
});

export const authRouter = router;
