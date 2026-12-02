// 메인 히어로 시안 두 가지 (2026-11-30) — A: 화면 가득 사진, 제목은 아래 왼쪽에 작게·버튼 없음(구름커튼·무드 방식), B: 밝은 바탕에 큰 명조 제목 + 사진 두 장 겹침 + 사실 세 칸
// h = false 이면 제목을 h1 이 아니라 p 로 그린다(시안 비교 페이지에서 h1 이 둘이 되지 않게).
import { BLOG, BRAND, BUSINESS, CONTACT, PLACE, tel } from '../lib/site';
import { Actions, CaseImg, IconDoc, IconPhone, IconPin } from './Common';

const Title = ({ h, cls, children }: { h: boolean; cls?: string; children: React.ReactNode }) => (h ? <h1 className={cls}>{children}</h1> : <p className={cls}>{children}</p>);

// 히어로 A v6 (2026-12-02) — 참고: inspring·freecurtain·ryntex. 커튼 사진을 화면 가득 깔고 어둡게 눌러, 가운데에 큰 제목과 상담 버튼.
// 사진 세 장이 6초마다 천천히 넘어간다(CSS 만). 원본 폭이 966px 이하라 살짝 흐리게 눌러 배경으로만 쓴다. 아래에 연락 정보 띠.
const SLIDES = ['w028', 'w079', 'w023']; // 밝은 거실 사진 — 커튼이 넓게 보이는 것
export const HeroA = ({ h = true }: { h?: boolean }) => (
  <>
    <section className="hero-full hf3">
      <div className="hf-slides">{SLIDES.map((id) => <CaseImg key={id} id={id} lazy={false} />)}</div>
      <div className="hf3-in">
        <p className="hf-eyebrow">CURTAIN · BLIND — SUWON · DONGTAN</p>
        <Title h={h} cls="hf-h"><span>수원·동탄 커튼·블라인드</span>{' '}<span className="hero-sub">샘플을 들고 가서<br />창마다 재고 맞춥니다</span></Title>
        <p className="hf-note">매장에서 고르셔도 치수는 댁에서 다시 잽니다. 실측과 견적은 무료입니다.</p>
        <p className="hf-btns"><a className="lk lk-green" href={tel}><IconPhone />전화 걸기</a><a className="lk lk-wline" href={PLACE} target="_blank" rel="noopener noreferrer">네이버 플레이스</a></p>
        <p className="hf-dots" aria-hidden="true"><span /><span /><span /></p>
      </div>
      <p className="hf-side">
        <a href={tel} className="s-call"><IconPhone /><span>전화<br />걸기</span></a>
        <a href={PLACE} target="_blank" rel="noopener noreferrer"><IconPin /><span>네이버<br />플레이스</span></a>
        <a href={BLOG} target="_blank" rel="noopener noreferrer"><IconDoc /><span>블로그<br />후기</span></a>
      </p>
    </section>
    <div className="hf-bar"><div className="wrap">
      <p><small>상담 전화</small><a href={tel}>{CONTACT.phone}</a></p>
      <p><small>방문 지역</small>수원 전 지역 · 화성 동탄</p>
      <p><small>실측 · 견적</small>무료 · 전화 예약 후 방문</p>
    </div></div>
  </>
);

// 사실: 네이버 플레이스 안내(무료 실측·견적, 매장 주소), 사진은 블로그 시공 후기(data/cases.json)
export const HeroB = ({ h = true }: { h?: boolean }) => (
  <section className="hv">
    <div className="wrap hv-grid">
      <div className="hv-tx">
        <p className="hv-eyebrow">CURTAIN · BLIND — SUWON · DONGTAN</p>
        <Title h={h} cls="hv-h"><span>수원·동탄<br />커튼·블라인드</span>{' '}<span className="hero-sub">샘플을 들고 가서 창마다 재고 맞춥니다</span></Title>
        <p className="hv-lead">매장에서 고르셔도 치수는 댁에서 다시 잽니다. 창마다 크기와 커튼박스 깊이가 달라서입니다.</p>
        <Actions blog />
        <dl className="hv-facts">
          <div><dt>매장</dt><dd>수원 {BUSINESS.streetAddress.split(' ')[0]}</dd></div>
          <div><dt>방문</dt><dd>수원 전 지역 · 화성 동탄</dd></div>
          <div><dt>실측·견적</dt><dd>무료</dd></div>
        </dl>
      </div>
      <div className="hv-ph">
        <figure className="hv-p1"><CaseImg id="w028" lazy={false} /><figcaption>수원 광교 · 거실 이중커튼</figcaption></figure>
        <figure className="hv-p2"><CaseImg id="w043" lazy={false} /><figcaption>동탄 · 거실 우드블라인드</figcaption></figure>
      </div>
    </div>
  </section>
);
