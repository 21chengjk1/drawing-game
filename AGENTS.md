# Project Context & Architecture Rules

## Tech Stack
- **Backend:** C# / ASP.NET Core (.NET 10) with SignalR (`/gameHub`)
- **Frontend:** React + TypeScript + Vite (`client/`) using `@microsoft/signalr` and native HTML5 `<canvas>`
- **Infrastructure:** Multi-stage Docker container deployed to Azure Container Apps (scale-to-zero consumption tier)

## Architectural Rules
- **Authoritative Server:** All game state, timers (`PeriodicTimer`), room codes, team assignments, turn tracking, and secret words live exclusively in C# (`ConcurrentDictionary<string, GameRoom>`). Never send the secret word to guessing clients.
- **Hub Naming:** SignalR hub endpoint is `/gameHub` (capital H).
- **Turn & Guessing Scope:** During a turn, the active team's artist draws for $X$ seconds, and only that same team's teammates can submit guesses for $Y$ seconds.
- **Canvas Persistence (Ping-Pong Loop):** Keep the canvas persistent across all alternating team turns for the active word so teams layer onto the same drawing. Only clear the canvas when a team guesses the word correctly or the max-turns-per-word ($M$) cap is reached.
- **Code Style:** Use C# file-scoped namespaces, records for DTOs, and strict TypeScript interfaces matching C# DTOs.

## Local Dev Commands
- Backend: `cd server && dotnet run`
- Frontend: `cd client && npm run dev`

## Planning Reference
- Track current progress and milestone specifications in `docs/ROADMAP.md`.