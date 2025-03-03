import { fileURLToPath } from "url";
import { config } from "dotenv";
import path from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
config({ path: path.join(__dirname, "../.env") });

export const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
