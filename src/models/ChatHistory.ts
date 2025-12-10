import {
  ChatMessageSaveData,
  deleteHistoryByRoom,
  getHistoryByUser,
  saveMessage,
  updateReferencia,
  updateRating,
} from "../services/chatHistoryService.js";
import {
  InvalidIdError,
  InvalidRoomError,
  InvalidUsernameError,
} from "./Error.js";

export interface ChatHistory {
  id?: number;
  user_id: string;
  role: "user" | "assistant" | "system";
  content: string;
  timestamp?: Date;
}

export interface ChatMessage {
  id?: string;
  role: string;
  content: string;
  query?: string;
  username: string;
  data?: unknown[] | null;
  module: string;
  creationDate?: Date;
  rating?: number;
}

export interface Room {
  name: string;
  history: ChatMessage[];
  creationDate: Date;
  members: string[];
  reference?: string;
  creator: string;
  module: string;
}
export class ChatHistory {
  private rooms: Record<string, Room>;
  private roomByUsername: Record<string, Room[]>;

  constructor() {
    this.rooms = {};
    this.roomByUsername = {};
  }
  private createRoom(
    roomName: string,
    initialMembers: string[] = [],
    creator: string,
    module: string
  ) {
    const room = {
      name: roomName,
      history: [],
      creationDate: new Date(),
      members: [...new Set(initialMembers)],
      creator: creator,
      module,
    };
    this.rooms[roomName] = room;
    if (!this.roomByUsername[creator]) this.roomByUsername[creator] = [];

    this.roomByUsername[creator] = [...this.roomByUsername[creator], room];

    return this.rooms[roomName];
  }

  joinRoom(roomName: string, username: string, type: string) {
    let room = this.rooms[roomName];
    if (room && !room.members.includes(username)) {
      room.members.push(username);
    } else if (!room) {
      room = this.createRoom(roomName, [username], username, type);
    }
    return room;
  }

  editReferenceRoom(roomName: string, newReference: string) {
    const room = this.rooms[roomName];
    if (!room) throw new InvalidRoomError("La room " + roomName + " No existe");
    room.reference = newReference;
    const response: Pick<Room, "name" | "creationDate" | "reference"> = {
      creationDate: room.creationDate,
      name: room.name,
      reference: room.reference,
    };
    updateReferencia(roomName, newReference);
    return response;
  }

  async updateRating(id: string, rating: number, roomName: string) {
    const room = this.rooms[roomName];
    if (!room) throw new InvalidRoomError("La room " + roomName + " No existe");
    const message = room.history.find((h) => h.id == id);
    if (!message) throw new InvalidIdError("El id " + id + " No existe");
    message.rating = rating;
    await updateRating(id, rating);
    return message;
  }

  deleteRoom(roomName: string, username: string) {
    const room = this.rooms[roomName];
    if (!room) throw new InvalidRoomError("La room " + roomName + " No existe");

    if (room.creator != username)
      throw new InvalidUsernameError(
        "El usuario" + username + "no tiene permisos para eliminar la room"
      );
    deleteHistoryByRoom(roomName);
    delete this.rooms[roomName];
    this.roomByUsername[username] = this.roomByUsername[username].filter(
      (r) => r.name != roomName
    );
    return true;
  }

  addMessage(roomName: string, message: ChatMessage, type: string): void {
    const room: Room = this.joinRoom(roomName, message.username, type);
    if (room.history.length == 0) room.reference = message.content;
    message.creationDate = new Date();
    room.history.push(message);

    saveMessage({
      ...message,
      roomid: roomName,
      referenciaroom: room.reference || message.content,
      creationdateroom: room.creationDate,
    });
  }

  getHistory(roomName: string): ChatMessage[] {
    return this.rooms[roomName]?.history || [];
  }

  async getRooms(
    username: string
  ): Promise<Pick<Room, "name" | "creationDate">[]> {
    const userRooms: Pick<
      Room,
      "name" | "creationDate" | "reference" | "module"
    >[] = [];

    if (!this.roomByUsername[username]) {
      const messages = await getHistoryByUser(username);
      this.restaurarMensajeUsuario(messages);
    }
    const rooms = this.roomByUsername[username];
    if (rooms) {
      for (const room of rooms) {
        userRooms.push({
          creationDate: room.creationDate,
          name: room.name,
          reference: room.reference,
          module: room.module,
        });
      }
    }

    /*for (const roomName in this.rooms) {
      const room = this.rooms[roomName];
      if (room.members.includes(username)) {
        console.log({ ...room });
        userRooms.push({
          creationDate: room.creationDate,
          name: room.name,
          reference: room.reference,
          module: room.module,
        });
      }
    }*/
    return userRooms;
  }

  private restaurarMensajeUsuario(messages: ChatMessageSaveData[]) {
    for (const msg of messages) {
      const room: Room = this.joinRoom(
        msg.roomid || "",
        msg.username,
        msg.module || ""
      );
      if (room.history.length == 0) room.reference = msg.referenciaroom;
      msg.creationDate = msg.creationdateroom;
      room.history.push({
        id: msg.id,
        rating: msg.rating,
        content: msg.content,
        module: msg.module,
        role: msg.role,
        username: msg.username,
        creationDate: msg.creationDate,
        data: msg.data,
        query: msg.query,
      });
    }
  }
}
