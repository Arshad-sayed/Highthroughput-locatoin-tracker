import type { Server } from "socket.io";
import { kafkaClient } from "../config/kafka.js";
import type { LocationUpdate } from "../types/location.js";

export async function startSocketConsumer(io: Server) {
  const kafkaConsumer = kafkaClient.consumer({
    groupId: "socker-server",
  });

  await kafkaConsumer.connect();

  await kafkaConsumer.subscribe({
    topics: ["location-updates"],
    fromBeginning: true,
  });

  await kafkaConsumer.run({
    eachMessage: async ({ message, heartbeat }) => {
      if (!message.value) return;

      const data: LocationUpdate = JSON.parse(message.value.toString());

      console.log("socket consumer received", data);

      io.emit("server:location:update", data);

      await heartbeat();
    },
  });
}
