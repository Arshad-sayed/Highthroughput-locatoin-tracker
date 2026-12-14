import http from "node:http";
import { Server } from "socket.io";

import app from "./app.js";
import { createKafkaTopics } from "./config/kafka-admin.js";
import {
  connectLocationProducer,
  disconnectLocationProducer,
} from "./services/location-producer.js";
import {
  startSocketConsumer,
  disconnectSocketConsumer,
} from "./services/socket-consumer.js";
import {
  startLoggerConsumer,
  disconnectLoggerConsumer,
} from "./services/logger-consumer.js";
import { registerLocationSocketHandlers } from "./sockets/location.socket.js";

async function main() {
  const PORT = process.env.PORT ?? 8000;

  const server = http.createServer(app);
  const io = new Server(server);

  console.log("Starting location tracker...");

  await createKafkaTopics();
  await connectLocationProducer();

  registerLocationSocketHandlers(io);

  await startSocketConsumer(io);
  await startLoggerConsumer();

  server.listen(PORT, () => {
    console.log(`Server is running on PORT: ${PORT}`);
  });

  let isShuttingDown = false;

  const shutdown = async () => {
    if (isShuttingDown) return;
    isShuttingDown = true;

    console.log("Shutting down server...");
    io.close();

    await Promise.allSettled([
      disconnectSocketConsumer(),
      disconnectLoggerConsumer(),
      disconnectLocationProducer(),
    ]);

    console.log("Server shutdown complete");
    process.exit(0);
  };

  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

main().catch((error) => {
  console.error("Failed to start server:", error);
  process.exit(1);
});
