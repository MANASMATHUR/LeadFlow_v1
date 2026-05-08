import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import { z } from "zod";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const backendRoot = path.resolve(__dirname, "..", "..");
const repoRoot = path.resolve(backendRoot, "..");

// Load repo-root .env then backend/.env so `npm run dev` from /backend still picks up root vars.
dotenv.config({ path: path.join(repoRoot, ".env") });
dotenv.config({ path: path.join(backendRoot, ".env") });
dotenv.config();

const schema = z.object({
  PORT: z.coerce.number().default(4000),
  DATABASE_PATH: z.string().default("./leadflow.db"),
  JWT_SECRET: z
    .string()
    .min(12, "JWT_SECRET must be at least 12 characters long."),
  FRONTEND_ORIGIN: z.string().default("http://localhost:5173"),
});

const parsed = schema.parse(process.env);

function resolveDatabasePath(raw: string): string {
  if (path.isAbsolute(raw)) return raw;
  return path.resolve(backendRoot, raw);
}

export const env = {
  ...parsed,
  DATABASE_PATH: resolveDatabasePath(parsed.DATABASE_PATH),
};
