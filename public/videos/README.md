# Project loop videos

Each loop is three files with the same base name:

- `<name>.mp4` — H.264, muted, about 1200x750, under 2.5 MB
- `<name>.webm` — VP9, same picture
- `<name>-poster.jpg` — still frame, shown before load and for reduced-motion / phones

To use one, set `showcase.video = { name, alt, frameLabel }` for that project in `src/data/projects.ts`.
The `ProjectVideo` component loads nothing until the card is near the screen, pauses when off screen,
and shows only the poster on phones, with Data Saver, or with prefers-reduced-motion.

The SnapDispatch loop is an AI concept demo on the dark owner and driver phone screens, with synthetic data (made-up names, loads and amounts). Its source scene lives outside this repo (snapbiz-video-src/phone-loop on the build box).

The AtlasOps loop is a 15.5 s walkthrough of the demo UI on synthetic construction job data: Overview, WO-001776 (a structural steel change order), the cost chart that flagged the job 6 weeks before spend passed the estimate, why it's flagged, a propose/approve trail (escalate to superintendent, approved and simulated), Approvals (a pending material-shortage review on WO-003904), then the Business Brain (rotating 3D graph, the overrun rule highlighted) and the Ontology view (the Work Order object, its links, and WO-001776 read from the API). It was recorded from the AtlasOps construction branch (AtlasOps PR #4) against a local database seeded from that branch; the two action records exist only in that local database. The on-screen “Synthetic data” label is the same one the app already shows.

Encode example:
  ffmpeg -framerate 24 -i frames/f%04d.png -c:v libx264 -pix_fmt yuv420p -crf 26 -movflags +faststart -an name.mp4
  ffmpeg -framerate 24 -i frames/f%04d.png -c:v libvpx-vp9 -pix_fmt yuv420p -b:v 0 -crf 42 -an name.webm
