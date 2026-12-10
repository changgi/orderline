/*!
 * orderline.js — 인사 발령·임용 대장의 셈.
 * 화면(app.js)은 이 파일의 analyze·toCsv·AXES·STAGES·classifyRow·rowVerdict·stageOf 만 쓴다. 서버·외부 요청 없음.
 *
 * 근거는 다음이다.
 *  · 「국가공무원법」 제29조는 신규 채용 시 5급 공무원은 1년, 6급 이하 공무원은 6개월간 시보로 임용하고,
 *    그 기간의 근무성적·교육훈련성적과 자질을 고려해 정규 공무원으로 임용하도록 정한다. 같은 조 제2항은
 *    휴직기간·직위해제기간·정직이나 감봉 처분을 받은 기간을 시보 임용기간에 넣어 계산하지 않는다고 정한다.
 *  · 임용은 발령으로 효력이 생기며, 발령일은 시행일보다 앞서야 한다. 같은 사람에게 같은 직위를 겹쳐
 *    발령하거나 퇴직 뒤에 발령하는 것은 대장의 순서가 어긋난 것이다.
 *  · 인사·임용에 관한 기록은 인사기록으로 보존하며, 기관의 기록관리기준표가 정한 보존기간을 따른다.
 *    이 도구는 기본값 10년을 쓰고, 기관 기준이 있으면 그 값이 우선이다.
 *
 * 이 도구는 대장에 적힌 날짜·직급·숫자만 셉니다. 임용의 적법성, 징계·승진의 타당성, 인사평가,
 * 개인의 자격을 판정하지 않으며, 인사위원회의 심의나 감사를 대신하지 않습니다. 기관이 정한
 * 내부 규정(시보 단축·면제, 전보 제한기간)이 있으면 그 값이 우선입니다.
 */

export const VERSION = "1.0.0";
export const RULE_DATE = "2026-12-10";
export const TODAY = Date.UTC(2026, 11, 10);

export const LIMITS = {
  probation5: 365,
  probation6: 180,
  retain: 10,
  dual: 3,
  soon: 30,
};

export const AXES = [
  { key: "staff", ko: "기재", en: "Roster entry", max: 12 },
  { key: "probation", ko: "시보", en: "Probation", max: 16 },
  { key: "regular", ko: "정규임용", en: "Regular appointment", max: 10 },
  { key: "promotion", ko: "승진", en: "Promotion", max: 14 },
  { key: "transfer", ko: "전보·겸직", en: "Transfer & dual post", max: 12 },
  { key: "leave", ko: "휴직·복직", en: "Leave & return", max: 14 },
  { key: "exit", ko: "퇴직·인계", en: "Retirement & handover", max: 14 },
  { key: "record", ko: "기록·보존", en: "Record", max: 8 },
];

export const STAGES = [
  { key: "hire", ko: "임용", en: "Hired" },
  { key: "probation", ko: "시보", en: "Probation" },
  { key: "regular", ko: "정규", en: "Regular" },
  { key: "promote", ko: "승진", en: "Promoted" },
  { key: "transfer", ko: "전보", en: "Moved" },
  { key: "leave", ko: "휴직", en: "Leave" },
  { key: "retire", ko: "퇴직", en: "Retired" },
];

const COLS = {
  no: ["사번", "직원번호", "교번", "no", "employee no", "staff no", "employee id", "id"],
  name: ["성명", "이름", "name", "employee", "full name"],
  org: ["소속", "부서", "기관", "org", "unit", "division", "office", "department"],
  rank: ["직급", "계급", "grade", "rank", "class"],
  position: ["직위", "보직", "position", "post", "title"],
  exam: ["채용구분", "임용구분", "채용", "exam", "recruitment", "appointment type", "hiring route", "route"],
  hire: ["최초임용일", "임용일", "채용일", "hired", "hired on", "appointed on", "hire date"],
  probationEnd: ["시보종료일", "시보만료일", "시보기간", "probation end", "probation ends", "probation end date"],
  regular: ["정규임용일", "정규임용", "정규전환일", "regular", "regular appointment", "confirmed on", "regularised on"],
  priorRank: ["전직급", "이전직급", "전 계급", "previous rank", "prior rank", "from rank"],
  promoted: ["승진일", "최근승진일", "promoted", "promoted on", "promotion date"],
  moved: ["전보일", "최근전보일", "전보", "moved", "moved on", "transfer date"],
  leaveStart: ["휴직시작", "휴직시작일", "휴직일", "leave start", "leave from", "leave begins"],
  leaveEnd: ["휴직종료", "휴직종료일", "휴직만료일", "leave end", "leave to", "leave ends"],
  returned: ["복직일", "복직", "returned", "returned on", "return date"],
  retired: ["퇴직일", "퇴직", "retired", "retired on", "retirement date"],
  handover: ["인계서약일", "인계일", "비밀유지서약일", "handover", "handover date", "clearance date"],
  dual: ["겸직수", "겸직", "겸임수", "dual", "dual posts", "concurrent posts"],
  order: ["발령번호", "최근발령번호", "order no", "order", "appointment no", "order number"],
  owner: ["인사담당", "담당", "owner", "hr officer", "handler"],
  retain: ["보존연한", "보존기간", "retain", "retention", "retention years"],
  note: ["비고", "메모", "note", "remark"],
};

const norm = (s) => String(s == null ? "" : s).replace(/\s+/g, " ").trim();
const low = (s) => norm(s).toLowerCase();
const hkey = (s) => low(s).replace(/[\s·・.()\-_/[\]%&]/g, "");

const NONE = /^(없음|없|무|미기재|미정|미해당|해당\s*없음|해당없음|비해당|-|—|na|n\/a|none|no|not set|not applicable)$/i;
const NEWHIRE = /(공채|특채|신규|신규채용|open|special|new hire|new)/i;
const SENIOR = /(1급|2급|3급|4급|5급|고위|grade\s*[1-5]\b|senior)/i;

function splitLines(text) {
  return String(text || "").replace(/\r\n?/g, "\n").split("\n").filter((l) => l.trim() !== "");
}

function detectDelim(line) {
  const tabs = (line.match(/\t/g) || []).length;
  const commas = (line.match(/,/g) || []).length;
  return tabs > commas ? "\t" : ",";
}

export function parseCsvLine(line, delim) {
  const out = [];
  let cur = "";
  let quoted = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (quoted) {
      if (ch === '"' && line[i + 1] === '"') { cur += '"'; i++; }
      else if (ch === '"') quoted = false;
      else cur += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === delim) { out.push(cur); cur = ""; }
    else cur += ch;
  }
  out.push(cur);
  return out.map((v) => v.trim());
}

function mapHeader(header) {
  const keys = header.map(hkey);
  const map = {};
  const used = new Set();
  for (const [field, aliases] of Object.entries(COLS)) {
    const idx = keys.findIndex((h, i) => !used.has(i) && aliases.some((a) => hkey(a) === h));
    if (idx >= 0) { map[field] = idx; used.add(idx); }
  }
  return map;
}

export function parseTable(text) {
  const lines = splitLines(text);
  if (!lines.length) return { ok: false, error: "empty" };
  const delim = detectDelim(lines[0]);
  const header = parseCsvLine(lines[0], delim);
  const map = mapHeader(header);
  if (map.no === undefined && map.name === undefined) return { ok: false, error: "header" };
  const fields = Object.keys(COLS);
  const rows = [];
  for (let i = 1; i < lines.length; i++) {
    const cells = parseCsvLine(lines[i], delim);
    if (cells.every((c) => c === "")) continue;
    const rec = { i: rows.length + 1, line: i + 1 };
    for (const f of fields) rec[`${f}Raw`] = map[f] === undefined ? "" : norm(cells[map[f]]);
    rows.push(rec);
  }
  if (!rows.length) return { ok: false, error: "empty" };
  return { ok: true, header, map, rows, delim };
}

/* ── 값 해석 ─────────────────────────────────────────── */
export function hasText(raw) {
  const s = norm(raw);
  return !!s && !NONE.test(low(s));
}

export function numOf(raw) {
  const s = norm(raw).replace(/,/g, "");
  if (!s || NONE.test(low(s))) return null;
  const m = s.match(/-?\d+(\.\d+)?/);
  return m ? Number(m[0]) : null;
}

export function parseDate(raw) {
  const s = norm(raw);
  if (!s || NONE.test(low(s))) return null;
  const d = s.match(/(\d{4})\D{1,3}(\d{1,2})\D{1,3}(\d{1,2})/);
  if (!d) return null;
  const y = Number(d[1]);
  const mo = Number(d[2]);
  const day = Number(d[3]);
  if (mo < 1 || mo > 12 || day < 1 || day > 31) return null;
  return Date.UTC(y, mo - 1, day);
}

export function daysBetween(a, b) {
  if (a === null || b === null) return null;
  return Math.round((b - a) / 86400000);
}

export function fmtDate(ms) {
  if (ms === null || ms === undefined) return "—";
  const d = new Date(ms);
  return `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-${String(d.getUTCDate()).padStart(2, "0")}`;
}

export function addDays(ms, n) {
  return ms === null ? null : ms + n * 86400000;
}

const round1 = (v) => Math.round(v * 10) / 10;

/* ── 행의 성격 ───────────────────────────────────────── */
export function classifyRow(row) {
  const hire = parseDate(row.hireRaw);
  const probationEnd = parseDate(row.probationEndRaw);
  const regular = parseDate(row.regularRaw);
  const promoted = parseDate(row.promotedRaw);
  const moved = parseDate(row.movedRaw);
  const leaveStart = parseDate(row.leaveStartRaw);
  const leaveEnd = parseDate(row.leaveEndRaw);
  const returned = parseDate(row.returnedRaw);
  const retired = parseDate(row.retiredRaw);
  const handover = parseDate(row.handoverRaw);

  const dual = numOf(row.dualRaw);
  const retain = numOf(row.retainRaw);
  const exam = norm(row.examRaw);
  const rank = norm(row.rankRaw);
  const isNew = NEWHIRE.test(exam) || (!hasText(row.priorRankRaw) && hasText(row.hireRaw) && !hasText(exam));
  const isSenior = SENIOR.test(rank);
  const base = isSenior ? LIMITS.probation5 : LIMITS.probation6;

  const leaveDays = leaveStart !== null && leaveEnd !== null ? Math.max(0, daysBetween(leaveStart, leaveEnd)) : 0;
  /* 휴직기간 중 시보기간에 걸친 날만 시보기간에 더한다(국가공무원법 제29조 제2항). */
  const leaveInProbation = (() => {
    if (hire === null || leaveStart === null || leaveEnd === null) return 0;
    const end = probationEnd !== null ? probationEnd : addDays(hire, base);
    const from = Math.max(hire, leaveStart);
    const to = Math.min(end, leaveEnd);
    return Math.max(0, Math.round((to - from) / 86400000));
  })();
  const expectedProbationEnd = hire === null ? null : addDays(hire, base + leaveInProbation);
  const probationDays = hire !== null && probationEnd !== null ? daysBetween(hire, probationEnd) : null;
  const probationMissing = isNew && probationEnd === null;
  const probationShort = probationEnd !== null && probationDays !== null && probationDays < base + leaveInProbation - 3;
  const probationBeforeHire = probationEnd !== null && hire !== null && probationEnd <= hire;
  const probationOver = probationEnd !== null && TODAY > probationEnd && regular === null;
  const regularEarly = regular !== null && probationEnd !== null && regular <= probationEnd;

  const promoteBeforeHire = promoted !== null && hire !== null && promoted < hire;
  const promoteMissingPrior = promoted !== null && !hasText(row.priorRankRaw);
  const promoteBeforeRegular = promoted !== null && regular !== null && promoted < regular;

  const moveBeforeHire = moved !== null && hire !== null && moved < hire;
  const dualHigh = dual !== null && dual >= LIMITS.dual;

  const leaveNoEnd = leaveStart !== null && leaveEnd === null;
  const leaveOverdue = leaveEnd !== null && TODAY > leaveEnd && returned === null;
  const returnEarly = returned !== null && leaveEnd !== null && returned < leaveEnd;

  const exitBeforeHire = retired !== null && hire !== null && retired < hire;
  const exitNoHandover = retired !== null && handover === null;
  const afterExit = (d) => retired !== null && d !== null && d > retired;
  const dateAfterExit = afterExit(regular) || afterExit(promoted) || afterExit(moved) || afterExit(returned);
  const retiredDays = daysBetween(retired, TODAY);

  return {
    hire, probationEnd, regular, promoted, moved, leaveStart, leaveEnd, returned, retired, handover,
    dual, retain, exam, rank, isNew, isSenior, base, leaveDays, leaveInProbation, expectedProbationEnd, probationDays, retiredDays,
    probationMissing, probationShort, probationBeforeHire, probationOver, regularEarly,
    promoteBeforeHire, promoteMissingPrior, promoteBeforeRegular, moveBeforeHire, dualHigh,
    leaveNoEnd, leaveOverdue, returnEarly, exitBeforeHire, exitNoHandover, dateAfterExit,
    hasNo: hasText(row.noRaw),
    hasName: hasText(row.nameRaw),
    hasOrg: hasText(row.orgRaw),
    hasRank: hasText(row.rankRaw),
    hasPosition: hasText(row.positionRaw),
    hasExam: hasText(row.examRaw),
    hasHire: hire !== null,
    hasProbation: probationEnd !== null,
    hasRegular: regular !== null,
    hasPriorRank: hasText(row.priorRankRaw),
    hasPromoted: promoted !== null,
    hasMoved: moved !== null,
    hasLeave: leaveStart !== null,
    hasReturned: returned !== null,
    hasRetired: retired !== null,
    hasHandover: handover !== null,
    hasOrder: hasText(row.orderRaw),
    hasRetain: retain !== null,
    retainShort: retain !== null && retain < LIMITS.retain,
  };
}

/* ── 점수 ─────────────────────────────────────────────── */
export function gradeOf(score) {
  if (score >= 95) return "A+";
  if (score >= 85) return "A";
  if (score >= 75) return "B";
  if (score >= 60) return "C";
  return "D";
}

export function bandOf(score, blocked = false) {
  if (blocked) return "blocked";
  if (score >= 90) return "ready";
  if (score >= 70) return "partial";
  return "poor";
}

export function analyze(text) {
  const table = parseTable(text);
  if (!table.ok) return { ok: false, error: table.error };
  const rows = table.rows;

  const findings = [];
  const add = (code, severity, row, data = {}) => {
    let f = findings.find((x) => x.code === code);
    if (!f) { f = { code, severity, rows: [], data: {} }; findings.push(f); }
    if (row != null && !f.rows.includes(row)) f.rows.push(row);
    for (const [k, v] of Object.entries(data)) {
      if (Array.isArray(v)) f.data[k] = [...new Set([...(f.data[k] || []), ...v])];
      else if (typeof v === "number") f.data[k] = f.data[k] === undefined ? v : Math.max(v, f.data[k]);
      else if (f.data[k] === undefined) f.data[k] = v;
    }
    const rank = { high: 3, med: 2, low: 1 };
    if (rank[severity] > rank[f.severity]) f.severity = severity;
  };

  const flags = Object.fromEntries(AXES.map((a) => [a.key, new Set()]));
  const flag = (axis, row) => flags[axis].add(row);

  for (const r of rows) {
    const c = classifyRow(r);
    const who = { sample: r.nameRaw || r.noRaw || `#${r.i}` };

    /* 1 — 기재 */
    if (!c.hasNo) { flag("staff", r.i); add("no_missing", "med", r.i, who); }
    if (!c.hasName) { flag("staff", r.i); add("name_missing", "high", r.i, who); }
    if (!c.hasOrg) { flag("staff", r.i); add("org_missing", "med", r.i, who); }
    if (!c.hasRank) { flag("staff", r.i); add("rank_missing", "high", r.i, who); }
    if (!c.hasPosition) { flag("staff", r.i); add("position_missing", "med", r.i, who); }

    /* 2 — 시보 */
    if (c.probationMissing) { flag("probation", r.i); add("probation_missing", "high", r.i, who); }
    if (c.probationShort && !c.probationMissing) { flag("probation", r.i); add("probation_short", "high", r.i, { sample: r.nameRaw || r.noRaw, days: c.probationDays, base: c.base, leave: c.leaveInProbation }); }
    if (c.probationBeforeHire) { flag("probation", r.i); add("probation_before_hire", "high", r.i, who); }

    /* 3 — 정규임용 */
    if (c.probationOver) { flag("regular", r.i); add("regular_missing", "high", r.i, { sample: r.nameRaw || r.noRaw, days: daysBetween(c.probationEnd, TODAY) }); }
    if (c.regularEarly) { flag("regular", r.i); add("regular_early", "med", r.i, { sample: r.nameRaw || r.noRaw, end: fmtDate(c.probationEnd) }); }

    /* 4 — 승진 */
    if (c.promoteBeforeHire) { flag("promotion", r.i); add("promote_before_hire", "high", r.i, who); }
    if (c.promoteMissingPrior) { flag("promotion", r.i); add("promote_no_prior", "med", r.i, who); }
    if (c.promoteBeforeRegular) { flag("promotion", r.i); add("promote_before_regular", "med", r.i, who); }

    /* 5 — 전보·겸직 */
    if (c.moveBeforeHire) { flag("transfer", r.i); add("move_before_hire", "high", r.i, who); }
    if (c.dualHigh) { flag("transfer", r.i); add("dual_high", "med", r.i, { sample: r.nameRaw || r.noRaw, n: c.dual }); }

    /* 6 — 휴직·복직 */
    if (c.leaveNoEnd) { flag("leave", r.i); add("leave_no_end", "high", r.i, who); }
    if (c.leaveOverdue) { flag("leave", r.i); add("leave_overdue", "high", r.i, { sample: r.nameRaw || r.noRaw, end: fmtDate(c.leaveEnd), days: daysBetween(c.leaveEnd, TODAY) }); }
    if (c.returnEarly) { flag("leave", r.i); add("return_early", "med", r.i, who); }

    /* 7 — 퇴직·인계 */
    if (c.exitBeforeHire) { flag("exit", r.i); add("exit_before_hire", "high", r.i, who); }
    if (c.exitNoHandover) { flag("exit", r.i); add("exit_no_handover", "high", r.i, { sample: r.nameRaw || r.noRaw, days: c.retiredDays }); }
    if (c.dateAfterExit) { flag("exit", r.i); add("date_after_exit", "high", r.i, who); }

    /* 8 — 기록·보존 */
    if (!c.hasOrder) { flag("record", r.i); add("order_missing", "low", r.i, who); }
    if (!c.hasRetain && c.hasRetired) { flag("record", r.i); add("retain_missing", "med", r.i, who); }
    else if (c.retainShort) { flag("record", r.i); add("retain_short", "low", r.i, { sample: r.nameRaw || r.noRaw, years: c.retain }); }
  }

  const axes = {};
  for (const a of AXES) {
    const ratio = rows.length > 0 ? Math.min(1, flags[a.key].size / rows.length) : 0;
    axes[a.key] = round1(a.max * (1 - ratio));
  }
  const score = round1(AXES.reduce((s, a) => s + axes[a.key], 0));

  const rowScore = [];
  for (const r of rows) {
    const c = classifyRow(r);
    let lost = 0;
    if (!c.hasNo) lost += 1;
    if (!c.hasName) lost += 3;
    if (!c.hasOrg) lost += 2;
    if (!c.hasRank) lost += 3;
    if (!c.hasPosition) lost += 1;
    if (c.probationMissing) lost += 7;
    if (c.probationShort && !c.probationMissing) lost += 7;
    if (c.probationBeforeHire) lost += 5;
    if (c.probationOver) lost += 7;
    if (c.regularEarly) lost += 3;
    if (c.promoteBeforeHire) lost += 6;
    if (c.promoteMissingPrior) lost += 4;
    if (c.promoteBeforeRegular) lost += 3;
    if (c.moveBeforeHire) lost += 5;
    if (c.dualHigh) lost += 3;
    if (c.leaveNoEnd) lost += 7;
    if (c.leaveOverdue) lost += 7;
    if (c.returnEarly) lost += 3;
    if (c.exitBeforeHire) lost += 5;
    if (c.exitNoHandover) lost += 6;
    if (c.dateAfterExit) lost += 6;
    if (!c.hasOrder) lost += 1;
    if (!c.hasRetain && c.hasRetired) lost += 2;
    else if (c.retainShort) lost += 1;
    rowScore.push({
      i: r.i,
      title: r.nameRaw || r.noRaw || `#${r.i}`,
      score: Math.max(0, round1(100 - lost)),
      lost: round1(lost),
      probationDays: c.probationDays,
      leaveDays: c.leaveDays,
      retiredDays: c.retiredDays,
      dual: c.dual,
      retain: c.retain,
    });
  }

  const counts = { high: 0, med: 0, low: 0 };
  for (const f of findings) counts[f.severity]++;

  const cn = (fn) => rows.filter((r) => fn(classifyRow(r))).length;
  const blocked = cn((c) => c.probationMissing || c.probationShort || c.probationOver || c.leaveOverdue || c.dateAfterExit);

  const stats = {
    rows: rows.length,
    blocked,
    newHires: cn((c) => c.isNew),
    probationMissing: cn((c) => c.probationMissing),
    probationShort: cn((c) => c.probationShort && !c.probationMissing),
    regularMissing: cn((c) => c.probationOver),
    promoted: cn((c) => c.hasPromoted),
    promoteBeforeHire: cn((c) => c.promoteBeforeHire),
    dualHigh: cn((c) => c.dualHigh),
    onLeave: cn((c) => c.hasLeave),
    leaveOverdue: cn((c) => c.leaveOverdue),
    leaveNoEnd: cn((c) => c.leaveNoEnd),
    retired: cn((c) => c.hasRetired),
    exitNoHandover: cn((c) => c.exitNoHandover),
    dateAfterExit: cn((c) => c.dateAfterExit),
    retainShort: cn((c) => c.retainShort),
    orderMissing: cn((c) => !c.hasOrder),
    findings: findings.length,
    highCount: counts.high,
    medCount: counts.med,
    lowCount: counts.low,
    avgProbationDays: (() => {
      const vals = rows.map((r) => classifyRow(r)).filter((c) => c.probationDays !== null).map((c) => c.probationDays);
      return vals.length ? Math.round(vals.reduce((s, v) => s + v, 0) / vals.length) : 0;
    })(),
    worst: rowScore.slice().sort((x, y) => x.score - y.score)[0] || null,
    best: rowScore.slice().sort((x, y) => y.score - x.score)[0] || null,
    avgRow: round1(rowScore.reduce((s, x) => s + x.score, 0) / Math.max(1, rowScore.length)),
  };

  const order = { high: 0, med: 1, low: 2 };
  findings.sort((a, b) => order[a.severity] - order[b.severity]);

  return {
    ok: true, score, grade: gradeOf(score), band: bandOf(score, blocked > 0), axes, findings,
    rows, rowScore, stats, ruleDate: RULE_DATE, version: VERSION,
  };
}

export function stageOf(row) {
  const c = classifyRow(row);
  return {
    hire: c.hasHire,
    probation: c.hasProbation,
    regular: c.hasRegular,
    promote: c.hasPromoted,
    transfer: c.hasMoved,
    leave: c.hasLeave,
    retire: c.hasRetired,
  };
}

export function rowVerdict(row) {
  const c = classifyRow(row);
  if (!c.hasNo || !c.hasName || !c.hasRank) return "staff";
  if (c.probationMissing || c.probationShort || c.probationBeforeHire) return "probation";
  if (c.probationOver || c.regularEarly) return "regular";
  if (c.promoteBeforeHire || c.promoteMissingPrior || c.promoteBeforeRegular) return "promotion";
  if (c.moveBeforeHire || c.dualHigh) return "transfer";
  if (c.leaveNoEnd || c.leaveOverdue || c.returnEarly) return "leave";
  if (c.exitBeforeHire || c.exitNoHandover || c.dateAfterExit) return "exit";
  if (!c.hasOrder || (!c.hasRetain && c.hasRetired) || c.retainShort) return "record";
  return "clear";
}

export function toCsv(r, lang = "ko") {
  const en = lang === "en";
  const head = en
    ? ["Row", "Employee no", "Name", "Org", "Rank", "Position", "Route", "Hired on", "Probation end", "Probation (days)", "Regular appointment", "Previous rank", "Promoted on", "Moved on", "Leave start", "Leave end", "Returned on", "Retired on", "Handover", "Dual posts", "Order no", "HR officer", "Retention (years)", "Note", "Verdict", "Row score"]
    : ["행", "사번", "성명", "소속", "직급", "직위", "채용구분", "최초임용일", "시보종료일", "시보일수", "정규임용일", "전직급", "승진일", "전보일", "휴직시작", "휴직종료", "복직일", "퇴직일", "인계서약일", "겸직수", "발령번호", "인사담당", "보존연한", "비고", "판정", "행 점수"];
  const vmap = en
    ? { staff: "roster entry", probation: "probation", regular: "regular appointment", promotion: "promotion", transfer: "transfer", leave: "leave", exit: "retirement", record: "record", clear: "clear" }
    : { staff: "기재 미비", probation: "시보 미비", regular: "정규임용 미비", promotion: "승진 미비", transfer: "전보·겸직 미비", leave: "휴직·복직 미비", exit: "퇴직·인계 미비", record: "기록 미비", clear: "정상" };
  const lines = [head.join(",")];
  for (const row of r.rows) {
    const c = classifyRow(row);
    const rs = r.rowScore.find((x) => x.i === row.i) || { score: 0 };
    const cells = [
      String(row.i), row.noRaw, row.nameRaw, row.orgRaw, row.rankRaw, row.positionRaw, row.examRaw,
      row.hireRaw, row.probationEndRaw, c.probationDays === null ? "" : String(c.probationDays),
      row.regularRaw, row.priorRankRaw, row.promotedRaw, row.movedRaw, row.leaveStartRaw, row.leaveEndRaw,
      row.returnedRaw, row.retiredRaw, row.handoverRaw, row.dualRaw, row.orderRaw, row.ownerRaw, row.retainRaw, row.noteRaw,
      vmap[rowVerdict(row)] || "", rs.score.toFixed(1),
    ];
    lines.push(cells.map((v) => (/[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v))).join(","));
  }
  return lines.join("\n") + "\n";
}
