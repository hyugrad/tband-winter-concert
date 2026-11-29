import assert from "node:assert/strict";
import test from "node:test";

async function render(pathname = "/") {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);

  return worker.fetch(
    new Request(`http://localhost${pathname}`, {
      headers: { accept: "text/html" },
    }),
    {
      ASSETS: {
        fetch: async () => new Response("Not found", { status: 404 }),
      },
    },
    {
      waitUntil() {},
      passThroughOnException() {},
    },
  );
}

test("server-renders the FNL concert page", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /<html lang="ko"[^>]*>/i);
  assert.match(html, /<html[^>]*background-color:#070606/i);
  assert.match(html, /pretendardvariable-dynamic-subset\.min\.css/);
  assert.doesNotMatch(html, /loading="lazy"/);
  assert.match(html, /<title>FNL — Friday Night Live<\/title>/i);
  assert.match(html, /FRIDAY NIGHT LIVE/);
  assert.match(html, /property="og:image" content="[^"]*\/og-fnl-2026-r3\.png"/);
  assert.match(html, /name="twitter:card" content="summary_large_image"/);
  assert.match(html, /assets\/fnl\/stage\.webp/);
  assert.doesNotMatch(html, /assets\/fnl\/city-night\.webp/);
  assert.match(html, /fnl-curtain-left/);
  assert.match(html, /assets\/fnl\/hero-logo-clean\.png/);
  assert.doesNotMatch(html, /fnl-hero-logo-glow/);
  assert.doesNotMatch(html, /assets\/fnl\/hero-logo-(?:red|yellow)\.webp/);
  assert.doesNotMatch(html, /data-text="FRIDAY"|fnl-title-divider/);
  assert.doesNotMatch(html, /ONE NIGHT ONLY · 2026|>PRESENTS<|LIVE MUSIC · SEOUL/);
  assert.match(html, /class="fnl-schedule-board"/);
  assert.match(html, /공연 시작까지/);
  assert.match(html, /class="fnl-countdown-day"/);
  assert.doesNotMatch(html, /fnl-2026\.ics/);
  assert.match(html, /assets\/fnl\/logo-red\.webp/);
  assert.match(html, /assets\/fnl\/newriver-logo\.webp/);
  assert.doesNotMatch(html, /캘린더에 추가|Google Calendar|Apple · 기본 캘린더|Outlook/);
  assert.match(html, /fnl-admit-ticket/);
  assert.match(html, /assets\/fnl\/ticket-final\.webp/);
  assert.equal((html.match(/class="fnl-program-sheet(?: fnl-faq-sheet)?"/g) ?? []).length, 2);
  assert.doesNotMatch(html, /fnl-admit-title|fnl-admit-stub/);
  assert.match(html, /Friday Night Live/);
  assert.match(html, /NEW RIVER와 24Hz가 함께하는 12월의 금요일 밤입니다/);
  assert.match(html, /첫 눈에 널 사랑할 수는 없었을까/);
  assert.match(html, /캔트비블루/);
  assert.match(html, /https:\/\/www\.youtube\.com\/watch\?v=z9Vh2z89A2Y/);
  assert.doesNotMatch(html, /NO PAIN|실리카겔|JaIMSzE5yLA/);
  assert.doesNotMatch(html, /설명 추후 입력|공연설명 타이틀|설명 위치/);
  assert.doesNotMatch(html, />가안</);
  assert.match(html, /LINE UP/);
  assert.doesNotMatch(html, /오늘 밤의 두 팀/);
  assert.equal((html.match(/class="fnl-band-members"/g) ?? []).length, 2);
  assert.match(html, />멤버 소개<\/summary>/);
  assert.match(html, /강예진 · 고은산/);
  assert.match(html, /윤서희 · 윤성식 · 이다연 · 정재윤/);
  assert.match(html, /김유진 · 김윤서 · 박하연 · 정서이/);
  assert.match(html, /김태연 · 문정현/);
  assert.match(html, /SUB 강예진/);
  assert.doesNotMatch(html, /일부 곡|서브 · 강예진|\(SUB 강예진\)/);
  assert.match(html, /박성은/);
  assert.doesNotMatch(html, /멤버 소개 · 추후 공개/);
  assert.match(html, /2026\. 12\. 11\. FRI/);
  assert.match(html, /class="fnl-hero-meta"/);
  assert.match(html, /2026\.12\.11 FRI/);
  assert.match(html, /합정 001클럽/);
  assert.doesNotMatch(html, /18:30 입장|19:00 입장/);
  assert.match(html, />19:00</);
  assert.match(html, /19:30/);
  assert.match(html, />22:00</);
  assert.match(html, />관람 안내</);
  assert.doesNotMatch(html, /공연 시간·셋리스트/);
  assert.match(html, />Scroll</);
  assert.match(html, /아래로 스크롤해 보세요/);
  assert.doesNotMatch(html, /fnl-hero-shortcuts|공연 바로가기|셋리스트 보기/);
  assert.match(html, /<strong>12\/11<\/strong>\s*<em>FRI<\/em>/);
  assert.doesNotMatch(html, /모바일 빠른 메뉴|001클럽 길찾기 ↗/);
  assert.match(html, /PLACE &amp; ACCESS/);
  assert.match(html, /장소 안내/);
  assert.match(html, /001클럽/);
  assert.match(html, /공연 셋리스트/);
  assert.match(html, /연주 순서는 공연 준비 상황에 따라 변경될 수 있습니다/);
  assert.match(html, /<details class="fnl-setlist">/);
  assert.doesNotMatch(html, /class="fnl-setlist" open/);
  assert.match(html, /전체 셋리스트/);
  assert.match(html, /18(?:<!-- -->)? SONGS/);
  assert.match(html, /눌러서 펼쳐보기/);
  assert.match(html, /셋리스트 접기/);
  assert.match(html, /원곡 듣기 ↗/);
  assert.doesNotMatch(html, /class="fnl-encore"|합동 앙코르곡|>ENCORE</);
  assert.doesNotMatch(html, /19:00 시작 · 가안|본공연 시작 · 가안/);
  assert.match(html, /사랑하게 될 거야/);
  assert.match(html, /OFFICIAL HIGE DANDISM/);
  assert.match(html, /https:\/\/www\.youtube\.com\/watch\?v=TQ8WlA2GXbk/);
  assert.doesNotMatch(html, /Official髭男dism/);
  assert.match(html, /노래는 불빛처럼 달린다/);
  assert.match(html, /유다빈밴드/);
  assert.match(html, /https:\/\/www\.youtube\.com\/watch\?v=NMrQlOg5Ouc/);
  assert.doesNotMatch(html, /2pAtQgjvsJ0|버전 확인 중/);
  assert.match(html, /Time Is Running Out/);
  assert.match(html, /21세기의 어떤 날/);
  assert.match(html, /LUCY/);
  assert.match(html, /https:\/\/www\.youtube\.com\/watch\?v=Rg42mGBDzzQ/);
  assert.match(html, /좋지 아니한가/);
  assert.match(html, /https:\/\/www\.youtube\.com\/watch\?v=kjYm0lA7XYQ/);
  assert.match(html, /Intro - Flowering/);
  assert.match(html, /https:\/\/www\.youtube\.com\/watch\?v=2-P-NIiLiQc/);
  assert.doesNotMatch(html, /염라|윤하 ver\.|iq1XuC4R024/);

  const rundownStart = html.indexOf("RUN OF SHOW");
  const rundownEnd = html.indexOf("BOX OFFICE", rundownStart);
  const rundown = html.slice(rundownStart, rundownEnd);
  const songPosition = (title) => rundown.indexOf(title);
  const expectedSongOrder = [
    "Intro - Flowering",
    "21세기의 어떤 날",
    "샤이닝",
    "Time Is Running Out",
    "질풍가도",
    "좋지 아니한가",
    "난춘",
    "Pretender",
    "입춘",
    "불",
    "노래는 불빛처럼 달린다",
    "알루미늄",
    "사랑하게 될 거야",
    "혜성",
    "첫 눈에 널 사랑할 수는 없었을까",
    "TOMBOY",
    "Highlight",
    "그대에게",
  ];
  const songPositions = expectedSongOrder.map(songPosition);

  assert.ok(rundownStart >= 0 && rundownEnd > rundownStart);
  const newRiverStart = songPosition("NEW RIVER");
  const set2Start = songPosition("SET 2");
  const set1Start = songPosition("SET 1");
  const newRiverRundown = rundown.slice(newRiverStart, set2Start);

  assert.ok(newRiverStart < set2Start);
  assert.ok(set2Start < set1Start);
  assert.doesNotMatch(newRiverRundown, /<p>SET<\/p>/);
  assert.match(newRiverRundown, /<span>—<\/span><div><strong>Intro - Flowering/);
  assert.match(newRiverRundown, /<span>01<\/span><div><strong>21세기의 어떤 날/);
  assert.ok(songPositions.every((position) => position >= 0));
  assert.deepEqual(songPositions, [...songPositions].sort((a, b) => a - b));
  assert.match(rundown, /TOMBOY[\s\S]*혁오/);
  assert.match(rundown, /그대에게[\s\S]*신해철/);
  assert.match(html, /5,000원/);
  assert.match(html, /사전 예매/);
  assert.doesNotMatch(html, /현장 결제|Instagram DM/);
  assert.match(html, /주차할 수 있나요\?/);
  assert.match(html, /메세나폴리스 주차장/);
  assert.match(html, /공연을 보려면 몇 시까지 가야 하나요\?/);
  assert.match(html, /오후 7시부터 7시 30분 사이에 입장해 주세요/);
  assert.match(html, /예매 확인은 입구에서 도와드리겠습니다/);
  assert.doesNotMatch(html, /공연 촬영이 가능한가요\?/);
  assert.match(html, /네이버 지도/);
  assert.match(html, /https:\/\/naver\.me\/GbyCdfV6/);
  assert.match(html, />카카오맵</);
  assert.match(html, /https:\/\/place\.map\.kakao\.com\/23696074/);
  assert.doesNotMatch(html, /장소 안내 보기/);
  assert.doesNotMatch(html, />주소 복사</);
  assert.match(html, /서울 마포구 서교동 483-15 지하/);
  assert.match(html, /사전 예매하기 →/);
  assert.match(html, /href="(?:\/tband-winter-concert)?\/apply\/"/);
  assert.match(html, /생수 외 음식물 반입 불가, 전석 스탠딩/);
  assert.doesNotMatch(html, /현재 페이지는 공연 준비를 위한 초안/);
});

test("keeps the previous design available at /old/ without indexing it", async () => {
  const response = await render("/old");
  assert.equal(response.status, 200);

  const html = await response.text();
  assert.match(html, /hero-water-guitar\.webp/);
  assert.match(html, /hero-instrument-guitar\.webp/);
  assert.match(html, /NEW RIVER와 24 Hz가 함께 만드는 겨울 합동공연입니다\./);
  assert.match(html, /name="robots" content="noindex, nofollow"/);
});

test("renders the published reservation form", async () => {
  const response = await render("/apply");
  assert.equal(response.status, 200);

  const html = await response.text();
  assert.match(html, /<title>사전 예매 \| FNL<\/title>/i);
  assert.match(html, /FNL · ADVANCE RESERVATION/);
  assert.match(html, /2026년 12월 11일/);
  assert.match(html, /19:30/);
  assert.match(html, /<iframe/);
  assert.match(html, /1FAIpQLSchuCAh2lGGgi6RNGbz0jEI2j6I0VKZ6fU70epuw_kMW4QgOw\/viewform\?embedded=true/);
  assert.match(html, /1FAIpQLSchuCAh2lGGgi6RNGbz0jEI2j6I0VKZ6fU70epuw_kMW4QgOw\/viewform\?usp=publish-editor/);
  assert.doesNotMatch(html, /사전 예매 준비 중/);
});

test("keeps internal planning material out of the public page", async () => {
  const response = await render();
  const html = await response.text();

  assert.doesNotMatch(html, /공개 승인 게이트|P0 — 공개 전에 반드시 결정/i);
});
