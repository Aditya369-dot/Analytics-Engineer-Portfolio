# Project loop videos

Each loop is three files with the same base name:

- `<name>.mp4` — H.264, muted, about 1200x750, under 2.5 MB
- `<name>.webm` — VP9, same picture
- `<name>-poster.jpg` — still frame, shown before load and for reduced-motion / phones

To use one, set `showcase.video = { name, alt, frameLabel }` for that project in `src/data/projects.ts`.
The `ProjectVideo` component loads nothing until the card is near the screen, pauses when off screen,
and shows only the poster on phones, with Data Saver, or with prefers-reduced-motion.

AtlasOps has no loop yet: its UI is being redesigned first.

The SnapDispatch loop is an AI concept demo on the dark owner and driver phone screens, with synthetic data (made-up names, loads and amounts). Its source scene lives outside this repo (snapbiz-video-src/phone-loop on the build box).

Encode example:
  ffmpeg -framerate 24 -i frames/f%04d.png -c:v libx264 -pix_fmt yuv420p -crf 26 -movflags +faststart -an name.mp4
  ffmpeg -framerate 24 -i frames/f%04d.png -c:v libvpx-vp9 -b:v 0 -crf 42 -an name.webm
