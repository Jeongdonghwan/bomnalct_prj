// 메인 시안 C v5 (2026-12-03) — 상담 유도형. A(가운데 제목), B(글 왼쪽 + 사진 오른쪽)와 다르게 큰 사진 위 왼쪽에 제목, 오른쪽에 흰 상담 상자(전화·플레이스·블로그).
// 아래는 짧게: 상품 네 칸, 두 줄로 흐르는 시공 사진, 진행 순서, 지역, 질문 + 초록 상담 칸. 사실 근거는 A 와 같다(source/FACTS.md). 숫자·후기 문구는 넣지 않는다.
import Link from 'next/link';
import { OPEN_PAGES, PLACES, openCities, cityPath, pagePath, pageEncodedPath } from '../lib/data';
import { SVC } from '../lib/compose';
import { getPosts, postPath } from '../lib/blog';
import { getQnas, qnaPath } from '../lib/qna';
import { BLOG, BRAND, CONTACT, PLACE, tel } from '../lib/site';
import { faqJsonLd, itemListJsonLd } from '../lib/jsonld';
import { FAQ, FLOW } from './HomeA';
import { CaseImg, IconArrow, IconPhone, JsonLd, casesByTag } from './Common';

const TABS = [
  { t: '커튼', en: 'Curtain', photo: 'w083', lead: '거실은 채광, 안방은 빛 차단처럼 방마다 바라는 것이 달라 창별로 원단을 따로 고릅니다.', ks: ['커튼', '암막', '쉬폰', '이중', '형상기억', '전동'] },
  { t: '블라인드', en: 'Blind', photo: 'w043', lead: '발코니·주방·작은방처럼 커튼이 거추장스러운 창에 답니다. 창 위치에 따라 종류를 나눕니다.', ks: ['블라인드', '콤비', '우드', '알루미늄'] },
  { t: '롤스크린·쉐이드', en: 'Shade', photo: 'w098', lead: '원단 한 장으로 깔끔하게 가리는 제품입니다. 거실 큰 창과 사무실에 많이 답니다.', ks: ['롤스크린', '쉐이드'] },
  { t: '상가·사무실', en: 'Office', photo: 'w105', lead: '방염 대상인지와 설치할 수 있는 시간을 먼저 정하고 제품을 고릅니다.', ks: ['상가', '시공', '업체'] },
];
const Title = ({ h, children }: { h: boolean; children: React.ReactNode }) => (h ? <h1 className="hc-h1">{children}</h1> : <p className="hc-h1">{children}</p>);

export function HomeC({ h = true }: { h?: boolean }) {
  const cities = openCities();
  const posts = getPosts().slice(0, 5);
  const qnas = getQnas().slice(0, 6);
  const hubs = OPEN_PAGES.filter((p) => p.unit === '시' || p.unit === '구');
  const tops = casesByTag('top', 20);
  const rowA = tops.slice(0, 10), rowB = tops.slice(10, 20);
  const dongs = OPEN_PAGES.filter((p) => (p.unit === '동' || p.unit === '생활권') && p.word === '커튼').slice(0, 24);
  const Row = ({ list, rev }: { list: typeof tops; rev?: boolean }) => (
    <div className={`hc-flow${rev ? ' rev' : ''}`}>
      <div className="hc-flow-t">
        {[0, 1].map((n) => list.map((c) => (
          <figure key={`${n}${c.id}`} aria-hidden={n === 1 || undefined}><CaseImg id={c.id} /><figcaption><b>{c.space}</b><small>{c.where}</small></figcaption></figure>
        )))}
      </div>
    </div>
  );

  return (
    <main className="hc">
      <JsonLd data={[faqJsonLd(FAQ), itemListJsonLd(hubs.slice(0, 30).map((p) => ({ name: p.kw, path: pageEncodedPath(p) })))]} />

      <section className="hc-hero">
        <div className="hf-slides">{['w028', 'w079', 'w023'].map((id) => <CaseImg key={id} id={id} lazy={false} />)}</div>
        <div className="wrap hc-hin">
          <div className="hc-htx">
            <p className="hc-en">Curtain &amp; Blind</p>
            <Title h={h}><span>수원·동탄 커튼·블라인드</span>{' '}<span className="hc-big">샘플을 들고 가서<br />창마다 재고 맞춥니다</span></Title>
            <p className="hc-hnote">매장에서 고르셔도 치수는 댁에서 다시 잽니다. 창마다 크기와 커튼박스 깊이가 달라서입니다.</p>
          </div>
          <div className="hc-box">
            <small>상담 전화</small>
            <a className="hc-tel" href={tel}>{CONTACT.phone}</a>
            <p>주소와 원하는 날짜를 알려 주시면 샘플을 가지고 방문합니다. 실측과 견적은 무료입니다.</p>
            <a className="hc-b hc-b-g" href={tel}><IconPhone />전화 걸기</a>
            <a className="hc-b hc-b-o" href={PLACE} target="_blank" rel="noopener noreferrer">네이버 플레이스</a>
            <a className="hc-b hc-b-o" href={BLOG} target="_blank" rel="noopener noreferrer">블로그 시공 후기</a>
          </div>
        </div>
      </section>

      <section className="hc-s">
        <div className="wrap">
          <header className="hc-hd" data-reveal><p className="hc-en">Products</p><h2>어떤 창에 무엇을 달까요</h2><p>이름을 누르면 제품별 안내로 갑니다.</p></header>
          <div className="hc-pg">
            {TABS.map((x, i) => (
              <article key={x.t} data-reveal style={{ transitionDelay: `${i * 0.1}s` }}>
                <figure><CaseImg id={x.photo} /></figure>
                <h3>{x.t}</h3>
                <p>{x.lead}</p>
                <ul>{x.ks.map((k) => <li key={k}><Link href={`/service/${k}/`} prefetch={false}>{SVC[k].name}</Link></li>)}</ul>
              </article>
            ))}
          </div>
        </div>
      </section>

      {rowA.length > 0 && <section className="hc-s hc-dark">
        <div className="wrap">
          <header className="hc-hd hc-hd-row" data-reveal>
            <div><p className="hc-en">Works</p><h2>{BRAND} 시공 사진</h2></div>
            <Link href="/cases/" prefetch={false}>전체 보기<IconArrow /></Link>
          </header>
        </div>
        <Row list={rowA} />
        {rowB.length > 3 && <Row list={rowB} rev />}
      </section>}

      <section className="hc-s">
        <div className="wrap">
          <header className="hc-hd" data-reveal><p className="hc-en">How it works</p><h2>전화 한 통에서 설치까지</h2></header>
          <ol className="hc-steps">
            {FLOW.map((x, i) => <li key={x.t} data-reveal style={{ transitionDelay: `${i * 0.12}s` }}><i>{i + 1}</i><h3>{x.t}</h3><p>{x.d}</p></li>)}
          </ol>
        </div>
      </section>

      <section className="hc-s hc-mist">
        <div className="wrap">
          <header className="hc-hd" data-reveal><p className="hc-en">Area</p><h2>지역·단지별 안내</h2><p>K-apt 기준 수원 {PLACES['수원'].apt?.count}개 단지, 동탄 {PLACES['동탄'].apt?.count}개 단지의 준공 연도와 세대 수를 함께 적었습니다.</p></header>
          <div className="acc hc-acc" data-reveal>
            {cities.map((c, i) => (
              <details key={c} open={i === 0}>
                <summary><b>{c}</b><small>아파트 단지 {PLACES[c].apt?.count}곳</small><i /></summary>
                <p className="alinks">
                  {hubs.filter((p) => p.city === c).slice(0, 16).map((p) => <Link key={p.slug} href={pagePath(p)} prefetch={false}>{p.kw}</Link>)}
                  <Link className="all" href={cityPath(c)} prefetch={false}>{c} 지역·단지 전체<IconArrow /></Link>
                </p>
              </details>
            ))}
            <details>
              <summary><b>동네별 커튼</b><small>{dongs.length}곳</small><i /></summary>
              <p className="alinks">{dongs.map((p) => <Link key={p.slug} href={pagePath(p)} prefetch={false}>{p.kw}</Link>)}</p>
            </details>
          </div>
        </div>
      </section>

      <section className="hc-s" id="faqc">
        <div className="wrap hc-faq">
          <div>
            <header className="hc-hd hc-hd-l" data-reveal><p className="hc-en">Questions</p><h2>자주 묻는 질문</h2></header>
            <div className="hc-call" data-reveal>
              <small>상담 전화</small>
              <a href={tel}>{CONTACT.phone}</a>
              <span>주소와 원하는 날짜를 알려 주시면 샘플을 가지고 방문합니다.</span>
            </div>
          </div>
          <div>
            <div className="faq faq-line">{FAQ.map((f) => <details key={f.q} data-reveal><summary>{f.q}<i /></summary><p>{f.a}</p></details>)}</div>
            <div className="hc-more">
              {qnas.length > 0 && <div><p className="qline-h">질문별 자세한 답</p><ul className="qline">{qnas.map((x) => <li key={x.slug}><Link href={qnaPath(x)} prefetch={false}>{x.q}<IconArrow /></Link></li>)}</ul></div>}
              {posts.length > 0 && <div><p className="qline-h">커튼·블라인드 궁금증 글</p><ul className="qline">{posts.map((x) => <li key={x.slug}><Link href={postPath(x)} prefetch={false}>{x.title}<IconArrow /></Link></li>)}</ul></div>}
            </div>
          </div>
        </div>
      </section>

      <section className="hc-end">
        <div className="wrap" data-reveal>
          <p className="hc-en">Free measure</p>
          <h2>주소와 원하는 날짜만 알려 주세요.<br />샘플을 가지고 방문합니다.</h2>
          <p className="hc-btns">
            <a className="hc-b hc-b-w" href={tel}><IconPhone />{CONTACT.phone}</a>
            <a className="hc-b hc-b-l" href={PLACE} target="_blank" rel="noopener noreferrer">네이버 플레이스</a>
            <a className="hc-b hc-b-l" href={BLOG} target="_blank" rel="noopener noreferrer">블로그 시공 후기</a>
          </p>
        </div>
      </section>
    </main>
  );
}
