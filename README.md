# COSMOS — an immersive 3D space exploration experience

A cinematic, fully interactive 3D website built with React, Three.js and React Three Fiber. Every planet, ring,
nebula, galaxy and the spacecraft are generated in real time with custom GLSL shaders and procedural geometry —
no pre-rendered images or model downloads.

## Experience

- **Hero** — a rotating Earth with clouds, atmosphere and city lights, orbit rings, drifting asteroids, a twinkling
  starfield, nebula clouds and a spacecraft flying around Earth. Camera, stars and buttons respond to the cursor.
- **Cinematic journey** — a GSAP ScrollTrigger timeline drives the camera from Earth to Mars, through Saturn's rings,
  into a nebula and out to a full galaxy, with synchronized text, lighting and background.
- **Planet explorer** — all eight planets with distinct procedural surfaces. Selecting one flies the camera to it,
  focuses its atmosphere and aura, and updates the facts panel. Drag to spin; ← / → to switch.
- **Spacecraft & missions** — an inspectable 3D spacecraft with a live HUD and seven real missions.
- **Galaxy explorer** — five galaxies with live previews; each opens a 3D star system you can orbit and zoom.
- Custom cursor, magnetic buttons, tilt cards, animated counters, optional synthesized ambient audio (off by default),
  a cinematic loader, responsive mobile navigation, a custom 404 page and SEO/social metadata.

## Development

```bash
npm install
npm run dev      # http://localhost:5173 (respects $PORT)
npm run build    # production build in dist/
npm run preview  # serve the production build
npm test         # unit tests (Vitest)
npm run lint     # ESLint
```

## Structure

```
src/
  data/        planets, galaxies and missions content
  lib/         store, smooth scrolling, audio, device/quality helpers, formatting
  three/       shaders, procedural objects (Planet, Spaceship, Galaxy3D, ...) and scenes
  components/  UI building blocks (Nav, Loader, Cursor, MagneticButton, TiltCard, ...)
  sections/    page sections
  pages/       404 page
```

## Performance

Each 3D scene is code-split and lazy-loaded, mounts only when near the viewport and stops rendering when offscreen.
Pixel ratio adapts to measured performance, particles use single draw calls (points and instanced meshes), materials
and geometries are disposed on unmount, and mobile devices get fewer particles and simpler shaders.
`prefers-reduced-motion` disables smooth scrolling, parallax and most ambient motion.

Hosts must serve `index.html` for unknown paths so the custom 404 page can render.
