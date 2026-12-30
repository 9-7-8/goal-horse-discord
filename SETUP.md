# Steedle for Discord: setup

This is a horse breeding logic puzzle that opens inside Discord. Someone types `/steedle` in a server channel, the game opens there, and when they finish, the bot posts a picture of the goal horse's family tree. Everyone gets the same daily puzzle and plays it in their own time. Each copy belongs to whoever runs it, for their own server and friends.

You need Node 20.12 or newer. There is nothing to install or build: `dist` holds the finished game, and `dist/server.mjs` runs it.

Each step says who does it. Steps marked **Owner** need the owner's Discord account or secrets, so a helper or hosting service shouldn't do those for them. **Never put the client secret or the bot token in a chat, a commit or a log.** They go in one file, `dist/.env`, and the owner types them there.

## 1. Check that it runs (whoever hosts it)

In PowerShell, inside the `dist` folder:

```powershell
$env:DEV='1'; node server.mjs
```

Open http://127.0.0.1:8787 and play a puzzle. This is test mode: there is no sign-in, nothing goes to Discord, and the family tree picture is saved in `dist/data/dev-posts`. Stop it, then run `Remove-Item Env:DEV`, because test mode must be off for the real thing.

## 2. Give it a public address (whoever hosts it)

Add a hostname to the Cloudflare Tunnel that points to `http://127.0.0.1:8787`. Below it's called `HOSTNAME`.

- Nothing may ask for a sign-in in front of it (no Authentik, no Cloudflare Access), because Discord itself has to reach it. The game checks its players by itself.
- If Cloudflare shows bot checks on that hostname, turn them off for it, or Discord's calls will fail.

## 3. Make the Discord app (Owner)

At https://discord.com/developers/applications:

1. **New Application**, and give it a name. Friends will see it.
2. **Installation**: keep only **Guild Install** ticked, and set **Install Link** to **None**.
3. **Bot**: turn off **Public Bot**, so only the owner can add it. Press **Reset Token** and copy the token for step 4. No "intents" are needed.
4. **OAuth2**: add the redirect `https://127.0.0.1` and save. Discord asks for one, and it isn't used.
5. **Activities > Settings**: turn on **Enable Activities**, and tick iOS and Android so it opens on phones.
6. **Activities > URL Mappings**: set the prefix `/` to `HOSTNAME`, without `https://`.

## 4. Fill in the settings (Owner)

Copy `dist/.env.example` to `dist/.env` and fill in:

| Setting | Where it is in the Developer Portal |
|---|---|
| `DISCORD_APP_ID` | General Information, Application ID |
| `DISCORD_PUBLIC_KEY` | General Information, Public Key |
| `DISCORD_CLIENT_SECRET` | OAuth2, Client Secret |
| `DISCORD_BOT_TOKEN` | Bot, the token from step 3 |

`TIME_ZONE` decides when the daily puzzle changes. It's set to `America/Los_Angeles`.

## 5. Start it (whoever hosts it)

Run `node server.mjs` in `dist`. It should say **The /steedle command is set up.** It also prints the link that adds the bot to a server, for step 6.

Then make it start with the computer, for example with Task Scheduler. It needs no administrator rights.

Check from outside: `https://HOSTNAME/healthz` should answer `{"ok":true}`.

## 6. Connect Discord to it (Owner)

The game has to be running for this step.

1. **General Information > Interactions Endpoint URL**: enter `https://HOSTNAME/interactions` and save. Discord checks it at once, so saving works only if steps 2 to 5 did.
2. Open the link that step 5 printed and add the bot to the server. In each channel where people will play, the bot needs **View Channel**, **Send Messages** and **Attach Files**.
3. **App Testers**: invite each friend by Discord username (50 at most).

Then type `/steedle` in a channel and play an easy puzzle to the end. The family tree should appear in that channel.

## 7. What each friend does

1. Accept the tester invitation that Discord emails them. It holds the Application ID.
2. In Discord on a computer, open **User Settings > Advanced**, turn on **Application Test Mode**, and paste the Application ID.
3. Type `/steedle` in the server.

Discord opens an app like this only in servers with **fewer than 25 members**.

## If something goes wrong

| What you see | What to check |
|---|---|
| Saving the Interactions Endpoint URL fails | The game isn't running, the hostname doesn't reach it, something asks for a sign-in in front of it, or `DISCORD_PUBLIC_KEY` is wrong |
| "Couldn't set up /steedle" at the start | `DISCORD_APP_ID` or `DISCORD_BOT_TOKEN` |
| The game opens blank | The URL mapping, or the hostname |
| "Signing in didn't work" | `DISCORD_CLIENT_SECRET`, and the lines the game prints |
| "The bot couldn't post in this channel" | The bot's permissions in that channel |

Saved games and scores are in `dist/data`. When you update the game, replace everything in `dist` except `data` and `.env`.

## What has and hasn't been tested

Tested in code, with Discord faked: the signed slash command, sign-in, whole games on every level, saving and reopening, the daily scores, posting the picture, and the messages for when posting fails. All 180 puzzles (easy and medium) can be won at their par with both kinds of herd.

Not tested: anything against the real Discord, a real phone, or Windows. Step 6 is the first real test.

## Changing the game

The source is in `src`, with the rules in `src/shared`. `pnpm install` gets the build tools, `pnpm build` makes `dist` again (move `data` and `.env` out of `dist` first, since it starts `dist` again), and `pnpm test` runs the tests.

Genes and coat names follow [Open Equine Genetics](https://github.com/9-7-8/open-equine-genetics), so this is GPL-3.0-or-later too. The fonts are Rokkitt and Figtree, under the SIL Open Font License. The picture maker is resvg (MPL-2.0).
