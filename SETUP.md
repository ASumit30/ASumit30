# ASumit30 profile

The README shows one pixel-art banner, three projects and contact links. The light and dark versions use the same portrait and an imagined view of the Mahanadi. The train and reflections stay still when the viewer prefers reduced motion.

## Update the profile

Use Node.js 24. Edit `profile/config.json` for the bio, project descriptions and links. The wordmark supports up to eight uppercase letters including spaces. Portrait crop values are left, top, width and height in pixels.

1. Run `npm ci`.
2. Run `npm run render` and `npm test`.
3. Run `npm run preview` and open http://127.0.0.1:4173. For a standalone copy, run `node profile/preview.mjs --export` and open `profile/data/preview.html`.

The workflow rebuilds the README and both banners on changes to the profile source, dependencies or workflow on main. You can also run it manually. The renderer uses local assets. The JetBrains Mono license is in `profile/FONT-LICENSE.txt`.
