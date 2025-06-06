import { Server, Socket } from "socket.io";
import { queryCreator, queryCreator2 } from "../QueryCreator.js";
import { llmGroq, llm, file, db_description } from "../config.js";
import { ChatHistory } from "../models/ChatHistory.js";
import { ChatMistralAI } from "@langchain/mistralai";

interface QueryPayload {
  room?: string;
  query?: string;
  username?: string;
}

type ErrorPayload = {
  message: string;
  code?: string;
  data?: any;
};

export function setupSocket(io: Server): void {
  const chats: ChatHistory = new ChatHistory();
  io.on("connection", (socket: Socket) => {
    console.log("Usuario conectado", socket.id);

    socket.on("joinRoom", (room: string) => {
      socket.join(room);
      console.log(`Usuario ${socket.id} se unió a la sala ${room}`);
    });

    socket.on(
      "sendMessageSQL",
      async ({ room, query, username }: QueryPayload) => {
        try {
          if (!room)
            throw { message: "Room ID es obligatorio", code: "INVALID_ROOM" };

          if (!query)
            throw { message: "query es obligatorio", code: "INVALID_QUERY" };

          if (!username)
            throw {
              message: "username es obligatorio",
              code: "INVALID_USERNAME",
            };

          const result = await queryCreator2(
            llm,
            db_description,
            chats.getHistory(room),
            query
          );
          io.to(room).emit("responseFromSQL", result);
          chats.addMessage(room, { role: "user", content: query, username });

          chats.addMessage(room, {
            role: "assistant",
            content: JSON.stringify(result.query),
          });
        } catch (err: any) {
          console.error(err);
          const payload: ErrorPayload = {
            message: err?.message || "Internal server error",
            code: err?.code || "SERVER_ERROR",
            data: err?.data || null,
          };
          io.emit("error", payload);
        }
      }
    );

    socket.on("getChats", async ({ username }: QueryPayload) => {
      try {
        if (!username)
          throw {
            message: "username es obligatorio",
            code: "INVALID_USERNAME",
          };

        io.emit("getChatResponse", chats.getRooms(username));
      } catch (err: any) {
        console.error(err);
        const payload: ErrorPayload = {
          message: err?.message || "Internal server error",
          code: err?.code || "SERVER_ERROR",
          data: err?.data || null,
        };
        io.emit("error", payload);
      }
    });

    socket.on("getHistorial", async ({ room }: QueryPayload) => {
      try {
        if (!room)
          throw {
            message: "Room id es obligatorio",
            code: "INVALID_ROOM_NAME",
          };

        io.emit("getHistorialResponse", chats.getHistory(room));
      } catch (err: any) {
        console.error(err);
        const payload: ErrorPayload = {
          message: err?.message || "Internal server error",
          code: err?.code || "SERVER_ERROR",
          data: err?.data || null,
        };
        io.emit("error", payload);
      }
    });

    socket.on("disconnect", () => {
      console.log("Usuario desconectado", socket.id);
    });
  });
}
