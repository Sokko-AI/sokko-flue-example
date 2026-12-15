# Sokko flue example

A minimal [flue](https://flueframework.com) agent, ready to deploy on
[Sokko](https://sokko.ai).

The agent is a plain assistant behind a [Hono](https://hono.dev) app. Sokko
builds the image from this repo, runs it always-on, and connects it to Slack
and Telegram from the dashboard.

What is in the repo:

- `src/app.ts` — the Hono app. It registers the Sokko model provider and mounts the channels.
- `src/agents/hello.ts` — the agent itself.
- `src/db.ts` — the SQLite handle at `data/flue.db`.
- `AGENTS.md` — the always-on instructions prompt.
- `flue.config.ts`, `vite.config.ts` — the flue build config, targeting Node.
- `Dockerfile` — the image Sokko builds and runs.

## Deploy on Sokko

You need a Sokko account, a GitHub account, and Node.js 22.19 or newer.

1. Sign in from your terminal.

   ```sh
   npx @sokko/cli login
   ```

2. Start from this example.

   ```sh
   npx @sokko/cli init flue my-agent
   cd my-agent
   ```

   This downloads the example into `my-agent`. You can also clone this repo.

3. Push the repo to GitHub, then give the Sokko GitHub App access to it. Open
   the Sokko dashboard, go to Settings, and connect GitHub.

4. Deploy from inside the repo.

   ```sh
   npx @sokko/cli deploy
   ```

   Sokko builds an image from the `Dockerfile` at the pushed commit and starts
   the agent. Check progress with `npx @sokko/cli status`.

You can also deploy from the dashboard: click Deploy, choose flue, and pick the
repository.

Every push needs a new deploy. Run `npx @sokko/cli deploy` again, or click Redeploy
in the dashboard.

### Pick a model

Open the agent in the dashboard and go to the Model tab. Pick a provider and a
model. Sokko passes the credential and the model id to the agent. You never put
a model key in this repo.

### Connect Slack or Telegram

Open the agent in the dashboard and go to the Channels tab.

- Telegram: scan the QR code, or paste a bot token from @BotFather.
- Slack: create a Slack app from the manifest Sokko shows, then paste the bot
  token and the app-level token.

Sokko writes the tokens into the agent's environment and restarts it.
`mountSokkoChannels` in `src/app.ts` reads those tokens. You do not edit it.

## Run locally

Set a model key and a model id, then start the dev server.

```sh
npm ci
ANTHROPIC_API_KEY=sk-ant-... FLUE_MODEL=claude-sonnet-4-6 npm run dev
```

Or with OpenAI:

```sh
OPENAI_API_KEY=sk-... FLUE_MODEL=gpt-5.4 npm run dev
```

The app answers on `/health` and serves the agent at `/agents/hello`.

To run the production build:

```sh
npm run build
PORT=3000 ANTHROPIC_API_KEY=sk-ant-... FLUE_MODEL=claude-sonnet-4-6 npm start
```

`npm run build` and `npm run check:types` need no model key. `data/flue.db` is
a local SQLite file and is not committed.

## How it is wired to Sokko

The `@sokko/flue` package connects the agent to Sokko. Four calls do the work.

**`setSokkoProvider()`** in `src/app.ts` runs once at module scope. It reads
the Sokko model environment and registers one flue provider: OpenAI,
Anthropic, OpenRouter, or the ChatGPT subscription.

**`useSokkoModel()`** in `src/agents/hello.ts` selects the model id. Sokko sets
that id from the Model tab as `FLUE_MODEL`. Pass `useSokkoModel({ modelId })`
to pin a model in code.

**`useSokkoChannelReply()`** in `src/agents/hello.ts` binds a reply tool when a
channel message reaches the agent. The tool posts back to the same Slack thread
or Telegram conversation. It is a no-op when there is no channel message.

**`mountSokkoChannels(app, { agent: Hello })`** in `src/app.ts` adds two routes
when their credentials are present:

- `POST /channels/slack/events` — reads `SLACK_BOT_TOKEN` and `SLACK_SIGNING_SECRET`.
- `POST /channels/telegram/webhook` — reads `TELEGRAM_BOT_TOKEN` and `TELEGRAM_WEBHOOK_SECRET_TOKEN`.

The app also serves `GET /health`, which Sokko uses to check that the agent is up.

**The Dockerfile** builds the app with `vite build` and serves it with
`node dist/server.mjs`. Sokko expects the agent on `PORT=3000`. Keep that
contract if you change the Dockerfile.

Sokko also injects granted skills and MCP tools at runtime. You do not add
those to this repo.
