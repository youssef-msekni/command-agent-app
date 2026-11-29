# Orders Agent: backend + web frontend

A customer-service agent built with the Vercel AI SDK. It uses three tools
(find a customer, list orders, cancel an order) with business rules and an
error-recovery loop, and exposes them through a small web chat.

It works with **Groq, OpenAI, Anthropic or Google Gemini**: put the API key
you have in `.env` and the app picks the provider automatically.

## Requirements

- Node.js 18.18 or newer (https://nodejs.org)
- ONE API key from any supported provider (see `.env.example` for links)

> Note: this is a Node.js / TypeScript project, so there is no Python `venv`.
> The equivalents are `package.json` (the requirements list) and `node_modules/`
> (the isolated environment, created by `npm install`). It is not shipped in
> the zip because it is large and OS-specific.

## Run it

### Quick way

```bash
# macOS / Linux
chmod +x start.sh && ./start.sh

# Windows
start.bat
```

The first run creates `.env`. Open it, set your key, then run the script again.

### Manual way

```bash
npm install
cp .env.example .env        # Windows: copy .env.example .env
# edit .env: uncomment/fill the key of YOUR provider
npm start
```

Then open http://localhost:3000. The terminal prints which provider and model
are in use.

## Configuration (.env)

| Variable                       | Meaning                                                     |
|--------------------------------|-------------------------------------------------------------|
| `GROQ_API_KEY`                 | Use Groq (default model `llama-3.3-70b-versatile`)          |
| `OPENAI_API_KEY`               | Use OpenAI (default model `gpt-4o-mini`)                    |
| `ANTHROPIC_API_KEY`            | Use Anthropic (default model `claude-haiku-5-5`)            |
| `GOOGLE_GENERATIVE_AI_API_KEY` | Use Google Gemini (default model `gemini-2.5-flash-lite`)   |
| `PROVIDER`                     | Optional: force one provider if several keys are set        |
| `MODEL`                        | Optional: override the default model                        |
| `PORT`                         | Optional: server port (default 3000)                        |

If the model name is rejected, set `MODEL` to one available on your account.

## Useful commands

| Command             | What it does                          |
|---------------------|---------------------------------------|
| `npm start`         | Start the server                      |
| `npm run dev`       | Start with auto-reload                |
| `npm run typecheck` | Type-check the TypeScript code        |

## Project layout

```
src/skill.ts     Skill: instructions, in-memory DB, 3 tools, error recovery
src/model.ts     Picks the LLM provider/model from .env
src/server.ts    Express server: POST /api/chat, GET /api/db, POST /api/reset
public/          Frontend (index.html, style.css, app.js)
```

## Try this

"Bonjour, je suis Sophie Martin. Je veux annuler toutes mes commandes en cours
parce que je déménage."

The agent finds the customer, lists orders, tries to cancel CMD-5002 (already
shipped, so the tool returns an error with a corrective action), adapts, and
cancels CMD-5001. The tool calls are logged in the terminal where the server runs.
