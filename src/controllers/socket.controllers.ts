import { WebSocket, WebSocketServer } from "ws";
import { retrievel } from "../RetrieveFromJson.js";
import { queryCreator, queryCreator2 } from "../QueryCreator.js";
import { llmGroq, llm, file, db_description } from "../config.js";
import { RoomHandler } from "../models/RoomHandler.js";

interface MessageInput {
  type: string;
  room: string;
  query: string;
  username: string;
}

export function setupSocket(wss: WebSocketServer): void {
  const chats: RoomHandler = new RoomHandler();

  wss.on("connection", (ws: WebSocket) => {
    console.log("Usuario conectado");

    ws.on("message", async (message: string) => {
      console.log(message.toString());
      let data: MessageInput;
      try {
        data = JSON.parse(message.toString());
      } catch (e) {
        return false;
      }

      switch (data.type) {
        case "joinRoom":
          chats.joinRoom(ws, data.room);
          console.log(`Usuario se unió a la sala ${data.room}`);
          break;

        case "sendMessageSQL":
          console.log({ room: data.room, query: data.query });
          await sendSQLMessage(data, chats).catch((e) => {
            console.error(" error " + e);
            ws.send(
              JSON.stringify({
                type: "error",
                data: {
                  error: "Error al procesar la consulta",
                  username: data.username,
                },
              })
            );
          });
          break;
      }
    });

    ws.on("close", () => {
      console.log("Usuario desconectado");
      // Limpiar las salas cuando un cliente se desconecta
      chats.closeConnection(ws);
    });
  });
}

async function sendSQLMessage(data: MessageInput, chats: RoomHandler) {
  chats.addMessage(data.room, {
    role: "user",
    username: data.username,
    content: data.query,
  });

  const result = await queryCreator2(
    llm,
    db_description,
    chats.getHistory(data.room),
    data.query
  );

  chats.addMessage(
    data.room,
    {
      role: "assistant",
      content: JSON.stringify(result.reponse + "\n" + result.query),
    },
    result.data
  );
}
