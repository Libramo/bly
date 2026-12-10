---
name: start-session
description: Start-of-session briefing for Bly Analytics (the blyanalytics.com site). Reads the context files and repo state, checks whether the dev server is up, summarizes where the project stands in a few lines, and asks the owner what to do next. Use when the owner types /start-session, or opens a session with "continue", "where were we", "on reprend", "what's next" or similar.
---

# Start of session

The owner comes back after a break and wants to know where things stand and
what to do next: fast. Brief them, then ask. **Do not start any work until
they choose.**

## 1. Gather (read-only: never start or stop anything)

Run these in parallel:

- Read `context/progress-tracker.md` (Current Phase, Current Goal,
  Completed: last 3 entries only, In Progress, Next Up, Open Questions,
  Session Notes).
- `git status --short`, `git log --oneline -5`, and
  `git rev-list --left-right --count origin/main...HEAD` (unpushed
  commits?).
- Dev server probe:
  `node -e "const s=require('net').connect(3000,'127.0.0.1');const done=(st)=>{console.log('dev server :3000 '+st);s.destroy();process.exit(0)};s.setTimeout(800,()=>done('down'));s.on('connect',()=>done('up')).on('error',()=>done('down'))"`
- If it is up, one request that proves it answers:
  `curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/`.

Never run the dev server, install packages (during this briefing) or
anything that changes state. Only report.

## 2. Brief (short: the owner reads it in 20 seconds)

At most ~12 lines, in this order:

1. **Where we are**: one sentence: the phase and the last completed unit
   (with its date).
2. **Waiting on you**: what the owner owes (In Progress), uncommitted or
   unpushed changes, open questions that block the next unit. Skip if
   empty.
3. **Environment**: dev server up or down. If it is needed and down, say
   `npm run dev`: do not run it.
4. **Next planned step**: the first item of Next Up, in one line.

Always in English. No tables unless there are 3+ comparable items. No
code.

## 3. Ask what to do next

Use the AskUserQuestion tool with one question, "What do you want to do
now?", and 2–4 options built from what you found, most useful first:

- **Continue: <first Next Up item>** (Recommended): what it involves in one
  line.
- **Finish the pending checks**: only if manual checks are owed.
- **Answer an open question**: only if one blocks the next unit; name it.
- **Commit and push**: only if there is uncommitted or unpushed work (a
  push to `main` deploys to production).

## 4. After the choice

- Follow `CLAUDE.md`: read the "always" context files, then only the
  "when the task needs it" files that match the chosen task.
- Respect the rules in `CLAUDE.md`.
- Keep `context/progress-tracker.md` updated as work completes.
