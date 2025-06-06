import { WebSocket } from "ws";

export interface ChatMessage {
  role: string;
  content: string;
  query?: string;
  username?: string;
  type?: string;
}

export interface Room {
  nombre: string;
  history: ChatMessage[];
  sockets: Set<WebSocket>;
}

export class RoomHandler {
  private rooms: Map<string, Room>;

  constructor() {
    this.rooms = new Map();
  }
  getHistory(room: string): ChatMessage[] {
    return this.rooms.get(room)?.history || [];
  }

  joinRoom(socket: WebSocket, roomName: string) {
    if (!this.rooms.has(roomName)) {
      this.rooms.set(roomName, {
        history: [],
        nombre: roomName,
        sockets: new Set(),
      });
    }
    this.rooms.get(roomName)?.sockets.add(socket);
  }

  addMessage(
    roomName: string,
    message: ChatMessage,
    data?: any[] | null
  ): void {
    this.rooms.get(roomName)?.history.push(message);
    this.propagateMessage(roomName, message, data);
  }

  closeConnection(socket: WebSocket) {
    this.rooms.forEach((room) => {
      room.sockets.delete(socket);
    });
  }

  private propagateMessage(
    roomName: string,
    message: ChatMessage,
    data?: any[] | null
  ) {
    this.rooms.get(roomName)?.sockets.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(JSON.stringify({ ...message, data }));
      }
    });
  }
}
