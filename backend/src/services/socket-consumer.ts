import type { Server } from "socket.io";
import { kafkaClient } from "../config/kafka.js";
import type { LocationUpdate } from "../types/location.js";

const kafkaConsumer = kafkaClient.consumer({
  groupId: "socket-server",
});

export async function startSocketConsumer(io: Server) {
  await kafkaConsumer.connect();

  await kafkaConsumer.subscribe({
    topics: ["location-updates"],
    fromBeginning: true,
  });

  await kafkaConsumer.run({
    eachMessage: async ({ message, heartbeat }) => {
      if (!message.value) return;

      const data: LocationUpdate = JSON.parse(message.value.toString());

      console.log("Socket consumer received:", data);

      io.emit("server:location:update", data);

      await heartbeat();
    },
  });
}

export async function disconnectSocketConsumer() {
  await kafkaConsumer.stop();
  await kafkaConsumer.disconnect();
  console.log("Socket consumer disconnected");
}
