<p align="center">
  <img src="src/assets/icons/icon.svg" alt="Oneway logo" width="72" height="72" />
</p>

<h1 align="center">Oneway</h1>

Oneway tells you exactly when to leave. Enter your meeting time, how long the trip takes, how long you need to get ready and a safety buffer, and it works out your departure time and counts down to it.

> **Status:** in progress. There is no production deployment yet. For now, Oneway only runs locally.

## Features

**Core**

- Meeting time, travel duration, preparation time and buffer time
- Automatic departure calculation, updated as you type
- Live countdown to departure (with a "you should have left" state)
- One-click copy of the result

**Extras**

- Recent calculations (last 6), reusable in one click
- Favorite destinations that remember their travel time
- Dark and light mode, following your system by default
- Optional reminders (notifications) for "get ready" and "leave now"
- Responsive layout

## How the time is calculated

```
leave  = meeting - buffer - travel
ready  = leave - preparation
arrive = meeting - buffer
```

If the meeting time has already passed today, Oneway assumes it means tomorrow.

## Stack

Intentionally minimal: no framework and no UI library.

- TypeScript
- Plain CSS
- [Bun](https://bun.sh) (dev server and bundler)

## Getting started

Requirements: [Bun](https://bun.sh) installed.

```bash
bun install
bun run dev
```

Then open <http://localhost:3000>. The dev server uses hot reload.

## Project structure

```
src/
  index.ts          Bun dev server
  index.html        Landing page and planner markup
  index.css         Design tokens, themes, layout, grain
  main.ts           UI wiring: form, result, countdown, history, favorites, reminders, theme
  calc.ts           Pure departure logic and formatting helpers
  storage.ts        Typed localStorage wrapper
  createElement.ts  Small DOM helper
  assets/           Fonts (Syne, Inter), icons and images
```

## Data and privacy

Everything is stored in your browser with `localStorage` (last form values, history, favorites, theme). Nothing is sent to a server.

## Notes and limits

- Reminders use the browser Notification API and timers, so the tab must stay open for them to fire.
- No backend, accounts or sync across devices.

## Roadmap

- Production deployment
- Installable app (PWA) so reminders can work in the background
