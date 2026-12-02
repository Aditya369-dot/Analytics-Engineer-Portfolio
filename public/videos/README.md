# Project loop videos

Each loop is three files with the same base name:

- `<name>.mp4` — H.264, muted, about 1200x750, under 2.5 MB
- `<name>.webm` — VP9, same picture
- `<name>-poster.jpg` — still frame, shown before load and for reduced-motion / phones

To use one, set `showcase.video = { name, alt, frameLabel }` for that project in `src/data/projects.ts`.
The `ProjectVideo` component loads nothing until the card is near the screen, pauses when off screen,
and shows only the poster on phones, with Data Saver, or with prefers-reduced-motion.

The SnapDispatch loop is an AI concept demo on the dark owner and driver phone screens, with synthetic data (made-up names, loads and amounts). Its source scene lives outside this repo (snapbiz-video-src/phone-loop on the build box).

The AtlasOps loop is a 15.5 s walkthrough of the live demo UI (synthetic utility work-order data): Overview, WO-000727, the cost chart that flagged the job 5 weeks early, why it's flagged, the existing propose/approve trail, Approvals (pending WO-003904), then the Business Brain (rotating 3D graph, the overrun rule highlighted) and the Ontology view (the Work Order object, its links, and WO-000727 read live from the API). It was recorded from the AtlasOps Business Brain / color-pass branch (AtlasOps PR #3) against the live API; no new approval records were written. The on-screen “Synthetic data” label is the same one the app already shows.

Encode example:
  ffmpeg -framerate 24 -i frames/f%04d.png -c:v libx264 -pix_fmt yuv420p -crf 26 -movflags +faststart -an name.mp4
  ffmpeg -framerate 24 -i frames/f%04d.png -c:v libvpx-vp9 -pix_fmt yuv420p -b:v 0 -crf 42 -an name.webm
