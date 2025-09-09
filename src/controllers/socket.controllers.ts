import { Server, Socket } from "socket.io";
import {
  db_description_expediente,
  db_description_documento,
  db_description_usuarios,
} from "../config/config.js";
import { ChatHistory } from "../models/ChatHistory.js";
import {
  InvalidReferenceError,
  InvalidRoomError,
  InvalidUsernameError,
} from "../models/Error.js";
import { withErrorHandling, validatePayload } from "../utils/socketHelpers.js";
import { createSQLHandler } from "./helpers/sqlHandlers.js";

interface QueryPayload {
  room?: string;
  query?: string;
  username?: string;
}

interface EditReferenceQueryPayload {
  room: string;
  reference: string;
}

interface RatingPayload {
  id: string;
  rating: number;
  room: string;
}

export function setupSocket(io: Server): void {
  const chats: ChatHistory = new ChatHistory();

  io.on("connection", (socket: Socket) => {
    console.log("Usuario conectado", socket.id);

    socket.on(
      "sendMessageSQLExpedientes",
      createSQLHandler({
        responseEvent: "responseFromSQLExpedientes",
        dbDescription: db_description_expediente,
        module: "Expedientes",
        socket,
        chats,
        io,
      })
    );

    socket.on(
      "sendMessageSQLUsuarios",
      createSQLHandler({
        responseEvent: "responseFromSQLUsuarios",
        dbDescription: db_description_usuarios,
        module: "Usuarios",
        socket,
        chats,
        io,
      })
    );

    socket.on(
      "sendMessageSQLDocumentos",
      createSQLHandler({
        responseEvent: "responseFromSQLDocumentos",
        dbDescription: db_description_documento,
        module: "Documentos",
        socket,
        chats,
        io,
      })
    );

    socket.on(
      "getChats",
      withErrorHandling<QueryPayload>(async ({ username }: QueryPayload) => {
        validatePayload({ username }, { username: new InvalidUsernameError() });
        socket.emit("getChatResponse", await chats.getRooms(username!));
      })
    );

    socket.on(
      "getHistorial",
      withErrorHandling<QueryPayload>(async ({ room }: QueryPayload) => {
        validatePayload({ room }, { room: new InvalidRoomError() });
        socket.emit("getHistorialResponse", chats.getHistory(room!));
      })
    );

    socket.on(
      "deleteRoom",
      withErrorHandling<QueryPayload>(
        async ({ room, username }: QueryPayload) => {
          validatePayload(
            { room, username },
            {
              room: new InvalidRoomError(),
              username: new InvalidUsernameError(),
            }
          );
          chats.deleteRoom(room!, username!);
          socket.emit("deleteRoomReponse", {
            message: "Room " + room + " borrada con exito",
          });
        }
      )
    );

    socket.on(
      "updateRating",
      withErrorHandling<RatingPayload>(
        async ({ id, rating, room }: RatingPayload) => {
          await chats.updateRating(id!, rating!, room!);
          socket.emit("updateRatingResponse", {
            message: "Rating actualizado con exito",
          });
        }
      )
    );

    socket.on(
      "editReferenceRoom",
      withErrorHandling<EditReferenceQueryPayload>(
        async ({ room, reference }: EditReferenceQueryPayload) => {
          validatePayload(
            { room, reference },
            {
              room: new InvalidRoomError(),
              reference: new InvalidReferenceError(),
            }
          );
          socket.emit(
            "getChatResponse",
            chats.editReferenceRoom(room!, reference!)
          );
        }
      )
    );

    socket.on("disconnect", () => {
      console.log("Usuario desconectado", socket.id);
    });
  });
}
