import { kafkaClient } from "../config/kafka.js";
import type { LocationUpdate } from "../types/location.js";

const kafkaProducer = kafkaClient.producer();

export async function connectLocationProducer() {
  await kafkaProducer.connect();
  console.log("kafka producer connected");
}

export async function publishLocationUpdate(location: LocationUpdate) {
  await kafkaProducer.send({
    topic: "location-updates",
    messages: [
      {
        key: location.id,
        value: JSON.stringify(location),
      },
    ],
  });
}

export async function disconnectLocationProducer() {
  await kafkaProducer.disconnect();
  console.log("kafka producer disconnected");
}
