import express, { Express } from "express";
import cors from "cors";
import { fileURLToPath } from "url";
import * as http from "http";
import { WebSocketServer } from "ws";
import { config } from "dotenv";
import { setupRoutes } from "./routes/routes.js";
import { setupSocket } from "./controllers/socket.controllers.js";
import path from "path";
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

config();
const app: Express = express();
const server: http.Server = http.createServer(app);
const wss: WebSocketServer = new WebSocketServer({ server });

app.use(cors());
app.use(express.json());

// Justo antes de `server.listen(...)`, añade esta ruta:
app.get("/cliente", (req, res) => {
  res.sendFile(path.join(__dirname, "..", "public", "cliente.html"));
});

setupRoutes(app);
setupSocket(wss);

const PORT: number = Number(process.env.PORT) || 3000;
server
  .listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  })
  .on("error", (error: Error) => {
    throw new Error(error.message);
  });

import net from "net";
import WebSocket from "ws";

const TCP_PORT = Number(process.env.TCP_PORT) || 9000;

const tcpServer = net.createServer((socket) => {
  console.log("Cliente TCP conectado");

  const ws = new WebSocket(`ws://localhost:${PORT}`);

  ws.on("open", () => {
    socket.on("data", (data) => ws.send(data));
    ws.on("message", (message) => socket.write(String(message)));
    socket.on("end", () => ws.close());
    ws.on("close", () => socket.end());
  });

  ws.on("error", (err) => {
    console.error("Error en WebSocket:", err);
    socket.end();
  });
});

tcpServer.listen(TCP_PORT, () => {
  console.log(`TCP Bridge escuchando en puerto ${TCP_PORT}`);
});
