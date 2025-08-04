import { Socket } from "socket.io";
import { handleSocketError } from "../models/Error.js";

type Handler<T = any> = (payload: T, socket: Socket) => Promise<void>;

export function withErrorHandling<T = any>(handler: Handler<T>): Handler<T> {
  return async (payload: T, socket: Socket) => {
    try {
      await handler(payload, socket);
    } catch (err: any) {
      handleSocketError(socket, err);
    }
  };
}

export function validatePayload(
  payload: any,
  required: { [key: string]: Error }
) {
  for (const key in required) {
    if (!payload[key]) throw required[key];
  }
}

export type { Handler };
