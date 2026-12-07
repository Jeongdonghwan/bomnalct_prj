import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { OPEN_PAGES, PLACES, getPage, pagePath, pageEncodedPath, cityPath, cityEncodedPath, related, casesFor, seedOf } from '../../lib/data';
import { ray, SVC } from '../../lib/compose';
import { breadcrumbJsonLd, faqJsonLd, itemListJsonLd, serviceJsonLd, webPageJsonLd } from '../../lib/jsonld';
import { BRAND, UPDATED, shareMeta } from '../../lib/site';
import { Tx, Actions, IconArrow, JsonLd, PhotoTop, pickPhoto } from '../../components/Common';

export const dynamicParams = false;

// 순차 오픈: OPEN_WAVE 이하 페이지만 생성
export function generateStaticParams() {
  return OPEN_PAGES.map((p) => ({ slug: p.slug }));
}

export function generateMetadata({ params }: { params: { slug: string } }): Metadata {
  const p = getPage(params.slug);
  if (!p) return {};
  const r = ray(p);
  const url = pageEncodedPath(p);
  return {
    title: r.title,
    description: r.description,
    alternates: { canonical: url },
    ...shareMeta(p.slug, `${p.kw} - ${BRAND}`, { title: r.title, description: r.description, url }),
  };
}

const fmt = (d: string) => d.replace(/-/g, '.');

// 레이 구조(composer-patterns §5-4): 분류 줄 → h1(키워드+수식어) → 설명 → 핵심 요약 → 번호 절 6개(한 문단) → 사진 → FAQ → 관련 링크 → 최종 수정
// 긴 문단은 문장 경계에서 둘로 나눠 싣는다(한 덩어리 6~7문장은 읽기 어렵다)
const halves = (t: string) => { const ss = t.split(/(?<=[.?!])\s+/); if (ss.length < 4) return [t]; const m = Math.ceil(ss.length / 2); return [ss.slice(0, m).join(' '), ss.slice(m).join(' ')]; };
// 종류 비교표에 싣는 상품(의도 단어 '상가·시공·업체' 제외) — 설명과 다는 곳은 lib/svc.ts 의 값 그대로
const KINDS = ['커튼', '암막', '쉬폰', '이중', '형상기억', '전동', '블라인드', '콤비', '우드', '롤스크린'].filter((k) => SVC[k]);
// 표는 페이지마다 다르게: 지금 보는 상품을 맨 위에, 나머지는 주소 해시 순서로 5개 — 전 페이지에 같은 표 10줄이 그대로 실리지 않게
const kindsFor = (slug: string, cur: string) => { const rest = KINDS.filter((k) => k !== cur).map((k) => [seedOf(`${slug}::kind::${k}`), k] as [number, string]).sort((x, y) => x[0] - y[0]).map((x) => x[1]); return [...(KINDS.includes(cur) ? [cur] : []), ...rest].slice(0, 6); };

export default function KeywordPage({ params }: { params: { slug: string } }) {
  const p = getPage(params.slug);
  if (!p) notFound();
  const r = ray(p);
  const P = PLACES[p.place];
  const rel = related(p);
  const path = pageEncodedPath(p);
  const shots = casesFor(p, 3);
  const groups = [
    { h: `${P.name} 다른 상품`, items: rel.samePlace.slice(0, 5) },
    { h: P.kind === '단지' ? '같은 동 다른 단지' : '이웃 지역', items: rel.sameCity.slice(0, 5) },
    { h: '넓은 지역에서 보기', items: rel.otherCities.slice(0, 4) },
  ].filter((g) => g.items.length);
  const relList = groups.flatMap((g) => g.items).map((x) => ({ name: x.kw, path: pageEncodedPath(x) }));

  return (
    <main>
      <JsonLd
        data={[
          breadcrumbJsonLd([
            { name: '홈', path: '/' },
            { name: r.svc.name, path: `/service/${encodeURIComponent(p.service)}/` },
            { name: `${p.city} 커튼·블라인드`, path: cityEncodedPath(p.city) },
            { name: p.kw, path },
          ]),
          webPageJsonLd({ name: r.title, description: r.description, path }),
          serviceJsonLd({ name: p.kw, type: r.svc.name, description: r.description, path, area: P.admin }),
          faqJsonLd(r.faq),
          itemListJsonLd(relList.length ? relList : [{ name: `${p.city} 지역 안내`, path: cityEncodedPath(p.city) }]),
        ]}
      />

      <PhotoTop photo={pickPhoto(p.slug, p.service)} className="hero">
        <div className="hero-text">
          <nav className="crumbs" aria-label="경로">
            <Link href="/" prefetch={false}>홈</Link><span>/</span><Link href={`/service/${p.service}/`} prefetch={false}>{r.svc.name}</Link><span>/</span><Link href={cityPath(p.city)} prefetch={false}>{p.city}</Link>
          </nav>
          <p className="hero-cat">{r.cat}</p>
          <h1 className="ray-h1"><span>{p.kw}</span>{r.h1sub && <>{' '}<span className="hero-sub">{r.h1sub}</span></>}</h1>
          <p className="hero-lead">{r.lead}</p>
          <Actions />
        </div>
      </PhotoTop>

      <div className="wrap">
        <section className="answer" data-reveal>
          <h2>{p.kw} 핵심 요약</h2>
          <p><Tx t={r.summary} /></p>
          <dl>{r.facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
        </section>
      </div>

      <div className="wrap ray">
        <article className="ray-article">
          {r.sections.map((x, i) => (
            <section key={x.h} data-reveal>
              <h2>{x.h}</h2>
              {halves(x.p).map((t, k) => <p key={k}><Tx t={t} /></p>)}
            </section>
          ))}
          <section data-reveal>
            <h2>커튼·블라인드 종류 한눈에 보기</h2>
            <div className="scroll-x"><table className="cx-table">
              <thead><tr><th>종류</th><th>어떤 제품인가</th><th>주로 다는 곳</th></tr></thead>
              <tbody>{kindsFor(p.slug, p.service).map((k) => <tr key={k} className={k === p.service ? 'on' : undefined}><th scope="row">{SVC[k].name}</th><td>{SVC[k].one}</td><td>{SVC[k].rooms}</td></tr>)}</tbody>
            </table></div>
          </section>
          <section data-reveal>
            <h2>견적이 달라지는 네 가지</h2>
            <div className="scroll-x"><table className="cx-table">
              <thead><tr><th>기준</th><th>어떻게 달라지나</th></tr></thead>
              <tbody>{r.quote.map(([k, v]) => <tr key={k}><th scope="row">{k}</th><td>{v}</td></tr>)}</tbody>
            </table></div>
            <p>금액은 창을 재 본 뒤에 창별로 말씀드립니다. 방문 실측과 견적은 무료입니다.</p>
          </section>
        </article>

        {shots.length > 0 && <div className="shots ray-shots">
          {shots.map((k) => (
            <figure key={k.id} data-reveal>
              <div className="ph"><img src={`/img/${k.id}.webp`} alt={`${p.kw} 참고 시공 - ${k.where} ${k.space}`} loading="lazy" width={k.w} height={k.h} /></div>
              <figcaption><b>{fmt(k.date)} · {k.where}</b>{k.scene}</figcaption>
            </figure>
          ))}
        </div>}

        <section className="ray-faq" id="faq">
          <h2>{p.kw} 자주 묻는 질문</h2>
          <div className="faq">
            {r.faq.map((f) => <details key={f.q} open data-reveal><summary>{f.q}<i /></summary><p><Tx t={f.a} /></p></details>)}
          </div>
        </section>

        <section className="ray-rel">
          <h2>{p.kw} 관련 안내</h2>
          <div className="related">
            {groups.map((g) => <div key={g.h}><h3>{g.h}</h3><ul>{g.items.map((x) => <li key={x.slug}><Link href={pagePath(x)} prefetch={false}>{x.kw}<IconArrow /></Link></li>)}</ul></div>)}
            <div><h3>함께 보기</h3><ul>
              <li><Link href={`/service/${p.service}/`} prefetch={false}>{r.svc.name} 안내<IconArrow /></Link></li>
              <li><Link href="/qna/" prefetch={false}>자주 묻는 질문<IconArrow /></Link></li>
              <li><Link href={cityPath(p.city)} prefetch={false}>{p.city} 지역 안내 전체<IconArrow /></Link></li>
            </ul></div>
          </div>
          <p className="x-updated">최종 수정 <time dateTime={UPDATED}>{UPDATED}</time></p>
        </section>
      </div>

      <section className="closing">
        <div className="wrap" data-reveal>
          <h2>{P.name} 방문 실측 예약</h2>
          <p>전화로 주소와 원하는 날짜를 알려 주시면 샘플을 가지고 방문합니다. 실측과 견적은 무료입니다.</p>
          <Actions blog />
        </div>
      </section>
    </main>
  );
}
