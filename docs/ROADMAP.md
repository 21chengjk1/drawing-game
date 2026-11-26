# Multiplayer Collaborative Drawing Game — Roadmap

## Game Loop Specification
1. Host creates a lobby and receives a 4-character room code.
2. Players join via code; host assigns players to **Team A** or **Team B**, configures Draw Time ($X$), Guess Time ($Y$), Max Turns per Word ($M$), and Total Words/Rounds, and starts the game.
3. Active artists from Team A and Team B vote on a word (ties resolved 50/50).
4. **Team A's artist** draws for $X$ seconds; **Team A** (their own teammates) guesses for $Y$ seconds.
5. If Team A guesses correctly, award points to Team A, clear the canvas, and move to the next word.
6. If Team A fails, **Team B's artist** adds onto the *same* canvas for $X$ seconds while **Team B** (their own teammates) guesses for $Y$ seconds.
7. If Team B fails, control ping-pongs back to **Team A** (adding onto the *same* canvas), alternating teams until **one team guesses the word** OR the **Max Turns per Word ($M$)** limit is reached (resulting in 0 points for that word).
8. Clear the canvas and repeat for the configured number of words/rounds (alternating which team goes first on each new word).

## Milestones   
- [ ] **Milestone 1: Walking Skeleton** — React `<canvas>` connected to `/gameHub` syncing strokes across two tabs.
- [ ] **Milestone 2: Docker & Azure CI/CD** — Multi-stage `Dockerfile` (builds React into `wwwroot`), GitHub Actions to GHCR, and live Azure Container Apps deployment early for continuous delivery.
- [ ] **Milestone 3: Lobbies & Teams** — `RoomManager` singleton (`ConcurrentDictionary`), 4-char room codes, team rosters, host controls (including Draw Time $X$, Guess Time $Y$, Max Turns per Word $M$, and Total Words).
- [ ] **Milestone 4: Game Loop & Timers** — C# state machine (`WordVoting` -> `Drawing` -> `Guessing`), `PeriodicTimer`, word voting with 50/50 tie-breaker, turn-based canvas locking, and ping-pong turn rotation with max-turn cap.
- [ ] **Milestone 5: Guessing, Scoring & Tools** — Chat word-matching engine, point calculation, color palette, brush sizes, eraser, flood-fill bucket, and stroke undo.