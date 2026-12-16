// Run with node --test tracker.test.mjs. No camera, network, or real frames.
import { test, beforeEach, afterEach, after } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { createTracker } from '../dist/depth/potify-tracker.mjs';

const dir = mkdtempSync(join(tmpdir(), 'potify-test-'));
const assetsURL = pathToFileURL(dir);
writeFileSync(join(dir, 'vision_bundle.mjs'), `
export const FilesetResolver = { forVisionTasks: async path => ({ path }) };
export const FaceDetector = {
  createFromOptions: (files, options) => globalThis.fakeModel(files.path, options)
};
`);
after(() => rmSync(dir, { force: true, recursive: true }));

const zero = { x: 0, y: 0, z: 0 };
let tracker, frames, time, video, stream, track, options, requests, closed, statuses, poses, detections;
const last = () => poses.at(-1);
const state = () => statuses.at(-1)?.state;

function fakeStream(facingMode = 'user') {
  const t = Object.assign(new EventTarget(), {
    stopped: false,
    stop() { this.stopped = true; },
    getSettings: () => ({ facingMode })
  });
  return { getTracks: () => [t], getVideoTracks: () => [t] };
}

beforeEach(() => {
  frames = new Map();
  time = performance.now();
  requests = closed = 0;
  statuses = [];
  poses = [];
  detections = [];
  stream = fakeStream();
  track = stream.getVideoTracks()[0];
  const window = new EventTarget();
  const document = Object.assign(new EventTarget(), {
    hidden: false,
    body: { appendChild(v) { video = v; } },
    createElement: tag => {
      assert.equal(tag, 'video');
      return {
        videoWidth: 480, videoHeight: 640, readyState: 4, currentTime: 0,
        style: {}, setAttribute() {}, pause() {}, remove() { this.removed = true; },
        async play() {}
      };
    }
  });
  let fid = 0;
  Object.assign(globalThis, {
    window, document, isSecureContext: true,
    requestAnimationFrame(fn) { frames.set(++fid, fn); return fid; },
    cancelAnimationFrame(id) { frames.delete(id); },
    fakeModel(path, args) {
      assert.equal(path, assetsURL.href + '/wasm');
      assert.equal(args.baseOptions.modelAssetPath, assetsURL.href + '/face.tflite');
      assert.equal(args.baseOptions.delegate, 'CPU');
      assert.equal(args.runningMode, 'VIDEO');
      return { detectForVideo: () => ({ detections }), close() { closed++; } };
    }
  });
  navigator.mediaDevices = {
    async getUserMedia(args) { options = args; requests++; return stream; }
  };
  tracker = createTracker({ assetsURL, onStatus: s => statuses.push(s), onPose: p => poses.push(p) });
});
afterEach(() => tracker.destroy());

// Input displacement is measured in units of a 60 mm eye span.
function face(x = 0, y = 0, scale = 1, roll = 0, yaw = 1) {
  const { videoWidth: w, videoHeight: h } = video;
  const span = 70 * scale;
  const point = (dx, dy) => ({
    x: 0.5 + span * (-x + dx * Math.cos(roll) - dy * Math.sin(roll)) / w,
    y: 0.5 + span * (-y + dy * Math.cos(roll) + dx * Math.sin(roll)) / h
  });
  return { boundingBox: { width: 2.5 * span }, keypoints: [
    point(-0.5 * yaw, 0), point(0.5 * yaw, 0), point(0, 0.45), point(0, 1)
  ] };
}
function send(input, count = 1, delta = 40) {
  detections = Array.isArray(input) ? input : [input];
  for (let i = 0; i < count; i++) {
    time += delta;
    video.currentTime += delta / 1000;
    const todo = [...frames.values()];
    frames.clear();
    for (const cb of todo) cb(time);
  }
}

test('tap starts camera once, live session cleans up on stop', async () => {
  assert.equal(requests, 0);
  assert.equal(tracker.recenter(), false);
  const pending = tracker.start();
  assert.equal(requests, 1);
  assert.equal(pending, tracker.start());
  assert.equal(await pending, true);
  assert.equal(options.audio, false);
  assert.equal(options.video.facingMode.ideal, 'user');
  assert.ok(video.muted && video.playsInline);
  assert.equal(video.srcObject, stream);
  assert.deepEqual(statuses.map(s => s.state), ['requesting', 'loading', 'calibrating']);
  tracker.stop();
  assert.ok(track.stopped && video.removed && video.srcObject === null);
  assert.equal(closed, 1);
  assert.equal(frames.size, 0);
  assert.equal(state(), 'idle');
  tracker.destroy();
  assert.equal(await tracker.start(), false);
});

test('stable calibration, signed screen axes, clamping and recenter', async () => {
  await tracker.start();
  for (let i = 0; i < 18; i++) send(face(i % 2));
  assert.equal(state(), 'calibrating');
  send(face(), 14);
  assert.equal(state(), 'tracking');
  assert.deepEqual(last(), zero);
  send(face(1.6, 0.55, 1.30), 15);
  assert.ok(last().x > 0.78 && last().x < 0.85);
  assert.ok(last().y > 0.25 && last().y < 0.32);
  assert.ok(last().z > 0.5 && last().z < 0.63);
  send(face(-3, -2.6, 0.55), 22);
  assert.ok(Object.values(last()).every(v => v >= -1 && v < -0.99));
  assert.equal(tracker.recenter(), true);
  send(face(-0.35, 0.3, 1.1), 12);
  assert.deepEqual(last(), zero);
});

test('depth change off-center and mild tilt or yaw barely affect lateral position', async () => {
  await tracker.start();
  send(face(0.38, -0.68), 12);
  send(face(0.38, -0.68, 1, 0.4, 0.95), 9);
  assert.deepEqual(last(), zero);
  send(face(0.38, -0.68, 1.2, 0.45), 10);
  assert.equal(last().x, 0);
  assert.equal(last().y, 0);
  assert.ok(last().z > 0.36);
});

test('brief loss holds position, long loss eases to neutral and reacquires', async () => {
  await tracker.start();
  send(face(), 10);
  send(face(1), 12);
  const prior = last();
  send([], 5);
  assert.equal(state(), 'tracking');
  assert.deepEqual(last(), prior);
  send([face(), face(-1)], 32);
  assert.equal(state(), 'lost');
  assert.deepEqual(last(), zero);
  send(face(-1), 9);
  assert.equal(state(), 'tracking');
  assert.ok(last().x < -0.45);
  video.videoWidth = 640;
  video.videoHeight = 480;
  send(face(-1));
  assert.equal(state(), 'calibrating');
  send(face(-1), 12);
  assert.deepEqual(last(), zero);
});

test('cancel pending permission; late stream is stopped, new session untouched', async () => {
  const old = fakeStream();
  const get = navigator.mediaDevices.getUserMedia;
  let grant;
  navigator.mediaDevices.getUserMedia = () => new Promise(resolve => { grant = resolve; });
  const pending = tracker.start();
  tracker.stop();
  assert.equal(await pending, false);
  navigator.mediaDevices.getUserMedia = get;
  assert.equal(await tracker.start(), true);
  grant(old);
  await Promise.resolve();
  assert.ok(old.getTracks()[0].stopped && !track.stopped);
  assert.equal(state(), 'calibrating');
});

test('permission denial is recoverable, page hiding releases devices', async () => {
  const get = navigator.mediaDevices.getUserMedia;
  navigator.mediaDevices.getUserMedia = async () => { throw { name: 'NotAllowedError' }; };
  assert.equal(await tracker.start(), false);
  assert.equal(state(), 'error');
  assert.match(statuses.at(-1).message, /Allow Camera/);
  navigator.mediaDevices.getUserMedia = get;
  assert.equal(await tracker.start(), true);
  document.hidden = true;
  document.dispatchEvent(new Event('visibilitychange'));
  assert.equal(state(), 'idle');
  assert.ok(track.stopped && video.removed);
  document.hidden = false;
  document.dispatchEvent(new Event('visibilitychange'));
  assert.equal(requests, 1);
});

test('insecure contexts and rear cameras never provide poses', async () => {
  globalThis.isSecureContext = false;
  assert.equal(await tracker.start(), false);
  assert.equal(requests, 0);
  globalThis.isSecureContext = true;
  stream = fakeStream('environment');
  assert.equal(await tracker.start(), false);
  assert.equal(state(), 'error');
  assert.ok(stream.getTracks()[0].stopped);
  assert.deepEqual(last(), zero);
});

test('failure during model loading releases stream, permits clean retry', async () => {
  const load = globalThis.fakeModel;
  globalThis.fakeModel = () => { throw new Error('missing'); };
  assert.equal(await tracker.start(), false);
  assert.equal(state(), 'error');
  assert.ok(track.stopped && video.removed);
  globalThis.fakeModel = load;
  stream = fakeStream();
  assert.ok(await tracker.start());
  stream.getTracks()[0].dispatchEvent(new Event('ended'));
  assert.equal(state(), 'error');
  assert.ok(video.removed);
  assert.equal(closed, 1);
});
