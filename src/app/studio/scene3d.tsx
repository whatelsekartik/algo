"use client";
// Lazy Three.js 2D/3D scene for Studio `calls` and `table`. Loads three
// only when the 3D toggle is on (dynamic import below, and the component
// itself is ssr:false) — the default 2D blueprint never pays for WebGL.
// Style: minimalist monochrome architectural — paper-white solids, ink
// wireframe edges, the active cell inverted black, duplicates stacked.
// If WebGL is unavailable the parent keeps the 2D scene and we say so.
import { useEffect, useRef, useState } from "react";
import type { Terrain, CallCity } from "./layout3d";
import type { CallStatus } from "./overlap";

export type Scene3DProps =
  | { kind: "table"; terrain: Terrain; marks?: Map<number, CallStatus> }
  | { kind: "city"; city: CallCity; marks?: Map<number, CallStatus> };

export default function Scene3D(props: Scene3DProps) {
  const host = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  const { kind } = props;
  const terrain = kind === "table" ? props.terrain : null;
  const city = kind === "city" ? props.city : null;
  const marks = props.marks;

  useEffect(() => {
    let alive = true;
    let raf = 0;
    const disposables: { dispose: () => void }[] = [];
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const el = host.current;
    (async () => {
      if (!el) return;
      let THREE: typeof import("three");
      let OrbitControls: typeof import("three/examples/jsm/controls/OrbitControls.js").OrbitControls;
      try {
        THREE = await import("three");
        ({ OrbitControls } = await import(
          "three/examples/jsm/controls/OrbitControls.js"
        ));
        const probe = document.createElement("canvas");
        if (!probe.getContext("webgl2") && !probe.getContext("webgl"))
          throw Error("WebGL unavailable");
      } catch {
        if (alive) setFailed(true);
        return;
      }
      if (!alive) return;

      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
      el.appendChild(renderer.domElement);
      disposables.push(renderer);

      const scene = new THREE.Scene();
      scene.background = new THREE.Color("#fafafa");
      const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 200);
      const controls = new OrbitControls(camera, renderer.domElement);
      controls.enableDamping = !reduced;
      scene.add(new THREE.AmbientLight(0xffffff, 1.1));
      const dir = new THREE.DirectionalLight(0xffffff, 1.6);
      dir.position.set(6, 10, 4);
      scene.add(dir);

      const paper = new THREE.MeshStandardMaterial({
        color: 0xf2f2f2,
        roughness: 0.9,
        metalness: 0,
      });
      const ink = new THREE.MeshStandardMaterial({
        color: 0x111111,
        roughness: 0.85,
        metalness: 0,
      });
      const ridgeMat = new THREE.MeshStandardMaterial({
        color: 0xcfcfcf,
        roughness: 0.9,
        metalness: 0,
      });
      const wireMat = new THREE.MeshBasicMaterial({
        color: 0x111111,
        wireframe: true,
      });
      const edgeDark = new THREE.LineBasicMaterial({ color: 0x111111 });
      const edgeLight = new THREE.LineBasicMaterial({ color: 0xffffff });
      disposables.push(paper, ink, ridgeMat, wireMat, edgeDark, edgeLight);

      const addBox = (
        x: number,
        y: number,
        z: number,
        sx: number,
        sy: number,
        sz: number,
        mat: import("three").Material,
        edge: import("three").Material,
      ) => {
        const geo = new THREE.BoxGeometry(sx, sy, sz);
        disposables.push(geo);
        const mesh = new THREE.Mesh(geo, mat);
        mesh.position.set(x, y, z);
        const edges = new THREE.LineSegments(new THREE.EdgesGeometry(geo), edge);
        disposables.push(edges.geometry);
        mesh.add(edges);
        scene.add(mesh);
        return mesh;
      };

      if (kind === "table" && terrain) {
        for (const c of terrain.cells) {
          addBox(
            c.x,
            c.height / 2,
            c.z,
            0.86,
            Math.max(0.12, c.height),
            0.86,
            c.active ? ink : c.ridge ? ridgeMat : paper,
            c.active ? edgeLight : edgeDark,
          );
        }
        camera.position.set(
          terrain.cols / 2 + 4,
          terrain.maxHeight + 4,
          terrain.rows + 5,
        );
        controls.target.set(terrain.cols / 2, 0.6, terrain.rows / 2);
      } else if (kind === "city" && city) {
        for (const col of city.columns) {
          const mark = marks?.get(col.node);
          const mat = mark === "hit" ? wireMat : mark === "recompute" ? ink : paper;
          const h = 1.3;
          addBox(
            col.x * 1.15,
            col.stack * 1.6 + h / 2,
            col.z * 1.15,
            0.72,
            h,
            0.72,
            mat,
            mark === "recompute" ? edgeLight : edgeDark,
          );
        }
        const spanX = Math.max(1, ...city.columns.map((c) => c.x));
        camera.position.set(spanX * 0.6 + 3, 5.5, city.maxDepth + 6);
        controls.target.set(spanX * 0.6, 1, city.maxDepth / 2);
      }
      controls.update();

      const resize = () => {
        const w = el.clientWidth || 640;
        const h = el.clientHeight || 360;
        renderer.setSize(w, h);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      };
      resize();
      const ro = new ResizeObserver(resize);
      ro.observe(el);
      disposables.push({ dispose: () => ro.disconnect() });

      if (reduced) {
        const render = () => renderer.render(scene, camera);
        render();
        controls.addEventListener("change", render);
        disposables.push({
          dispose: () => controls.removeEventListener("change", render),
        });
      } else {
        const loop = () => {
          raf = requestAnimationFrame(loop);
          controls.update();
          renderer.render(scene, camera);
        };
        loop();
      }
    })();

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      for (const d of disposables) {
        try {
          d.dispose();
        } catch {
          /* already gone */
        }
      }
      el?.querySelectorAll("canvas").forEach((c) => c.remove());
    };
    // Rebuild when the geometry identity changes (step scrub sync).
  }, [kind, terrain, city, marks]);

  if (failed)
    return (
      <p className="help" role="status">
        3D needs WebGL, which this browser declined — staying in the 2D
        blueprint above. Use the 2D toggle to return.
      </p>
    );
  return (
    <div
      ref={host}
      className="scene3d"
      role="img"
      aria-label={
        kind === "table"
          ? "3D DP table terrain. Drag to orbit, scroll to zoom."
          : "3D recursion city. Drag to orbit, scroll to zoom."
      }
    />
  );
}
