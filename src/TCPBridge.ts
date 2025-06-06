// tcp-bridge.ts
import net from "net";
import WebSocket from "ws";

const TCP_PORT = Number(process.env.TCP_PORT) || 9000;
const WS_URL = "ws://localhost:" + process.env.PORT; // adaptalo si cambia internamente

const tcpServer = net.createServer((socket) => {
  console.log("Cliente TCP conectado");

  const ws = new WebSocket(WS_URL);

  ws.on("open", () => {
    console.log("Conectado al WebSocket interno");

    socket.on("data", (data) => {
      ws.send(data);
    });

    ws.on("message", (message) => {
      socket.write(String(message), (error) =>
        console.error(error, "Hubo un error al enviar el mensaje")
      );
    });

    socket.on("end", () => ws.close());
    ws.on("close", () => socket.end());
  });

  ws.on("error", (err) => {
    console.error("Error en WebSocket:", err);
    socket.end();
  });
});

tcpServer.listen(TCP_PORT, () => {
  console.log(`TCP Bridge escuchando en puerto ${TCP_PORT}`);
});
