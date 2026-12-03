// 지역 이름 반복·키워드 횟수 측정 — OPEN_WAVE=99 npx tsx scripts/x_region.ts
import { OPEN_PAGES, PLACES } from '../lib/data';
import { ray } from '../lib/compose';
let kw6 = 0, kw5 = 0, n = 0, reg = 0, kwc = 0, short = 0, kwLow = 0, regMax = 0, bad: string[] = [];
const ns = (t: string) => t.replace(/\s/g, '').length;
for (const p of OPEN_PAGES) {
  const r = ray(p); const name = PLACES[p.place].name;
  const body = [r.lead, r.summary, ...r.sections.map((x) => x.h + ' ' + x.p), ...r.faq.map((f) => f.q + ' ' + f.a)].join(' ');
  const c = body.split(name).length - 1, k = body.split(p.kw).length - 1 + 4; // +4 = h1·핵심 요약·FAQ·관련 안내 h2
  n++; reg += c; kwc += k; regMax = Math.max(regMax, c);
  if (k < 8) kwLow++; if (k < 6) kw6++; if (k < 5) kw5++;
  for (const x of r.sections) { if (ns(x.p) < 190) { short++; if (bad.length < 3) bad.push(`${p.kw}: ${ns(x.p)}자`); } if (/\s{2,}|^\s|에서 에서| 을 | 를 |, 도 |해, 도/.test(x.p)) bad.push('어색: ' + p.kw + ' / ' + x.p.slice(0, 60)); }
}
console.log(`쪽 ${n} · 지역 이름 평균 ${(reg / n).toFixed(1)}회(최대 ${regMax}) · 키워드 전체 평균 ${(kwc / n).toFixed(1)}회 · 키워드 8회 미만 ${kwLow}쪽 · 6회 미만 ${kw6} · 5회 미만 ${kw5} · 190자 미만 문단 ${short}`);
console.log(bad.slice(0, 8).join('\n'));
