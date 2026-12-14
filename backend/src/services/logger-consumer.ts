import { kafkaClient } from "../config/kafka.js";
import type { LocationUpdate } from "../types/location.js";

export async function startLoggerConsumer() {
  const kafkaConsumer = kafkaClient.consumer({
    groupId: "location-logger",
  });

  await kafkaConsumer.connect();

  await kafkaConsumer.subscribe({
    topics: ["location-updates"],
    fromBeginning: true,
  });

  await kafkaConsumer.run({
    eachMessage: async ({ message, heartbeat }) => {
      if (!message.value) return;

      const data: LocationUpdate = JSON.parse(
        message.value.toString(),
      );

      console.log("Logger consumer received:", data);

      await heartbeat();
    },
  });
}