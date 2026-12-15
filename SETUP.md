# ASumit30 profile

Use Node.js 24. Put the contents of this folder at the root of the public ASumit30/ASumit30 repository on main. Include the hidden .github directory and .gitignore. Never add a token to config.json.

1. Run `npm ci`.
2. Run `npm run fetch` to refresh the local cache when GITHUB_TOKEN is available.
3. Run `npm run render` and `npm test`.
4. Run `npm run preview` and open http://127.0.0.1:4173. Use `node profile/preview.mjs --export` for an offline copy in profile/data/preview.html.

Edit profile/config.json for personal details. Use A–Z for the short name. The photo crop is [left, top, width, height] in source pixels. The portrait is sampled on an 88×88 grid. Use a transparent background to show the waveform behind the subject. Project art options are spectrum, route, grid and pixels. Keep messages short and project descriptions within three lines. The log hashes summarize the text and do not identify repository commits.

GitHub Actions refreshes the cards on main when profile files change, daily at 03:23 UTC or via Run workflow. It needs permission to write to main. The first successful run replaces the sample cards. Without a token, rendering uses a matching local cache or a clearly labeled sample fixture. The fourth project links back to the profile repository.

Activity uses the GitHub contributions collection for the rolling year. Streaks count consecutive active dates in that calendar, ending on its last date for the current run. Stars received and repository counts cover owned public repos. Language shares use non-fork public repository bytes, rounded to 100 tiles. Font license is in profile/FONT-LICENSE.txt. Logos come from Simple Icons with custom line art for missing marks.

The illustrated header combines an imaginary Mahanadi crossing with a pixel portrait. The demo card links directly to the live app. Set its title, tagline, label and URL under `demo`. The record label uses `artist`. The record is a visual encoding of the same days as the calendar. Sunday is the innermost ring and Saturday the outermost. Each week has one angular position starting at the index mark, with time advancing clockwise. Unfilled days have a dim square and missing days in partial weeks have no square. Open **Flip the record** for the musical score and WAV link. Every active date picks a step by its UTC day number modulo 16, a pitch by weekday and a volume by contribution count. The four-second loop includes synthesised drums and bass. No external audio, services or credentials are needed for playback.

**Play Midnight Express** uses nested HTML details elements in the README. The calendar’s last date selects a four-bit pattern and two switches. The correct path reveals an illustrated souvenir ticket. The ticket is fictional. Progress stays in the open page.

**Remix Mahanadi** runs in the standalone preview under **Flip the record**. Edit pads, audition the mix, then save a WAV. Small screens split the sequencer into two banks of eight steps. Motion and theme controls are local to the preview. GitHub visitors can solve the puzzles and open the WAV directly from the README. To use the editor locally with the committed GitHub snapshot, run `npm run preview` before regenerating sample data.
