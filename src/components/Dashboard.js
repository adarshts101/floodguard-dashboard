// src/components/Dashboard.js
import React, { useEffect, useState } from "react";
import { ref, onValue } from "firebase/database";
import { db } from "../firebase";
import MapView from "./MapView";
import { alertLevel } from "./reading";
import "./Dashboard.css";

function Dashboard() {
  const [data, setData] = useState({ alert: "Loading...", distance: "-", waterValue: "-" });

  useEffect(() => {
    const dataRef = ref(db, "FloodGuard");
    return onValue(dataRef, (snapshot) => {
      if (snapshot.exists()) {
        const reading = snapshot.val();
        setData({
          alert: typeof reading.alert === "string" && reading.alert.trim()
            ? reading.alert.trim() : "Unknown",
          distance: typeof reading.distance === "number" || typeof reading.distance === "string"
            ? reading.distance : "-",
          waterValue: typeof reading.waterValue === "number" || typeof reading.waterValue === "string"
            ? reading.waterValue : "-",
          location: reading.location,
        });
      } else {
        setData({ alert: "No data", distance: "-", waterValue: "-" });
      }
    }, () => setData({ alert: "Read failed", distance: "-", waterValue: "-" }));
  }, []);

  const level = alertLevel(data.alert);

  return (
    <div className="dashboard">
      <h1>🌊 FloodGuard Dashboard</h1>
      <p className="subtitle">Live Monitoring of Flood Status</p>

      {/* Grid Layout */}
      <div className="grid">
        {/* Distance Card */}
        <div className="card">
          <h2>📏 Distance</h2>
          <p>{data.distance} cm</p>
        </div>

        {/* Water Value Card */}
        <div className="card">
          <h2>💧 Water Sensor</h2>
          <p>{data.waterValue}</p>
        </div>

        {/* Status Card */}
        <div className={`card status alert-${level}`}>
          <h2>🚨 Status</h2>
          <p role="status">{data.alert}</p>
        </div>
      </div>

      {/* Map View */}
      <MapView location={data.location} level={level} alert={data.alert} />

      <footer>⚡ ESP32 + Firebase + React + GPS</footer>
    </div>
  );
}

export default Dashboard;
