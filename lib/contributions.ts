export interface Contribution {
  date: string;
  count: number;
  level: number;
}

export interface Cell extends Contribution {
  /** Kolom (minggu) mulai dari 0. */
  week: number;
  /** Baris (hari dalam minggu), 0 = Minggu. */
  day: number;
  /** True untuk 3 hari tersibuk. */
  peak: boolean;
}

export interface Grid {
  cells: Cell[];
  weeks: number;
  max: number;
  total: number;
  maxDate: string;
}

export const COLORS = {
  plate: "#12161c",
  levels: ["#12161c", "#16351f", "#1d6130", "#2a9040", "#3fb950"],
  peak: "#f85149",
  hover: "#58a6ff",
  edge: "#30363d",
} as const;

export function buildGrid(data: Contribution[]): Grid {
  const sorted = [...data].sort((a, b) => a.date.localeCompare(b.date));
  const offset = sorted.length
    ? new Date(`${sorted[0].date}T00:00:00Z`).getUTCDay()
    : 0;
  const top = [...sorted]
    .filter((d) => d.count > 0)
    .sort((a, b) => b.count - a.count || b.date.localeCompare(a.date))
    .slice(0, 3)
    .map((d) => d.date);
  const cells: Cell[] = sorted.map((d, i) => ({
    ...d,
    week: Math.floor((offset + i) / 7),
    day: (offset + i) % 7,
    peak: top.includes(d.date),
  }));
  const maxCell = cells.reduce<Cell | null>(
    (best, c) => (!best || c.count > best.count ? c : best),
    null,
  );
  return {
    cells,
    weeks: cells.length ? cells[cells.length - 1].week + 1 : 0,
    max: maxCell?.count ?? 0,
    total: cells.reduce((sum, c) => sum + c.count, 0),
    maxDate: maxCell?.date ?? "",
  };
}

/** Tinggi batang: pelat tipis untuk hari kosong, skala log untuk sisanya. */
export const barHeight = (count: number) =>
  count === 0 ? 0.06 : 0.45 + Math.pow(count, 0.62) * 0.95;

export const cellColor = (c: Cell) =>
  c.peak ? COLORS.peak : COLORS.levels[Math.min(4, Math.max(0, c.level))];
