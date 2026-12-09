/*!
 * i18n.template.js v2.1 — KO/EN bilingual overlay, zero network requests.
 *
 *   <script src="./i18n.js" data-base="ko" data-slot=".topbar__inner" data-theme="light" defer></script>
 *
 * Language resolution, highest priority first:
 *   1. URL            ?lang=ko | ?lang=en      (explicit; remembered for this browser)
 *   2. localStorage   i18n-lang                (the visitor pressed KO | EN)
 *   3. automatic      timezone Asia/Seoul or navigator.language "ko*" → ko, else en
 * Search/preview bots are left on the base language so the Korean original stays indexed.
 *
 * The KO/EN control sits in the header (data-slot); on ≤640px, or inside a header that
 * has backdrop-filter/transform, it moves to <body> as a fixed 44×44 pill (a fixed child
 * of a filtered element would be positioned by that element, not the viewport).
 * <html lang> and data-lang are set synchronously so hub-nav.js (which watches them)
 * follows without extra wiring.
 *
 * Dictionary keys are Korean strings exactly as rendered; values are the English edition.
 * Inline markup (<em>, <b>, <a>) is allowed in values.
 */
(function () {
  'use strict';

  var DICT = {
"01 — 대장": "01 — Ledger",
"02 — 판정": "02 — Verdict",
"03 — 컬렉션": "03 — Collections",
"04 — 할 일": "04 — To do",
"05 — 보고서": "05 — Report",
"06 — 규칙": "06 — Rules",
"3-2-1": "3-2-1",
"5년": "5 years",
"5년 뒤": "In 5 years",
"5년 뒤 필요": "Need in 5 years",
"5년 뒤 필요 (TB)": "Need in 5 years (TB)",
"5년 뒤 필요량은 현재량 × 사본 수 × (1 + 연증가율)^5로 계산하고, 할당량이 그 115% 이상일 때 여유가 있다고 봅니다. 15%는 이 도구가 정한 최소 여유입니다. 컬렉션마다 증가율이 다르므로 합계가 아니라 컬렉션 단위로 판정하며, 포화 연도는 사본 포함 점유량이 할당량을 넘는 첫 해입니다.": "The five-year need is volume × copies × (1 + annual growth)^5, and capacity counts as sufficient at 115% of that. The 15% is this tool's minimum margin. Growth differs by collection, so each is judged on its own rather than in total, and the saturation year is the first year the occupancy including copies passes the capacity.",
"5년 뒤, 이 저장소는": "In five years, will this store",
"5년 점유량 전망": "Five-year occupancy outlook",
"8 컬렉션": "8 collections",
"CSV 저장": "Save CSV",
"GitHub 저장소": "GitHub repository",
"Headroom 홈": "Headroom home",
"MIT 라이선스": "MIT licence",
"Markdown 저장": "Save Markdown",
"© 2026 송창기 · MIT License · 개인정보 처리 없음(no server)": "© 2026 Song Chang-gi · MIT License · no personal data (no server)",
"· 외부 CDN 0 · 정적 페이지": "· no external CDN · static page",
"검증": "Verification",
"규칙": "Rules",
"낮음": "Low",
"내 대장 넣기": "Try my own ledger",
"높음": "High",
"대장": "Ledger",
"대장 넣기로 바로 가기": "Skip to the ledger input",
"대장 파일 고르기": "Choose a ledger file",
"대장은 남지 않는다": "The ledger does not stay",
"디지털 보존 용량 계획에서 5년 뒤 필요량과 할당량의 여유·복제 3-2-1·매체 수명·이전 계획·무결성 검증·비용 근거를 여덟 신호로 견주어, 먼저 포화되는 컬렉션과 위험한 사본을 짚는 정적 페이지입니다. 대장을 저장하거나 어디로 보내지 않습니다.": "A static page that judges a digital preservation capacity plan on five-year headroom, 3-2-1 replication, media life, migration, integrity verification and cost basis, and points at the collection that fills first and the copies at risk. It neither stores nor sends the ledger.",
"디지털 보존 용량 계획을 그대로 넣으면 컬렉션마다 여덟 신호 — 5년 뒤 필요량과 할당량의 여유, 사본 3·매체 2종·외부 1의 복제, 매체 수명의 80%, 이전 계획, 무결성 검증 주기, 단가와 예산의 근거, 필수 기록 보호, 식별과 단위 — 를 견주어 어느 컬렉션이 먼저 포화되고 어디서 사본이 모자라는지 가려냅니다. 포화 연도와 5년 누적 비용을 함께 적고, 고칠 순서를 남깁니다. 대장은 저장되지도 전송되지도 않습니다.": "Paste the digital preservation capacity plan as it is: for each collection Headroom compares eight signals — the headroom between the five-year need and the capacity, three copies on two media with one off site, media at 80% of life, the migration plan, the integrity verification interval, the basis for unit cost and budget, protection of vital records, and identity and units — and shows which collection fills first and where copies fall short. The saturation year and the five-year cost are written beside it, with an order to fix them. The plan is neither stored nor sent.",
"디지털 보존 용량 대장": "Digital preservation capacity ledger",
"디지털 보존 용량 판정": "Digital preservation capacity check",
"막대는 해마다 사본까지 포함한 실제 점유량이고, 점선은 지금 할당량의 합입니다. 선을 넘는 해가 포화 연도입니다. 컬렉션 표에서 5년 뒤 필요량과 할당량을 나란히 보세요.": "Each bar is the real occupancy including copies for that year, and the dashed line is the sum of today's capacity. The year the line is crossed is the saturation year. Compare the five-year need and the capacity side by side in the table.",
"만든 사람": "Made by",
"매체 수명": "Media life",
"머리글 예 — 컬렉션, 보존기간, 현재량(TB), 연증가율, 할당량(TB), 사본수, 매체종류, 오프사이트, 매체연식, 매체수명, 최근이전, 검증주기, 단가(원/TB/년), 연예산(원). 열 이름이 조금 달라도 알아보고, 없는 열은 건너뜁니다.": "Header example — collection, retention, volume (TB), annual growth, capacity (TB), copies, media types, off site, media age, media life, last migration, verification interval, unit cost (KRW/TB/year), annual budget (KRW). Column names may differ slightly; absent columns are skipped.",
"머리글 한 줄과 컬렉션마다 한 줄이면 됩니다. 쉼표와 탭을 모두 받고, 엑셀에서 복사한 표를 붙여넣어도 됩니다. 용량은 TB로 읽고 GB는 1,000분의 1로 환산합니다. 대장은 브라우저 안에서만 읽습니다.": "One header line and one line per collection is enough. Commas and tabs both work, and a table copied from a spreadsheet pastes as is. Volumes are read in TB, and GB is divided by a thousand. The ledger is read in the browser only.",
"무엇을 세고, 무엇은 세지 않는가": "What is counted, and what is not",
"문장 복사": "Copy sentences",
"문장마다 그 숫자가 나온 조건(컬렉션 수, 전망 기간, 사본 배수, 적용한 여유율과 근거)을 함께 적습니다. 이 보고서는 예산 편성을 대신하지 않고, 검토 회의에 올릴 근거만 남깁니다.": "Every sentence carries the conditions that produced the number — collection count, horizon, copy factor, the margin applied and its basis. This report does not replace budgeting; it leaves the evidence to bring to a review meeting.",
"문제 유형 필터": "Filter by problem type",
"바닥글 링크": "Footer links",
"바로 판정하기": "Try the sample",
"발견한 것": "What was found",
"버전": "Version",
"버티는가": "still hold",
"보고서": "Report",
"보존 용량 정합 점수": "Capacity compliance score",
"보존기간": "Retention",
"보통": "Medium",
"복제": "Replication",
"복제 원칙": "replication rule",
"붙여넣은 대장은 브라우저 안에서만 읽고, 판정이 끝나면 아무것도 저장하지 않습니다. 내려받는 보고서·CSV는 사용자가 직접 저장할 때만 만들어집니다. 단가는 원/TB/년으로 읽고, 5년 비용은 해마다 늘어난 점유량에 단가를 곱해 더한 추정치입니다. 표본은 모두 가상 기관의 가상 컬렉션입니다.": "A pasted ledger is read in the browser only, and nothing is kept once the check ends. The report and CSV are created only when you save them. Unit cost is read as KRW per TB per year, and the five-year cost multiplies each year's growing occupancy by that unit cost. Every sample is an invented collection from an invented institution.",
"비용": "Cost",
"비우기": "Clear",
"사본": "Copies",
"사본 3개 이상, 매체 2종 이상, 기관 밖 사본 1개 이상(3-2-1)을 기본으로 봅니다. 매체는 수명의 80%가 지나면 이전 대상으로, 무결성 검증은 영구·30년 기록이 6개월, 그 밖이 12개월을 넘으면 지적으로 봅니다. 기관의 보존 정책이 다른 값을 정하면 대장의 열에 그 값을 적으세요.": "Three copies, two media types and one copy off site (3-2-1) are the baseline. Media past 80% of their life are due for migration, and verification intervals beyond six months for permanent and 30-year records, or twelve months for the rest, are flagged. If an institution's preservation policy sets other values, put them in the ledger's columns.",
"사본 부족": "too few copies",
"사본 셋, 매체 둘, 바깥 하나": "Three copies, two media, one outside",
"사용 안내": "User guide",
"숫자에 조건을 붙여": "Put the conditions next to the numbers",
"심각도 필터": "Filter by severity",
"어느 컬렉션이 먼저 차는가": "Which collection fills first",
"여덟 신호": "Eight signals",
"여덟 신호 가운데 넷": "Four of the eight signals",
"여유": "Headroom",
"용량": "Capacity",
"용량 계획을 그대로 넣으세요": "Paste the capacity plan as it is",
"용량 부족": "capacity short",
"용량 여유": "Capacity",
"용량은 사본까지 센다": "Capacity is counted with copies",
"이 계획으로 5년을 버티나": "Will this plan hold for five years",
"이 도구는 대장에 적힌 값만 봅니다. 실제 디스크·테이프의 건강 상태, 계약서의 단가 조항과 약정, 재해 복구 훈련 결과, 매체의 실제 오류율은 확인하지 못합니다. 견적·계약이 이 계산과 다르면 계약을 먼저 따르세요.": "This tool sees only the values written in the ledger. It cannot see the health of disks or tapes, the unit-cost and commitment clauses of a contract, disaster recovery drill results, or the real error rate of media. When a quotation or contract differs from this calculation, follow the contract.",
"이 도구는 브라우저에서 대장을 셉니다. JavaScript를 켜 주세요.": "This tool counts the ledger in your browser. Please turn on JavaScript.",
"이번에 고칠 세 가지": "Three things to fix now",
"인쇄 · PDF": "Print · PDF",
"전망 기간": "horizon",
"전송": "sent",
"전자문서": "Electronic records",
"전체": "All",
"점수는 여덟 신호의 합입니다. 점수와 별도로, 이 도구가 보지 못하는 것(실제 디스크의 건강, 계약의 단가 조항, 재해 복구 훈련, 매체의 실제 오류율)을 늘 함께 적습니다.": "The score is the sum of eight signals. Apart from the score, the page always says what this check cannot know: the health of the disks, the unit-cost clauses of a contract, disaster recovery drills, and the real error rate of media.",
"점수를 가장 많이 잃은 신호부터 정합니다. 고친 뒤 같은 대장을 다시 넣어 점수와 포화 연도가 어떻게 움직이는지 남기세요.": "They start from the signal that lost the most. After fixing, put the same plan in again and record how the score and the saturation year move.",
"조사 연구자료": "Research data",
"주요 섹션": "Main sections",
"지적 11건": "11 findings",
"첫 포화": "First saturation",
"컬렉션": "Collections",
"컬렉션과 사본": "Collections and copies",
"판정": "Verdict",
"판정 규칙": "Verdict rules",
"판정 기준": "Verdict rules",
"판정 신호": "decision signals",
"판정하기": "Judge",
"표본 · 한빛공원관리공단 디지털 아카이브 2026년": "Sample · Hanbit Park Management Corporation digital archive, 2026",
"표본 — 5년을 버티는 대장": "Sample — a plan that holds for five years",
"표본 — 손볼 곳이 많은 대장": "Sample — a plan with many places to fix",
"표본 보존 용량 판정 요약": "Sample capacity verdict summary",
"할 일": "To do",
"할당": "Capacity",
"할당 안": "Within capacity",
"할당 초과": "Over capacity",
"할당량 합계": "Total capacity",
"행정 박물": "Administrative objects",
"현재": "Now",
"현재 TB": "Volume (TB)",
"현재 점유 (TB)": "Occupancy now (TB)",
"확인 목록": "Checklist"
};
  var RULES = [];
  var TITLE_EN = "Headroom — will this store hold for five years";
  var META_EN = {"og:locale": "en_US", "og:title": "In five years, will this store hold", "og:description": "Five-year need against capacity, 3-2-1 replication, media life, migration, verification and cost on eight signals. The collection that fills first is named. The plan is never sent.", "twitter:title": "Headroom — will this store hold for five years", "twitter:description": "Capacity, replication, media life, verification and cost on one screen. In the browser only.", "description": "Judge a digital preservation capacity plan on five-year headroom, 3-2-1 replication, media life, migration, integrity verification, cost basis, vital-record protection and units, and see which collection fills first. The plan never leaves the browser."};
  var SITE_CSS = "";

  var KO = /[\uac00-\ud7af]/;
  var KO_G = /[\uac00-\ud7af]/g;
  var LS_KEY = 'i18n-lang';
  var BOT = /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|embedly|pinterest|kakaotalk|telegrambot|whatsapp|discordbot/i;

  var script = document.currentScript || document.querySelector('script[src*="i18n.js"]');
  var ds = (script && script.dataset) || {};
  var slotSel = ds.slot || '';
  var baseLang = (ds.base || 'ko').toLowerCase().slice(0, 2) === 'en' ? 'en' : 'ko';
  if (ds.key) LS_KEY = ds.key;

  var params = null;
  try { params = new URLSearchParams(location.search); } catch (e) { params = null; }

  function paramLang() {
    try {
      var v = String((params && params.get('lang')) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function storedLang() {
    try {
      var v = String(localStorage.getItem(LS_KEY) || '').toLowerCase();
      return v === 'en' || v === 'ko' ? v : '';
    } catch (e) { return ''; }
  }

  function remember(lang) {
    try { localStorage.setItem(LS_KEY, lang); } catch (e) { /* private mode */ }
  }

  function autoLang() {
    try {
      if (BOT.test(navigator.userAgent || '')) return baseLang;
      var tz = '';
      try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { tz = ''; }
      var nav = String(navigator.language || navigator.userLanguage || '').toLowerCase();
      if (tz === 'Asia/Seoul' || nav.indexOf('ko') === 0) return 'ko';
      return 'en';
    } catch (e) { return baseLang; }
  }

  var qLang = paramLang();
  var lang, source;
  if (qLang) {
    lang = qLang;
    source = 'url';
    remember(lang);          // a shared ?lang=en link keeps its language on later pages
  } else {
    var s = storedLang();
    if (s) { lang = s; source = 'stored'; }
    else { lang = autoLang(); source = 'auto'; }
  }
  var isEN = lang === 'en';

  /* 계열 내비(hub-nav.js)가 실행 순서와 무관하게 같은 언어를 보도록 즉시 동기화한다. */
  try {
    document.documentElement.lang = lang;
    document.documentElement.setAttribute('data-lang', lang);
    document.documentElement.setAttribute('data-i18n-source', source);
  } catch (e) { /* noop */ }

  function norm(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }

  function lookup(s) {
    var k = norm(s);
    if (!k || !KO.test(k)) return null;
    return Object.prototype.hasOwnProperty.call(DICT, k) ? DICT[k] : null;
  }

  /* Dynamic strings (counts, dates, numbers) — an ordered rule list per site. */
  /* 억원 → KRW with a readable magnitude (437억원 → KRW 43.7bn, 74,000억원 → KRW 7.4tn). */
  function eok(n) {
    if (!isFinite(n)) return null;
    var v, u;
    if (n >= 10000) { v = n / 10000; u = 'tn'; }
    else if (n >= 10) { v = n / 10; u = 'bn'; }
    else { v = n * 100; u = 'm'; }
    var d = v >= 100 ? 0 : 1;
    return 'KRW ' + v.toFixed(d).replace(/\.0$/, '') + u;
  }

  function ruleify(s) {
    if (!KO.test(s)) return null;
    var out = s;
    for (var i = 0; i < RULES.length; i++) {
      var r = RULES[i], fmt = r[3] || '';
      try {
        if (fmt === 'eok') {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), function (m, g1) {
            var t = eok(parseFloat(String(g1).replace(/,/g, '')));
            return t == null ? m : t;
          });
        } else {
          out = out.replace(new RegExp(r[0], r[1] || 'g'), r[2]);
        }
      } catch (e) { /* noop */ }
    }
    /* Accept a partial rule pass when most of the Korean is gone — the echo of a
       user's own query (?q=진료기록부) legitimately stays in Korean. */
    if (out === s) return null;
    var before = (s.match(KO_G) || []).length, after = (out.match(KO_G) || []).length;
    return !after || after <= before * 0.4 ? out : null;
  }

  var ATTRS = ['placeholder', 'aria-label', 'title', 'alt', 'aria-description'];

  function applyAttrs(root) {
    var els = root.querySelectorAll('[placeholder],[aria-label],[title],[alt],[aria-description]');
    for (var i = 0; i < els.length; i++) {
      var el = els[i], tag = (el.tagName || '').toLowerCase();
      if (tag === 'script' || tag === 'style') continue;
      for (var j = 0; j < ATTRS.length; j++) {
        var a = ATTRS[j], v = el.getAttribute(a);
        if (!v || !KO.test(v)) continue;
        var t = lookup(v) || ruleify(v);
        if (t != null) el.setAttribute(a, t);
      }
    }
  }

  /* A text node inside <pre>/<code> can hold several lines; translate line by line so the
     terminal layout and its indentation survive. */
  function applyLines(n) {
    var raw = n.nodeValue;
    if (raw.indexOf('\n') < 0) return null;
    var lines = raw.split('\n'), hit = false;
    for (var i = 0; i < lines.length; i++) {
      var m = lines[i].match(/^(\s*)([\s\S]*?)(\s*)$/);
      if (!m || !KO.test(m[2])) continue;
      var t = lookup(m[2]) || ruleify(m[2]);
      if (t != null) { lines[i] = m[1] + t + m[3]; hit = true; }
    }
    return hit ? lines.join('\n') : null;
  }

  function applyTextNodes(root) {
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, null);
    var jobs = [], n, t, r;
    while ((n = walker.nextNode())) {
      if (!n.nodeValue || !KO.test(n.nodeValue)) continue;
      var parent = (n.parentNode && n.parentNode.nodeName || '').toLowerCase();
      if (parent === 'script' || parent === 'style') continue;   /* JS/CSS 문자열은 건드리지 않는다 */
      t = lookup(n.nodeValue);
      if (t != null) { jobs.push([n, t, 1]); continue; }
      var pl = applyLines(n);
      if (pl != null) { jobs.push([n, pl, 0]); continue; }
      r = ruleify(n.nodeValue);
      if (r != null) jobs.push([n, r, 0]);
    }
    for (var i = 0; i < jobs.length; i++) {
      if (!jobs[i][2]) { jobs[i][0].nodeValue = jobs[i][1]; continue; }
      var raw = jobs[i][0].nodeValue;
      var lead = (raw.match(/^\s*/) || [''])[0];
      var trail = (raw.match(/\s*$/) || [''])[0];
      jobs[i][0].nodeValue = lead + jobs[i][1] + trail;
    }
  }

  /* Block pass: a sentence split by inline markup (<b>, <br>, <em>) is matched whole.
     Only an element that holds Korean in its *own* text nodes qualifies — a decorative
     container (<div class="ph"><span class="dots">…</span><b>실측 규모</b></div>) whose
     Korean sits inside styled children keeps its structure; the child is translated by
     the text-node pass instead. Interactive or media descendants are never replaced
     unless the EN edition carries its own <a>/<button> markup. */
  var BLOCK_SEL = 'h1,h2,h3,h4,h5,h6,p,li,td,th,summary,figcaption,dt,dd,blockquote,caption,label,div,strong,em,b,small';
  var GUARD = 'a,button,input,select,textarea,img,svg,video,iframe,audio,[role="button"],[onclick]';

  function ownText(el) {
    var s = '';
    for (var n = el.firstChild; n; n = n.nextSibling) {
      if (n.nodeType === 3) s += n.nodeValue;
    }
    return s;
  }

  function applyBlocks(root) {
    var els = root.querySelectorAll(BLOCK_SEL);
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (!el.children.length) continue;
      if (!KO.test(ownText(el))) continue;
      if (!KO.test(el.textContent)) continue;
      var t = lookup(el.innerText) || lookup(el.textContent);
      if (t == null) continue;
      if (el.querySelector(GUARD) && t.indexOf('<a ') === -1 && t.indexOf('<button') === -1) continue;
      el.innerHTML = t;
    }
  }

  function setMeta() {
    if (!isEN) return;
    if (TITLE_EN && document.title !== TITLE_EN) document.title = TITLE_EN;
    for (var k in META_EN) {
      if (!Object.prototype.hasOwnProperty.call(META_EN, k)) continue;
      var el = document.querySelector('meta[name="' + k + '"],meta[property="' + k + '"]');
      if (el) el.setAttribute('content', META_EN[k]);
    }
  }

  var applying = false;
  function applyAll() {
    if (applying) return;
    applying = true;
    try {
      if (document.body) {
        applyBlocks(document.body);
        applyTextNodes(document.body);
        applyAttrs(document.body);
      }
      setMeta();
    } finally { applying = false; }
  }

  /* ── KO/EN control — header slot, fixed pill as fallback ─────────────────── */
  var CSS = '' +
    '.ls{--ls-line:rgba(127,127,127,.42);--ls-hover:rgba(127,127,127,.14);--ls-on:rgba(127,127,127,.20);' +
    '--ls-ink:#0f172a;color:var(--ls-ink);' +
    'display:inline-flex;align-items:center;gap:0;flex:0 0 auto;padding:2px;border:1px solid var(--ls-line);' +
    'border-radius:999px;font:800 12px/1 ui-sans-serif,system-ui,-apple-system,"Segoe UI",Roboto,"Apple SD Gothic Neo","Malgun Gothic",sans-serif;' +
    'letter-spacing:.04em;vertical-align:middle}' +
    '.ls[data-ink="light"]{--ls-ink:#f5f7fa;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24)}' +
    '.ls a{display:inline-flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;padding:0 10px;' +
    'border-radius:999px;color:var(--ls-ink);text-decoration:none;transition:background-color .18s,color .18s}' +
    '.ls a:hover{background:var(--ls-hover)}' +
    '.ls a:focus-visible{outline:2px solid currentColor;outline-offset:2px}' +
    '.ls a[aria-current="true"]{background:var(--ls-on);text-decoration:underline;text-underline-offset:3px;text-decoration-thickness:2px}' +
    '.ls-sep{width:1px;height:14px;background:var(--ls-line)}' +
    '.ls .ls-d{display:contents}' +
    '.ls .ls-m{display:none}' +
    '@media (max-width:640px){.ls .ls-d{display:none}.ls .ls-m{display:inline-flex}}' +
    /* 떠 있는 필: backdrop-filter/transform 이 걸린 헤더 안에서는 position:fixed 의 기준이
       그 헤더가 되므로 body 로 옮겨 단다. 어두운 판 위에서도 4.5:1 이 넘는 밝은 잉크. */
    '.ls[data-placed="float"]{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    '--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    'background:rgba(18,22,30,.92);-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);' +
    'box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '.ls[data-placed="float"] a{min-width:44px;min-height:44px}' +
    '#ls-fixed{position:fixed;left:12px;bottom:calc(12px + env(safe-area-inset-bottom));z-index:2147483000;' +
    'background:rgba(18,22,30,.92);color:#f8fafc;--ls-ink:#f8fafc;--ls-line:rgba(255,255,255,.46);' +
    '--ls-hover:rgba(255,255,255,.16);--ls-on:rgba(255,255,255,.24);' +
    '-webkit-backdrop-filter:blur(12px);backdrop-filter:blur(12px);box-shadow:0 6px 22px rgba(0,0,0,.28)}' +
    '#ls-fixed a{min-width:44px;min-height:44px}' +
    '#ls-fixed[data-inv="1"]{background:rgba(255,255,255,.94);color:#0f172a;--ls-ink:#0f172a;' +
    '--ls-line:rgba(15,23,42,.20);--ls-hover:rgba(15,23,42,.06);--ls-on:rgba(15,23,42,.12)}' +
    '@media print{.ls,#ls-fixed{display:none}}';

  function hrefFor(target) {
    var u;
    try { u = new URL(location.href); } catch (e) {
      return target === 'en' ? '?lang=en' : '?lang=ko';
    }
    u.searchParams.set('lang', target);   /* KO 쪽도 lang=ko 로 못 박아 공유·재방문에 같은 언어가 뜨게 */
    return u.pathname + (u.search || '') + u.hash;
  }

  function esc(s) { return String(s).replace(/"/g, '%22').replace(/</g, '%3C'); }

  function buildSwitch() {
    if (document.getElementById('ls-fixed') || document.querySelector('.ls')) return;
    var st = document.createElement('style');
    st.textContent = CSS + SITE_CSS;
    document.head.appendChild(st);

    var box = document.createElement('div');
    box.className = 'ls';
    box.setAttribute('data-ink', ds.ink || 'dark');
    box.setAttribute('role', 'group');
    box.setAttribute('aria-label', isEN ? 'Language' : 'Language / 언어');
    box.innerHTML =
      '<span class="ls-d">' +
      '<a href="' + esc(hrefFor('ko')) + '" lang="ko" hreflang="ko" data-set="ko"' + (isEN ? '' : ' aria-current="true"') + '>KO</a>' +
      '<span class="ls-sep" aria-hidden="true"></span>' +
      '<a href="' + esc(hrefFor('en')) + '" lang="en" hreflang="en" data-set="en"' + (isEN ? ' aria-current="true"' : '') + '>EN</a>' +
      '</span>' +
      '<a class="ls-m" href="' + esc(hrefFor(isEN ? 'ko' : 'en')) + '" lang="' + (isEN ? 'ko' : 'en') + '"' +
      ' data-set="' + (isEN ? 'ko' : 'en') + '" hreflang="' + (isEN ? 'ko' : 'en') + '"' +
      ' aria-label="' + (isEN ? 'View in Korean' : 'View in English') + '">' +
      (isEN ? 'KO' : 'EN') + '</a>';

    /* 토글 클릭 = 수동 선택 → localStorage 에 남겨 다음 페이지·재방문에도 유지. */
    box.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target;
      while (a && a !== box && !(a.getAttribute && a.getAttribute('data-set'))) a = a.parentNode;
      if (a && a !== box) remember(a.getAttribute('data-set'));
    });

    var host = null;
    if (slotSel) {
      try { host = document.querySelector(slotSel); } catch (e) { host = null; }
    }

    function narrow() {
      try { return window.matchMedia('(max-width:640px)').matches; } catch (e) { return false; }
    }
    /* 헤더에 backdrop-filter 가 있으면 fixed 자식이 뷰포트가 아니라 그 헤더 기준으로
       놓인다 → body 로 옮긴다(transform 은 애니메이션 중인 헤더까지 끌어내지 않도록 보지 않는다). */
    function filtered(el) {
      try {
        var cs = window.getComputedStyle(el);
        var v = cs.backdropFilter || cs.webkitBackdropFilter || '';
        return !!v && v !== 'none';
      } catch (e) { return false; }
    }
    function place() {
      if (!host) {
        box.id = 'ls-fixed';
        box.setAttribute('data-placed', 'float');
        if (box.parentNode !== document.body) document.body.appendChild(box);
        return;
      }
      var float = narrow() || filtered(host);
      var target = float ? document.body : host;
      if (box.parentNode !== target) target.appendChild(box);
      box.setAttribute('data-placed', float ? 'float' : 'header');
    }
    place();
    if (window.matchMedia) {
      try {
        var mq = window.matchMedia('(max-width:640px)');
        if (mq.addEventListener) mq.addEventListener('change', place);
        else if (mq.addListener) mq.addListener(place);
      } catch (e) { /* noop */ }
    }
    window.addEventListener('resize', place, { passive: true });
  }

  function start() {
    if (isEN) applyAll();
    buildSwitch();
    if (!isEN) return;
    // dynamic content (React views, hub-nav, tab panels) — re-apply as it appears
    var pending = false;
    var obs = new MutationObserver(function () {
      if (pending) return;
      pending = true;
      setTimeout(function () { pending = false; applyAll(); }, 60);
    });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  function boot() {
    var delay = Number(ds.delay || 0);
    if (ds.when === 'load') setTimeout(start, delay || 150);
    else start();
  }
  if (document.readyState === 'complete') boot();
  else if (ds.when === 'load') window.addEventListener('load', boot);
  else if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
