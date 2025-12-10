import { pool } from "../db/postgres.js";
import { ChatHistory, ChatMessage } from "../models/ChatHistory.js";

export interface ChatMessageSaveData extends ChatMessage {
  id?: string;
  query?: string;
  roomid?: string;
  referenciaroom?: string;
  creationdateroom?: Date;
}
// Guardar un mensaje en la base de datos
export async function saveMessage(message: ChatMessageSaveData): Promise<void> {
  await pool.query(
    `INSERT INTO chat_history (username, role, content, query, module, data, creationDate, referenciaRoom, roomId,creationDateRoom )
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10  )`,
    [
      message.username,
      message.role,
      message.content,
      message.query,
      message.module,
      JSON.stringify(message.data),
      message.creationDate,
      message.referenciaroom,
      message.roomid,
      message.creationdateroom,
    ]
  );
}
export async function deleteHistoryByRoom(roomId: string): Promise<void> {
  await pool.query(`DELETE FROM chat_history WHERE roomId = $1`, [roomId]);
}

export async function updateReferencia(
  roomId: string,
  newReference: string
): Promise<void> {
  await pool.query(
    `UPDATE chat_history SET referenciaRoom = $1 WHERE roomId = $2`,
    [newReference, roomId]
  );
}

export async function updateRating(id: string, rating: number): Promise<void> {
  await pool.query(`UPDATE chat_history SET rating = $1 WHERE id = $2`, [
    rating,
    id,
  ]);
}
// Obtener historial de un usuario
export async function getHistoryByUser(
  username: string
): Promise<ChatMessageSaveData[]> {
  const res = await pool.query(
    `SELECT * FROM chat_history WHERE username = $1 ORDER BY creationdate ASC`,
    [username]
  );
  return res.rows;
}

// Obtener un mensaje por ID
export async function getMessageById(
  id: string
): Promise<ChatMessageSaveData | null> {
  const res = await pool.query(`SELECT * FROM chat_history WHERE id = $1`, [
    id,
  ]);
  return res.rows.length > 0 ? res.rows[0] : null;
}
