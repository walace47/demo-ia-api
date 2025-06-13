import { InvalidRoomError, InvalidUsernameError } from "./Error.js";

export interface ChatMessage {
  role: string;
  content: string;
  query?: string;
  username: string;
  data?: unknown[] | null;
  type?: string;
  creationDate?: Date;
}

export interface Room {
  name: string;
  history: ChatMessage[];
  creationDate: Date;
  members: string[];
  reference?: string;
  creator: string;
}
export class ChatHistory {
  private rooms: Record<string, Room>;

  constructor() {
    this.rooms = {};
  }
  private createRoom(
    roomName: string,
    initialMembers: string[] = [],
    creator: string
  ) {
    this.rooms[roomName] = {
      name: roomName,
      history: [],
      creationDate: new Date(),
      members: [...new Set(initialMembers)],
      creator: creator,
    };
    return this.rooms[roomName];
  }

  joinRoom(roomName: string, username: string) {
    let room = this.rooms[roomName];
    if (room && !room.members.includes(username)) {
      room.members.push(username);
    } else if (!room) {
      room = this.createRoom(roomName, [username], username);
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
    return response;
  }
  deleteRoom(roomName: string, username: string) {
    const room = this.rooms[roomName];
    if (!room) throw new InvalidRoomError("La room " + roomName + " No existe");

    if (room.creator != username)
      throw new InvalidUsernameError(
        "El usuario" + username + "no tiene permisos para eliminar la room"
      );

    delete this.rooms[roomName];
    return true;
  }

  addMessage(roomName: string, message: ChatMessage): void {
    const room: Room = this.joinRoom(roomName, message.username);
    if (room.history.length == 0) room.reference = message.content;
    message.creationDate = new Date();
    room.history.push(message);
  }

  getHistory(roomName: string): ChatMessage[] {
    return this.rooms[roomName]?.history || [];
  }
  getRooms(username: string): Pick<Room, "name" | "creationDate">[] {
    const userRooms: Pick<Room, "name" | "creationDate" | "reference">[] = [];
    for (const roomName in this.rooms) {
      const room = this.rooms[roomName];
      if (room.members.includes(username)) {
        console.log({ ...room });
        userRooms.push({
          creationDate: room.creationDate,
          name: room.name,
          reference: room.reference,
        });
      }
    }
    return userRooms;
  }
}
