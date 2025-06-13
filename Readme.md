# 🧠 Documento de Integración del Cliente WebSocket

## Descripción General

El servidor WebSocket permite la interacción entre múltiples clientes a través de salas (rooms) asociadas a usuarios.  
Las funcionalidades incluyen el envío de consultas SQL, gestión del historial, administración de salas y referencia de sesiones.

El servidor está basado en Socket.IO sobre Node.js.

---

## 📦 Clases principales

### ChatHistory
Gestiona el historial de chats por sala (room).

- `addMessage(room: string, message: ChatMessage)`: Agrega un mensaje al historial de una sala.
- `getHistory(room: string): ChatMessage[]`: Retorna el historial de mensajes de una sala.
- `getRooms(username: string): string[]`: Retorna todas las salas donde ha interactuado un usuario.
- `deleteRoom(room: string, username: string): void`: Elimina una sala si el usuario es parte.
- `editReferenceRoom(room: string, newName: string): string[]`: Renombra una sala.

---

### ChatMessage (interface)
Representa un mensaje dentro de una sala de chat.

```ts
interface ChatMessage {
  role: string;        // 'user' | 'assistant' | 'bot'
  content: string;     // Contenido del mensaje
  query?: string;      // Consulta SQL original (opcional)
  username?: string;   // Usuario que envía el mensaje
  type?: string;       // Tipo de mensaje (opcional)
  data?: any;          // Datos adicionales (respuestas SQL, etc.)
}
```

---

### QueryPayload (interface)
Payload base para eventos que involucran consultas.

```ts
interface QueryPayload {
  room?: string;
  query?: string;
  username?: string;
}
```

---

### EditReferenceQueryPayload (interface)
Payload para renombrar una sala.

```ts
interface EditReferenceQueryPayload {
  room: string;
  reference: string;
}
```

---

### handleSocketError
Función que centraliza el manejo de errores.

```ts
interface ErrorPayload {
  message: string;
  code?: string;
  data?: any;
}
```

---

## 🔌 Eventos del WebSocket

| Evento Emitido       | Payload                              | Descripción                                      |
|----------------------|--------------------------------------|--------------------------------------------------|
| joinRoom             | `room: string`                       | Se une a una sala determinada                    |
| sendMessageSQL       | `QueryPayload`                       | Envía una consulta SQL al bot                    |
| getChats             | `{ username: string }`               | Solicita todas las salas relacionadas a un usuario |
| getHistorial         | `{ room: string }`                   | Solicita el historial completo de una sala       |
| deleteRoom           | `{ room: string, username: string }`| Elimina una sala asociada a un usuario           |
| editReferenceRoom    | `{ room: string, reference: string }`| Renombra una sala                                |
| responseFromSQL      | `any`                                | Respuesta al enviar una consulta SQL             |
| getChatResponse      | `string[]` o `ChatMessage[]`         | Devuelve rooms o historial                       |
| getHistorialResponse | `ChatMessage[]`                      | Devuelve el historial de una sala                |
| deleteRoomReponse    | `{ message: string }`                | Confirmación de eliminación de una sala          |
| error                | `ErrorPayload`                       | Errores estructurados                            |

---

## ✅ Recomendaciones para implementar un cliente

- Usar `socket.io-client` desde JavaScript/TypeScript u otra librería compatible.
- Gestionar la lógica de reconexión automática.
- Asegurar que se envíen los campos obligatorios (`room`, `username`, `query`, etc.).
- Manejar el evento `"error"` para mostrar errores útiles al usuario final.

---

