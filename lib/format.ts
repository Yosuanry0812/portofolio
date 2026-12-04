/** Selisih hari kalender antara dua tanggal ISO (UTC). */
export function daysSince(iso: string, now = Date.now()) {
  return Math.max(0, Math.floor((now - Date.parse(iso)) / 86_400_000));
}

export function shortDate(iso: string) {
  return iso.slice(0, 10);
}
