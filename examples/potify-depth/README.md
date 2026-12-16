# POTIFY Depth

Look out from the Sky Garden on Floor 24 of Canopy House. Lean a few inches to one side and watch the sun move behind the leaves while the hanging light stays close to the glass.

This browser kit estimates one viewer’s position with a front camera and changes the perspective of a scene. The full [Sky Garden demo](dist/index.html) uses illustrated depth planes. The same input can drive CSS, Canvas 2D or a Three.js camera. The effect simulates a window on a flat screen. It does not track gaze or produce separate images for each eye.

## Run the demo

Use Node.js 22 or newer. No npm packages or API keys are required.

~~~sh
npm run setup
npm test
npm start
~~~

Open [Sky Garden on this computer](http://127.0.0.1:8080/). For an iPhone, serve the complete generated `dist/` folder on an HTTPS host and open that link directly in Safari. The local preview binds to this computer only. An HTML file opened from a ZIP cannot request camera access.

1. Hold the screen steady about 16 inches from your face in even light. Tap **Start head tracking**, allow the camera and keep still until calibration finishes.
2. Lean left, right or closer. Tap the crosshair to recenter. Use the sliders button to adjust depth or reverse horizontal movement.
3. Tap **Stop tracking** to release the camera. Drag and pinch to explore without it. Keyboard controls on the garden are the arrow keys, plus, minus and Home.

If a prompt is missing, check Safari’s website camera permission. If calibration stalls, keep one face in view or try brighter light. If the model will not load, make sure the host serves JavaScript modules, WebAssembly and the model as static files.

## Reuse it

After setup, copy the whole [dist/depth](dist/depth/) directory into your app’s public assets. Keep the vendor directory and its notices alongside the two modules. Use the host app’s own artwork and controls. TypeScript declarations are included.

To generate just the tracking assets inside a separate game project, copy `scripts/assets.mjs` into its scripts directory and run this from the game’s root.

~~~sh
node scripts/assets.mjs --depth-only public/depth/vendor
node scripts/assets.mjs --depth-only public/depth/vendor --verify
~~~

That command supplies only the runtime, model and third-party notices. Include `potify-depth.mjs`, `potify-tracker.mjs` and optionally `potify-depth.d.mts` in `public/depth/`. Run setup before the host app builds its static assets.

~~~js
import { createTracker, viewpoint, cssTransform } from './depth/potify-depth.mjs';

const windowPane = document.querySelector('#stage');
const sky = document.querySelector('#sky');
const tracker = createTracker({
  onPose(pose) {
    const { clientWidth, clientHeight } = windowPane;
    if (!clientWidth || !clientHeight) return;
    sky.style.transform = cssTransform(viewpoint(clientWidth, clientHeight, pose), 3);
  },
  onStatus({ message }) { document.querySelector('#status').textContent = message; }
});
document.querySelector('#start').onclick = () => tracker.start();
document.querySelector('#center').onclick = () => tracker.recenter();
document.querySelector('#stop').onclick = () => tracker.stop();
// Call tracker.destroy() when the scene unmounts.
~~~

The sky layer should fill the stage with `transform-origin: top left`. Give its artwork extra space beyond the edges and set the stage to `overflow: hidden`. Keep buttons, text, aiming targets and transaction details outside moving layers.

| Integration | Starting point |
| --- | --- |
| Touch and keyboard fallback | [Demo controls and tracker lifecycle](dist/app.mjs) |
| Canvas 2D | [Draw a stack of cached layers](examples/canvas-window.mjs) |
| Three.js | [Attach an existing perspective camera](examples/three-window.mjs) |
| Projection and input types | [API declarations](dist/depth/potify-depth.d.mts) |

`onPose` returns normalized `x`, `y` and `z` values between −1 and 1. Positive values mean right, up and closer. `viewpoint(width, height, pose, gain)` converts the pose into a projection using CSS pixels. Depth zero stays fixed. Positive depths recede behind the screen. The garden uses 0.064 for the lamp, 0.18 for the workbench and 6 for the sun.

For Three.js, use a dedicated perspective camera under a group that defines the window plane. Place the scene along negative Z. Call the adapter’s `update()` just before rendering. A later `lookAt()` or `updateProjectionMatrix()` would overwrite the result. If gameplay already owns touch controls, use the tracker directly to avoid capturing those gestures.

## Camera and privacy

Tracking starts only on a user gesture. The demo requests no microphone access and loads its model from the same site. Frames and pose estimates stay in memory on the device. Hiding the page stops capture. Returning requires a new tap. Keep the camera optional and stop tracking before a camera scan or a wallet flow. Avoid collecting poses or linking them to identities.

## Reproducible assets and checks

The [setup script](scripts/assets.mjs) fetches the files below at build time, checks SHA-256 for each file and reuses matching local copies. Generated files are ignored by Git. Run `npm run check:assets` for an offline integrity check. Keep these files and their accompanying license notices together in releases.

| Source | Destination | Third-party license |
| --- | --- | --- |
| MediaPipe Tasks Vision 0.10.22-rc.20250304 and Google BlazeFace short-range float16 v1 | `dist/depth/vendor/` | Apache 2.0 |
| Fontsource Variable DM Sans and Fraunces 5.2.5 | `dist/fonts/` | SIL Open Font License 1.1 |

Serve `.mjs` as JavaScript and `.wasm` as `application/wasm`. Exclude the model and runtime from HTML route rewrites. Allow same-origin assets and WebAssembly compilation in the host’s content security policy.

The automated suite uses synthetic detections to exercise calibration, camera denial, interruption, pose math, touch controls and projection. Validate camera permissions, tracking quality and responsiveness on a physical iPhone before a production release.
