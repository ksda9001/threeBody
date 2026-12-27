# Three Body Lab

English · [简体中文](README.md)

A dependency-free JavaScript experiment for visualizing the three-body problem. Canvas renders the simulation and Velocity Verlet integrates the dynamics. The static site can be hosted directly on Cloudflare Pages.


## First experiment — compare two initial conditions

1. Serve this folder locally with Python as shown below; open `http://127.0.0.1:8788/` and check the canvas and metrics panel appear.
2. Keep the initial Figure-eight preset, pause it, and observe the three trails. Use **Reset** to restore its starting state.
3. While paused, edit one body's horizontal or vertical initial velocity slightly in the body editor. Resume, keeping gravity and time scale unchanged. Compare the trajectory with a fresh reset of the original preset.
4. Toggle the velocity vectors and center-of-mass display to interpret the scene; drag to pan and wheel to zoom.

Expected: the same visual controls remain available as the trajectories change. The changed trajectory demonstrates numerical sensitivity, not proof of physical chaos or long-term stability.

**If the canvas is blank:** check that `src/app.js` and `src/styles.css` were copied with the HTML, open the page through the local static server, and review the browser console. No remote assets or npm compilation are needed. Reset or choose another preset if an extreme edit makes the bodies difficult to see.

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
