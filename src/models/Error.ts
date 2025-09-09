// utils/socketErrorHandler.ts
import { Socket } from "socket.io";

type ErrorPayload = {
  message: string;
  code?: string;
  data?: any;
};

export function handleSocketError(socket: any, err: any) {
  if (socket && typeof socket.emit === "function") {
    socket.emit("error", { message: err.message || "Error desconocido" });
  } else {
    console.error("Socket no disponible para emitir error:", err);
  }
}

// errors/customErrors.ts
export class SocketError extends Error {
  code: string;
  data?: any;

  constructor(message: string, code: string, data?: any) {
    super(message);
    this.name = "SocketError";
    this.code = code;
    this.data = data;
    Object.setPrototypeOf(this, SocketError.prototype); // Proper prototype chain for instanceof
  }
}

export class InvalidRoomError extends SocketError {
  constructor(message: string = "Room ID es obligatorio", data?: any) {
    super(message, "INVALID_ROOM", data);
    this.name = "InvalidRoomError";
  }
}

export class InvalidIdError extends SocketError {
  constructor(message: string = "Id es obligatorio", data?: any) {
    super(message, "INVALID_ID", data);
    this.name = "InvalidIdError";
  }
}

export class InvalidUsernameError extends SocketError {
  constructor(message: string = "username es obligatorio", data?: any) {
    super(message, "INVALID_USERNAME", data);
    this.name = "InvalidUsernameError";
  }
}

export class InvalidQueryError extends SocketError {
  constructor(message: string = "query es obligatorio", data?: any) {
    super(message, "INVALID_QUERY", data);
    this.name = "InvalidQueryError";
  }
}

export class InvalidReferenceError extends SocketError {
  constructor(message: string = "referencia es obligatorio", data?: any) {
    super(message, "INVALID_REFERENCE", data);
    this.name = "InvalidReferenceError";
  }
}
