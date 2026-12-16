// POTIFY | Viewer position for a single user, in screen coordinates.
// Call start() from a tap. No frames or landmarks leave the page.
const zero = () => ({ x: 0, y: 0, z: 0 });
const clamp = n => Math.min(1, Math.max(-1, n));
const soften = (n, gap) => Math.sign(n) * Math.max(0, Math.abs(n) - gap) / (1 - gap);
const stopStream = stream => stream?.getTracks().forEach(track => track.stop());

// Positions are expressed in approximate eye lengths so changes in face
// size alone don't move an off-center viewer sideways. Use the raw front
// camera image (unmirrored). The screen axes point right, up and toward it.
function measure(detection, width, height) {
  const [left, right, , mouth] = detection.keypoints || [];
  const box = detection.boundingBox;
  if (!left || !right || !box) return;
  const midX = (left.x + right.x) * width / 2;
  const midY = (left.y + right.y) * height / 2;
  const span = Math.hypot((left.x - right.x) * width, (left.y - right.y) * height);
  if (span < 8 || midX < 0 || midX > width || midY < 0 || midY > height) return;
  // Roll-invariant distances in pixels. Blend across the head, eyes and
  // vertical midline so turning the head has less effect on apparent depth.
  const vertical = mouth ? Math.hypot(midX - mouth.x * width, midY - mouth.y * height) : span;
  const scale = 0.55 * box.width / 2.5 + 0.25 * span + 0.20 * vertical;
  if (!(scale > 8) || !Number.isFinite(midX + midY + scale)) return;
  return { x: (width / 2 - midX) / scale, y: (height / 2 - midY) / scale, scale };
}

function neutral(samples) {
  const center = {};
  for (const axis of ['x', 'y', 'scale']) {
    const sorted = samples.map(p => p[axis]).sort((a, b) => a - b);
    const median = sorted[Math.floor(sorted.length / 2)];
    const trim = Math.floor(sorted.length * 0.2);
    const spread = sorted[sorted.length - 1 - trim] - sorted[trim];
    if (spread > (axis === 'scale' ? median * 0.065 : 0.13)) return null;
    center[axis] = median;
  }
  return center;
}

function target(measurement, base) {
  return {
    x: clamp(soften(0.52 * (measurement.x - base.x), 0.012)),
    y: clamp(soften(0.52 * (measurement.y - base.y), 0.012)),
    z: clamp(soften(2.55 * (1 - base.scale / measurement.scale), 0.04))
  };
}

function ease(pose, goal, dt, lost) {
  for (const axis of ['x', 'y', 'z']) {
    const delta = goal[axis] - pose[axis];
    // Smooth stationary jitter more heavily than intentional leans.
    const tau = lost ? 120 : (axis === 'z' ? 185 : 78) / (1 + 12 * Math.abs(delta));
    pose[axis] += delta * (1 - Math.exp(-dt / Math.max(tau, 26)));
    if (Math.abs(pose[axis]) < 0.0005) pose[axis] = 0;
  }
}

const permissionErrors = {
  NotAllowedError: 'Allow Camera in Safari’s Website Settings, then try again.',
  SecurityError: 'Open this page directly in Safari and allow camera access.',
  NotFoundError: 'No front camera found. Try touch controls.',
  OverconstrainedError: 'A front camera is unavailable. Try touch controls.',
  NotReadableError: 'Close other camera apps and try again.',
  AbortError: 'Camera interrupted. Tap to try again.'
};

async function loadDetector(directory, isCurrent) {
  const { FilesetResolver, FaceDetector } = await import(/* @vite-ignore */ directory + 'vision_bundle.mjs');
  if (!isCurrent()) return;
  const files = await FilesetResolver.forVisionTasks(directory + 'wasm');
  if (!isCurrent()) return;
  return FaceDetector.createFromOptions(files, {
    baseOptions: { modelAssetPath: directory + 'face.tflite', delegate: 'CPU' },
    runningMode: 'VIDEO',
    minDetectionConfidence: 0.58
  });
}

/**
 * Camera-only position source. Supply onPose({x,y,z}) for normalized
 * values in [-1, 1] and onStatus({state,message}) for user feedback.
 * assetsURL optionally specifies a directory relative to this module,
 * or an absolute URL. Serve the complete vendor folder from your app.
 */
export function createTracker({
  onPose = () => {}, onStatus = () => {}, assetsURL = './vendor/'
} = {}) {
  const directory = new URL(String(assetsURL).replace(/\/*$/, '/'), import.meta.url).href;
  let active = null;
  let destroyed = false;
  let state = 'idle';

  function status(next, message) {
    if (next === state && next !== 'error') return;
    state = next;
    onStatus({ state, message });
  }

  function release(session, error) {
    if (!session || active !== session) return;
    active = null;
    session.cancel();
    cancelAnimationFrame(session.frame);
    clearTimeout(session.timeout);
    window.removeEventListener('pagehide', stop);
    document.removeEventListener('visibilitychange', visibility);
    stopStream(session.stream);
    const video = session.video;
    if (video) {
      video.onerror = null;
      video.pause();
      video.srcObject = null;
      video.remove();
    }
    try { session.detector?.close(); } catch { /* Already closed by the runtime. */ }
    onPose(zero());
    if (error) status('error', error);
    else status('idle', 'Camera off.');
  }

  function stop() { release(active); }
  function visibility() { if (document.hidden) stop(); }
  function destroy() { destroyed = true; stop(); }

  function recenter() {
    const s = active;
    if (!s?.detector || !s.running) return false;
    s.base = null;
    s.samples = [];
    s.lastSeen = performance.now();
    s.pose = zero();
    onPose(zero());
    status('calibrating', 'Look straight ahead and hold still.');
    return true;
  }

  function update(s, detections, width, height, now) {
    const dt = Math.min(80, Math.max(1, now - s.lastUpdate));
    s.lastUpdate = now;
    if (width !== s.width || height !== s.height) {
      s.width = width;
      s.height = height;
      recenter();
    }
    // Do not jump between viewers when a second person enters the frame.
    const head = detections.length === 1 && measure(detections[0], width, height);
    if (!head) {
      s.samples.length = 0;
      if (now - s.lastSeen > 450) {
        status('lost', detections.length > 1 ? 'Keep one face in view.' : 'Move your face into view.');
        ease(s.pose, zero(), dt, true);
        onPose({ ...s.pose });
      }
      return;
    }
    s.lastSeen = now;
    if (!s.base) {
      status('calibrating', 'Look straight ahead and hold still.');
      s.samples.push({ ...head, time: now });
      if (s.samples.length > 12) s.samples.shift();
      if (s.samples.length < 6 || now - s.samples[0].time < 240) return;
      s.base = neutral(s.samples);
      if (!s.base) return;
      s.samples.length = 0;
    }
    status('tracking', 'Lean gently from side to side.');
    ease(s.pose, target(head, s.base), dt, false);
    onPose({ ...s.pose });
  }

  function tick(s, now) {
    if (active !== s) return;
    const video = s.video;
    if (now - s.lastUpdate > 5000) {
      release(s, 'Camera paused. Tap to try again.');
      return;
    }
    if (video.readyState >= 2 && video.videoWidth && video.videoHeight &&
        now - s.lastUpdate >= 32 && s.lastVideoTime !== video.currentTime) {
      s.lastVideoTime = video.currentTime;
      let result;
      try {
        result = s.detector.detectForVideo(video, now);
      } catch {
        release(s, 'Tracking interrupted. Try again or use touch.');
        return;
      }
      update(s, result.detections, video.videoWidth, video.videoHeight, now);
    }
    if (active === s) s.frame = requestAnimationFrame(t => tick(s, t));
  }

  async function open(s) {
    const current = () => active === s;
    let stage = 'permission';
    try {
      status('requesting', 'Allow access to the front camera.');
      if (!current()) return false;
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'user' }, width: { ideal: 640 }, height: { ideal: 480 },
                 frameRate: { ideal: 30, max: 30 } },
        audio: false
      });
      if (!current()) { stopStream(stream); return false; }
      s.stream = stream;
      const track = stream.getVideoTracks()[0];
      if (!track || track.getSettings?.().facingMode === 'environment') {
        release(s, permissionErrors.NotFoundError);
        return false;
      }
      track.addEventListener('ended', () => release(s, 'Camera disconnected. Tap to try again.'), { once: true });
      stage = 'playback';
      status('loading', 'Preparing on-device tracking…');
      if (!current()) return false;
      s.timeout = setTimeout(() => release(s, 'Tracking took too long to load. Check your connection and retry.'), 30000);
      // Keep a muted, inline video in the document for Safari. This video
      // is never drawn onto the scene or sent to a server.
      const video = s.video = document.createElement('video');
      video.muted = video.defaultMuted = video.autoplay = video.playsInline = true;
      video.setAttribute('playsinline', '');
      video.setAttribute('webkit-playsinline', '');
      video.setAttribute('aria-hidden', 'true');
      video.style.cssText = 'position:fixed;left:0;top:0;width:2px;height:2px;opacity:0;pointer-events:none';
      video.onerror = () => release(s, 'Camera unavailable. Tap to try again.');
      document.body.appendChild(video);
      video.srcObject = stream;
      await video.play();
      if (!current()) return false;
      stage = 'model';
      const detector = await loadDetector(directory, current);
      if (!current()) { detector?.close(); return false; }
      s.detector = detector;
      clearTimeout(s.timeout);
      s.running = true;
      s.lastUpdate = performance.now();
      s.width = video.videoWidth;
      s.height = video.videoHeight;
      recenter();
      if (current()) s.frame = requestAnimationFrame(t => tick(s, t));
      return current();
    } catch (error) {
      const message = stage === 'model' ? 'Couldn’t load tracking. Check your connection and retry.'
        : stage === 'playback' ? 'Camera preview unavailable. Open in Safari and try again.'
        : permissionErrors[error.name] || 'Couldn’t start the camera. Try again or use touch.';
      release(s, message);
      return false;
    }
  }

  function start() {
    if (destroyed) return Promise.resolve(false);
    if (active) return active.ready;
    if (!globalThis.isSecureContext || !globalThis.navigator?.mediaDevices?.getUserMedia) {
      status('error', 'Open the secure link directly in Safari to use the camera.');
      return Promise.resolve(false);
    }
    if (document.hidden) return Promise.resolve(false);
    const s = active = {};
    window.addEventListener('pagehide', stop);
    document.addEventListener('visibilitychange', visibility);
    const cancelled = new Promise(resolve => { s.cancel = () => resolve(false); });
    s.ready = Promise.race([open(s), cancelled]);
    return s.ready;
  }

  return { start, stop, recenter, destroy };
}
