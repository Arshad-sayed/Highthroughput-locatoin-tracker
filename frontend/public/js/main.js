const map = L.map("map").setView([20.5937, 78.9629], 5);

L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
  attribution: "&copy; OpenStreetMap contributors",
}).addTo(map);

const socket = io();

let userMarker = null;

const remoteMarkers = new Map();

socket.on("server:location:update", (data) => {
  const { id, latitude, longitude } = data;
  if (id === socket.id) return;

  const existingMarker = remoteMarkers.get(id);

  if (existingMarker) {
    existingMarker.setLatLng([latitude, longitude]);
  } else {
    const marker = L.marker([latitude, longitude])
      .addTo(map)
      .bindPopup(`User: ${id}`);

    remoteMarkers.set(id, marker);
  }
});

function trackUserLocation() {
  if (!navigator.geolocation) {
    console.error("Geolocation is not supported by this browser");
    return;
  }

  navigator.geolocation.watchPosition(
    (position) => {
      const { latitude, longitude } = position.coords;

      if (userMarker) {
        userMarker.setLatLng([latitude, longitude]);
      } else {
        userMarker = L.marker([latitude, longitude])
          .addTo(map)
          .bindPopup("Your Location");

        map.setView([latitude, longitude], 15);
      }

      socket.emit("client:location:update", {
        latitude,
        longitude,
      });
    },
    (error) => {
      console.error("Geolocation error:", error.message);
    },
    {
      enableHighAccuracy: true,
    },
  );
}

trackUserLocation();
