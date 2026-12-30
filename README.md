# Light Scheme Planner

A 3D lighting scheme planner for portrait photography. Position lights, camera,
furniture and a human subject in a room, preview the shot through the camera,
and export a top-down lighting plan.

Features:

- Procedural posable human model (joint posing, pose presets) or the realistic
  `men1.glb` static model — switch from the **Model pose** section
- Light presets: Rembrandt, Loop, Butterfly, Split
- Kelvin color temperature, beam angle, softness, white balance
- Save/open setups as JSON, export a top-down plan as PNG

## Run as a web app

Serve this folder with any static file server and open `LightPlanner.html`,
or open the file directly in a browser (the GLB model loads from GitHub when
opened via `file://`).

## Run as a desktop app (Electron)

```bash
npm install
npm start
```

## Build installers

```bash
npm run dist
```

Produces installers in `release/`. The included GitHub Actions workflow
(**Build desktop apps**) builds a Windows `.exe` installer on `windows-latest`
and a macOS `.dmg` on `macos-latest` whenever changes are pushed to `main` —
download the artifacts from the workflow run.
