import { ChatGroq } from "@langchain/groq";
import { fileURLToPath } from "url";
import { config } from "dotenv";
import path from "path";
import fs, { readFileSync } from "fs";
import { ChatMistralAI } from "@langchain/mistralai";
import express, { Request, Response } from "express";
import { retrievel } from "./RetrieveFromJson.js";
import { queryCreator } from "./QueryCreator.js";
import cors from "cors";
import * as http from 'http';
import { Server } from "socket.io";
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
config({ path: path.join(__dirname, "../.env") });

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(cors());
const PORT = process.env.PORT || 3000;

const db_description = fs.readFileSync(
  path.join(__dirname, "../esquemas.sql"),
  "utf8"
);

const llmGroq = new ChatGroq({
  model: "mixtral-8x7b-32768",
  temperature: 0,
});

const llm = new ChatMistralAI({
  model: "mistral-large-latest",
  maxRetries: 2,
  temperature: 0,
});

const file = readFileSync(
  path.join(__dirname, "../data/expedientesShort2.json"),
  {
    encoding: "utf8",
  }
);
app.use(express.json()); // Add this line to enable JSON parsing in the request body

app.get("/", (request: Request, response: Response) => {
  response.status(200).send("Hello World");
});

app.get("/SQL", (request: Request, response: Response) => {
  response.status(200).send(db_description);
});

app.get("/JSON", (request: Request, response: Response) => {
  response.status(200).send(file);
});

app.post("/queryFromJson", async (request: Request, response: Response) => {
  try {
    const { query } = request.body;
    const result = await retrievel(llm, file, query);
    response.json(result); // Envía la respuesta correctamente en JSON
  } catch (error) {
    console.error(error);
    response.status(500).json({ error: "Error al procesar la consulta" });
  }
});

app.post("/queryFromSQL", async (request: Request, response: Response) => {
  try {
    console.log(request.body);
    const { query } = request.body;
    console.log(query);
    const result = await queryCreator(llmGroq, db_description, query);
    response.json(result); // Envía la respuesta correctamente
  } catch (error) {
    console.error(error);
    response.status(500).json({ error: "Error al procesar la consulta" });
  }
});

server
  .listen(PORT, () => {
    console.log("Server running at PORT: ", PORT);
  })
  .on("error", (error) => {
    // gracefully handle error
    throw new Error(error.message);
  });


