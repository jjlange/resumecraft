# ResumeCraft

An AI-powered resume editor. Describe yourself in plain language and ResumeCraft builds a professional CV using a local LLM.

![ResumeCraft](assets/main.webp)

## Architecture

```
├── main.cjs            # Electron main process
├── preload.cjs         # Electron preload (IPC bridge)
├── src/
│   ├── renderer/       # React frontend (Vite + Tailwind v4)
│   │   ├── App.tsx             # Root component, state management
│   │   ├── components/         # UI components (layout, modals, ui primitives)
│   │   ├── lib/                # Utilities, i18n, LLM clients, auth
│   │   ├── themes/             # Color theme JSON files
│   │   └── prompts/            # System prompts for AI generation
│   └── onboarding/    # Separate onboarding window
├── index.html          # Main window entry
├── onboarding.html     # Onboarding window entry
└── assets/             # App icons for packaging
```

- **Frontend**: React 18 + Radix UI + Tailwind CSS v4, bundled by Vite
- **Desktop**: Electron (main process in `main.cjs`, preload in `preload.cjs`)
- **AI backends**: Ollama, LM Studio, OpenAI, or Anthropic (configurable in settings)
- **State**: Persisted to localStorage via `usePersistedState` hook
- **i18n**: 8 languages (en, de, es, fr, ja, ko, zh, + more)

## Setup

```bash
npm install
```

Create a `.env` file:

```
APP_OFFLINE_MODE=false
```

`APP_OFFLINE_MODE` must be set to `false` for auth and cloud features to work (future). 
Set to `true` to run fully offline.

## Development

```bash
npm run dev
```

Starts Vite dev server + Electron concurrently.

## Build

```bash
npm run build          # Vite production build
npm run dist:mac       # Package as macOS .dmg
```
