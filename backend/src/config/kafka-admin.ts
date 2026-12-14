import { kafkaClient } from "./kafka.js";

export async function createKafkaTopics() {
  const admin = kafkaClient.admin();

  try {
    console.log("Kafka admin connecting...");

    await admin.connect();

    console.log("kafka admin connected");

    await admin.createTopics({
      topics: [
        {
          topic: "location-updates",
          numPartitions: 2,
        },
      ],
    });

    console.log("Kafka topics created successfully");
  } catch (error) {
    console.error("Kafka admin error:", error);
    throw error;
  } finally {
    await admin.disconnect();
  }
}
