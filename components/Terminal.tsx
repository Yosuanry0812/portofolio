"use client";

import {
  useCallback,
  useMemo,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { about, experience, profile, projects, skills } from "@/data/profile";
import { useGitHub } from "@/lib/github-client";
import { useI18n } from "@/lib/i18n";
import { setMotionEnabled, useMotionPreference } from "@/lib/use-motion-preference";

/* ---------- Filesystem tiruan ---------- */
type Dir = { [name: string]: Dir | true };
const FS: Dir = {
  "about.md": true,
  "stack.json": true,
  "contact.txt": true,
  "cv.pdf": true,
  projects: Object.fromEntries(projects.map((p) => [`${p.slug}.md`, true])) as Dir,
  log: { "work.log": true },
};
const HOME = "~";

function nodeAt(path: string[]): Dir | true | null {
  let cur: Dir | true = FS;
  for (const part of path) {
    if (cur === true || !(part in cur)) return null;
    cur = cur[part];
  }
  return cur;
}
function resolvePath(cwd: string[], input: string): string[] | null {
  if (!input || input === "~" || input === "~/") return [];
  let out = input.startsWith("~/") || input.startsWith("/") ? [] : [...cwd];
  for (const part of input.replace(/^~?\//, "").split("/")) {
    if (!part || part === ".") continue;
    if (part === "..") out = out.slice(0, -1);
    else out.push(part);
  }
  return out;
}

const COMMANDS = [
  "help", "ls", "cd", "pwd", "cat", "tree", "open", "about", "projects", "stack", "log", "contact",
  "cv", "github", "neofetch", "whoami", "date", "echo", "history", "git", "lang", "motion",
  "clear", "cls", "exit", "sudo", "dir", "ll", "la", "type", "less", "more", "head", "tail", "man",
  "which", "uname", "hostname", "ping", "node", "npm", "pnpm", "python", "code", "vim", "nano",
  "mkdir", "touch", "rm", "cp", "mv", "chmod", "ssh", "curl", "wget", "top", "ps", "uptime",
];
const CHIPS = ["help", "neofetch", "ls", "cat about.md", "projects", "contact"];

const go = (id: string) =>
  document.getElementById(id)?.scrollIntoView({
    behavior: document.documentElement.dataset.motion === "off" ? "auto" : "smooth",
  });

interface Line {
  id: number;
  node: ReactNode;
}

export default function Terminal() {
  const { lang, setLang, bi } = useI18n();
  const motionOff = useMotionPreference();
  const gh = useGitHub();
  const repos = useMemo(
    () => [...gh.repositories].sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt)),
    [gh.repositories],
  );
  const L = useCallback((en: string, id: string) => (lang === "id" ? id : en), [lang]);

  const seq = useRef(0);
  const scroller = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const abort = useRef(false);
  const started = useRef(false);
  const born = useRef(0);

  const [lines, setLines] = useState<Line[]>([]);
  const [value, setValue] = useState("");
  const [caret, setCaret] = useState(0);
  const [cwd, setCwd] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [focused, setFocused] = useState(false);
  const [history, setHistory] = useState<string[]>([]);
  const [cursor, setCursor] = useState(-1);

  const promptPath = cwd.length ? `${HOME}/${cwd.join("/")}` : HOME;

  const push = useCallback((node: ReactNode) => {
    setLines((prev) => [...prev, { id: ++seq.current, node }].slice(-200));
  }, []);

  /** Keluarkan baris satu per satu, seperti output proses yang berjalan. */
  const stream = useCallback(
    async (nodes: ReactNode[], gap = 38) => {
      for (const node of nodes) {
        if (abort.current) return;
        push(node);
        if (gap) await new Promise((r) => setTimeout(r, motionOff ? 0 : gap));
      }
    },
    [push, motionOff],
  );

  const PromptText = ({ path }: { path: string }) => (
    <>
      <span className="text-green">yosuanry</span>
      <span className="text-dim">@</span>
      <span className="text-blue">bali</span>
      <span className="text-dim"> {path} </span>
      <span className="text-red">❯</span>
    </>
  );
  const A = ({ href, children }: { href: string; children: ReactNode }) => (
    <a href={href} target="_blank" rel="noopener noreferrer" className="text-blue underline decoration-line-strong underline-offset-4 hover:decoration-blue">
      {children}
    </a>
  );
  const Row = ({ k, children }: { k: string; children: ReactNode }) => (
    <div className="flex gap-3">
      <span className="w-24 shrink-0 text-dim">{k}</span>
      <span className="min-w-0 text-fg">{children}</span>
    </div>
  );

  const fileText = useCallback(
    (path: string[]): ReactNode[] | null => {
      const name = path.join("/");
      if (name === "about.md")
        return [
          <span key="h" className="text-red"># {profile.nama}</span>,
          ...about.paragraphs.map((p, i) => <span key={i} className="text-muted">{bi(p)}</span>),
        ];
      if (name === "stack.json")
        return [
          <span key="o" className="text-dim">{"{"}</span>,
          ...skills.map((g, i) => (
            <span key={g.grup}>
              {"  "}
              <span className="text-blue">&quot;{g.grup}&quot;</span>
              <span className="text-dim">: [</span>
              <span className="text-green">{g.items.map((x) => `"${x}"`).join(", ")}</span>
              <span className="text-dim">]{i < skills.length - 1 ? "," : ""}</span>
            </span>
          )),
          <span key="c" className="text-dim">{"}"}</span>,
        ];
      if (name === "contact.txt")
        return [
          <Row key="e" k="email"><A href={`mailto:${profile.email}`}>{profile.email}</A></Row>,
          <Row key="w" k="whatsapp"><A href={`https://wa.me/${profile.whatsapp}`}>wa.me/{profile.whatsapp}</A></Row>,
          <Row key="g" k="github"><A href={`https://github.com/${profile.githubUsername}`}>github.com/{profile.githubUsername}</A></Row>,
        ];
      if (name === "log/work.log")
        return experience.slice(0, 6).map((e) => (
          <span key={e.tempat + bi(e.posisi)}>
            <span className="text-dim">{bi(e.periode)} </span>
            <span className="text-fg">{bi(e.posisi)}</span>
            <span className="text-muted"> @ {e.tempat}</span>
          </span>
        ));
      if (name === "cv.pdf") return [<span key="b" className="text-red">{L("binary file. Use `cv` to download it.", "file biner. Pakai `cv` untuk mengunduhnya.")}</span>];
      if (path[0] === "projects" && path[1]) {
        const p = projects.find((x) => `${x.slug}.md` === path[1]);
        if (!p) return null;
        return [
          <span key="t" className="text-red"># {p.judul}</span>,
          <span key="d" className="text-muted">{bi(p.deskripsi)}</span>,
          <Row key="s" k="stack">{p.tech.join(" · ")}</Row>,
          <Row key="r" k="role">{bi(p.role)}</Row>,
          <Row key="c" k="commit"><span className="text-green">{p.commit.slice(0, 7)}</span></Row>,
          <Row key="u" k="link"><A href={p.demo || p.repo}>{(p.demo || p.repo).replace("https://", "")}</A></Row>,
        ];
      }
      return null;
    },
    [bi, L],
  );

  const treeLines = useCallback((): ReactNode[] => {
    const out: ReactNode[] = [<span key="r" className="text-blue">~</span>];
    const walk = (dir: Dir, prefix: string) => {
      const names = Object.keys(dir);
      names.forEach((n, i) => {
        const last = i === names.length - 1;
        const child = dir[n];
        out.push(
          <span key={prefix + n}>
            <span className="text-dim">{prefix}{last ? "└── " : "├── "}</span>
            <span className={child === true ? "text-fg" : "text-blue"}>{n}{child === true ? "" : "/"}</span>
          </span>,
        );
        if (child !== true) walk(child, prefix + (last ? "    " : "│   "));
      });
    };
    walk(FS, "");
    return out;
  }, []);

  const execute = useCallback(
    async (raw: string) => {
      const text = raw.trim();
      push(
        <span>
          <PromptText path={promptPath} /> <span className="text-fg">{raw}</span>
        </span>,
      );
      if (!text) return;
      setHistory((h) => [text, ...h.filter((x) => x !== text)].slice(0, 50));
      setCursor(-1);
      const [rawCmd, ...args] = text.split(/\s+/);
      const arg = args.join(" ");
      const lower = arg.toLowerCase();
      // Alias umum (shell Linux/macOS dan Windows) dipetakan ke perintah yang ada.
      const ALIAS: Record<string, string> = {
        cls: "clear", dir: "ls", ll: "ls", la: "ls", type: "cat", less: "cat", more: "cat", head: "cat", tail: "cat",
      };
      const cmd = ALIAS[rawCmd.toLowerCase()] ?? rawCmd;

      switch (cmd.toLowerCase()) {
        case "mkdir": case "touch": case "rm": case "cp": case "mv": case "chmod": case "vim": case "nano": case "code":
          push(<span className="text-red">{rawCmd}: {L("read-only filesystem. This is a portfolio, not my laptop :)", "filesystem read-only. Ini portofolio, bukan laptop saya :)")}</span>);
          break;
        case "node": case "npm": case "pnpm": case "python":
          push(<span className="text-fg">{lower.includes("-v") ? (rawCmd === "node" ? "v24.0.0" : rawCmd === "python" ? "Python 3.13" : "10.9.0") : L("runs in the browser sandbox: only the portfolio commands work. Type `help`.", "berjalan di sandbox browser: hanya perintah portofolio yang aktif. Ketik `help`.")}</span>);
          break;
        case "uname":
          push(<span className="text-fg">Portfolio OS 2026 x86_64 (Next.js)</span>);
          break;
        case "hostname":
          push(<span className="text-fg">bali</span>);
          break;
        case "uptime": case "top": case "ps":
          push(<span className="text-fg">up {Math.max(1, Math.round((Date.now() - born.current) / 1000))}s, 1 user, load average: 0.00</span>);
          break;
        case "ping": case "ssh": case "curl": case "wget":
          push(<span className="text-red">{rawCmd}: {L("network is disabled in this terminal. Use `contact` to reach me.", "jaringan dimatikan di terminal ini. Pakai `contact` untuk menghubungi saya.")}</span>);
          break;
        case "man": case "which":
          push(<span className="text-muted">{arg ? `${arg}: ` : ""}{L("no manual here. Type `help`.", "tidak ada manual. Ketik `help`.")}</span>);
          break;
        case "help":
          await stream([
            <span key="a" className="text-muted">{L("Everything here works like a small shell.", "Semua di sini berjalan seperti shell kecil.")}</span>,
            <Row key="1" k="ls · cd · pwd">{L("move around ~/ (try: cd projects)", "jelajahi ~/ (coba: cd projects)")}</Row>,
            <Row key="2" k="cat <file>">{L("read a file (about.md, stack.json…)", "baca file (about.md, stack.json…)")}</Row>,
            <Row key="3" k="tree">{L("show everything", "tampilkan semua isi")}</Row>,
            <Row key="4" k="open <n|name>">{L("open a project in a new tab", "buka proyek di tab baru")}</Row>,
            <Row key="5" k="neofetch">{L("system summary", "ringkasan sistem")}</Row>,
            <Row key="6" k="git log">{L("my project commits", "commit proyek saya")}</Row>,
            <Row key="7" k="contact · cv">{L("reach me · download CV", "hubungi saya · unduh CV")}</Row>,
            <Row key="8" k="lang id|en">{L("switch language", "ganti bahasa")}</Row>,
            <Row key="9" k="motion on|off">{L("toggle animations", "nyala/matikan animasi")}</Row>,
            <span key="z" className="text-dim">{L("Tab completes · ↑↓ history · Ctrl+C stop · Ctrl+L clear", "Tab melengkapi · ↑↓ riwayat · Ctrl+C hentikan · Ctrl+L bersihkan")}</span>,
          ]);
          break;
        case "pwd":
          push(<span className="text-fg">/home/yosuanry{cwd.length ? "/" + cwd.join("/") : ""}</span>);
          break;
        case "ls": {
          const target = resolvePath(cwd, args.find((a) => !a.startsWith("-")) ?? "");
          const node = target ? nodeAt(target) : null;
          if (!node) push(<span className="text-red">ls: {L("no such file or directory", "tidak ada file atau direktori")}</span>);
          else if (node === true) push(<span className="text-fg">{target!.at(-1)}</span>);
          else
            push(
              <span className="flex flex-wrap gap-x-5 gap-y-0.5">
                {Object.entries(node).map(([n, v]) => (
                  <span key={n} className={v === true ? "text-fg" : "text-blue"}>{n}{v === true ? "" : "/"}</span>
                ))}
              </span>,
            );
          break;
        }
        case "cd": {
          let target = resolvePath(cwd, arg);
          // Toleran: "cd project" / "cd Projects" -> projects
          if (target && !nodeAt(target) && arg) {
            const fix = resolvePath(cwd, arg.toLowerCase().replace(/^project$/, "projects"));
            if (fix && nodeAt(fix)) target = fix;
          }
          const node = target ? nodeAt(target) : null;
          if (!node) push(<span className="text-red">cd: {L("no such directory", "direktori tidak ada")}: {arg}</span>);
          else if (node === true) push(<span className="text-red">cd: {L("not a directory", "bukan direktori")}: {arg}</span>);
          else setCwd(target!);
          break;
        }
        case "cat": {
          if (!arg) {
            push(<span className="text-red">{L("usage: cat <file>", "pakai: cat <file>")}</span>);
            break;
          }
          const target = resolvePath(cwd, arg);
          const out = target && nodeAt(target) === true ? fileText(target) : null;
          if (!out) push(<span className="text-red">cat: {arg}: {L("no such file", "file tidak ada")}</span>);
          else await stream(out, 45);
          break;
        }
        case "tree":
          await stream(treeLines(), 28);
          break;
        case "about":
          await stream(fileText(["about.md"])!, 45);
          break;
        case "stack":
          await stream(fileText(["stack.json"])!, 45);
          break;
        case "log":
          await stream(fileText(["log", "work.log"])!, 45);
          break;
        case "projects":
          await stream(
            [
              <span key="t" className="text-dim">
                github.com/{profile.githubUsername} — {repos.length} {L("repositories", "repositori")}
              </span>,
              ...repos.map((r, i) => (
                <div key={r.name} className="flex gap-3">
                  <span className="w-5 shrink-0 text-right text-dim">{i + 1}</span>
                  <span className="min-w-0">
                    <A href={r.url}>{r.name}</A>
                    <span className="text-dim">
                      {r.language ? ` · ${r.language}` : ""} · {r.updatedAt.slice(0, 10)}
                    </span>
                    {r.homepage ? <span className="text-green"> · live</span> : null}
                    {r.fork ? <span className="text-dim"> · fork</span> : null}
                    {r.archived ? <span className="text-dim"> · archived</span> : null}
                    {r.description ? <div className="text-muted">{r.description}</div> : null}
                  </span>
                </div>
              )),
              <span key="h" className="text-dim">{L("try: open 1 (opens the repo)", "coba: open 1 (membuka repo)")}</span>,
            ],
            30,
          );
          break;
        case "open": {
          const index = Number(arg);
          const repo =
            Number.isInteger(index) && index > 0
              ? repos[index - 1]
              : repos.find((r) => lower && r.name.toLowerCase().includes(lower));
          if (!arg || !repo) {
            push(<span className="text-red">{L(`usage: open <1-${repos.length} | name>`, `pakai: open <1-${repos.length} | nama>`)}</span>);
            break;
          }
          const url = repo.homepage || repo.url;
          await stream([
            <span key="a" className="text-dim">{L("resolving", "mengarahkan")} {repo.name} …</span>,
            <span key="b">
              <span className="text-green">✓</span> {repo.name} → <A href={url}>{url.replace("https://", "")}</A>
            </span>,
          ], 260);
          window.open(url, "_blank", "noopener,noreferrer");
          break;
        }
        case "contact":
          await stream(fileText(["contact.txt"])!, 60);
          go("section-contact");
          break;
        case "cv": {
          await stream([<span key="a" className="text-dim">{L("preparing cv-yosuanry.pdf …", "menyiapkan cv-yosuanry.pdf …")}</span>], 300);
          const a = document.createElement("a");
          a.href = profile.cvUrl;
          a.download = "";
          a.click();
          push(<span><span className="text-green">✓</span> {L("download started", "unduhan dimulai")}</span>);
          break;
        }
        case "github":
          push(<A href={`https://github.com/${profile.githubUsername}`}>github.com/{profile.githubUsername}</A>);
          break;
        case "git":
          if (lower.startsWith("log")) {
            await stream(
              projects.map((p) => (
                <span key={p.slug}>
                  <span className="text-red">{p.commit.slice(0, 7)}</span>
                  <span className="text-dim"> (</span>
                  <span className="text-green">{p.slug}</span>
                  <span className="text-dim">) </span>
                  <span className="text-fg">{p.judul}</span>
                </span>
              )),
              70,
            );
          } else if (lower === "status") {
            await stream([
              <span key="a">On branch <span className="text-green">main</span></span>,
              <span key="b" className="text-muted">{L("nothing to commit, working tree clean… for now.", "tidak ada perubahan, working tree bersih… untuk sementara.")}</span>,
            ]);
          } else push(<span className="text-red">git: {L("try `git log` or `git status`", "coba `git log` atau `git status`")}</span>);
          break;
        case "neofetch": {
          const secs = Math.max(1, Math.round((Date.now() - born.current) / 1000));
          await stream(
            [
              <span key="a"><span className="text-green">yosuanry</span><span className="text-dim">@</span><span className="text-blue">bali</span></span>,
              <span key="b" className="text-dim">────────────</span>,
              <Row key="c" k="OS">Portfolio OS 2026 (Next.js 16)</Row>,
              <Row key="d" k="Role">{profile.peran}</Row>,
              <Row key="e" k="Stack">Next.js · Laravel · React Native · three.js</Row>,
              <Row key="f" k="Projects">{projects.length}</Row>,
              <Row key="g" k="Location">{profile.location}</Row>,
              <Row key="h" k="Uptime">{secs}s</Row>,
              <span key="i" className="flex gap-1 pt-1">
                {["bg-red", "bg-green", "bg-blue", "bg-fg", "bg-line-strong"].map((c) => (
                  <i key={c} className={`block h-3 w-6 ${c}`} />
                ))}
              </span>,
            ],
            55,
          );
          break;
        }
        case "whoami":
          push(<span className="text-fg">{profile.nama} — {profile.peran}</span>);
          break;
        case "date":
          push(<span className="text-fg">{new Date().toLocaleString(lang === "id" ? "id-ID" : "en-GB", { timeZone: "Asia/Makassar", dateStyle: "full", timeStyle: "medium" })} WITA</span>);
          break;
        case "echo":
          push(<span className="text-fg">{arg}</span>);
          break;
        case "history":
          await stream(history.slice().reverse().map((h, i) => <span key={i}><span className="text-dim">{String(i + 1).padStart(3)}  </span>{h}</span>), 20);
          break;
        case "lang":
          if (lower === "id" || lower === "en") {
            setLang(lower);
            push(<span className="text-green">lang = {lower}</span>);
          } else push(<span className="text-red">{L("usage: lang id|en", "pakai: lang id|en")}</span>);
          break;
        case "motion":
          if (lower === "on" || lower === "off") {
            setMotionEnabled(lower === "on");
            push(<span className="text-green">motion = {lower}</span>);
          } else push(<span className="text-red">{L("usage: motion on|off", "pakai: motion on|off")}</span>);
          break;
        case "sudo":
          await stream([
            <span key="a" className="text-dim">[sudo] password for yosuanry: ••••••••</span>,
            <span key="b" className="text-red">{L("Sorry, you are not in the sudoers file. But I'm open to hire: type `contact`.", "Maaf, Anda tidak ada di sudoers. Tapi saya terbuka untuk direkrut: ketik `contact`.")}</span>,
          ], 500);
          break;
        case "exit":
          push(<span className="text-muted">{L("logout: there is no escape. Only hire.", "logout: tidak ada jalan keluar. Hanya rekrut.")}</span>);
          break;
        case "clear":
          setLines([]);
          break;
        default:
          push(<span className="text-red">zsh: {L("command not found", "perintah tidak ditemukan")}: {cmd}</span>);
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [cwd, history, lang, promptPath, L, bi, stream, fileText, treeLines, push, setLang, repos],
  );

  const submit = useCallback(
    async (raw: string) => {
      abort.current = false;
      setBusy(true);
      setValue("");
      setCaret(0);
      await execute(raw);
      setBusy(false);
      requestAnimationFrame(() => input.current?.focus({ preventScroll: true }));
    },
    [execute],
  );

  /* Ketikan otomatis saat pertama tampil: terasa hidup, tanpa merebut fokus halaman. */
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    born.current = Date.now();
    const intro = async () => {
      push(<span className="text-dim">Last login: {new Date().toDateString()} on ttys001</span>);
      const cmd = "neofetch";
      if (!motionOff) {
        setBusy(true);
        await new Promise((r) => setTimeout(r, 900));
        for (let i = 1; i <= cmd.length; i++) {
          setValue(cmd.slice(0, i));
          setCaret(i);
          await new Promise((r) => setTimeout(r, 70 + Math.random() * 60));
        }
        await new Promise((r) => setTimeout(r, 350));
        setBusy(false);
      } else {
        setValue(cmd);
        setCaret(cmd.length);
      }
      await submit(cmd);
      push(<span className="text-dim">{L("Type `help` to see what works. Tap a command below on mobile.", "Ketik `help` untuk melihat yang bisa dipakai. Di ponsel, ketuk perintah di bawah.")}</span>);
    };
    void intro();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight });
  }, [lines, busy]);

  const syncCaret = () => setCaret(input.current?.selectionStart ?? value.length);

  const complete = () => {
    const parts = value.split(/\s+/);
    const last = parts[parts.length - 1];
    let pool: string[] = [];
    if (parts.length === 1) pool = COMMANDS;
    else {
      const slash = last.lastIndexOf("/");
      const dirPart = slash >= 0 ? last.slice(0, slash + 1) : "";
      const dir = resolvePath(cwd, dirPart.replace(/\/$/, "") || (dirPart ? "/" : ""));
      const node = dir ? nodeAt(slash >= 0 && dirPart === "/" ? [] : dir) : null;
      if (node && node !== true) pool = Object.entries(node).map(([n, v]) => dirPart + n + (v === true ? "" : "/"));
    }
    const matches = pool.filter((c) => c.startsWith(last));
    if (matches.length === 1) {
      parts[parts.length - 1] = matches[0];
      const next = parts.join(" ") + (matches[0].endsWith("/") ? "" : " ");
      setValue(next);
      setCaret(next.length);
    } else if (matches.length > 1) {
      push(<span><PromptText path={promptPath} /> <span className="text-fg">{value}</span></span>);
      push(<span className="flex flex-wrap gap-x-5 text-muted">{matches.map((m) => <span key={m}>{m}</span>)}</span>);
    }
  };

  const onKey = (event: KeyboardEvent<HTMLInputElement>) => {
    if (busy) {
      if (event.ctrlKey && event.key === "c") {
        abort.current = true;
        push(<span className="text-dim">^C</span>);
      }
      event.preventDefault();
      return;
    }
    if (event.key === "Enter") void submit(value);
    else if (event.key === "Tab") {
      event.preventDefault();
      complete();
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      const next = Math.min(history.length - 1, cursor + 1);
      if (history[next] !== undefined) {
        setCursor(next);
        setValue(history[next]);
        setCaret(history[next].length);
      }
    } else if (event.key === "ArrowDown") {
      event.preventDefault();
      const next = cursor - 1;
      setCursor(next);
      const v = next < 0 ? "" : history[next];
      setValue(v);
      setCaret(v.length);
    } else if (event.ctrlKey && event.key === "l") {
      event.preventDefault();
      setLines([]);
    } else if (event.ctrlKey && event.key === "c") {
      event.preventDefault();
      push(<span><PromptText path={promptPath} /> <span className="text-fg">{value}</span><span className="text-dim">^C</span></span>);
      setValue("");
      setCaret(0);
    } else if (event.ctrlKey && event.key === "u") {
      event.preventDefault();
      setValue("");
      setCaret(0);
    }
  };

  const before = value.slice(0, caret);
  const under = value[caret] ?? " ";
  const after = value.slice(caret + 1);

  return (
    <div
      className="panel fade-in mt-3 overflow-hidden font-mono text-[0.8125rem] leading-6 shadow-[0_24px_60px_-30px_rgba(0,0,0,0.9)]"
      style={{ "--d": "640ms" } as React.CSSProperties}
      onClick={() => input.current?.focus({ preventScroll: true })}
    >
      <div className="flex h-9 items-center gap-3 border-b border-line bg-bg px-3">
        <span aria-hidden="true" className="flex gap-1.5">
          <i className="block h-2.5 w-2.5 rounded-full bg-red" />
          <i className="block h-2.5 w-2.5 rounded-full bg-line-strong" />
          <i className="block h-2.5 w-2.5 rounded-full bg-green" />
        </span>
        <span className="flex-1 truncate text-center text-[0.6875rem] text-dim">yosuanry@bali — zsh — {promptPath}</span>
        <span className="text-[0.6875rem] text-dim">80×24</span>
      </div>
      <div
        ref={scroller}
        role="log"
        aria-live="polite"
        className="h-[220px] overflow-y-auto overscroll-contain px-4 py-3 sm:h-[280px] md:h-[330px]"
      >
        {lines.map((line) => (
          <div key={line.id} className="break-words">
            {line.node}
          </div>
        ))}
        {!busy || value ? (
          <div className="relative flex flex-wrap items-center break-all">
            <span className="mr-2 shrink-0">
              <PromptText path={promptPath} />
            </span>
            <span className="whitespace-pre text-fg">{before}</span>
            <span
              className={`whitespace-pre ${focused || busy ? "bg-green text-bg" : "outline outline-1 -outline-offset-1 outline-green"} ${focused && !busy ? "terminal-caret" : ""}`}
            >
              {under}
            </span>
            <span className="whitespace-pre text-fg">{after}</span>
            <input
              ref={input}
              value={value}
              onChange={(e) => {
                setValue(e.target.value);
                setCaret(e.target.selectionStart ?? e.target.value.length);
              }}
              onKeyDown={onKey}
              onKeyUp={syncCaret}
              onSelect={syncCaret}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              aria-label="terminal"
              spellCheck={false}
              autoCapitalize="none"
              autoComplete="off"
              autoCorrect="off"
              className="absolute inset-0 h-full w-full cursor-text opacity-0"
            />
          </div>
        ) : null}
      </div>
      <div className="flex flex-wrap gap-2 border-t border-line bg-bg px-3 py-2">
        {CHIPS.map((c) => (
          <button
            key={c}
            type="button"
            disabled={busy}
            onClick={(e) => {
              e.stopPropagation();
              void submit(c);
            }}
            className="min-h-[32px] border border-line px-2.5 text-xs text-muted transition-colors hover:border-blue hover:text-blue disabled:opacity-40"
          >
            {c}
          </button>
        ))}
      </div>
    </div>
  );
}
