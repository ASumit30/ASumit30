# ASumit30 profile

Use Node.js 24. Put the contents of this folder at the root of the public ASumit30/ASumit30 repository on main. Include the hidden .github directory and .gitignore. Never add a token to config.json.

1. Run `npm ci`.
2. Run `npm run fetch` to refresh the local cache when GITHUB_TOKEN is available.
3. Run `npm run render` and `npm test`.
4. Run `npm run preview` and open http://127.0.0.1:4173. Use `node profile/preview.mjs --export` for an offline copy in profile/data/preview.html.

Edit profile/config.json for personal details. Use A–Z for the short name. The photo crop is [left, top, width, height] in source pixels. The portrait is sampled on an 88×88 grid. Use a transparent background to show the waveform behind the subject. Project art options are spectrum, route, grid and pixels. Keep project descriptions within two lines. The activity log uses the first seven characters of real GitHub commit IDs.

GitHub Actions refreshes the cards on main when profile files change, hourly at minute 30 UTC or via Run workflow. It needs permission to write to main. The first successful run replaces the sample cards. Without a token, rendering uses a matching local cache or a clearly labeled sample fixture. The fourth project links back to the profile repository.

Activity uses the GitHub contributions collection for the rolling year. Streaks count consecutive active dates in that calendar, ending on its last date for the current run. The repository count covers owned public repos. Language shares use non-fork public repository bytes, rounded to 100 tiles. Font license is in profile/FONT-LICENSE.txt. Logos come from Simple Icons with custom line art for missing marks.

The illustrated header combines an imaginary Mahanadi crossing with a pixel portrait. The demo card links directly to the live app. Set its title, tagline, label and URL under `demo`. The record label uses `artist`. The record is a visual encoding of the same days as the calendar. Sunday is the innermost ring and Saturday the outermost. Each week has one angular position starting at the index mark, with time advancing clockwise. Unfilled days have a dim square and missing days in partial weeks have no square. The record has no audio or playback controls.

The banner uses the Indian calendar date at render time. The scheduled build at the start of each hour in India redraws the approximate moon phase for 18:00 IST that day, including its reflection. This runs locally without an astronomy API. The symbol shows waxing on the right and waning on the left. The angle in the sky is illustrative.

The original 88×88 portrait has hand-placed eyelids in `profile/blink.mjs`. Three blinks precede the wink and star in a 16-second loop. Use a different filename if you replace the portrait so those masks stay off until adjusted. Three layers move the river beneath the stationary bridge. The contacts and terminal footer use staggered animations in `profile/signoff.mjs`. Reduced-motion mode keeps the scene still.

The sky follows Sambalpur sunrise and sunset. Weather and daylight data come from [Open-Meteo](https://open-meteo.com/) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The artwork groups weather codes and rounds temperatures. With no fresh reading, the temperature and rain effects are omitted and the local solar calculation selects the sky. Each scheduled run is a snapshot and may be delayed.

Seasonal details include winter mist, summer fireflies, green monsoon accents and autumn leaves. The calendar in `profile/local.mjs` repeats fixed dates every year, including May 30. Update the year-specific entries for Holi and Diwali after 2027. The log links to the latest available commit by the configured login. It shows the newest available authored commit for each featured public non-fork repository and includes any more recent public project, up to six rows. Each row shows a short ID, date in India and subject. Automated profile refreshes are excluded.

## Data behind the artwork

- The last 14 days form the circuit, with one pad per calendar day from oldest to newest. The number of contributions in the last seven days controls pulse speed and transmission line brightness. The power cuts out after seven quiet days. The streak spark appears on days one and two and when a new record is set in the current calendar.
- Featured cards show the latest push date in India and any published GitHub release. Audexify can also show its documented version from the first 1,024 characters of its README. A version is labeled separately from a release. The current project is the most recently committed featured project by the configured author over the last 30 days, excluding the profile. The weave fills the space when no project qualifies.
- Enter official semester class start dates in chronological order in `semesterStarts`. The semester number is based on the Indian date. Semester 2 starts on 4 January 2027 according to the [VSSUT academic calendar](https://www.vssut.ac.in/images/documents/doc_1793988791.PDF). Append subsequent dates as calendars are issued. The label expires after 210 days without a new term.
- Clouds respond to wind speed at 10 m. When Open-Meteo is unavailable, the hourly forecast from [MET Norway](https://api.met.no/weatherapi/locationforecast/2.0/documentation) supplies weather under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The renderer groups the symbols, rounds temperature and converts wind from m/s to km/h. The forecast is for Sambalpur, independent of the viewer's location. Without a fresh forecast, clouds drift at a fixed speed.

## The riverbank

The constellation next to the circuit has one star per owned public repository, with a halo for the latest push. The same pattern shines above the station after dark. The portrait uses the streak at the end of the GitHub contribution calendar. It keeps the original face on quiet days, changes the brows on days one and two, and smiles from day three onward. The blink and wink masks are independent.

The trees change with the season. The paper boat stays in frame and rests near the bank in a storm. Birds fly in daylight and perch by the towers at night. The midnight palette and lanterns appear on builds rendered from 00:00 through 00:59 in India. GitHub scheduling and image caching can delay the transition in either direction. All these scenes have a static pose for reduced motion.
