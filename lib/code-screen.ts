/**
 * Layar editor yang mengetik sendiri, tanpa henti: tulis kode -> jalankan -> error ->
 * perbaiki -> jalankan lagi -> lulus -> ganti file. Digambar ke canvas 2D murni
 * sebagai fungsi dari waktu, sehingga selalu mulus dan tidak punya state yang bisa "putus".
 */

export type Mood = "idle" | "error" | "ok";

interface Scene {
  file: string;
  ext: string;
  /** Baris kode dalam versi yang masih mengandung bug. */
  lines: string[];
  bugLine: number;
  bugToken: string;
  fixedLine: string;
  cmd: string;
  runLabel: string;
  errors: string[];
  oks: string[];
}

const SCENES: Scene[] = [
  {
    file: "app/page.tsx",
    ext: "tsx",
    lines: [
      'import { getProjects } from "@/lib/data";',
      'import Card from "@/components/Card";',
      "",
      "export default async function Page() {",
      "  const projects = await getProjects();",
      "",
      "  return (",
      '    <main className="grid gap-6">',
      "      {projects.map((p) => (",
      "        <Card key={p.slug} title={p.titel} />",
      "      ))}",
      "    </main>",
      "  );",
      "}",
    ],
    bugLine: 9,
    bugToken: "titel",
    fixedLine: "        <Card key={p.slug} title={p.title} />",
    cmd: "pnpm build",
    runLabel: "Creating an optimized production build",
    errors: [
      "Failed to compile.",
      "./app/page.tsx:10:42",
      "Type error: Property 'titel' does not exist on type 'Project'.",
      "Did you mean 'title'?",
    ],
    oks: ["Compiled successfully in 4.2s", "Generating static pages (8/8)", "Build passed. 0 errors, 0 warnings."],
  },
  {
    file: "TicketController.php",
    ext: "php",
    lines: [
      "<?php",
      "class TicketController extends Controller",
      "{",
      "    public function store(Request $request)",
      "    {",
      "        $data = $request->validate([",
      "            'name' => 'required|string',",
      "            'qty'  => 'required|integer|min:1',",
      "        ]);",
      "        $ticket = Ticket::creat($data);",
      "        return response()->json($ticket, 201);",
      "    }",
      "}",
    ],
    bugLine: 9,
    bugToken: "creat",
    fixedLine: "        $ticket = Ticket::create($data);",
    cmd: "php artisan test",
    runLabel: "Running tests",
    errors: [
      "FAIL  Tests\\Feature\\TicketTest",
      "✗ it stores a ticket",
      "BadMethodCallException: Call to undefined method",
      "App\\Models\\Ticket::creat()",
    ],
    oks: ["PASS  Tests\\Feature\\TicketTest", "✓ it stores a ticket", "Tests: 4 passed (11 assertions)"],
  },
  {
    file: "hero.js",
    ext: "js",
    lines: [
      'import * as THREE from "three";',
      "",
      "const scene = new THREE.Scene();",
      "const camera = new THREE.PerspectiveCamera(45, w / h);",
      "const geo = new THREE.SphereGeometry(1, 48, 32);",
      "const mesh = new THREE.Mesh(geo, material);",
      "scene.add(mesh);",
      "",
      "function loop() {",
      "  mesh.rotation.y += 0.01;",
      "  renderer.render(scene, camera);",
      "  requestAnimationFrame(loop);",
      "}",
      "loop();",
    ],
    bugLine: 5,
    bugToken: "material",
    fixedLine: "const mesh = new THREE.Mesh(geo, new THREE.MeshNormalMaterial());",
    cmd: "node hero.js",
    runLabel: "Starting scene",
    errors: [
      "file:///hero.js:6",
      "const mesh = new THREE.Mesh(geo, material);",
      "ReferenceError: material is not defined",
    ],
    oks: ["Scene ready", "Rendering at 60 fps", "No errors."],
  },
  {
    file: "api/orders.ts",
    ext: "ts",
    lines: [
      'import { z } from "zod";',
      'import { db } from "@/lib/db";',
      "",
      "const Order = z.object({",
      "  name: z.string().min(2),",
      "  total: z.number().positive(),",
      "});",
      "",
      "export async function POST(req: Request) {",
      "  const body = Order.parse(await req.json());",
      "  const row = db.orders.insert(body);",
      "  return Response.json(row, { status: 201 });",
      "}",
    ],
    bugLine: 10,
    bugToken: "insert(body)",
    fixedLine: "  const row = await db.orders.insert(body);",
    cmd: "pnpm test",
    runLabel: "Running 6 tests",
    errors: [
      "FAIL  api/orders.test.ts",
      "✗ creates an order",
      "TypeError: row.id is undefined",
      "Promise returned but not awaited (line 11)",
    ],
    oks: ["PASS  api/orders.test.ts", "✓ creates an order", "Tests: 6 passed, 0 failed"],
  },
];

const W = 960;
const H = 600;
const LH = 24;
const GUTTER = 58;
const EDITOR_TOP = 38;
const TERM_TOP = 392;
const STATUS_H = 26;

const C = {
  bg: "#0a0c10",
  panel: "#0d1015",
  line: "#1c2128",
  fg: "#e6edf3",
  dim: "#7d8590",
  green: "#3fb950",
  red: "#f85149",
  blue: "#58a6ff",
  teal: "#79c0ff",
};

const KW = new Set([
  "import", "from", "export", "default", "async", "await", "const", "let", "function", "return",
  "new", "class", "public", "use", "if", "else", "extends", "static", "namespace",
]);

const hash = (n: number) => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};

interface Timeline {
  typeTimes: number[];
  total: number;
  del: number;
  add: number;
  b: Record<string, number>;
  chars: string;
  cp: number;
}

const timelines = SCENES.map((scene): Timeline => {
  const chars = scene.lines.join("\n");
  const typeTimes: number[] = [];
  let acc = 0;
  for (let i = 0; i < chars.length; i++) {
    acc += chars[i] === "\n" ? 0.16 : 0.018 + hash(i) * 0.036;
    typeTimes.push(acc);
  }
  const wrong = scene.lines[scene.bugLine];
  const right = scene.fixedLine;
  let cp = 0;
  while (cp < wrong.length && cp < right.length && wrong[cp] === right[cp]) cp++;
  const del = wrong.length - cp;
  const add = right.length - cp;
  const t: Record<string, number> = {};
  let c = acc;
  const seg = (name: string, d: number) => {
    c += d;
    t[name] = c;
  };
  seg("pauseA", 0.7);
  seg("cmd", scene.cmd.length * 0.06);
  seg("spin1", 1.3);
  seg("err", 3.0);
  seg("think", 0.6);
  seg("del", del * 0.04);
  seg("add", add * 0.05);
  seg("pauseB", 0.5);
  seg("cmd2", 0.5);
  seg("spin2", 1.1);
  seg("ok", 3.4);
  seg("wipe", 0.5);
  return { typeTimes, total: c, del, add, b: t, chars, cp };
});

export const CYCLE = timelines.reduce((a, t) => a + t.total, 0);
/** Waktu (detik) di tengah tampilan "berhasil" scene pertama, dipakai saat animasi dimatikan. */
export const STATIC_TIME = timelines[0].b.spin2 + 2.2;

export interface ScreenState {
  mood: Mood;
  typing: boolean;
}

const tokenCache = new Map<string, { t: string; c: string }[]>();
function tokenize(line: string) {
  const hit = tokenCache.get(line);
  if (hit) return hit;
  const result = tokenizeRaw(line);
  if (tokenCache.size > 600) tokenCache.clear();
  tokenCache.set(line, result);
  return result;
}

function tokenizeRaw(line: string) {
  const out: { t: string; c: string }[] = [];
  const re = /(\/\/.*|#.*)|("[^"]*"?|'[^']*'?|`[^`]*`?)|(\b\d+(?:\.\d+)?\b)|([A-Za-z_$][\w$]*)|(\s+)|(.)/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(line))) {
    if (m[1]) out.push({ t: m[1], c: C.dim });
    else if (m[2]) out.push({ t: m[2], c: C.green });
    else if (m[3]) out.push({ t: m[3], c: C.teal });
    else if (m[4]) {
      const word = m[4];
      const next = line[re.lastIndex];
      let color = C.fg;
      if (KW.has(word)) color = C.red;
      else if (next === "(") color = C.blue;
      else if (/^[A-Z]/.test(word)) color = C.teal;
      out.push({ t: word, c: color });
    } else out.push({ t: m[0], c: C.fg });
  }
  return out;
}

export function createCodeScreen(canvas: HTMLCanvasElement) {
  const SCALE = 1.5; // resolusi lebih tajam; koordinat tetap W×H
  canvas.width = W * SCALE;
  canvas.height = H * SCALE;
  const ctx = canvas.getContext("2d")!;
  ctx.scale(SCALE, SCALE);
  const family =
    getComputedStyle(document.body).getPropertyValue("--font-mono").trim() ||
    "ui-monospace, Consolas, monospace";
  const font = (px: number) => `${px}px ${family}`;
  ctx.font = font(17);
  const CW = ctx.measureText("M").width;

  const text = (s: string, x: number, y: number, color: string) => {
    ctx.fillStyle = color;
    ctx.fillText(s, x, y);
  };

  function draw(time: number): ScreenState {
    // Tentukan scene dan waktu lokal.
    let u = ((time % CYCLE) + CYCLE) % CYCLE;
    let si = 0;
    while (u >= timelines[si].total) {
      u -= timelines[si].total;
      si++;
    }
    const scene = SCENES[si];
    const tl = timelines[si];
    const b = tl.b;
    const typedEnd = tl.typeTimes[tl.typeTimes.length - 1];

    // --- Kode yang tampil ---
    let lines: string[];
    let caretLine = -1;
    let caretCol = 0;
    let typing = false;
    if (u < typedEnd) {
      let n = 0;
      while (n < tl.typeTimes.length && tl.typeTimes[n] <= u) n++;
      lines = tl.chars.slice(0, n).split("\n");
      caretLine = lines.length - 1;
      caretCol = lines[caretLine].length;
      typing = true;
    } else {
      lines = scene.lines.slice();
      const wrong = scene.lines[scene.bugLine];
      if (u >= b.think) {
        const delP = tl.del ? Math.min(1, (u - b.think) / (b.del - b.think)) : 1;
        const delN = Math.round(tl.del * delP);
        let shown = wrong.slice(0, wrong.length - delN);
        if (u >= b.del) {
          const addP = Math.min(1, (u - b.del) / Math.max(0.001, b.add - b.del));
          shown = scene.fixedLine.slice(0, tl.cp + Math.round(tl.add * addP));
        }
        lines[scene.bugLine] = shown;
        caretLine = scene.bugLine;
        caretCol = shown.length;
        typing = u < b.add;
      }
    }

    // --- Fase ---
    const errVisible = u >= b.spin1 && u < b.del;
    const okVisible = u >= b.spin2;
    const mood: Mood = okVisible ? "ok" : errVisible ? "error" : "idle";

    // --- Latar ---
    ctx.fillStyle = C.bg;
    ctx.fillRect(0, 0, W, H);

    // Tab bar
    ctx.fillStyle = C.panel;
    ctx.fillRect(0, 0, W, EDITOR_TOP - 6);
    ctx.fillStyle = C.line;
    ctx.fillRect(0, EDITOR_TOP - 7, W, 1);
    ctx.fillStyle = C.bg;
    ctx.fillRect(10, 6, 200, EDITOR_TOP - 12);
    ctx.fillStyle = C.blue;
    ctx.fillRect(10, 6, 200, 2);
    ctx.font = font(15);
    ctx.textBaseline = "middle";
    text(scene.file, 24, 21, C.fg);
    text(mood === "error" ? "●" : "×", 192, 21, mood === "error" ? C.red : C.dim);
    text(scene.ext === "php" ? "web.php" : "layout." + (scene.ext === "js" ? "js" : "ts"), 230, 21, C.dim);

    // --- Editor ---
    ctx.font = font(17);
    ctx.textBaseline = "alphabetic";
    const okElapsed = u - b.spin2;
    for (let i = 0; i < lines.length; i++) {
      const y = EDITOR_TOP + 6 + i * LH;
      const isBug = i === scene.bugLine;
      if (isBug && errVisible) {
        ctx.fillStyle = "rgba(248,81,73,0.13)";
        ctx.fillRect(0, y, W, LH);
        text("●", 14, y + 18, C.red);
      } else if (isBug && okVisible && okElapsed < 1.6) {
        ctx.fillStyle = `rgba(63,185,80,${0.16 * (1 - okElapsed / 1.6)})`;
        ctx.fillRect(0, y, W, LH);
      }
      const num = String(i + 1);
      text(num, GUTTER - 14 - num.length * CW, y + 18, i === caretLine && typing ? C.fg : "#4b5563");
      let x = GUTTER;
      for (const tok of tokenize(lines[i])) {
        text(tok.t, x, y + 18, tok.c);
        x += tok.t.length * CW;
      }
      // Garis bergelombang di bawah token bug
      if (isBug && errVisible) {
        const at = lines[i].indexOf(scene.bugToken);
        if (at >= 0) {
          const x0 = GUTTER + at * CW;
          const x1 = x0 + scene.bugToken.length * CW;
          ctx.strokeStyle = C.red;
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          for (let px = x0, k = 0; px <= x1; px += 3, k++) ctx.lineTo(px, y + 21 + (k % 2 ? 2 : 0));
          ctx.stroke();
        }
      }
    }
    // Kursor editor
    if (caretLine >= 0 && (typing || Math.floor(time * 2) % 2 === 0)) {
      ctx.fillStyle = C.green;
      ctx.fillRect(GUTTER + caretCol * CW, EDITOR_TOP + 6 + caretLine * LH + 3, 2, LH - 5);
    }

    // --- Terminal ---
    ctx.fillStyle = C.panel;
    ctx.fillRect(0, TERM_TOP, W, H - TERM_TOP - STATUS_H);
    ctx.fillStyle = C.line;
    ctx.fillRect(0, TERM_TOP, W, 1);
    ctx.font = font(14);
    text("TERMINAL", 16, TERM_TOP + 19, C.dim);
    ctx.fillStyle = C.blue;
    ctx.fillRect(14, TERM_TOP + 26, 76, 1);
    ctx.font = font(17);
    const termLines: { s: string; c: string }[] = [];
    let termCaret = -1;
    const prompt = "$ ";
    const showCmd = u >= b.pauseA;
    if (showCmd) {
      let cmdText = scene.cmd;
      let typingCmd = false;
      if (u < b.cmd) {
        cmdText = scene.cmd.slice(0, Math.floor(((u - b.pauseA) / (b.cmd - b.pauseA)) * scene.cmd.length));
        typingCmd = true;
      } else if (u >= b.pauseB && u < b.cmd2) {
        cmdText = scene.cmd.slice(0, Math.floor(((u - b.pauseB) / (b.cmd2 - b.pauseB)) * scene.cmd.length));
        typingCmd = true;
      }
      const secondRun = u >= b.pauseB;
      if (secondRun) termLines.push({ s: "# fixed, running again", c: C.dim });
      termLines.push({ s: prompt + cmdText, c: C.fg });
      if (typingCmd) {
        typing = true;
        termCaret = termLines.length - 1;
      }
      const spinFrames = ["|", "/", "-", "\\"];
      const spin = spinFrames[Math.floor(time * 12) % 4];
      if (u >= b.cmd && u < b.spin1) termLines.push({ s: `${spin} ${scene.runLabel}...`, c: C.dim });
      if (u >= b.spin1 && u < b.pauseB) {
        scene.errors.forEach((e, i) => termLines.push({ s: (i === 0 ? "✗ " : "  ") + e, c: i === 0 ? C.red : "#ff9b94" }));
      }
      if (u >= b.cmd2 && u < b.spin2) termLines.push({ s: `${spin} ${scene.runLabel}...`, c: C.dim });
      if (u >= b.spin2 && u < b.wipe)
        scene.oks.forEach((e, i) => termLines.push({ s: (i === 0 ? "✓ " : "  ") + e, c: i === 0 ? C.green : "#8ddb9b" }));
    }
    const maxTerm = 5;
    const visibleTerm = termLines.slice(-maxTerm);
    visibleTerm.forEach((l, i) => {
      const y = TERM_TOP + 54 + i * LH;
      if (l.s.startsWith(prompt)) {
        text("$", 16, y, C.green);
        text(l.s.slice(2), 16 + 2 * CW, y, l.c);
      } else text(l.s, 16, y, l.c);
    });
    if (termCaret >= 0) {
      const idx = termLines.length - visibleTerm.length;
      const row = termCaret - idx;
      if (row >= 0) {
        ctx.fillStyle = C.green;
        ctx.fillRect(16 + (termLines[termCaret].s.length) * CW, TERM_TOP + 54 + row * LH - 16, 10, 20);
      }
    }

    // --- Status bar ---
    const sy = H - STATUS_H;
    ctx.fillStyle = mood === "error" ? "#3a1513" : mood === "ok" ? "#10301a" : C.panel;
    ctx.fillRect(0, sy, W, STATUS_H);
    ctx.fillStyle = C.line;
    ctx.fillRect(0, sy, W, 1);
    ctx.font = font(14);
    text("main", 14, sy + 18, C.dim);
    if (mood === "error") text("✗ 1 error", 70, sy + 18, C.red);
    else if (mood === "ok") text("✓ 0 errors", 70, sy + 18, C.green);
    else text("○ ready", 70, sy + 18, C.dim);
    const ln = Math.max(0, caretLine) + 1;
    const right = `${scene.ext.toUpperCase()}   UTF-8   Ln ${ln}, Col ${caretCol + 1}`;
    text(right, W - 14 - right.length * 8.4, sy + 18, C.dim);

    // --- Transisi antar scene ---
    let veil = 0;
    if (u >= b.ok) veil = Math.min(1, (u - b.ok) / (b.wipe - b.ok));
    if (u < 0.35) veil = Math.max(veil, 1 - u / 0.35);
    if (veil > 0) {
      ctx.fillStyle = `rgba(10,12,16,${veil})`;
      ctx.fillRect(0, 0, W, H);
    }
    return { mood, typing };
  }

  return { draw, width: W, height: H };
}
