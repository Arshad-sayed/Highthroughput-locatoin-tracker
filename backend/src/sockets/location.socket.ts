import type { Server } from "socket.io";
import { publishLocationUpdate } from "../services/location-producer.js";

export function registerLocationSocketHandlers(io: Server) {
  io.on("connection", (socket) => {
    console.log(`[Socket:${socket.id}] connected`);

    socket.on("client:location:update", async (locationData) => {
      const { latitude, longitude } = locationData;

      if (
        typeof latitude !== "number" ||
        typeof longitude !== "number" ||
        latitude < -90 ||
        latitude > 90 ||
        longitude < -180 ||
        longitude > 180
      ) {
        console.error("Invalid location data received");
        return;
      }

      try {
        await publishLocationUpdate({
          id: socket.id,
          latitude,
          longitude,
        });

        console.log(`[Socket:${socket.id}] Location published`);
      } catch (error) {
        console.error("Failed to publish location:", error);
      }
    });
    socket.on("disconnect", () => {
      console.log(`[Socket:${socket.id}] Disconnected`);
    });
  });
}
