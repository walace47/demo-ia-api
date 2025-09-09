import { queryCreator } from "../../functions/QueryCreator.js";
import { llmGoogle } from "../../config/config.js";
import { ChatHistory } from "../../models/ChatHistory.js";
import {
  withErrorHandling,
  validatePayload,
} from "../../utils/socketHelpers.js";
import {
  InvalidQueryError,
  InvalidRoomError,
  InvalidUsernameError,
} from "../../models/Error.js";
import { Socket, Server } from "socket.io";

interface QueryPayload {
  room?: string;
  query?: string;
  username?: string;
}

export function createSQLHandler({
  responseEvent,
  dbDescription,
  module,
  socket,
  chats,
  io,
}: {
  responseEvent: string;
  dbDescription: any;
  module: string;
  socket: Socket;
  chats: ChatHistory;
  io: Server;
}) {
  return withErrorHandling<QueryPayload>(
    async ({ room, query, username }: QueryPayload) => {
      validatePayload(
        { room, query, username },
        {
          room: new InvalidRoomError(),
          query: new InvalidQueryError(),
          username: new InvalidUsernameError(),
        }
      );
      const roomStr = room as string;
      socket.join(roomStr);

      const result = await queryCreator(
        llmGoogle,
        dbDescription,
        chats.getHistory(roomStr),
        query as string
      );

      chats.addMessage(
        roomStr,
        {
          role: "user",
          content: query as string,
          username: username as string,
          module,
        },
        module
      );

      io.to(roomStr).emit(responseEvent, result);
      chats.addMessage(
        roomStr,
        {
          role: "assistant",
          content: result?.response || "",
          query: result?.query,
          username: username as string,
          data: result?.data,
          module,
        },
        module
      );
    }
  );
}
