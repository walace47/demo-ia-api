import express, { Express } from "express";
import cors from "cors";
import * as http from "http";
import { Server } from "socket.io";
import { config } from "dotenv";
import { setupRoutes } from "./routes/routes.js";
import { setupSocket } from "./controllers/socket.controllers.js";
import { fileURLToPath } from "url";
import path from "path";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
import "source-map-support/register.js";

//config();

const app: Express = express();
const server: http.Server = http.createServer(app);
const io: Server = new Server(server, {
  cors: { origin: "*" },
});

app.use(cors());
app.use(express.json());

app.get("/cliente", (req, res) => {
  res.sendFile(path.join(__dirname, "..", "data", "cliente.html"));
});

setupRoutes(app);
setupSocket(io);

const PORT: number = Number(process.env.PORT) || 3000;
server
  .listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  })
  .on("error", (error: Error) => {
    throw new Error(error.message);
  });
