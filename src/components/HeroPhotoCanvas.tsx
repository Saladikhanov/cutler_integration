"use client";

import {
  CanvasTexture,
  Mesh,
  OrthographicCamera,
  PlaneGeometry,
  Scene,
  ShaderMaterial,
  SRGBColorSpace,
  Vector4,
  WebGLRenderer,
} from "three";
import { useEffect, useRef } from "react";
import type { Upgrade3dProps } from "@/components/use3dUpgrade";
import { coverTransform, parseObjectPosition } from "@/lib/photo-cover";

/** How long the change from one photo to the next takes. */
const TRANSITION_MS = 1300;
/** The canvas fades in over the page's own photo (they show the same picture) before the page's one is no longer needed. */
const FADE_MS = 320;
/** How many diagonal bands the change is cut into across the width (the barber pole). */
const BANDS = 9;
/** Frame-rate test: drawn with the real transition shader at its busiest, before anything is shown. */
const WARMUP_FRAMES = 8;
const TEST_FRAMES = 30;
const MAX_MEDIAN_MS = 24;
/** While running: this many drawn frames in a row averaging slower than this (ms) means it is too slow. */
const WATCH_FRAMES = 24;
const MAX_WATCH_MS = 45;
const GIVE_UP_MS = 10000;
/** The longest side of a photo's texture, in pixels: the photos are 1200 x 1600, and a phone's screen needs no more. */
const MAX_TEXTURE_SIDE = 1600;

const VERTEX = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}`;

// The barber pole: the picture is cut into diagonal bands, like the stripes of a pole, and the next photo fills each band
// in turn, left to right, alternately from the top and from the bottom. At uP = 0 it is exactly photo A, cropped like the
// page's own image (uCoverA / uCoverB: scale in xy, offset in zw).
const FRAGMENT = /* glsl */ `
uniform sampler2D uA;
uniform sampler2D uB;
uniform vec4 uCoverA;
uniform vec4 uCoverB;
uniform float uP;
uniform float uAspect;
uniform float uBands;
varying vec2 vUv;

vec2 cover(vec2 uv, vec4 c) { return uv * c.xy + c.zw; }

void main() {
  float k = floor((vUv.x * uAspect + (1.0 - vUv.y) * 0.35) * uBands);
  float local = clamp((uP * 1.7 - mod(k, 9.0) * 0.075) / 0.7, 0.0, 1.0);
  float along = mod(k, 2.0) < 0.5 ? (1.0 - vUv.y) : vUv.y;
  float showB = (1.0 - smoothstep(local - 0.02, local, along)) * step(0.0005, local);
  vec3 col = mix(texture2D(uA, cover(vUv, uCoverA)).rgb, texture2D(uB, cover(vUv, uCoverB)).rgb, showB);
  gl_FragColor = vec4(col, 1.0);
  #include <colorspace_fragment>
}`;

const ease = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);

/**
 * The home hero's photo transition in 3D (specs/003-hero-wordmark-3d, extended scope). It sits over the page's own
 * photos, which stay the server-rendered content and the fallback, and draws the same photo with the same crop
 * (including each photo's focus point, read from the page's own image) until the page changes `data-current`; then it
 * fills the next photo in over the old one in diagonal bands, like a barber pole. It uses the pictures the page has already downloaded, so it fetches nothing.
 * It draws only while a change is under way. The only other file that imports three.js besides the wordmark's.
 */
export function HeroPhotoCanvas({ onReady, onFail }: Upgrade3dProps) {
  const host = useRef<HTMLDivElement>(null);
  const callbacks = useRef({ onReady, onFail });
  useEffect(() => {
    callbacks.current = { onReady, onFail };
  });

  useEffect(() => {
    const element = host.current;
    const root = element?.parentElement;
    if (!element || !root) return;
    let disposed = false;
    const fail = () => {
      if (!disposed) callbacks.current.onFail();
    };

    // The page's own photos, in the Studio's order (data-i), and what they are made of.
    const slots = Array.from(root.querySelectorAll<HTMLElement>("[data-i]")).sort(
      (a, b) => Number(a.dataset.i) - Number(b.dataset.i),
    );
    const images = slots.map((slot) => slot.querySelector("img"));
    if (images.length < 2 || images.some((image) => !image)) {
      fail();
      return;
    }
    const pictures = images as HTMLImageElement[];

    let renderer: WebGLRenderer;
    try {
      renderer = new WebGLRenderer({ antialias: false, alpha: false, powerPreference: "default" });
    } catch {
      fail();
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    const canvas = renderer.domElement;
    canvas.style.cssText = `position:absolute;inset:0;width:100%;height:100%;display:block;opacity:0;transition:opacity ${FADE_MS}ms ease-out`;
    element.append(canvas);

    const scene = new Scene();
    const camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
    const textures: CanvasTexture[] = [];
    const covers = pictures.map(() => new Vector4(1, 1, 0, 0));
    const material = new ShaderMaterial({
      vertexShader: VERTEX,
      fragmentShader: FRAGMENT,
      uniforms: {
        uA: { value: null },
        uB: { value: null },
        uCoverA: { value: covers[0] },
        uCoverB: { value: covers[0] },
        uP: { value: 0 },
        uAspect: { value: 1 },
        uBands: { value: BANDS },
      },
    });
    const geometry = new PlaneGeometry(2, 2);
    scene.add(new Mesh(geometry, material));

    let shown = Math.max(0, Math.min(Number(root.dataset.current) || 0, pictures.length - 1));
    let target = shown;
    let from = shown;
    let start = 0;
    let visible = true;
    let phase: "loading" | "test" | "idle" = "loading";
    let loop: number | undefined;
    let last = 0;
    const times: number[] = [];

    const setPair = (a: number, b: number, p: number) => {
      material.uniforms.uA.value = textures[a];
      material.uniforms.uB.value = textures[b];
      material.uniforms.uCoverA.value = covers[a];
      material.uniforms.uCoverB.value = covers[b];
      material.uniforms.uP.value = p;
    };
    const draw = () => renderer.render(scene, camera);
    const rest = (index: number) => {
      shown = target = from = index;
      setPair(index, index, 0);
      draw();
    };

    const fit = () => {
      const width = root.clientWidth;
      const height = root.clientHeight;
      if (!width || !height) return;
      renderer.setSize(width, height, false);
      material.uniforms.uAspect.value = width / height;
      pictures.forEach((image, index) => {
        const [fx, fy] = parseObjectPosition(getComputedStyle(image).objectPosition);
        const c = coverTransform(image.naturalWidth / image.naturalHeight, width / height, fx, fy);
        covers[index].set(c.scaleX, c.scaleY, c.offsetX, c.offsetY);
      });
      if (phase === "idle" && loop === undefined) rest(target);
    };

    const schedule = () => {
      if (loop === undefined && !disposed && !document.hidden) loop = requestAnimationFrame(tick);
    };

    const tick = (now: number) => {
      loop = undefined;
      if (disposed) return;
      if (last) times.push(now - last);
      last = now;

      if (phase === "test") {
        // The busiest frame of the real shader, to see whether this device keeps up.
        setPair(shown, (shown + 1) % pictures.length, 0.5);
        draw();
        if (times.length >= WARMUP_FRAMES + TEST_FRAMES) {
          const sample = times.slice(WARMUP_FRAMES).sort((a, b) => a - b);
          if (sample[Math.floor(sample.length / 2)] > MAX_MEDIAN_MS) return fail();
          phase = "idle";
          times.length = 0;
          last = 0;
          rest(shown);
          canvas.style.opacity = "1";
          // Once it has faded in over the page's photo, the page's own crossfade is switched off (see the stylesheet).
          window.setTimeout(() => {
            if (!disposed) callbacks.current.onReady();
          }, FADE_MS + 40);
          return;
        }
        schedule();
        return;
      }

      // A change is under way.
      const p = Math.min((now - start) / TRANSITION_MS, 1);
      setPair(from, target, ease(p));
      draw();
      if (times.length >= WATCH_FRAMES) {
        const average = times.reduce((sum, value) => sum + value, 0) / times.length;
        if (average > MAX_WATCH_MS) return fail();
        times.length = 0;
      }
      if (p < 1) schedule();
      else {
        rest(target);
        last = 0;
        times.length = 0;
      }
    };

    // The page changes `data-current` when it is time for the next photo.
    const change = new MutationObserver(() => {
      if (phase !== "idle") return;
      const next = Math.max(0, Math.min(Number(root.dataset.current) || 0, pictures.length - 1));
      if (next === target) return;
      if (!visible || document.hidden) return rest(next);
      // If one is still under way, go on from the photo it was heading to.
      from = target;
      target = next;
      start = performance.now();
      last = 0;
      schedule();
    });
    change.observe(root, { attributes: true, attributeFilter: ["data-current"] });

    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    observer.observe(root);
    const resize = new ResizeObserver(fit);
    resize.observe(root);
    const onVisibility = () => {
      if (document.hidden) {
        last = 0;
        if (phase === "idle")
          rest(Math.max(0, Math.min(Number(root.dataset.current) || 0, pictures.length - 1)));
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    const onContextLost = (event: Event) => {
      event.preventDefault();
      fail();
    };
    canvas.addEventListener("webglcontextlost", onContextLost);

    // The page's photos may not have loaded yet (the ones not on show load lazily): ask for them now and wait.
    const giveUp = window.setTimeout(fail, GIVE_UP_MS);
    pictures.forEach((image) => {
      image.loading = "eager";
    });
    Promise.all(
      pictures.map((image) =>
        image.complete && image.naturalWidth > 0 ? Promise.resolve() : image.decode(),
      ),
    )
      .then(() => {
        if (disposed) return;
        window.clearTimeout(giveUp);
        if (pictures.some((image) => !image.naturalWidth || !image.naturalHeight)) return fail();
        // A snapshot of each photo in a canvas of its own, not the page's live image: next/image may swap an <img> for
        // another size after it has loaded, and a texture's memory is sized once (the swap made the picture black).
        for (const image of pictures) {
          const scale = Math.min(
            1,
            MAX_TEXTURE_SIDE / Math.max(image.naturalWidth, image.naturalHeight),
          );
          const snapshot = document.createElement("canvas");
          snapshot.width = Math.max(1, Math.round(image.naturalWidth * scale));
          snapshot.height = Math.max(1, Math.round(image.naturalHeight * scale));
          const context = snapshot.getContext("2d");
          if (!context) return fail();
          context.drawImage(image, 0, 0, snapshot.width, snapshot.height);
          const texture = new CanvasTexture(snapshot);
          texture.colorSpace = SRGBColorSpace;
          textures.push(texture);
        }
        fit();
        shown = Math.max(0, Math.min(Number(root.dataset.current) || 0, pictures.length - 1));
        target = from = shown;
        phase = "test";
        schedule();
      })
      .catch(fail);

    return () => {
      disposed = true;
      window.clearTimeout(giveUp);
      if (loop !== undefined) cancelAnimationFrame(loop);
      change.disconnect();
      observer.disconnect();
      resize.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      textures.forEach((texture) => texture.dispose());
      material.dispose();
      geometry.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    };
  }, []);

  return <div ref={host} aria-hidden="true" className="photo-3d-canvas" />;
}
