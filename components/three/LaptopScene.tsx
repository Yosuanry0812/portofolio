"use client";

import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import {
  CanvasTexture,
  Color,
  Group,
  LinearFilter,
  MathUtils,
  Object3D,
  PMREMGenerator,
  PlaneGeometry,
  MeshStandardMaterial,
  MeshBasicMaterial,
  PointLight,
  SRGBColorSpace,
  Sprite,
} from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { createCodeScreen, STATIC_TIME, type Mood } from "@/lib/code-screen";

export interface LaptopControl {
  theta: number;
  phi: number;
  dragging: boolean;
  lastInteract: number;
  invalidate: () => void;
}

/* ---------- Layout keyboard (satuan = lebar 1 tombol) ---------- */
const UNIT = 0.255;
const KEY_GAP = 0.03;
const ROW_SPEC: { d: number; pitch: number; keys: string }[] = [
  { d: 0.11, pitch: 0.15, keys: "esc:1.5 F1 F2 F3 F4 F5 F6 F7 F8 F9 F10 F11 F12 del:1.5" },
  { d: 0.2, pitch: 0.24, keys: "~|` !|1 @|2 #|3 $|4 %|5 ^|6 &|7 *|8 (|9 )|0 _|- +|= backspace:2" },
  { d: 0.2, pitch: 0.24, keys: "tab:1.5 Q W E R T Y U I O P {|[ }|] \\:1.5" },
  { d: 0.2, pitch: 0.24, keys: "caps:1.75 A S D F G H J K L :|; \"|' enter:2.25" },
  { d: 0.2, pitch: 0.24, keys: "shift:2.25 Z X C V B N M <|, >|. ?|/ shift:2.75" },
  { d: 0.2, pitch: 0.24, keys: "ctrl:1.25 fn:1.25 alt:1.25 :5.75 alt:1.25 ctrl:1.25 ←:0.75 ↑:0.75 ↓:0.75 →:0.75" },
];
interface KeyDef { top: string; label: string; x: number; z: number; w: number; d: number; col: number; row: number }
const KEYS: KeyDef[] = (() => {
  const out: KeyDef[] = [];
  let z = -0.95;
  ROW_SPEC.forEach((row) => {
    const tokens = row.keys.split(" ");
    let x = -(15 * UNIT) / 2;
    z += row.pitch / 2;
    tokens.forEach((tok) => {
      const at = tok.lastIndexOf(":");
      const hasW = at >= 0 && /^[0-9.]+$/.test(tok.slice(at + 1));
      const w = hasW ? Number(tok.slice(at + 1)) : 1;
      const text = hasW ? tok.slice(0, at) : tok;
      const [a, b] = text.includes("|") ? text.split("|") : ["", text];
      const idx = out.length;
      out.push({ top: a, label: b, x: x + (w * UNIT) / 2, z, w: w * UNIT - KEY_GAP, d: row.d, col: idx % 8, row: Math.floor(idx / 8) });
      x += w * UNIT;
    });
    z += row.pitch / 2;
  });
  return out;
})();
const ATLAS = { w: 1024, h: 1024, cols: 8, rows: 16 };
const LEGEND = { w: 0.22, h: 0.11 };

function legendAtlas() {
  const c = document.createElement("canvas");
  c.width = ATLAS.w;
  c.height = ATLAS.h;
  const g = c.getContext("2d")!;
  const cw = ATLAS.w / ATLAS.cols;
  const ch = ATLAS.h / ATLAS.rows;
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillStyle = "#f4f8ff";
  g.shadowColor = "rgba(210,228,255,0.95)";
  g.shadowBlur = 7;
  KEYS.forEach((k) => {
    const cx = k.col * cw + cw / 2;
    const cy = k.row * ch + ch / 2;
    const long = k.label.length > 1;
    if (k.top) {
      g.font = "600 22px ui-monospace, Menlo, Consolas, monospace";
      g.fillText(k.top, cx, cy - 15);
      g.font = "600 30px ui-monospace, Menlo, Consolas, monospace";
      g.fillText(k.label, cx, cy + 14);
    } else {
      g.font = `600 ${long ? (k.label.length > 4 ? 19 : 24) : 34}px ui-monospace, Menlo, Consolas, monospace`;
      g.fillText(k.label, cx, cy + 1);
    }
  });
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}
const MOOD_COLOR: Record<Mood, string> = { idle: "#58a6ff", error: "#f85149", ok: "#3fb950" };
const SYMBOLS = [
  { s: "{ }", c: "#58a6ff" },
  { s: "</>", c: "#f85149" },
  { s: "=>", c: "#3fb950" },
  { s: "&&", c: "#58a6ff" },
  { s: "[ ]", c: "#3fb950" },
  { s: "fn()", c: "#f85149" },
  { s: "0x", c: "#58a6ff" },
  { s: ";", c: "#3fb950" },
];

function glyphTexture(text: string, color: string) {
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 64;
  const g = c.getContext("2d")!;
  g.font = "600 34px ui-monospace, Consolas, monospace";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillStyle = color;
  g.fillText(text, 64, 34);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  return t;
}

function glowTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, "rgba(255,255,255,0.9)");
  grad.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  return new CanvasTexture(c);
}

function shadowTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(128, 128, 20, 128, 128, 128);
  grad.addColorStop(0, "rgba(0,0,0,0.75)");
  grad.addColorStop(0.55, "rgba(0,0,0,0.35)");
  grad.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 256, 256);
  return new CanvasTexture(c);
}

/** Pencahayaan studio berbasis environment map agar logam memantulkan cahaya secara realistis. */
function Studio() {
  const { gl, scene } = useThree();
  useEffect(() => {
    const pmrem = new PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const target = pmrem.fromScene(room, 0.04);
    scene.environment = target.texture;
    scene.environmentIntensity = 0.55;
    return () => {
      scene.environment = null;
      target.dispose();
      pmrem.dispose();
      room.dispose();
    };
  }, [gl, scene]);
  return null;
}

function Laptop({ control, motionOff }: { control: LaptopControl; motionOff: boolean }) {
  const root = useRef<Group>(null);
  const lid = useRef<Group>(null);
  const screenMat = useRef<MeshBasicMaterial>(null);
  const capGroups = useRef<(Group | null)[]>([]);
  const capMats = useRef<(MeshStandardMaterial | null)[]>([]);
  const light = useRef<PointLight>(null);
  const glow = useRef<{ color: Color }>(null);
  const sprites = useRef<Sprite[]>([]);
  const { invalidate } = useThree();
  const st = useRef({ theta: 0, phi: 0, sway: 1, last: -1, mood: new Color(MOOD_COLOR.idle) });
  const pressed = useRef(new Float32Array(KEYS.length));
  const dummy = useMemo(() => new Object3D(), []);
  const capBase = useMemo(() => new Color("#171c23"), []);
  const capLit = useMemo(() => new Color("#3a4452"), []);
  const atlas = useMemo(() => legendAtlas(), []);
  const legendMat = useMemo(() => new MeshBasicMaterial({ map: atlas, transparent: true, depthWrite: false, toneMapped: false }), [atlas]);
  const legendGeos = useMemo(
    () =>
      KEYS.map((k) => {
        const sc = Math.min(1, (k.d * 0.78) / LEGEND.h);
        const geo = new PlaneGeometry(LEGEND.w * sc, LEGEND.h * sc);
        const uv = geo.attributes.uv;
        const u0 = k.col / ATLAS.cols, u1 = (k.col + 1) / ATLAS.cols;
        const v0 = 1 - (k.row + 1) / ATLAS.rows, v1 = 1 - k.row / ATLAS.rows;
        for (let n = 0; n < uv.count; n++) uv.setXY(n, uv.getX(n) === 0 ? u0 : u1, uv.getY(n) === 0 ? v0 : v1);
        return geo;
      }),
    [],
  );
  const capGeos = useMemo(() => {
    const cache = new Map<string, RoundedBoxGeometry>();
    return KEYS.map((k) => {
      const id = `${k.w.toFixed(3)}x${k.d.toFixed(3)}`;
      let geo = cache.get(id);
      if (!geo) {
        geo = new RoundedBoxGeometry(k.w, 0.06, k.d, 3, 0.014);
        cache.set(id, geo);
      }
      return geo;
    });
  }, []);
  const bodyGeo = useMemo(() => new RoundedBoxGeometry(4.3, 0.14, 2.9, 4, 0.05), []);
  const lidGeo = useMemo(() => new RoundedBoxGeometry(4.3, 2.8, 0.09, 4, 0.045), []);
  const padGeo = useMemo(() => new RoundedBoxGeometry(1.6, 0.012, 0.85, 3, 0.006), []);
  const shadow = useMemo(() => shadowTexture(), []);

  const screen = useMemo(() => {
    const canvas = document.createElement("canvas");
    return { canvas, api: createCodeScreen(canvas) };
  }, []);
  const texture = useMemo(() => {
    const t = new CanvasTexture(screen.canvas);
    t.colorSpace = SRGBColorSpace;
    t.minFilter = LinearFilter;
    t.generateMipmaps = false;
    t.anisotropy = 4;
    return t;
  }, [screen]);
  const glyphs = useMemo(() => SYMBOLS.map((g) => glyphTexture(g.s, g.c)), []);
  const halo = useMemo(() => glowTexture(), []);
  useEffect(
    () => () => {
      texture.dispose();
      atlas.dispose();
      shadow.dispose();
      capGeos.forEach((g) => g.dispose());
      bodyGeo.dispose();
      lidGeo.dispose();
      padGeo.dispose();
      legendMat.dispose();
      legendGeos.forEach((g) => g.dispose());
      halo.dispose();
      glyphs.forEach((g) => g.dispose());
    },
    [texture, halo, glyphs, atlas, legendMat, legendGeos, shadow, capGeos, bodyGeo, lidGeo, padGeo],
  );
  useEffect(() => {
    control.invalidate = invalidate;
  }, [control, invalidate]);

  useFrame(({ clock }, dt) => {
    const g = root.current;
    if (!g) return;
    const s = st.current;
    const now = clock.elapsedTime;

    // Layar: digambar maksimal 24 kali per detik.
    let mood: Mood = "idle";
    let typing = false;
    if (motionOff) {
      if (s.last < 0) {
        const r = screen.api.draw(STATIC_TIME);
        mood = r.mood;
        texture.needsUpdate = true;
        s.last = 0;
      }
    } else if (now - s.last >= 1 / 24 || s.last < 0) {
      const r = screen.api.draw(now);
      mood = r.mood;
      typing = r.typing;
      s.last = now;
      texture.needsUpdate = true;
    }
    if (motionOff && mood === "idle") mood = "ok";

    // Warna cahaya mengikuti hasil build.
    if (!motionOff && s.last === now) {
      s.mood.lerp(new Color(MOOD_COLOR[mood]), 1 - Math.exp(-6 * dt));
    } else if (motionOff) s.mood.set(MOOD_COLOR.ok);
    light.current?.color.copy(s.mood);
    glow.current?.color.copy(s.mood);

    // Tombol turun halus saat "mengetik" (easing smoothstep, pulih eksponensial).
    {
      const p = pressed.current;
      if (typing && Math.random() < 0.5) p[Math.floor(Math.random() * KEYS.length)] = 1;
      const decay = Math.exp(-9 * dt);
      for (let i = 0; i < p.length; i++) {
        p[i] = p[i] < 0.002 ? 0 : p[i] * decay;
        const e = p[i] * p[i] * (3 - 2 * p[i]);
        const grp = capGroups.current[i];
        if (grp) grp.position.y = -e * 0.026;
        capMats.current[i]?.color.lerpColors(capBase, capLit, e);
      }
    }

    // Layar membuka perlahan lalu menyala (easing cubic); tanpa animasi bila motion off.
    const t = motionOff ? 1 : MathUtils.clamp((now - 0.35) / 2.0, 0, 1);
    const eased = 1 - Math.pow(1 - t, 3);
    if (lid.current) lid.current.rotation.x = MathUtils.lerp(1.5, -0.2, eased);
    const lit = MathUtils.smoothstep(eased, 0.5, 0.95);
    screenMat.current?.color.setScalar(lit);
    if (light.current) light.current.intensity = 6 * lit;
    if (!motionOff && t < 1) invalidate();

    // Rig: goyang pelan + drag.
    const idle = performance.now() - control.lastInteract > 2500;
    const swayTarget = motionOff || control.dragging || !idle ? 0 : 1;
    s.sway += (swayTarget - s.sway) * (1 - Math.exp(-2 * dt));
    const kk = 1 - Math.exp(-8 * dt);
    const thetaTarget = control.theta + Math.sin(now * 0.3) * 0.28 * s.sway;
    const phiTarget = MathUtils.clamp(control.phi, -0.25, 0.3);
    s.theta += (thetaTarget - s.theta) * kk;
    s.phi += (phiTarget - s.phi) * kk;
    g.rotation.y = -0.2 + s.theta;
    g.rotation.x = s.phi;
    g.position.y = motionOff ? 0 : Math.sin(now * 0.8) * 0.05;

    // Simbol kode melayang.
    sprites.current.forEach((sp, i) => {
      if (!sp) return;
      const a = (i / SYMBOLS.length) * Math.PI * 2 + (motionOff ? 0 : now * 0.12);
      sp.position.set(Math.cos(a) * 4.3, 1.3 + Math.sin(now * 0.6 + i * 1.7) * 0.35 + (i % 3) * 0.35 - 0.2, Math.sin(a) * 1.0 - 1.6);
    });

    if (motionOff && (Math.abs(thetaTarget - s.theta) > 0.0008 || Math.abs(phiTarget - s.phi) > 0.0008)) invalidate();
  });

  return (
    <group ref={root}>
      <pointLight ref={light} position={[0, 1.6, 2.4]} intensity={6} distance={7} />
      <ambientLight intensity={0.18} />
      <directionalLight position={[-3, 6, 4]} intensity={1.3} />
      <directionalLight position={[4, 3.5, -4.5]} intensity={1.6} color="#9ec5ff" />

      {/* Bodi aluminium */}
      <mesh geometry={bodyGeo}>
        <meshStandardMaterial color="#2c323b" metalness={1} roughness={0.34} envMapIntensity={1.1} />
      </mesh>
      {/* Lekukan keyboard + bocoran backlight putih */}
      <mesh position={[0, 0.0712, -0.26]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[3.96, 1.44]} />
        <meshStandardMaterial color="#06080b" roughness={0.9} metalness={0.1} />
      </mesh>
      <mesh position={[0, 0.0722, -0.26]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[3.9, 1.38]} />
        <meshBasicMaterial color="#222831" toneMapped={false} />
      </mesh>
      {KEYS.map((k, i) => (
        <group key={i} ref={(o) => { capGroups.current[i] = o; }} position={[k.x, 0, k.z]}>
          <mesh position={[0, 0.098, 0]} geometry={capGeos[i]}>
            <meshStandardMaterial ref={(o) => { capMats.current[i] = o; }} color="#171c23" roughness={0.42} metalness={0.3} />
          </mesh>
          <mesh position={[0, 0.1295, 0]} rotation={[-Math.PI / 2, 0, 0]} geometry={legendGeos[i]} material={legendMat} />
        </group>
      ))}
      <pointLight position={[0, 0.45, -0.25]} color="#e8f0ff" intensity={0.55} distance={2.6} />
      {/* Trackpad kaca */}
      <mesh position={[0, 0.072, 0.85]} geometry={padGeo}>
        <meshStandardMaterial color="#1b2027" metalness={0.2} roughness={0.55} />
      </mesh>
      {/* Engsel */}
      <mesh position={[0, 0.082, -1.43]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.06, 0.06, 3.3, 24]} />
        <meshStandardMaterial color="#12161b" metalness={1} roughness={0.3} />
      </mesh>

      {/* Layar */}
      <group ref={lid} position={[0, 0.082, -1.43]} rotation={[-0.2, 0, 0]}>
        <mesh position={[0, 1.42, 0]} geometry={lidGeo}>
          <meshStandardMaterial color="#2a3039" metalness={1} roughness={0.32} envMapIntensity={1.1} />
        </mesh>
        <mesh position={[0, 1.44, 0.0465]}>
          <planeGeometry args={[4.18, 2.68]} />
          <meshStandardMaterial color="#020305" roughness={0.25} metalness={0} />
        </mesh>
        <mesh position={[0, 1.44, 0.048]}>
          <planeGeometry args={[4.0, 2.5]} />
          <meshBasicMaterial ref={screenMat} map={texture} toneMapped={false} />
        </mesh>
        <mesh position={[0, 1.44, 0.0495]}>
          <planeGeometry args={[4.0, 2.5]} />
          <meshStandardMaterial color="#000" transparent opacity={0.1} roughness={0.06} metalness={0} depthWrite={false} />
        </mesh>
        <mesh position={[0, 2.76, 0.048]}>
          <circleGeometry args={[0.022, 16]} />
          <meshBasicMaterial color="#0c1016" />
        </mesh>
      </group>

      {/* Bayangan kontak */}
      <mesh position={[0, -0.0735, 0.05]} rotation={[-Math.PI / 2, 0, 0]} renderOrder={1}>
        <planeGeometry args={[7.2, 5.4]} />
        <meshBasicMaterial map={shadow} transparent depthWrite={false} toneMapped={false} />
      </mesh>

      {/* Cahaya lantai */}
      <mesh position={[0, -0.075, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[7.5, 7.5]} />
        <meshBasicMaterial ref={glow as never} map={halo} transparent opacity={0.22} depthWrite={false} />
      </mesh>

      {/* Simbol kode */}
      {SYMBOLS.map((g, i) => (
        <sprite key={g.s} ref={(o) => { if (o) sprites.current[i] = o; }} scale={[0.9, 0.45, 1]}>
          <spriteMaterial map={glyphs[i]} transparent opacity={0.6} depthWrite={false} />
        </sprite>
      ))}
    </group>
  );
}

/**
 * Mengukur laju frame setelah masa pemanasan. Bila median di bawah ~20 fps,
 * scene dihentikan lewat onSlow dan halaman memakai laptop datar.
 */
function PerfGuard({ onSlow }: { onSlow: () => void }) {
  const st = useRef({ last: 0, start: 0, samples: [] as number[], done: false });
  useFrame(() => {
    const s = st.current;
    if (s.done) return;
    const now = performance.now();
    if (!s.start) s.start = now;
    const dt = now - s.last;
    s.last = now;
    // Abaikan 1,5 dtk pertama (kompilasi shader, upload tekstur) dan jeda panjang (tab disembunyikan).
    if (now - s.start < 1500 || dt > 250 || dt <= 0) return;
    s.samples.push(dt);
    if (s.samples.length >= 70) {
      s.done = true;
      const sorted = [...s.samples].sort((a, b) => a - b);
      if (sorted[Math.floor(sorted.length / 2)] > 50) onSlow();
    }
  });
  return null;
}

export default function LaptopScene({
  motionOff,
  active,
  control,
  onReady,
  onFail,
  onSlow,
}: {
  motionOff: boolean;
  active: boolean;
  control: LaptopControl;
  onReady: () => void;
  onFail: () => void;
  onSlow: () => void;
}) {
  return (
    <Canvas
      className="!absolute inset-0"
      frameloop={active ? (motionOff ? "demand" : "always") : "never"}
      dpr={[1, 1.75]}
      camera={{ fov: 30, near: 1, far: 60, position: [0, 3.0, 9.4] }}
      gl={{ antialias: true, alpha: true, powerPreference: "default" }}
      onCreated={({ gl, camera }) => {
        camera.lookAt(0, 1.0, 0);
        gl.setClearColor(0x000000, 0);
        gl.domElement.addEventListener("webglcontextlost", (event) => {
          event.preventDefault();
          onFail();
        });
        onReady();
      }}
    >
      <Studio />
      <Laptop control={control} motionOff={motionOff} />
      {motionOff ? null : <PerfGuard onSlow={onSlow} />}
    </Canvas>
  );
}
