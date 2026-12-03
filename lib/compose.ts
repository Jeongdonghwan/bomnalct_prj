// 본문 조합기 — 키워드 페이지 하나의 모든 문장을 만든다 (composer-patterns §5-1~§5-4 레이 구조).
//   분류 줄 → h1(키워드+수식어) → 설명 한 문단 → "{키워드} 핵심 요약"(결론 + 정보 칸 4) → 번호 절 6개(한 문단 200~260자, 4개 h2 에 키워드)
//   → "{키워드} 자주 묻는 질문"(4개) → 관련 링크
// 사실: 업체는 source/FACTS.md(플레이스·블로그), 지역·단지는 data/places.json(K-apt·행정안전부). 가격·비율·보장 숫자는 쓰지 않는다.
// 문장 속 단어 자리 두 가지: w = 페이지 단어 그대로('커튼가격 문의'처럼 '문의·상담' 앞에만), wl = 제품 이름('커튼 샘플'처럼 물건을 가리킬 때).
import { Page, Place, PLACES, CITY_FULL, seedOf, related } from './data';
import { BRAND, CONTACT, BUSINESS, kwTitle } from './site';
import { SVC, WORD_LINE, intentOf, Intent } from './svc';
import { j } from './ko';

export { SVC, SVC_ORDER } from './svc';

const pick = <T,>(arr: T[], seed: string, salt: string): T => arr[seedOf(`${seed}::${salt}`) % arr.length];
const shuffle = <T,>(arr: T[], s: string, salt: string) => arr.map((x, i) => [seedOf(`${s}::${salt}::${i}`), x] as [number, T]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
const nsp = (t: string) => t.replace(/\s/g, '').length;
const num = (n: number) => n.toLocaleString('ko-KR');

// 제품 이름: 의도 단어(가격·업체·설치 …)는 가리키는 제품으로 바꾼다
const productOf = (w: string) => {
  if (intentOf(w) === 'base' || /롤스크린$/.test(w)) return w;
  if (w === '커튼블라인드') return '커튼·블라인드';
  if (w === '맞춤커튼' || w === '입주커튼') return '커튼';
  return w.includes('블라인드') ? '블라인드' : '커튼';
};

// 한 문단: 첫 문장 + 후보를 해시 순서로 이어 붙여 공백 제외 200~260자. cap = rest 에서 먼저 가져올 최대 문장 수(나머지는 pad 에서).
const USED = { set: new Set<string>(), tail: [] as string[] }; // ray() 한 번 동안 쓴 문장 — 한 페이지에서 같은 문장을 두 절에 쓰지 않는다
const firstOf = (pool: string[], s: string, salt: string) => { const f = pool.filter((x) => !USED.set.has(x)); return pick(f.length ? f : pool, s, salt); };
function para(first: string, rest0: string[], pad0: string[], s: string, salt: string, cap = 9): string {
  const fresh = (a: string[]) => a.filter((x) => !USED.set.has(x) && x !== first);
  const rest = fresh(rest0), pad = fresh(pad0);
  const out = [first];
  let n = nsp(first);
  const add = (pool: string[], max: number) => {
    let k = 0;
    for (const x of pool) {
      if (n >= 205 || k >= max) break;
      if (n + nsp(x) > 258 || out.includes(x)) continue;
      out.push(x); n += nsp(x); k++;
    }
  };
  add(shuffle(rest, s, salt), cap);
  add(shuffle(pad, s, `${salt}p`), 9);
  add(shuffle(rest, s, `${salt}r`), 9);
  while (n < 200) { // 이름이 긴 단지: 260자 안에 들어가는 문장을 더 붙인다(긴 것부터)
    const x = [...rest, ...pad, ...USED.tail].filter((y) => !out.includes(y) && !USED.set.has(y) && n + nsp(y) <= 260).sort((a, b) => nsp(b) - nsp(a))[0];
    if (!x) break;
    out.push(x); n += nsp(x);
  }
  for (const x of out) USED.set.add(x);
  const ord = [...rest0, ...pad0]; // 고른 문장은 풀에 적어 둔 순서대로 — 섞인 순서로 이으면 글이 끊겨 읽힌다
  const at = (x: string) => { const i = ord.indexOf(x); return i < 0 ? 999 : i; };
  return [first, ...out.slice(1).sort((a, b) => at(a) - at(b))].join(' ');
}

// ---- 지역·단지 사실 문장 ----
// 말투(2026-12-02): 참고한 업체 블로그 글처럼 '~해요'와 '~합니다'를 섞고, 읽는 사람 걱정 → 저희가 하는 일 순서로 쓴다.
// 단어(w)는 '상담' 앞에서만, 물건을 가리킬 때는 제품 이름(wl). 지역 이름은 문장마다 억지로 넣지 않는다.
const eraLine = (year: number, n: string, w: string) =>
  year >= 2024 ? `입주한 지 얼마 안 된 단지라, ${n} ${w} 상담은 이사 날짜부터 여쭤 보고 실측 날을 잡아요.`
  : year >= 2015 ? `${year}년에 지어진 단지여서 커튼박스 깊이와 전동 레일용 전원 자리를 ${n} ${w} 상담 때 같이 확인해 드려요.`
  : year >= 2005 ? `${year}년 준공 단지라, 달려 있던 레일을 그대로 쓸지 새로 달지부터 ${n} ${w} 상담에서 함께 정합니다.`
  : `${year}년에 지어진 단지라 커튼박스가 얕거나 없는 창이 있을 수 있어, ${n} ${w} 상담에서는 그 부분부터 살펴봅니다.`;

function placeLines(P: Place, w: string, wl: string): string[] {
  const n = P.name;
  const out: string[] = [];
  if (P.kind === '단지' && P.cx) {
    const c = P.cx; const D = PLACES[P.parent];
    out.push(`${j(n, '은')} ${c.year}년 사용승인을 받은 ${num(c.hh)}세대${c.blocks ? `, ${c.blocks}개 동` : ''} 단지입니다(K-apt 기준).`);
    out.push(eraLine(c.year, n, w));
    if (c.floor) out.push(`가장 높은 동이 ${c.floor}층이라 층과 향에 따라 볕이 다르게 들어서, ${wl} 원단은 ${n} 댁 창에 직접 대어 보고 정해요.`);
    if (c.hall) out.push(`복도 유형은 ${j(c.hall, '으로')} 등록되어 있어${c.hall.includes('복도') ? ` 복도 쪽 창은 밖에서 들여다보이지 않게 가리는 것까지 ${n} ${w} 상담에서 같이 봅니다.` : ` ${n} ${w} 상담은 거실과 방 창을 중심으로 봅니다.`}`);
    out.push(`행정구역은 ${P.admin}이고${D?.apt ? `, 같은 ${D.name}에 아파트 단지가 ${D.apt.count}곳 있어 ${n} 주변 단지에서 ${w} 알아보시는 분도 함께 상담해 드려요.` : ` ${n} ${w} 상담은 전화로 방문 날짜부터 잡습니다.`}`);
    if (D?.hh) out.push(`${D.name} 주민등록 세대는 ${num(D.hh.total)}세대이고, ${n}처럼 방마다 창 쓰임이 다른 아파트는 ${w} 상담도 창별로 따로 봅니다.`);
    return out;
  }
  const a = P.apt;
  if (a) {
    out.push(`${n}에는 K-apt 기준 아파트 단지 ${a.count}곳, ${num(a.hh)}세대가 있고, 단지마다 창 구조가 달라 ${w} 상담은 집으로 찾아가 재는 것부터 시작합니다.`);
    out.push(`사용승인 연도가 ${a.oldest}년부터 ${a.newest}년까지 걸쳐 있어, 같은 ${n} 안에서도 ${wl} 치수는 단지마다 따로 잽니다.`);
    if (a.top.length >= 2) out.push(`세대 수가 큰 단지는 ${a.top[0].name}(${a.top[0].year}년·${num(a.top[0].hh)}세대), ${a.top[1].name}(${a.top[1].year}년·${num(a.top[1].hh)}세대)인데, ${w} 상담 전화 때 단지 이름을 알려 주시면 ${n} 방문 날짜를 잡기 쉬워요.`);
    if (a.before2005 > 0) out.push(`${n} 단지 가운데 ${a.before2005}곳은 2005년 이전에 지어져서, 커튼박스가 얕거나 없는 창인지부터 ${w} 상담 때 살펴봅니다.`);
    if (a.since2015 > 0) out.push(`2015년 이후 지어진 ${n} 단지 ${a.since2015}곳에서는 ${w} 상담 때 커튼박스 깊이와 전동 레일용 전원 자리도 같이 확인해 드려요.`);
    if (a.maxFloor) out.push(`${n}에서 가장 높은 동은 ${a.maxFloor}층으로, 층과 향에 따라 볕이 달라서 ${wl} 원단은 집 창에 대어 보고 정하시길 권합니다.`);
  }
  const h = P.hh;
  if (h) {
    out.push(`${n} 주민등록 세대는 ${num(h.total)}세대이고 1인 세대가 ${h.one}%, 3·4인 세대가 ${h.family}%입니다(2026년 9월 행정안전부).`);
    if (h.one >= 40) out.push(`1인 세대 비중이 높은 동네라 오피스텔·원룸의 작은 창에 다는 ${wl}도 ${n}에서 함께 상담합니다.`);
    else if (h.family >= 33) out.push(`3·4인 세대가 많은 ${n}에서는 거실과 아이방 쓰임이 달라, ${w} 상담도 창별로 따로 봐 드려요.`);
  }
  if (P.note && P.kind !== '동') out.push(`${j(n, '은')} ${j(P.note, '을')} 가리키며, ${w} 상담은 이 일대 어디든 전화로 방문 날짜를 잡습니다.`);
  if (!a && P.kind === '동') {
    const C = PLACES[P.parent];
    out.push(`${j(n, '은')} ${P.admin.replace(` ${n}`, '')}의 행정동 이름으로, ${w} 상담은 주소를 알려 주시면 방문 날짜를 잡아 드립니다.`);
    if (C?.apt) out.push(`${C.name} 전체로는 K-apt 기준 아파트 단지 ${C.apt.count}곳이 있고, ${n} ${w} 상담에서도 단지마다 치수를 따로 잽니다.`);
    if (C?.apt?.top[0]) out.push(`${C.name}에서 세대 수가 가장 큰 단지는 ${C.apt.top[0].name}(${C.apt.top[0].year}년·${num(C.apt.top[0].hh)}세대)이고, ${n} 방문 실측도 같은 날 일정으로 잡을 수 있습니다.`);
  }
  return out;
}

// ---- 진행 순서 (플레이스 안내 문구·블로그 운영 방식) — 적은 순서가 곧 이야기 순서다 ----
const processLines = (n: string, w: string, wl: string): string[] => [
  `${w} 상담은 전화 한 통으로 시작하는데, 주소와 원하는 날짜를 알려 주시면 샘플을 챙겨 ${n} 댁으로 찾아가요.`,
  `영통 매장에서 먼저 보셨더라도 ${wl} 치수는 ${n} 댁에서 다시 재는데, 창마다 크기와 커튼박스 깊이가 다르기 때문이에요.`,
  `샘플을 ${n} 집 벽지와 바닥, 조명 옆에 직접 대어 보시면, 매장에서 볼 때와 ${wl} 색이 어떻게 다른지 바로 보여요.`,
  `${wl} 견적은 ${n} 댁 실측을 마친 그 자리에서 창별로 말씀드리고, 정하신 사양과 치수대로 제작에 들어갑니다.`,
  `완성되면 약속한 날 ${n} 댁에 가서 ${j(wl, '을')} 달고, 직접 여닫아 보며 걸리는 곳이 없는지까지 확인해 드려요.`,
  `실측부터 제작, 시공, 사후 관리까지 외주 없이 저희가 직접 하고, ${n} ${w} 상담도 마찬가지예요.`,
  `방문 실측과 견적은 무료라서, ${n} 댁 창을 재고 ${wl} 샘플을 대어 본 뒤에 천천히 결정하셔도 됩니다.`,
];
// 상품 묶음 문장(지역만 들어감)에 섞는, 단어가 든 확인·조합 문장
const genCheck = (n: string, w: string, wl: string): string[] => [
  `전화하시기 전에 창 가로·세로를 대략 재 두시면 ${n} ${w} 상담이 훨씬 빨라져요.`,
  `방의 향과 층을 먼저 알려 주시면 ${n}에서 고르실 ${wl} 범위가 금방 좁혀져요.`,
  `${wl} 색은 매장에서 볼 때와 집 벽지·바닥 옆에서 볼 때가 달라서, ${n} 댁에서 한 번 더 대어 봅니다.`,
  `창 옆에 에어컨이나 붙박이장이 있으면 ${wl} 다는 자리가 달라지니, ${n} 댁에 갔을 때 같이 살펴봐요.`,
  `쓰던 레일이나 부속이 있다면 그대로 쓸 수 있는지도 ${n} ${w} 상담 때 확인해 드립니다.`,
];
const genPair = (n: string, w: string, wl: string): string[] => [
  `${j(wl, '은')} 창 하나만 맞추셔도 되지만, ${n} 집 다른 창과 톤을 맞추려면 같은 날 함께 재는 편이 좋아요.`,
  `거실과 방의 ${wl} 색을 다르게 하고 싶다면, ${n} ${w} 상담 때 샘플을 방마다 대어 보고 정하세요.`,
  `나중에 다른 창을 더하실 때도 처음 고른 ${wl} 사양과 어울리는지 ${n} 댁에서 다시 비교해 드려요.`,
  `발코니·주방처럼 쓰임이 다른 창에는 ${wl} 말고 다른 제품이 맞을 수 있어, ${n} 댁을 방문하면 창별로 권해 드립니다.`,
];

// ---- 여섯째 절: 단어 의도별 ----
const INTENT_H: Record<Intent, string[]> = {
  price: ['금액이 달라지는 이유', '견적을 정하는 네 가지', '견적 받을 때 확인할 것'],
  pick: ['업체 비교할 때 물어볼 것', '고르는 기준 네 가지', '상담 전에 확인할 것'],
  install: ['설치 날 확인할 것', '레일 고정과 마감', '설치 뒤 살펴볼 곳'],
  biz: ['일정과 방염 확인', '영업에 지장 없는 설치', '상업공간에서 먼저 볼 것'],
  movein: ['입주 일정에 맞추는 법', '입주 전 실측과 설치 날짜', '빈집에서 재 둘 것'],
  base: ['봄날애커튼이 하는 방식', '시공 기록과 사후 관리', '직접 제작·직접 시공'],
};
const intentLines = (g: Intent, n: string, w: string, wl: string): { first: string; rest: string[] } => ({
  price: { first: `${n}에서 ${wl} 금액이 얼마나 나올지 먼저 궁금하실 텐데, 금액을 가르는 것은 창 크기, 고른 원단, 주름 양이나 장 수, 레일·부속 종류 네 가지예요.`, rest: [
    `같은 창이라도 주름을 넉넉히 잡으면 원단이 더 들어가서, ${n} ${w} 상담에서는 주름 양부터 정합니다.`,
    `이중으로 달면 레일과 원단이 두 벌이라, ${n} ${w} 상담에서는 창별로 한 겹과 두 겹을 나눠 견적을 내 드려요.`,
    `전동 레일이나 방염 원단처럼 사양이 더해지면 ${n} ${w} 상담 때 견적서에 따로 적어 드립니다.`,
    `재 보기 전에는 정확히 말씀드리기 어려워서, ${wl} 금액은 ${n} 댁 창을 잰 뒤에 알려 드립니다.`,
    `공장 직영 정찰제로 운영하고 있어 ${n} ${w} 상담도 같은 기준으로 견적을 냅니다.`,
    `견적은 무료이고, ${n} ${w} 상담에서 받은 내용으로 다른 곳과 천천히 비교하셔도 됩니다.`] },
  pick: { first: `${n}에서 ${w} 알아보실 때는 집으로 와서 재는지, 샘플을 집에서 볼 수 있는지, 누가 만들고 누가 다는지를 물어보세요.`, rest: [
    `저희는 매장에서 상담하신 뒤에도 ${n} 댁에서 다시 실측하고, ${wl} 샘플도 가져가 창에 직접 대어 봅니다.`,
    `제작은 공장 직영이고, ${n}에서 주문하신 ${wl} 설치도 외주 없이 직접 해요.`,
    `수원·동탄 단지 시공 후기를 블로그에 올려 두어서, ${j(n, '과')} 비슷한 창에 ${j(wl, '이')} 어떻게 달렸는지 미리 보실 수 있어요.`,
    `설치 뒤 불편한 점도 실측한 곳에 그대로 말씀하시면 되니, ${n}에서 ${j(wl, '을')} 맡기셔도 연락할 곳은 하나입니다.`,
    `매장은 수원시 ${BUSINESS.streetAddress}에 있고 주차할 수 있어, ${n}에서 ${wl} 원단을 먼저 보러 오셔도 됩니다.`] },
  install: { first: `${n} ${w} 현장에서는 고정할 자리의 천장 재질과 창 옆에 걸리는 것부터 다시 확인합니다.`, rest: [
    `커튼박스 안에 레일을 넣을 때는 붙박이장 문이나 에어컨과 닿지 않게 ${n} ${w} 현장에서 위치를 조정해요.`,
    `커튼 기장은 바닥에서 살짝 띄워 끌리지 않게 맞추고, ${n} ${w} 현장에서 직접 여닫아 보며 마감을 확인합니다.`,
    `블라인드는 창틀 안쪽에 넣을지 바깥을 덮을지에 따라 고정 자리가 달라, ${n} ${w} 상담 때 정한 대로 답니다.`,
    `끝나면 여닫는 방법과 세탁·청소 방법을 ${n} 댁에서 바로 알려 드리는 것으로 ${w} 상담을 마칩니다.`,
    `실측한 곳이 설치까지 하니, 치수가 맞지 않는 문제가 생겨도 ${n} ${w} 현장에서 바로 손봅니다.`] },
  biz: { first: `${n} ${w} 상담에서는 방염 대상인지와 설치할 수 있는 시간을 먼저 정하고 제품을 고릅니다.`, rest: [
    `방염이 필요한 건물이면 방염 원단으로 견적을 내고, 성적서가 필요하면 ${n} ${w} 상담 때 말씀해 주세요.`,
    `업무에 지장이 없도록 약속한 시간에 설치하고, ${n} ${w} 현장도 그렇게 시간을 맞춥니다.`,
    `창 수가 많은 ${n} 현장은 한 번 방문에 전부 재고, ${w} 견적은 수량 전체로 내 드려요.`,
    `천장이 높거나 텍스 천장이면 고정 방법이 달라서 ${n} ${w} 상담 때 구조부터 확인합니다.`,
    `집과 가게를 함께 맡기시면 ${n} 방문 한 번에 ${w} 현장과 집 창을 같이 잽니다.`] },
  movein: { first: `${n} ${w} 상담은 입주 날짜에서 거꾸로 계산해 실측 날을 먼저 잡는 것이 순서예요.`, rest: [
    `빈집일 때 재면 창과 커튼박스를 가리는 것이 없어서 ${n} ${w} 실측이 정확합니다.`,
    `가구 배치와 붙박이장 위치를 알려 주시면 ${n} ${w} 상담에서 커튼을 모아 둘 방향을 미리 정할 수 있어요.`,
    `전동커튼을 생각하신다면 커튼박스 안 전원 자리도 ${n} ${w} 실측 때 함께 확인합니다.`,
    `거실·안방·작은방·발코니를 한 번에 맞추면 ${n} 집 전체 톤을 맞추기 쉬워서, ${w} 상담 때 집 전체 창을 같이 재기를 권해요.`,
    `블로그에 수원·동탄 새 단지 입주 시공 후기가 여러 편 있으니 ${n} ${w} 상담 전에 미리 보셔도 좋습니다.`] },
  base: { first: `봄날애커튼은 ${n} ${w} 현장도 실측·제작·시공·사후 관리를 외주 없이 직접 합니다.`, rest: [
    `제작은 공장 직영이라, ${n}에서 주문하신 ${wl}도 같은 곳에서 만들어요.`,
    `수원·동탄 단지 시공 후기를 블로그에 올리고 있어서 ${j(n, '과')} 비슷한 창의 ${wl} 사례를 미리 보실 수 있습니다.`,
    `설치 뒤 불편한 점은 실측한 곳에 그대로 말씀해 주시면, ${n} ${w} 현장도 같은 곳에서 확인합니다.`,
    `매장은 수원시 ${BUSINESS.streetAddress}에 있고, ${n} ${w} 상담은 전화로 방문 날짜를 잡습니다.`,
    `${wl} 견적은 ${n} 댁 창을 잰 뒤에 말씀드리고, 실측과 견적은 무료예요.`] },
}[g]);

// ---- 공통 FAQ ----
const COMMON_FAQ: { q: (n: string, w: string) => string; a: (n: string, w: string) => string }[] = [
  { q: (n, w) => `${n} ${w} 상담은 어떻게 시작하나요?`, a: (n, w) => `전화로 예약하시면 됩니다. ${CONTACT.phone}로 주소와 원하는 날짜를 알려 주시면 샘플을 가지고 ${n} 댁으로 방문해 ${w} 상담을 합니다.` },
  { q: (n, w) => `${n}까지 와서 ${w} 상담을 해 주나요?`, a: (n, w) => `방문합니다. 매장이 수원 영통에 있고 수원·동탄 시공 후기를 블로그에 계속 올리고 있습니다. ${n} 방문 날짜는 통화로 정합니다.` },
  { q: (n, w) => `${w} 상담 때 샘플을 집에서 볼 수 있나요?`, a: (n, w) => `볼 수 있습니다. 방문할 때 샘플을 가져가 ${n} 집 벽지와 바닥, 조명 옆에 대어 보고 고르시도록 합니다.` },
  { q: (n, w) => `${n} ${w} 상담 뒤 설치하고 문제가 생기면 어디에 말하나요?`, a: (n, w) => `봄날애커튼에 말씀하시면 됩니다. 실측부터 시공, 사후 관리까지 직접 한다고 블로그에 적었고 ${n} ${w} 현장도 같습니다.` },
  { q: (n, w) => `${n} ${w} 결제는 어떻게 하나요?`, a: (n, w) => `간편결제와 카드형 지역화폐를 쓸 수 있습니다. 네이버 플레이스에 적어 둔 결제 수단이며, 자세한 것은 ${n} ${w} 상담 때 안내합니다.` },
  { q: (n, w) => `${w} 상담을 받으면서 다른 창도 같이 맞출 수 있나요?`, a: (n, w) => `맞출 수 있습니다. 방문했을 때 ${n} 집 창을 전부 재고, 커튼과 블라인드를 창별로 나눠 견적을 냅니다.` },
];

const CAT: Record<string, string> = { 시: '지역', 구: '지역', 생활권: '생활권', 동: '동네', 단지: '아파트 단지' };

export function ray(p: Page) {
  const P = PLACES[p.place];
  const svc = SVC[p.service];
  const s = p.slug;
  const n = P.name;
  const w = p.word;
  const wl = productOf(w);
  const g = intentOf(w);
  const cityFull = CITY_FULL[p.city];
  const pl = placeLines(P, w, wl);
  USED.set = new Set();
  USED.tail = [`${n} ${w} 상담 전화는 ${CONTACT.phone}입니다.`, `${w} 상담의 방문 실측과 견적은 무료입니다.`, `${n} 방문 날짜는 통화로 정합니다.`, `${w} 상담은 전화 한 통으로 시작합니다.`, `샘플은 ${n} 댁으로 가져갑니다.`,
    `${w} 상담은 예약제로 진행합니다.`, `${w} 치수는 창마다 따로 잽니다.`, `${w} 견적은 창별로 나눠 드립니다.`, `${w} 설치 날짜는 미리 약속합니다.`, `원단은 집에서 대어 보고 고릅니다.`, `결제는 간편결제와 카드형 지역화폐도 됩니다.`];

  // h1 수식어 — 그 페이지 사실(단지·동네)과 상품·의도 문구 가운데 해시로 고른다. '키워드 수식어' 40자 안에서
  const subs: string[] = g === 'price' ? ['창 크기·원단·주름으로 정하는 견적', '실측 뒤에 안내하는 금액 기준', '견적이 달라지는 네 가지']
    : g === 'movein' ? ['입주 날짜에 맞춘 실측·설치 일정', '빈집 실측부터 입주 전 설치까지', '집 전체 창 한 번에 맞추기']
    : [...svc.subs];
  if (P.kind === '단지' && P.cx) subs.push(`${P.cx.year}년 준공 ${num(P.cx.hh)}세대 단지 창 실측`, `${P.cx.dong} 단지 방문 실측부터 설치까지`);
  else if (P.apt && P.apt.top[0]) subs.push(`${P.apt.top[0].name} 같은 단지 창에 맞춰 고르기`, `아파트 ${P.apt.count}개 단지 방문 실측 안내`);
  const fits = subs.filter((x) => p.kw.length + 1 + x.length <= 40);
  // 40자 안에 드는 벌이 없으면(이름이 긴 단지) 가장 짧은 벌을 낱말 단위로 줄이고, 그래도 안 되면 수식어 없이(title 과 h1 을 같게)
  const trim = () => { const ws = [...subs].sort((x, y) => x.length - y.length)[0].split(' '); while (ws.length && p.kw.length + 1 + ws.join(' ').length > 40) ws.pop(); return ws.join(' '); };
  const h1sub = fits.length ? pick(fits, s, 'h1sub') : trim();
  const title = kwTitle(p.kw, h1sub);

  const lead = `${WORD_LINE[w](n)} ${pick([
    `저희 ${BRAND}은 수원 영통 매장에서 ${n}까지 샘플을 들고 찾아가 창을 잽니다.`,
    `${n} 댁으로 샘플을 가져가 창을 재고, 그 자리에서 견적까지 말씀드려요.`,
    `${n} 방문 실측과 견적은 무료이고, 전화로 날짜만 잡으시면 됩니다.`], s, 'lead')}`;

  const summary = [
    g === 'price' ? `${j(p.kw, '은')} 창 크기, 원단, 주름 양, 레일 종류에 따라 달라져 실측 뒤에 안내합니다.`
      : g === 'movein' ? `${j(p.kw, '은')} 입주 날짜에 맞춰 집 전체 창을 한 번에 실측하고 설치하는 순서로 진행합니다.`
      : p.service === '시공' ? `${j(p.kw, '은')} 방문 실측, 원단 선택, 제작, 설치 순서로 진행합니다.`
      : p.service === '업체' ? `${j(p.kw, '은')} 방문 실측을 하는지, 샘플을 집에서 보는지, 제작과 시공을 직접 하는지로 비교합니다.`
      : p.service === '상가' ? `${j(p.kw, '은')} 방염 여부와 설치 시간을 먼저 정한 뒤 창에 맞는 제품을 고릅니다.`
      : p.service === '커튼' ? `${j(p.kw, '은')} 창 치수를 재서 원단·주름·기장을 정해 맞춰 만들고, ${n}에서는 주로 ${svc.rooms}에 답니다.`
      : `${j(p.kw, '은')} ${j(svc.one, '을')} 말하며, ${n}에서는 주로 ${svc.rooms}에 답니다.`,
    pl[0],
    pick([`${BRAND}은 전화 예약을 받으면 샘플을 가지고 ${j(n, '으로')} 방문해 무료로 실측하고 견적을 냅니다.`,
      `방문 실측과 견적은 무료이며, ${n} 댁 창에 샘플을 대어 본 뒤 결정하시면 됩니다.`], s, 'sum'),
  ].join(' ');

  const facts: [string, string][] = [
    ['상품', svc.one],
    ['지역', P.admin],
    P.kind === '단지' && P.cx ? ['단지', `${P.cx.year}년 사용승인 · ${num(P.cx.hh)}세대${P.cx.floor ? ` · 최고 ${P.cx.floor}층` : ''}`]
      : P.apt ? ['아파트', `단지 ${P.apt.count}곳 · ${num(P.apt.hh)}세대 (K-apt)`]
      : ['세대', P.hh ? `주민등록 ${num(P.hh.total)}세대` : cityFull],
    ['상담', '전화 예약 → 샘플 지참 방문 실측 · 무료 견적'],
  ];

  const what = svc.what.map((f) => f(n));
  const check = svc.check.map((f) => f(n));
  const pair = svc.pair.map((f) => f(n));
  const il = intentLines(g, n, w, wl);
  const proc = processLines(n, w, wl);
  const gc = genCheck(n, w, wl), gp = genPair(n, w, wl);
  const p2 = para(pl[0], pl.slice(1), proc.slice(1, 4), s, 's2p');
  const p4 = para(firstOf(proc.slice(0, 2), s, 's4f'), proc, gc, s, 's4p');
  const S = [
    { sub: pick(['어떤 제품이고 어디에 다나', '기본부터 짚어 보면', '무엇을 고르는 일인가'], s, 's1'), p: para(WORD_LINE[w](n), what, [...pl.slice(1, 3), ...gc.slice(3)], s, 's1p', 2) },
    { sub: pick(P.kind === '단지' ? ['단지 사실과 창 사정', '준공 연도·세대 수로 보는 창', '이 단지에서 먼저 볼 것'] : ['집과 창 사정', '단지·세대 사실', '이 동네에서 먼저 볼 것'], s, 's2'), p: p2 },
    { sub: pick(['고를 때 확인할 것', '실측 때 같이 보는 것', '놓치기 쉬운 확인 사항'], s, 's3'), p: para(firstOf(gc, s, 's3f'), check, [...gc, ...pl.slice(3), ...proc.slice(5)], s, 's3p', 2) },
    { sub: pick(['실측부터 설치까지', '상담은 이렇게 진행합니다', '예약에서 설치까지 순서'], s, 's4'), p: p4 },
    { sub: pick(['같이 다는 조합', '방마다 나누는 방법', '함께 보면 좋은 구성'], s, 's5'), p: para(firstOf(gp, s, 's5f'), pair, [...gp, ...what], s, 's5p', 2) },
    { sub: pick(INTENT_H[g], s, 's6'), p: para(il.first, il.rest, [...proc.slice(4), ...gp, ...gc, ...check, ...pair], s, 's6p') },
  ];
  const KW_AT = new Set([0, 5]); // 절 6개 중 2개 h2 에만 키워드 전체 (2026-12-03 — 소제목마다 검색어를 되풀이하지 않는다)
  // 지역 이름은 문단 첫 문장에만 남긴다: 둘째 문장부터는 '권선구 댁', '권선구 커튼 상담' 같은 꾸밈말의 지역 이름을 뺀다.
  // '권선구에는 단지 141곳'처럼 조사가 붙은 사실 문장과 키워드 전체는 그대로 둔다.
  const thin = (t: string) => { const ss = t.split(/(?<=[.?!])\s+/); return ss.map((x, i) => (i === 0 ? x : x.split(p.kw).map((y) => y.split(`${n} 집도 `).join('').split(`${n} 집 ${wl}`).join(wl).split(`${n} `).join('')).join(p.kw))).join(' '); };
  // 한 문단에 키워드 전체가 3번을 넘으면 넷째부터는 지역을 뺀 단어만
  const capN = (t: string, max: number) => { let k = 0; return t.split(p.kw).reduce((acc, part, i) => acc + (i === 0 ? '' : (++k > max ? w : p.kw)) + part, ''); };
  const cnt = (t: string) => t.split(p.kw).length - 1;
  // 키워드를 줄여 문단이 200자 아래로 내려가면(이름이 긴 단지) 짧은 문장을 덧붙인다
  const refill = (t: string, i: number, tu: Set<string>) => { let k = 0; while (nsp(t) < 200 && k < 11) { const x = USED.tail[(i + k++) % USED.tail.length]; if (!x.includes(p.kw) && !tu.has(x) && !S.some((y) => y.p.includes(x)) && nsp(t) + nsp(x) <= 260) { t += ` ${x}`; tu.add(x); } } return t; };
  const mk = (max: number) => { const tu = new Set<string>(); return S.map((x, i) => ({ h: KW_AT.has(i) ? `${p.kw}${i % 2 ? ' — ' : ': '}${x.sub}` : x.sub, p: refill(capN(thin(x.p), max), i * 2, tu) })); };

  const sf = shuffle(svc.faq, s, 'fq').slice(0, 2).map((f) => ({ q: f.q(n), a: f.a(n) }));
  const cf = shuffle(COMMON_FAQ, s, 'cq').slice(0, 2).map((f) => ({ q: f.q(n, w), a: f.a(n, w) }));
  const faq = [...sf, ...cf];
  // 키워드 전체 횟수(h1 1 + 핵심 요약·FAQ·관련 안내 h2 3 + 본문) 20회 이하: 넘으면 문단 안 반복을 3 → 2 → 1 → 0 으로 줄인다
  const fixed = 4 + cnt(lead) + cnt(summary) + faq.reduce((a, f) => a + cnt(f.q) + cnt(f.a), 0);
  let sections = mk(3);
  for (const max of [2, 1, 0]) {
    if (fixed + sections.reduce((a, x) => a + cnt(x.h) + cnt(x.p), 0) <= 19) break;
    sections = mk(max);
  }

  // 견적이 달라지는 기준(업체가 안내하는 네 가지 — intentLines price 와 같은 내용). 금액 숫자는 쓰지 않는다
  const quote: [string, string][] = [
    ['창 크기', '가로·세로가 커질수록 원단과 레일이 더 들어갑니다'],
    ['원단', '암막·쉬폰·린넨 등 고른 원단에 따라 달라집니다'],
    ['주름 양·장 수', '주름을 넉넉히 잡거나 이중으로 달면 원단이 더 들어갑니다'],
    ['레일·부속', '전동 레일, 방염 원단처럼 사양이 더해지면 견적서에 따로 적습니다'],
  ];
  return { title, cat: `${p.city} · ${CAT[P.kind]} · ${svc.name}`, h1sub, lead, summary, facts, sections, faq, svc, description: desc80(p, P), wl, quote };
}

// description 45~80자(§5-3): 키워드 → 이 페이지 관련 링크에 실제로 있는 다른 상품 2~3개 → 페이지 사실 하나 → 상담 전화.
function desc80(p: Page, P: Place): string {
  const rels: string[] = [];
  for (const x of related(p).samePlace) {
    if (intentOf(x.word) !== 'base') continue; // 상품 이름만
    if ([p.word, ...rels].some((y) => y.includes(x.word) || x.word.includes(y))) continue;
    rels.push(x.word);
  }
  const fact = P.kind === '단지' && P.cx ? `${P.cx.year}년 준공 단지 방문 실측.` : P.apt ? `아파트 ${P.apt.count}개 단지 방문 실측.` : '샘플 지참 방문 실측.';
  const tail = `상담 ${CONTACT.phone}`;
  for (let k = Math.min(3, rels.length); k >= 0; k--) {
    const head = k ? `${p.kw} — ${rels.slice(0, k).join('·')}도 함께 상담.` : `${p.kw} — 창 치수에 맞춰 제작.`;
    for (const f of [fact, '방문 실측 무료.', '']) { const d = `${head} ${f} ${tail}`.replace(/ {2,}/g, ' '); if (d.length <= 80 && d.length >= 45) return d; }
  }
  return `${p.kw} — 무료 방문 실측. ${tail}`;
}
