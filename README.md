# History Vault AI

An interactive digital museum and AI-powered historical documentary platform built with React, TypeScript, Tailwind CSS, Express, and SQLite.

## Features

- **28 Fact-Checked Historical Dossiers** across 5 categories:
  - *Mysterious Historical Events* (Bermuda Triangle, Flight MH370, Roanoke, Mary Celeste, Franklin Expedition, Tunguska 1908)
  - *Famous Ships and Disasters* (RMS Titanic complete history, design & construction, passengers, sinking physics, wreckage fate, Lusitania, Shackleton's Endurance)
  - *Ancient Civilizations and Lost Places* (Kumari Kandam, Pompeii, Atlantis, Indus Valley Civilization, Petra, Göbekli Tepe)
  - *Historical Discoveries* (Tutankhamun's Tomb, Dead Sea Scrolls, Rosetta Stone, Terracotta Army, Ancient Shipwrecks)
  - *Modern Historical Events and Discoveries* (1985 Titanic Wreck Discovery, Search for MH370, LiDAR Amazon & Maya Discoveries, 2024–2026 Breakthroughs)
- **Fact vs. Theory Verification**: Every article explicitly separates confirmed facts, scientific explanations, disputed claims/legends, and unknowns.
- **4 Interactive Animated Historical Explainers**: Canvas-based 60fps visual reconstructions for Bermuda Triangle, RMS Titanic, Pompeii (Mount Vesuvius 79 CE), and Flight MH370—complete with chapter scrubbing, synchronized subtitles, Web Speech API voice-over narration, and Web Audio ambient scoring.
- **Ask History AI**: Grounded conversational research assistant supporting follow-up questions, source citations, and optional `GEMINI_API_KEY` server-side integration.
- **SQLite Persistence**: Automatic schema creation and idempotent seeding on server startup (`data/history_vault.db`).

## Getting Started

```bash
npm install
npm run build
npm start
```

Or run in development mode (Vite + Express API):

```bash
npm run dev
```

Copy `.env.example` to `.env` if you wish to configure a server-side `GEMINI_API_KEY` or custom `PORT`.
