import { kafkaClient } from "../config/kafka.js";
import type { LocationUpdate } from "../types/location.js";

const kafkaConsumer = kafkaClient.consumer({
  groupId: "location-logger",
});

export async function startLoggerConsumer() {
  await kafkaConsumer.connect();

  await kafkaConsumer.subscribe({
    topics: ["location-updates"],
    fromBeginning: true,
  });

  await kafkaConsumer.run({
    eachMessage: async ({ message, heartbeat }) => {
      if (!message.value) return;

      const data: LocationUpdate = JSON.parse(message.value.toString());

      console.log("Logger consumer received:", data);

      await heartbeat();
    },
  });
}

export async function disconnectLoggerConsumer() {
  await kafkaConsumer.stop();
  await kafkaConsumer.disconnect();
  console.log("Logger consumer disconnected");
}
