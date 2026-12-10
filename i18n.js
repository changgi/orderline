/*!
 * i18n.js — KO/EN bilingual overlay, zero network requests. (i18n.template v2.1 런타임)
 *
 * Dictionary keys are Korean strings exactly as rendered; values are the English edition.
 * Language resolution: ?lang=ko|en → localStorage i18n-lang → timezone/language.
 */
(function () {
  'use strict';

  var DICT = {
"Orderline — 한 줄의 발령, 여섯 달의 시보": "Orderline — one line, one person, six months on probation",
"인사대장 넣기로 바로 가기": "Skip to the appointments register",
"Orderline 홈": "Orderline home",
"인사 발령대장 점검": "Appointments register check",
"주요 섹션": "Main sections",
"인사대장": "Appointments",
"판정": "Verdict",
"사람별": "By person",
"할 일": "To do",
"보고서": "Report",
"기준": "Rules",
"한 줄의 발령,": "One line of an order,",
"여섯 달의 시보": "six months on probation",
"신규 채용한 5급 공무원은 1년, 6급 이하는 6개월을 시보로 근무하고 그 뒤에 정규 공무원으로 임용됩니다. 그 기간에 들어가지 않는 것이 있습니다 — 휴직기간, 직위해제기간, 정직과 감봉으로 처분받은 기간입니다. 이 도구는 기관의 인사·발령 대장을 여덟 신호에 견주어, 시보 종료일이 비었거나 기준보다 짧은 사람, 시보가 끝났는데 정규임용이 없는 사람, 승진·전보가 임용보다 앞선 줄, 휴직이 끝났는데 복직이 없는 사람, 퇴직했는데 인계서약이 없는 사람을 행 번호로 먼저 짚습니다. 대장은 저장되지도 전송되지도 않습니다.": "A newly hired grade 5 official serves one year on probation and grade 6 and below six months, and is then appointed as a regular official. Some periods do not count towards it — leave of absence, suspension from duty, and suspension or reduction of salary as a disciplinary measure. This tool sets an institution's appointments register against eight signals and points, row by row, to the person whose probation has no end date or falls short of the basis, the person whose probation ended without a regular appointment, the row whose promotion or transfer predates hiring, the person whose leave ended without a return, and the person who retired without a handover. The register is neither stored nor sent.",
"바로 판정하기": "Try the sample",
"내 인사대장 넣기": "Check my own register",
"판정 기준": "How it judges",
"표본 인원": "sample people",
"판정 신호": "signals",
"대장 항목": "register fields",
"전송": "sent",
"표본 인사 판정 요약": "Sample personnel verdict summary",
"표본 · 가상 인사대장 12명": "Sample · 12 fictional people",
"12행 · 22열": "12 rows · 22 fields",
"지적 17건": "17 findings",
"사람별 판정 분포 — 정상 0 · 시보·정규 5 · 승진·전보 2 · 휴직·퇴직·기록 5": "Verdict mix by person — 0 clear · 5 probation or regular · 2 promotion or transfer · 5 leave, retirement or record",
"정상": "Clear",
"시보·정규": "Probation or regular",
"승진·전보": "Promotion or transfer",
"휴직·퇴직·기록": "Leave, retirement or record",
"성명": "Name",
"어긋난 자리": "Where it fails",
"박서준": "Park Seo-jun",
"시보": "Probation",
"시보 61일, 6급 기준 180일": "61-day probation against 180 days for grade 6",
"이도윤": "Lee Do-yun",
"정규임용": "Regular",
"시보 종료 523일, 정규임용 없음": "Probation ended 523 days ago, no regular appointment",
"오세라": "Oh Se-ra",
"휴직·복직": "Leave & return",
"2026-06-30 종료, 복직일 없음": "Ended 2026-06-30, no return date",
"시보 미달": "Probation short",
"정규임용 없음": "No regular appointment",
"복직 없음": "No return",
"01 — 인사대장": "01 — Appointments",
"사람 하나에 한 줄이면 됩니다": "One line per person is enough",
"머리글 한 줄과 사람당 한 줄입니다. 쉼표와 탭을 모두 받고, 엑셀에서 복사한 표를 붙여넣어도 됩니다. 채용구분에 “공채·특채·신규”가 적힌 줄만 시보 기간을 셉니다. 직급에 5급 이상이 적히면 1년, 6급 이하이면 6개월을 기준으로 삼습니다. 최초임용일·시보종료일·정규임용일·승진일·전보일·휴직·복직·퇴직·인계서약일은 2026-05-20 형식이 가장 안전하고, 겸직수와 보존연한에는 숫자만 적습니다. 판정 기준일은 2026-12-10이며, 이 날에서 기간을 셉니다. 대장은 브라우저 안에서만 읽습니다.": "A header line, then one line per person. Commas and tabs both work, and a table copied from Excel pastes straight in. Only rows whose route reads open, special or new are counted for probation. A rank of grade 5 or above sets one year, grade 6 and below six months. Dates in 2026-05-20 form are safest for hiring, probation end, regular appointment, promotion, transfer, leave, return, retirement and handover; dual posts and retention are plain numbers. The reference date is 2026-12-10, and periods are counted from it. The register is read inside the browser only.",
"인사·발령 대장": "Appointments register",
"대장 파일 고르기": "Choose a register file",
"표본 — 시보와 인계가 어긋난 대장": "Sample — probation and handovers that do not match",
"표본 — 순서를 지킨 대장": "Sample — a register kept in order",
"판정하기": "Judge",
"비우기": "Clear",
"머리글 예 — 사번, 성명, 소속, 직급, 직위, 채용구분, 최초임용일, 시보종료일, 정규임용일, 전직급, 승진일, 전보일, 휴직시작, 휴직종료, 복직일, 퇴직일, 인계서약일, 겸직수, 발령번호, 인사담당, 보존연한, 비고. 열 이름이 조금 달라도 알아보고, 없는 열은 건너뜁니다.": "Header example — employee no, name, org, rank, position, route, hired on, probation end, regular appointment, previous rank, promoted on, moved on, leave start, leave end, returned on, retired on, handover, dual posts, order no, HR officer, retention, note. Similar column names are recognised; missing ones are skipped.",
"02 — 판정": "02 — Verdict",
"이 대장은 순서를 지켰는가": "Did this register keep its order?",
"여덟 신호는 각각 다른 자리를 봅니다. 기재는 사번·성명·소속·직급·직위가 있는가, 시보는 신규 채용자의 시보 종료일이 있고 그 기간이 5급 1년·6급 이하 6개월에 휴직기간을 더한 만큼인가, 정규임용은 시보가 끝난 사람에게 정규임용일이 있는가, 승진은 승진일이 임용일과 정규임용일보다 뒤이고 전직급이 적혔는가, 전보·겸직은 전보가 임용 뒤이며 겸직이 셋 미만인가, 휴직·복직은 종료일이 있고 끝난 휴직에 복직일이 있는가, 퇴직·인계는 퇴직일이 임용 뒤이고 인계서약일이 있으며 퇴직 뒤 발령이 없는가, 기록·보존은 발령번호와 보존연한이 있는가입니다. 각 신호는 그 신호에 걸린 사람의 비율만큼 점수를 잃습니다.": "Each of the eight signals looks at a different place. Roster entry: are the employee number, name, org, rank and position there? Probation: does every new hire have a probation end, and is the period one year for grade 5 or six months for grade 6 and below plus leave? Regular appointment: does a person whose probation ended have a regular appointment? Promotion: does the promotion follow both hiring and the regular appointment, with the previous rank recorded? Transfer: does the transfer follow hiring, and are dual posts under three? Leave: is there an end date, and a return for leave that ended? Retirement: does the retirement follow hiring, is there a handover, and is nothing ordered after it? Record: are the order number and retention period there? Each signal loses points in proportion to the people it catches.",
"대장 점수": "Register score",
"높음": "High",
"보통": "Medium",
"낮음": "Low",
"여덟 신호": "Eight signals",
"발견한 것": "What was found",
"심각도 필터": "Severity filter",
"전체": "All",
"03 — 사람별": "03 — By person",
"누구부터 다시 볼까": "Who to look at first",
"막대 하나가 사람 하나이고, 길이는 그 줄에 기재·시보·정규임용·승진·전보·휴직·퇴직·기록이 얼마나 붙었는지입니다. 아래 단계 판은 사람마다 일곱 단계를 놓고, 대장에 날짜가 있는 단계를 채웁니다 — 임용·시보·정규·승진·전보·휴직·퇴직입니다. 빈 칸은 그 단계의 기록이 없거나 그 사람이 거치지 않은 단계입니다. 붉은 네모는 시보·정규·휴직·퇴직 가운데 어긋난 칸입니다.": "One bar is one person, and its length is how much roster entry, probation, regular appointment, promotion, transfer, leave, retirement and record that row carries. The stage board below lays seven stages beside each person and fills the ones the register dates — hired, probation, regular, promoted, moved, leave, retired. A blank cell is a stage with no record, or one the person never went through. A red square is a stage that is out of order.",
"행별 완성도": "Row completeness",
"90점 이상": "90 and above",
"75–90점": "75–90",
"75점 미만": "Below 75",
"사람": "People",
"단계 판 — 임용에서 퇴직까지": "Stage board — hiring to retirement",
"기록 있음": "On record",
"기록 없음": "Not on record",
"어긋난 칸": "Out of order",
"사람·시보·휴직·판정": "Person, probation, leave, verdict",
"문제 유형 필터": "Issue filter",
"휴직": "Leave",
"퇴직·기록": "Retirement & record",
"퇴직": "Retired on",
"보존": "Retention",
"04 — 할 일": "04 — To do",
"이번 달에 볼 세 가지": "Three things to look at this month",
"점수를 가장 많이 잃은 신호부터 정합니다. 시보 종료일이 비었거나 기준보다 짧은 사람은 임용일과 휴직기간을 확인해 종료일을 다시 잡고, 시보가 끝난 사람은 정규임용 발령을 확인합니다. 승진·전보가 임용보다 앞선 줄은 발령일과 시행일을 맞추고, 휴직이 끝났는데 복직이 없는 사람은 복직 발령과 인사기록을 확인합니다. 퇴직자에게는 인계·비밀유지 서약일과 보존연한을 남깁니다. 고친 뒤 같은 대장을 다시 넣어 점수와 지적 수가 어떻게 움직이는지 남기세요.": "Start with the signal that lost the most. For anyone whose probation end is missing or short, check the hire date and the leave taken, set the end again, and confirm the regular appointment order for anyone whose probation has ended. For rows where a promotion or transfer predates hiring, align the order date with its effective date; for a person whose leave ended without a return, check the return order and the personnel record. For a retirement, record the handover and confidentiality undertaking and the retention period. After fixing, run the same register again and note how the score and the finding count moved.",
"확인 목록": "Check list",
"05 — 보고서": "05 — Report",
"숫자에 조건을 붙여": "Put the conditions beside the numbers",
"몇 명 가운데 몇 명인지, 어떤 기준과 어떤 기준일로 보았는지를 함께 적습니다. 이 보고서는 임용의 적법성이나 징계·승진의 타당성, 개인의 자격을 정하지 않고, 인사 점검 전에 다시 볼 자리를 정리할 뿐입니다.": "How many out of how many, and against which basis and reference date. The report does not decide whether an appointment was lawful, whether a promotion or disciplinary action was sound or what anyone is qualified for, and only lists what to look at again before a personnel check.",
"문장 복사": "Copy text",
"Markdown 저장": "Save Markdown",
"TXT 저장": "Save TXT",
"JSON 저장": "Save JSON",
"CSV 저장": "Save CSV",
"인쇄 · PDF": "Print · PDF",
"06 — 기준": "06 — Rules",
"무엇을 세고, 무엇은 세지 않는가": "What is counted, and what is not",
"5급은 1년, 6급 이하는 6개월": "One year for grade 5, six months for grade 6 and below",
"국가공무원법 제29조는 신규 채용한 5급 공무원을 1년, 6급 이하 공무원을 6개월간 시보로 임용하고, 그 기간의 근무성적·교육훈련성적과 자질을 고려해 정규 공무원으로 임용하도록 정합니다. 이 도구는 직급에 5급 이상이 적힌 줄에 365일, 6급 이하에 180일을 기준으로 삼고, 그보다 짧으면 시보 미달로 짚습니다. 대통령령으로 시보를 면제하거나 기간을 단축한 경우는 채용구분을 경력·면제로 적어 주세요.": "Article 29 of the State Public Officials Act requires a newly hired grade 5 official to serve one year on probation and grade 6 and below six months, after which the work record, training results and suitability are considered for regular appointment. This tool uses 365 days where the rank reads grade 5 or above and 180 days for grade 6 and below, and marks a shorter period as short probation. Where a presidential decree waives or shortens probation, record the route as experienced or waived.",
"휴직기간은 시보에 들어가지 않는다": "Leave does not count towards probation",
"같은 조 제2항은 휴직기간, 직위해제기간, 정직이나 감봉 처분을 받은 기간을 시보 임용기간에 넣어 계산하지 않는다고 정합니다. 이 도구는 휴직기간 가운데 시보기간에 걸친 날을 기준 기간에 더해, 그만큼 종료일이 미뤄졌는지 봅니다. 예를 들어 6급 신규 채용자가 시보 중 91일을 휴직했다면 종료일은 임용일에서 271일 뒤여야 합니다.": "Paragraph 2 of the same article provides that leave of absence, suspension from duty, and suspension or reduction of salary as a disciplinary measure are not counted in the probation period. This tool adds the days of leave that fall inside probation to the basis and checks whether the end date moved by that much. A grade 6 new hire who took 91 days of leave during probation, for example, should end probation 271 days after hiring.",
"발령은 시행일보다 앞서고, 퇴직 뒤에는 없다": "An order precedes its effect, and nothing follows retirement",
"임용은 발령으로 효력이 생기므로 발령일은 시행일보다 앞서야 하고, 승진·전보는 임용일과 정규임용일보다 뒤여야 합니다. 퇴직한 사람에게 그 뒤의 승진·전보·복직 날짜가 적혀 있거나 인계·비밀유지 서약일이 없으면 순서가 어긋난 것입니다. 인사·임용 기록은 기관의 기록관리기준표가 정한 기간을 보존하며, 이 도구는 기본값 10년을 씁니다.": "An appointment takes effect on the order, so the order date precedes the effective date, and a promotion or transfer follows both hiring and the regular appointment. Where a retired person carries a later promotion, transfer or return, or has no handover and confidentiality undertaking, the order is broken. Personnel records are kept for the period the institution's records schedule sets; this tool uses ten years as its default.",
"낮은 점수는 “이 대장으로는 시보와 발령의 순서가 확인되지 않는다”는 뜻입니다. 임용의 적법성, 징계·승진의 타당성, 인사평가, 개인의 자격에 대한 판단이 아니며, 인사위원회의 심의나 감사를 대신하지 않습니다. 기관이 정한 내부 규정(시보 단축·면제, 전보 제한기간, 보존기간)이 있으면 그 값이 우선입니다. 이 페이지는 감사나 인사 평가가 아닙니다.": "A low score means “this register cannot show the probation or the order of appointments”. It is not a judgment on whether an appointment was lawful, whether a promotion or disciplinary action was sound, the quality of anyone's work or their qualifications, and does not replace a personnel committee or an audit. Where the institution sets its own rules — a shorter or waived probation, a transfer restriction, a retention period — those prevail. This page is not an audit or a staff appraisal.",
"인사·발령 대장의 기재·시보·정규임용·승진·전보·휴직·퇴직·기록을 여덟 신호와 견주어, 기준에 못 미친 시보와 어긋난 발령 순서를 행 번호로 짚는 정적 페이지입니다. 대장을 저장하거나 어디로 보내지 않습니다.": "A static page that compares the roster entry, probation, regular appointment, promotion, transfer, leave, retirement and record of an appointments register against eight signals and points, row by row, to probation that misses the basis and orders that are out of sequence. The register is neither stored nor sent anywhere.",
"바닥글 링크": "Footer links",
"GitHub 저장소": "GitHub repository",
"사용 안내": "Guide",
"MIT 라이선스": "MIT licence",
"만든 사람": "Made by",
"© 2026 송창기 · MIT License · 개인정보 처리 없음": "© 2026 Song Chang-gi · MIT License · no personal data",
"버전": "Version",
"· 외부 CDN 0 · 정적 페이지": "· zero external CDN · static page"
};
  var RULES = [];
  var TITLE_EN = "Orderline — one line, one person, six months on probation";
  var META_EN = {"og:locale": "en_US", "og:title": "One line of an order, six months on probation", "og:description": "One year for grade 5, six months for grade 6 and below, and leave does not count. Eight signals on an appointments register, never sent.", "twitter:title": "Orderline — one line, one person, six months on probation", "twitter:description": "Probation, regular appointment, promotion, transfer, leave, retirement, retention. Eight signals on the register.", "og:image:alt": "Orderline screen — eight signals on an appointments register"};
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
