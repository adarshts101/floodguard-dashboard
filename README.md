# FloodGuard dashboard

Monitor an ESP32 flood sensor from a browser. The React dashboard displays the distance to the water surface, a raw water sensor reading, the device’s alert and a location marker. A separate log lists messages from Firebase Realtime Database.

**Prototype limitation** — The map requires valid numeric coordinates and a recognized alert. The interface does not verify that readings are recent. Do not rely on this prototype for emergency decisions.

## Screenshots

<img width="1919" height="919" alt="FloodGuard dashboard screenshot 1" src="https://github.com/user-attachments/assets/5b9e3ba9-bc41-4c5f-a4d9-c66ae5ac3ddf" />

<img width="1919" height="963" alt="FloodGuard dashboard screenshot 2" src="https://github.com/user-attachments/assets/9facac91-731c-4ac8-ada6-582016b63368" />

## Data flow

```mermaid
flowchart TD
    A[Ultrasonic sensor] --> C[ESP32]
    B[Water sensor] --> C
    C --> D[Firebase Realtime Database]
    D --> E[Reading and alert cards]
    D --> F[Leaflet map]
    D --> G[Event log]
```

The device supplies the alert. The dashboard displays it without calculating flood thresholds. For a fixed sensor mounted above water, a smaller distance generally means a higher water level. The raw water reading depends on sensor calibration.

## Run locally

Install Git and Node.js with npm. Run these commands from a terminal.

```bash
git clone https://github.com/adarshts101/floodguard-dashboard.git
cd floodguard-dashboard
npm ci
```

Before starting, point the web configuration in [src/firebase.js](src/firebase.js) at your own Firebase development project, including its Realtime Database URL. Use a test database with appropriate read permissions. Keep private keys out of the client and leave production data untouched.

Run `npm start` from the repository root. Open [localhost on port 3000](http://localhost:3000) or the URL printed in the terminal. Run `npm test -- --watchAll=false reading.test.js` to check alert handling and coordinate validation. Use `npm run build` for a production build.

## Try it without hardware

Create a node named `FloodGuard` in an isolated test database. Use the following synthetic object as its value.

```json
{
  "alert": "Warning",
  "distance": 18,
  "waterValue": 420,
  "location": { "lat": 10.53, "lng": 76.21 },
  "logs": {
    "demo1": { "message": "Test reading received" }
  }
}
```

Check for **18 cm**, **420**, a yellow marker and the test message. Change only `alert` to `Flood Detected` and check that the marker turns red. These values illustrate the interface and do not define detection thresholds.

## Where to look in the code

| Component | Data and behavior |
| --- | --- |
| [Dashboard](src/components/Dashboard.js) | Reads `FloodGuard` and styles alert text using [shared alert rules](src/components/reading.js). Labels are trimmed and matched without regard to case. Only `Safe`, `Warning`, `Flood` and `Flood Detected` produce colored markers. |
| [MapView](src/components/MapView.js) | Uses numeric `location.lat` and `location.lng` with OpenStreetMap tiles. |
| [Logs](src/components/Logs.js) | Reads `FloodGuard/logs` and displays each child’s `message`. |
