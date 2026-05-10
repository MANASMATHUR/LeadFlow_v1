import cors from "cors";
import express from "express";
import { env } from "./config/env.js";
import "./db/client.js";
import { ensureDemoDataIfEmpty } from "./seed/demoSeed.js";

ensureDemoDataIfEmpty();
import { requireAuth } from "./middleware/auth.js";
import { errorHandler, notFound } from "./middleware/errorHandler.js";
import { authRouter } from "./routes/auth.js";
import { leadsRouter } from "./routes/leads.js";

const app = express();

app.use(
  cors({
    origin: env.FRONTEND_ORIGIN,
  }),
);
app.use(express.json());

app.get("/health", (_req, res) => {
  res.status(200).json({ ok: true });
});

app.use("/auth", authRouter);
app.use("/leads", requireAuth, leadsRouter);
app.use(notFound);
app.use(errorHandler);

app.listen(env.PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`LeadFlow API running on http://localhost:${env.PORT}`);
});
