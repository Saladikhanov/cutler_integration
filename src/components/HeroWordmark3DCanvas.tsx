"use client";

import {
  Box2,
  Color,
  DoubleSide,
  ExtrudeGeometry,
  Group,
  Mesh,
  MeshBasicMaterial,
  PerspectiveCamera,
  Scene,
  Vector2,
  WebGLRenderer,
} from "three";
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js";
import { useEffect, useRef } from "react";
import type { Upgrade3dProps } from "@/components/use3dUpgrade";

/** The traced wordmark's size (its viewBox), the box the flat wordmark occupies. */
const VIEW_W = 3276;
const VIEW_H = 845;
/**
 * Extra room around the box so the bevel and the turning letters are not cut: a few pixels at the sides (the wordmark
 * nearly fills a phone's width, and a wider canvas would make the page scroll sideways) and a share of the height above
 * and below.
 */
const PAD_X_PX = 6;
const PAD_Y = 0.45;
const DEPTH = 220;
const BEVEL = 10;
/** Far away on purpose: the nearer the camera, the more of each letter's side wall shows even at rest. */
const CAMERA_Z = 14000;
/** Frame-rate test: after this many warm-up frames the median frame must be under this many milliseconds. */
const WARMUP_FRAMES = 10;
const TEST_FRAMES = 40;
const MAX_MEDIAN_MS = 22;
/** Afterwards: any run of this many drawn frames averaging slower than this many milliseconds is too slow. */
const WATCH_FRAMES = 90;
const MAX_WATCH_MS = 40;
/** The showcase: each letter in turn flips a full turn around its own upright axis, so its depth shows from every side. */
const FLIP_MS = 1300;
const STAGGER_MS = 140;
/** It plays once on load and then repeats now and then; between rolls the wordmark is still and flat. */
const REPEAT_MS = 7000;

/** The 3D canvas fades in over the flat wordmark (they are the same at rest) before the flat one is hidden. */
const FADE_MS = 320;
/**
 * The glint: a soft light band that sweeps across the letters in step with the roll, left to right, tilted a little.
 * Its half-width and how far it whitens what it passes over (white letters cannot get brighter, so it shows on their
 * darker sides; on dark letters it shows on every face).
 */
const GLINT_WIDTH = 420;
const GLINT_STRENGTH = 0.6;
const GLINT_TILT = 0.35;

/**
 * The sides and bevel are one solid tone, not shaded: light letters get a mid grey, dark letters a lighter grey, so the
 * thickness reads clearly against the front in both themes.
 */
function sideColor(ink: Color): Color {
  const luminance = 0.2126 * ink.r + 0.7152 * ink.g + 0.0722 * ink.b;
  const side = ink.clone();
  if (luminance > 0.4) side.multiplyScalar(0.55);
  else side.lerp(new Color(1, 1, 1), 0.28);
  return side;
}

/**
 * The 3D wordmark (specs/003-hero-wordmark-3d, plan.md): the owner's traced logo, extruded into solid letters and drawn
 * on a transparent canvas over the flat wordmark's box. At rest the front face is the flat wordmark's exact color and
 * shape; its depth shows only during the roll (each letter in turn flips a full turn while a light glint sweeps across).
 * It draws only while something moves, only while on screen, and gives up (onFail) rather than ever show a broken or slow logo. The only file that imports three.js.
 */
export function HeroWordmark3DCanvas({ onReady, onFail }: Upgrade3dProps) {
  const host = useRef<HTMLDivElement>(null);
  const callbacks = useRef({ onReady, onFail });
  useEffect(() => {
    callbacks.current = { onReady, onFail };
  });

  useEffect(() => {
    const element = host.current;
    const box = element?.parentElement;
    if (!element || !box) return;
    let disposed = false;
    const fail = () => {
      if (!disposed) callbacks.current.onFail();
    };

    let renderer: WebGLRenderer;
    try {
      renderer = new WebGLRenderer({ alpha: true, antialias: true, powerPreference: "default" });
    } catch {
      fail();
      return;
    }
    renderer.setClearColor(0x000000, 0);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    const canvas = renderer.domElement;
    canvas.style.cssText = `position:absolute;inset:0;width:100%;height:100%;display:block;opacity:0;transition:opacity ${FADE_MS}ms ease-out`;
    element.append(canvas);

    const scene = new Scene();
    const camera = new PerspectiveCamera(20, 1, 1000, 60000);
    camera.position.set(0, 0, CAMERA_Z);
    const front = new MeshBasicMaterial({ color: 0x000000 });
    const side = new MeshBasicMaterial({ color: 0x808080, side: DoubleSide });
    const group = new Group();
    scene.add(group);

    // The glint: one position and one strength, shared by both materials through a patched shader.
    const glint = { x: { value: 0 }, k: { value: 0 } };
    for (const material of [front, side])
      material.onBeforeCompile = (shader) => {
        shader.uniforms.uGlintX = glint.x;
        shader.uniforms.uGlintK = glint.k;
        shader.vertexShader = shader.vertexShader
          .replace("#include <common>", "#include <common>\nvarying vec3 vGlintPos;")
          .replace(
            "#include <begin_vertex>",
            "#include <begin_vertex>\nvGlintPos = (modelMatrix * vec4(transformed, 1.0)).xyz;",
          );
        shader.fragmentShader = shader.fragmentShader
          .replace(
            "#include <common>",
            "#include <common>\nuniform float uGlintX;\nuniform float uGlintK;\nvarying vec3 vGlintPos;",
          )
          .replace(
            "#include <opaque_fragment>",
            `float glintBand = uGlintK * (1.0 - smoothstep(0.0, ${GLINT_WIDTH.toFixed(1)}, abs(vGlintPos.x + vGlintPos.y * ${GLINT_TILT.toFixed(2)} - uGlintX)));
outgoingLight = mix(outgoingLight, vec3(1.0), glintBand * ${GLINT_STRENGTH.toFixed(2)});
#include <opaque_fragment>`,
          );
      };

    // Between rolls nothing moves: the wordmark is the flat one's exact size and shape.
    // The roll starts only once the frame-rate test has passed and the flat wordmark has been hidden (see `ready`).
    let waveStart = Number.POSITIVE_INFINITY;
    const letters: Group[] = [];
    let repeat: number | undefined;
    let visible = true;
    let passed = false;
    let revealAt = 0;
    let ready = false;
    let loop: number | undefined;
    const times: number[] = [];
    let last = 0;
    const geometries: ExtrudeGeometry[] = [];

    const applyColor = () => {
      const ink = new Color(getComputedStyle(box).color);
      front.color.copy(ink);
      side.color.copy(sideColor(ink));
    };

    const fit = () => {
      const width = box.clientWidth;
      const height = box.clientHeight;
      if (!width || !height) return;
      const w = width + 2 * PAD_X_PX;
      const h = height * (1 + 2 * PAD_Y);
      canvas.style.inset = "auto";
      canvas.style.left = `${-PAD_X_PX}px`;
      canvas.style.top = `${-height * PAD_Y}px`;
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      renderer.setSize(w, h, false);
      // One world unit is VIEW_W / width css pixels, so the front face (z = 0) covers the flat wordmark's box exactly.
      const worldHeight = (h * VIEW_W) / width;
      camera.fov = (2 * Math.atan(worldHeight / 2 / CAMERA_Z) * 180) / Math.PI;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      draw();
    };

    const draw = () => {
      renderer.render(scene, camera);
    };

    const tick = (now: number) => {
      loop = undefined;
      if (disposed) return;
      if (last) times.push(now - last);
      last = now;
      let waving = false;
      const started = waveStart <= now;
      letters.forEach((letter, index) => {
        const u = started ? (now - waveStart - index * STAGGER_MS) / FLIP_MS : 0;
        if (u > 0 && u < 1) waving = true;
        const e = Math.min(Math.max(u, 0), 1);
        const eased = e < 0.5 ? 4 * e * e * e : 1 - Math.pow(-2 * e + 2, 3) / 2;
        letter.rotation.y = eased * Math.PI * 2;
      });
      // The glint sweeps once across the wordmark while the letters roll; one frame past the end switches it off.
      const total = FLIP_MS + (letters.length - 1) * STAGGER_MS;
      const progress = started ? (now - waveStart) / total : -1;
      glint.k.value = progress > 0 && progress < 1 ? 1 : 0;
      glint.x.value = -VIEW_W / 2 - GLINT_WIDTH + progress * (VIEW_W + 2 * GLINT_WIDTH);
      if (Number.isFinite(waveStart) && now - waveStart < total + 80) waving = true;
      draw();

      if (!passed && times.length >= WARMUP_FRAMES + TEST_FRAMES) {
        const sample = times.slice(WARMUP_FRAMES).sort((a, b) => a - b);
        if (sample[Math.floor(sample.length / 2)] > MAX_MEDIAN_MS) return fail();
        passed = true;
        times.length = 0;
        canvas.style.opacity = "1";
        revealAt = now + FADE_MS + 40;
      }
      // Once the canvas has faded in over the flat wordmark, the flat one is hidden and the first roll starts.
      if (passed && !ready && now >= revealAt) {
        ready = true;
        callbacks.current.onReady();
      }
      // The flat wordmark is hidden by React re-rendering the wrapper, which on a busy phone can take longer than a few
      // frames; the first roll waits until that has actually happened, or the flat letters show behind the flip.
      if (
        ready &&
        !Number.isFinite(waveStart) &&
        element.parentElement?.dataset.wordmark3d === "ready"
      )
        waveStart = now + 60;
      if (ready && times.length >= WATCH_FRAMES) {
        const average = times.reduce((sum, value) => sum + value, 0) / times.length;
        if (average > MAX_WATCH_MS) return fail();
        times.length = 0;
      }
      const moving = waving || !ready || !Number.isFinite(waveStart);
      if (moving) schedule();
      else last = 0;
    };

    const schedule = () => {
      if (loop === undefined && visible && !document.hidden && !disposed)
        loop = requestAnimationFrame(tick);
    };

    const onContextLost = (event: Event) => {
      event.preventDefault();
      fail();
    };
    const onVisibility = () => {
      if (document.hidden) last = 0;
      else schedule();
    };

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) schedule();
      else last = 0;
    });
    observer.observe(box);
    const resize = new ResizeObserver(() => {
      applyColor();
      fit();
    });
    resize.observe(box);
    // A theme change (the toggle sets attributes on <html>, the device setting flips the color scheme).
    const theme = new MutationObserver(() => {
      applyColor();
      draw();
    });
    theme.observe(document.documentElement, { attributes: true });
    const scheme = window.matchMedia("(prefers-color-scheme: dark)");
    const onScheme = () => {
      applyColor();
      draw();
    };
    scheme.addEventListener("change", onScheme);
    document.addEventListener("visibilitychange", onVisibility);
    canvas.addEventListener("webglcontextlost", onContextLost);

    // The letters: the site's own traced file, even-odd fill (the R has a counter).
    fetch("/brand/logo-wordmark.svg")
      .then((response) => {
        if (!response.ok) throw new Error("wordmark");
        return response.text();
      })
      .then((text) => {
        if (disposed) return;
        const data = new SVGLoader().parse(text);
        const shapes = data.paths.flatMap((path) => SVGLoader.createShapes(path));
        // One mesh per letter (shapes that overlap in x belong together), each turning about its own center.
        const parts = shapes
          .map((shape) => {
            const bounds = new Box2();
            shape.getPoints().forEach((point) => bounds.expandByPoint(point));
            return { shape, bounds };
          })
          .sort((a, b) => a.bounds.min.x - b.bounds.min.x);
        const clusters: { shapes: typeof shapes; bounds: Box2 }[] = [];
        for (const part of parts) {
          const current = clusters[clusters.length - 1];
          if (current && part.bounds.min.x <= current.bounds.max.x) {
            current.shapes.push(part.shape);
            current.bounds.union(part.bounds);
          } else clusters.push({ shapes: [part.shape], bounds: part.bounds.clone() });
        }
        for (const cluster of clusters) {
          const center = cluster.bounds.getCenter(new Vector2());
          const geometry = new ExtrudeGeometry(cluster.shapes, {
            depth: DEPTH,
            bevelEnabled: true,
            bevelThickness: BEVEL,
            bevelSize: 8,
            bevelSegments: 2,
            curveSegments: 6,
          });
          // Turn about the letter's own center (middle of its depth too), then flip SVG's downward y axis.
          geometry.translate(-center.x, -center.y, -DEPTH / 2);
          geometries.push(geometry);
          const mesh = new Mesh(geometry, [front, side]);
          mesh.scale.y = -1;
          const letter = new Group();
          // The front face ends up at z = 0, so at rest it covers the flat wordmark's box.
          letter.position.set(center.x - VIEW_W / 2, VIEW_H / 2 - center.y, -(DEPTH / 2 + BEVEL));
          letter.add(mesh);
          group.add(letter);
          letters.push(letter);
        }
        applyColor();
        fit();
        repeat = window.setInterval(() => {
          if (!ready || !visible || document.hidden) return;
          if (element.parentElement?.dataset.wordmark3d !== "ready") return;
          waveStart = performance.now();
          schedule();
        }, REPEAT_MS);
        schedule();
      })
      .catch(fail);

    return () => {
      disposed = true;
      if (loop !== undefined) cancelAnimationFrame(loop);
      observer.disconnect();
      resize.disconnect();
      theme.disconnect();
      scheme.removeEventListener("change", onScheme);
      document.removeEventListener("visibilitychange", onVisibility);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      if (repeat !== undefined) clearInterval(repeat);
      geometries.forEach((geometry) => geometry.dispose());
      front.dispose();
      side.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    };
  }, []);

  return <div ref={host} aria-hidden="true" className="wordmark-3d-canvas" />;
}
