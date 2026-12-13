// Analyse du journal (pure, sans dépendance) : moyennes par jour, déclencheurs, heures à risque.

type Entry = { createdAt: number; mood: number; craving: number; triggers: string[] };

function dayStart(t: number) {
  const d = new Date(t);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}

/** Moyennes humeur / envie sur les `days` derniers jours (null si aucun check-in). */
export function dailyAverages(entries: Entry[], days: number, now: number) {
  const out: { day: number; mood: number | null; craving: number | null }[] = [];
  const today = dayStart(now);
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setDate(d.getDate() - i);
    const start = d.getTime();
    const e = new Date(start);
    e.setDate(e.getDate() + 1);
    const inDay = entries.filter((x) => x.createdAt >= start && x.createdAt < e.getTime());
    const avg = (k: 'mood' | 'craving') => (inDay.length ? inDay.reduce((s, x) => s + x[k], 0) / inDay.length : null);
    out.push({ day: start, mood: avg('mood'), craving: avg('craving') });
  }
  return out;
}

/** Déclencheurs triés par fréquence. */
export function triggerCounts(entries: Entry[]) {
  const counts = new Map<string, number>();
  entries.forEach((e) => e.triggers.forEach((tr) => counts.set(tr, (counts.get(tr) ?? 0) + 1)));
  return [...counts.entries()].map(([id, count]) => ({ id, count })).sort((a, b) => b.count - a.count);
}

/** Envie moyenne par tranche de 4 h, et heure la plus difficile (≥ 2 check-ins). */
export function cravingByHour(entries: Entry[]) {
  const buckets = Array.from({ length: 6 }, (_, i) => ({ from: i * 4, sum: 0, n: 0 }));
  const hours = Array.from({ length: 24 }, () => ({ sum: 0, n: 0 }));
  for (const e of entries) {
    const h = new Date(e.createdAt).getHours();
    buckets[Math.floor(h / 4)].sum += e.craving;
    buckets[Math.floor(h / 4)].n += 1;
    hours[h].sum += e.craving;
    hours[h].n += 1;
  }
  let riskHour: number | null = null;
  let best = 0;
  hours.forEach((h, i) => {
    if (h.n >= 2 && h.sum / h.n > best) {
      best = h.sum / h.n;
      riskHour = i;
    }
  });
  return {
    buckets: buckets.map((b) => ({ from: b.from, avg: b.n ? b.sum / b.n : null, n: b.n })),
    riskHour: best >= 5 ? riskHour : null,
  };
}
