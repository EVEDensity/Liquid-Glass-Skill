# Validation

Run `npm ci` and `npm test` from the repository root. The suite uses Playwright with Microsoft Edge or Chromium. To keep a live playground's in-memory selection intact, use a different port for tests.

```powershell
$env:GLASS_PORT = '4220'
$env:GLASS_TEST_URL = 'http://127.0.0.1:4220'
npm test
```

The suite covers the following behavior.

- WebGL2 initialization, six materials, backdrop sampling, glass fusion, and fixed rails.
- Pointer press, drag, and release for the switch, slider, segments, and lens.
- Nine styles, full-size comparison images, gallery links, distinct day and night scenes, state preservation, direct travel, reduced motion, touch and CSS fallback.
- Intermediate theme percentages, panel colors, material appearance, Pixel silhouette and CSS eclipse opacity during forward and reverse drags.
- Shape editing and rotation, visual icon selection, drawing, and group selection.
- Clipboard and local handoff parity, standalone and group mounts, and pixel comparisons against the local demo with matching inputs.
- Keyboard activation, 320px and 390px layouts, reduced motion, forced colors, and a usable fallback without WebGL2.

Screenshots and the verification report go to the ignored `evidence/` directory. The comparisons measure parity with this project's demo under controlled conditions.

With the demo running, `node scripts/render-themes.mjs` captures the live controls in both states. It saves the nine JPEG pairs and overview to `demo/previews/` and the full-resolution PNGs to `evidence/day-night-gallery/exports/`. Set `GLASS_TEST_URL` for a custom server and `GLASS_BROWSER_PATH` for a local Chromium build.

## Nine-switch film

Run `node scripts/render-switch-film.mjs --proof` in the source checkout to see the nine switches at 0%, 25%, 50%, 75% and 100% travel. Inspect the pixel silhouette, the moving shadows, the pagoda and the wing colors. Screenshots go to `evidence/nine-switch-film/temp/`.

Run the same command without flags to export the 32-second 60 fps H.264 film to `evidence/nine-switch-film/exports/nine-switches.mp4`. This uses FFmpeg on PATH and a WebGL2-capable Chromium. Keep 1.5 GB free for the temporary YUV frames. The renderer samples each control at fixed positions, including the Pixel glow, and arranges the samples into synchronized, staggered and slow-motion passes. The film demonstrates the artwork at controlled speeds. The interactive Pixel switch retains its spring physics.

Use `--capture-only` to regenerate the phase frames or `--encode-only` to repeat the cut with the existing frames. The published video lives at `docs/media/nine-switches.mp4`.
