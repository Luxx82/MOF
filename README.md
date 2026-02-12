# Ministry of Finance (Guarma)

A browser-based, turn-based macroeconomic simulation where you play as Guarma's finance minister + central bank team.

## Features

- Month-by-month turns.
- Policy levers each turn:
  - Interest rate
  - Government spending (% of GDP)
  - Tax rate
  - Exchange rate regime (float / managed / peg)
  - Money supply growth
  - Reserve ratio
- Economic outcomes:
  - GDP growth
  - Unemployment
  - Inflation
  - Budget balance
  - Current account
  - Exchange rate
  - Investment and consumption
  - Government popularity
  - HDI
- Delayed policy transmission (monetary/fiscal effects can take multiple turns).
- Random macro shocks (oil spikes, storms, pandemic waves, conflict disruptions, tourism booms).
- Honduras-inspired baseline data, renamed to **Guarma**.

## Project Structure

- `index.html` – Main UI shell
- `style.css` – Styling
- `app.js` – Entry point
- `engine/` – Economic model and shocks
- `ui/` – Rendering and interaction logic

## Run Locally

Because this uses JavaScript modules, serve it with a local HTTP server:

```bash
python3 -m http.server 8000
```

Then open:

```text
http://localhost:8000
```
