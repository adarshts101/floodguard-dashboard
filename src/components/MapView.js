import React from "react";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { validLocation } from "./reading";

// Custom marker icons
const icons = {
  safe: new L.Icon({
    iconUrl: "https://maps.google.com/mapfiles/ms/icons/green-dot.png",
    iconSize: [32, 32],
  }),
  warning: new L.Icon({
    iconUrl: "https://maps.google.com/mapfiles/ms/icons/yellow-dot.png",
    iconSize: [32, 32],
  }),
  danger: new L.Icon({
    iconUrl: "https://maps.google.com/mapfiles/ms/icons/red-dot.png",
    iconSize: [32, 32],
  }),
};

function MapView({ location, level, alert }) {
  if (!validLocation(location)) {
    return <p role="status">Map unavailable. Waiting for valid sensor coordinates.</p>;
  }
  if (!icons[level]) {
    return <p role="status">Marker hidden until the sensor reports a recognized status.</p>;
  }

  return (
    <div style={{ height: "400px", marginTop: "20px" }}>
      <MapContainer
        key={[location.lat, location.lng].join(",")}
        center={[location.lat, location.lng]}
        zoom={14}
        style={{ height: "100%", width: "100%" }}
      >
        <TileLayer
          attribution='&copy; <a href="https://osm.org/copyright">OpenStreetMap</a>'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <Marker position={[location.lat, location.lng]} icon={icons[level]}>
          <Popup>
            📍 Sensor location <br />
            Status: {alert} <br />
            Lat: {location.lat}, Lng: {location.lng}
          </Popup>
        </Marker>
      </MapContainer>
    </div>
  );
}

export default MapView;
