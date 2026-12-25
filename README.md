# Wildkeeper

A beach-world quest game for one young player on an iPad. Plain HTML, CSS and JavaScript modules: no build step, no server, no accounts, no analytics. Everything is saved on the iPad, and it works offline once it has loaded.

## What's in it

- **Today's case (Beach patrol):** look closely, collect notes, work out what's wrong, choose the best help. A clue only when asked.
- **Games to pick from:** Read the shore (feelings and helping), Hatchling run (tile path puzzle), Shore match, Field sketch, Story studio. Weekends add Storm night (triage) and Amelia's logbook (stories, read aloud).
- **Real-life quest:** pick one of three each day (move, make, heart). Levels adapt to how it went.
- **My bay:** puzzle pictures that build piece by piece, a field guide, sketches and stories.
- **Limits:** a school-day cap, and a weekend and holiday mode with play blocks and move breaks when the app locks. Set in Grown-ups (PIN, with a lockout).

## Files

| Path | What |
| --- | --- |
| `packs/beach-1.json` | All of the week's content. A new week is a new pack. |
| `js/` | One module per screen, plus `store.js` (saved data), `clock.js` (limits), `levels.js`, `voice.js`, `backup.js` (encrypted backups) |
| `art/` | 3D renders (Blender), one per case plus the bay and the cove |
| `voice/` | Amelia's lines, one mp3 per line, named by a hash of the text |
| `tools/make_voice.py` | Records new or changed lines with Google Text-to-Speech |
| `sw.js` | Offline cache. Bump `VERSION` and update `FILES` on every change. |

## Publishing an update

Work on a branch. Merging to `main` puts it live. Bump `VERSION` in `sw.js`, add any new file to `FILES`, and change `ART` if an existing picture is redrawn. After changing a spoken line, run `python3 tools/make_voice.py`.

Keep names and personal details out of the code, content, commits and pull requests: the published app can be opened by anyone with the link.
