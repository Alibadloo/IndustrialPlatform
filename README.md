# Industrial Execution & Monitoring Platform

A full-stack **Manufacturing Execution System (MES)** built with .NET 8 and React TypeScript — designed for real-time industrial floor monitoring, OEE analysis, and production management.

![Platform Demo](screenshots/ezgif-2600d3d5fce0c899.gif)

---

## Features

- **Real-time Machine Monitoring** via SignalR (WebSockets) — live status, speed, temperature, vibration
- **OEE Dashboard** — Availability × Performance × Quality with trend charts
- **Production Orders** — create, start, pause, complete with auto-progress simulation
- **Downtime Tracking** — log, categorize, and analyze downtime events
- **Alert System** — configurable thresholds with toast notifications and acknowledgment
- **PLC Monitor** — Modbus TCP / OPC UA / MQTT simulated register map
- **Reset to Production Mode** — clear all simulation data to go live
- **Theme System** — 7 dark + 2 light themes, 7 accent colors, font size, compact mode
- **Auto-Refresh** — configurable background data polling

## Tech Stack

| Layer | Technology |
|---|---|
| Backend | .NET 8 · ASP.NET Core Web API · SignalR |
| Database | SQLite via Entity Framework Core 8 |
| Frontend | React 18 · TypeScript · Vite |
| State | Redux Toolkit |
| Styling | Tailwind CSS v3 |
| Charts | Recharts |
| Real-time | @microsoft/signalr |

## Getting Started

### Backend
```bash
cd backend/IndustrialPlatform.API
dotnet run
# Runs on http://localhost:5051
```

### Frontend
```bash
cd frontend/industrial-platform
npm install
npm run dev
# Runs on http://localhost:3000
```

The simulator seeds demo data on first run (8 machines, 3 production lines, 5 operators).

## Project Structure

```
IndustrialPlatform/
├── backend/
│   └── IndustrialPlatform.API/
│       ├── Controllers/        # REST API endpoints
│       ├── Hubs/               # SignalR FactoryHub
│       ├── Models/             # EF Core entities
│       ├── Services/           # PLC simulator, OEE calculator
│       └── Data/               # DbContext
├── frontend/
│   └── industrial-platform/
│       └── src/
│           ├── components/     # UI pages and widgets
│           ├── store/          # Redux slices
│           ├── hooks/          # SignalR, theme, auto-refresh
│           └── services/       # API clients
└── screenshots/
```
