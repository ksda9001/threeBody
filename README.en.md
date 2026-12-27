# Three Body Lab

English · [简体中文](README.md)

A dependency-free JavaScript experiment for visualizing the three-body problem. Canvas renders the simulation and Velocity Verlet integrates the dynamics. The static site can be hosted directly on Cloudflare Pages.

## Features

- Four presets: figure-eight, Lagrange triangle, chaotic dance and binary capture.
- Pause, reset or randomize the system.
- Adjust time scale, gravity and trail length; edit each body's mass and initial velocity.
- Drag to pan and scroll to zoom.
- View velocity vectors, center of mass, energy and simulated time.

## Local preview

Open `index.html` directly. A local static server is another option:

```bash
python -m http.server 8788
```

You can also use `npx wrangler pages dev .` in a suitable Node.js environment.

## Cloudflare Pages

- Framework preset: None
- Build command: leave blank
- Build output directory: `.`

The repository includes [wrangler.toml](wrangler.toml); the existing direct publication command is `npx wrangler pages deploy .`.

## Source and numerical limits

- [index.html](index.html): canvas, presets and controls.
- [src/app.js](src/app.js): body state, gravity, Velocity Verlet integration, trails, view and interaction.
- [src/styles.css](src/styles.css): interface styling.

The model uses experimental simulation units. Finite timesteps introduce numerical error, especially over long runs or close encounters. Preset names are not mathematical proofs of long-term stability. The project is intended for visual exploration, not engineering-grade orbital prediction.

## License

No standalone LICENSE was found; confirm permission before reuse or redistribution.
