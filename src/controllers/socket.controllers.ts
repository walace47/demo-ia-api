import { Server, Socket } from "socket.io";
import { retrievel } from "../RetrieveFromJson.js";
import { queryCreator, queryCreator2 } from "../QueryCreator.js";
import { llmGroq, llm, file, db_description } from "../config.js";
import { ChatHistory } from "../models/ChatHistory.js";
import { ChatMistralAI } from "@langchain/mistralai";

interface QueryPayload {
  room: string;
  query: string;
}

export function setupSocket(io: Server): void {
  const chats: ChatHistory = new ChatHistory();
  io.on("connection", (socket: Socket) => {
    console.log("Usuario conectado", socket.id);

    socket.on("joinRoom", (room: string) => {
      socket.join(room);
      console.log(`Usuario ${socket.id} se unió a la sala ${room}`);
    });

    socket.on("queryFromJson", async ({ room, query }: QueryPayload) => {
      try {
        const result = await retrievel(llm, file, query);
        io.to(room).emit("responseFromJson", result);
      } catch (error) {
        console.error(error);
        io.to(room).emit("error", { error: "Error al procesar la consulta" });
      }
    });

    socket.on("sendMessageSQL", async ({ room, query }: QueryPayload) => {
      try {
        console.log({ room, query });
        const result = await queryCreator2(
          llm,
          db_description,
          chats.getHistory(room),
          query
        );
        io.to(room).emit("responseFromSQL", result);
        chats.addMessage(room, { role: "user", content: query });

        chats.addMessage(room, {
          role: "assistant",
          content: JSON.stringify(result.query),
        });
      } catch (error) {
        console.error(error);
        io.to(room).emit("error", { error: "Error al procesar la consulta" });
      }
    });

    socket.on("disconnect", () => {
      console.log("Usuario desconectado", socket.id);
    });
  });
}
