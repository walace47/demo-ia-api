import { Server, Socket } from "socket.io";
import { queryCreator } from "../functions/QueryCreator.js";
import { llm, db_description } from "../config/config.js";
import { ChatHistory } from "../models/ChatHistory.js";
import {
  handleSocketError,
  InvalidQueryError,
  InvalidReferenceError,
  InvalidRoomError,
  InvalidUsernameError,
} from "../models/Error.js";

interface QueryPayload {
  room?: string;
  query?: string;
  username?: string;
}

interface EditReferenceQueryPayload {
  room: string;
  reference: string;
}

export function setupSocket(io: Server): void {
  const chats: ChatHistory = new ChatHistory();

  io.on("connection", (socket: Socket) => {
    console.log("Usuario conectado", socket.id);

    socket.on(
      "sendMessageSQL",
      async ({ room, query, username }: QueryPayload) => {
        try {
          if (!room) throw new InvalidRoomError();
          if (!query) throw new InvalidQueryError();
          if (!username) throw new InvalidUsernameError();

          socket.join(room);
          chats.addMessage(room, { role: "user", content: query, username });

          const result = await queryCreator(
            llm,
            db_description,
            chats.getHistory(room),
            query
          );
          io.to(room).emit("responseFromSQL", result);

          chats.addMessage(room, {
            role: "assistant",
            content: result.response,
            query: result.query,
            username: "bot",
            data: result.data,
          });
        } catch (err: any) {
          handleSocketError(socket, err);
        }
      }
    );

    socket.on("getChats", async ({ username }: QueryPayload) => {
      try {
        if (!username) throw new InvalidUsernameError();
        socket.emit("getChatResponse", chats.getRooms(username));
      } catch (err: any) {
        handleSocketError(socket, err);
      }
    });

    socket.on("getHistorial", async ({ room }: QueryPayload) => {
      try {
        if (!room) throw new InvalidRoomError();
        socket.emit("getHistorialResponse", chats.getHistory(room));
      } catch (err: any) {
        handleSocketError(socket, err);
      }
    });

    socket.on("deleteRoom", async ({ room, username }: QueryPayload) => {
      try {
        if (!room) throw new InvalidRoomError();
        if (!username) throw new InvalidUsernameError();
        chats.deleteRoom(room, username);
        socket.emit("deleteRoomReponse", {
          message: "Room " + room + " borrada con exito",
        });
      } catch (err: any) {
        handleSocketError(socket, err);
      }
    });

    socket.on(
      "editReferenceRoom",
      async ({ room, reference }: EditReferenceQueryPayload) => {
        try {
          if (!room) throw new InvalidRoomError();
          if (!reference) throw new InvalidReferenceError();

          socket.emit(
            "getChatResponse",
            chats.editReferenceRoom(room, reference)
          );
        } catch (err: any) {
          handleSocketError(socket, err);
        }
      }
    );

    socket.on("disconnect", () => {
      console.log("Usuario desconectado", socket.id);
    });
  });
}
