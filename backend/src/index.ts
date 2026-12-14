import http from "node:http";
import { Server } from "socket.io";

import app from "./app.js";
import { createKafkaTopics } from "./config/kafka-admin.js";
import { connectlocationProducer } from "./services/location-producer.js";
import { startSocketConsumer } from "./services/socket-consumer.js";
import { startLoggerConsumer } from "./services/logger-consumer.js";
import { registerLocationSocketHandlers } from "./sockets/location.socket.js";

async function main() {
  const PORT = process.env.PORT ?? 8000;

  const server = http.createServer(app);
  const io = new Server(server);

  console.log("Starting location tracker...");

  await createKafkaTopics();
  await connectlocationProducer();

  registerLocationSocketHandlers(io);

  await startSocketConsumer(io);
  await startLoggerConsumer()

  server.listen(PORT, ()=> {
    console.log(`Server is running on PORT${PORT}`);
    
  })
}
