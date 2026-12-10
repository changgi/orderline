/*!
 * app.js — Orderline 화면. 셈은 orderline.js, 이 파일은 입력·그리기·내보내기만 한다.
 */
import { analyze, toCsv, AXES, STAGES, classifyRow, rowVerdict, stageOf, fmtDate, LIMITS } from "./orderline.js";
import { sample } from "../data/samples.js";

const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const EN = document.documentElement.lang === "en";
const NF = new Intl.NumberFormat(EN ? "en-US" : "ko-KR");
const pl = (n, one, many) => `${NF.format(n)} ${n === 1 ? one : many}`;
const pp = (n) => pl(n, "person", "people");
const pr = (n) => pl(n, "row", "rows");

let state = null;
let filter = "all";
let codeFilter = "all";

const d1 = (value) => Number(value).toFixed(1);
const clip = (s, n) => {
  const t = String(s || "");
  return t.length > n ? t.slice(0, n) + "…" : t;
};

const T = {
  ko: {
    ready: (s) => `사람 ${NF.format(s.stats.rows)}명 · 시보 미달 ${NF.format(s.stats.probationShort + s.stats.probationMissing)} · 정규임용 없음 ${NF.format(s.stats.regularMissing)} · 복직 없음 ${NF.format(s.stats.leaveOverdue)} · 기준일 ${s.ruleDate}`,
    empty: "인사대장을 기다리는 중입니다.",
    noDoc: "판정할 인사대장이 없습니다.",
    badHeader: "머리글에서 사번(또는 성명) 열을 찾지 못했습니다. 첫 줄에 열 이름을 적어 주세요.",
    emptyTable: "대장에 읽을 행이 없습니다.",
    scoreNote: (v) => `규칙 ${v} · 신호 8`,
    axesNote: (p) => `${p} / 8 신호 만점`,
    sev: { high: "높음", med: "보통", low: "낮음" },
    noFindings: "지적한 자리가 없습니다. 남은 것은 발령일 확인과 다음 인사기록 정리입니다.",
    axes: AXES.reduce((o, s) => ({ ...o, [s.key]: s.ko }), {}),
    code: {
      no_missing: { title: (d) => `사번이 없는 행 ${NF.format(d.n)}건`, text: () => `사번이 없으면 어느 사람의 어느 발령인지 추적할 수 없습니다.` },
      name_missing: { title: (d) => `성명이 없는 행 ${NF.format(d.n)}건`, text: (d) => `“${d.sample || "—"}” — 대장의 행에는 사람이 있어야 합니다.` },
      org_missing: { title: (d) => `소속이 비어 있는 사람 ${NF.format(d.n)}명`, text: (d) => `“${d.sample || "—"}” — 소속이 없으면 발령의 자리를 확인할 수 없습니다.` },
      rank_missing: { title: (d) => `직급이 없는 사람 ${NF.format(d.n)}명`, text: (d) => `“${d.sample || "—"}” — 직급이 없으면 시보 기준(1년·6개월)을 정할 수 없습니다.` },
      position_missing: { title: (d) => `직위가 비어 있는 사람 ${NF.format(d.n)}명`, text: (d) => `직위를 적어야 보직과 겸직을 확인할 수 있습니다.` },
      probation_missing: { title: (d) => `신규 채용인데 시보 종료일이 없는 사람 ${NF.format(d.n)}명`, text: (d) => `“${d.sample || "—"}” — 5급은 1년, 6급 이하는 6개월의 시보를 거쳐 정규임용됩니다.` },
      probation_short: { title: (d) => `시보 기간이 기준에 못 미치는 사람 ${NF.format(d.n)}명`, text: (d) => `“${d.sample || "—"}” — 시보 ${NF.format(d.days)}일, 기준 ${NF.format(d.base)}일${d.leave ? `에 휴직 ${NF.format(d.leave)}일을 더한 기간` : ""}입니다.` },
      probation_before_hire: { title: (d) => `시보 종료일이 임용일보다 앞선 사람 ${NF.format(d.n)}명`, text: (d) => `“${d.sample || "—"}” — 날짜의 순서가 뒤집혀 있습니다.` },
      regular_missing: { title: (d) => `시보가 끝났는데 정규임용일이 없는 사람 ${NF.format(d.n)}명`, text: (d) => `“${d.sample || "—"}” — 시보가 끝난 지 ${NF.format(d.days)}일인데 정규임용 기록이 없습니다.` },
      regular_early: { title: (d) => `시보 종료 전에 정규임용한 사람 ${NF.format(d.n)}명`, text: (d) => `“${d.sample || "—"}” — 정규임용일이 시보 종료일(${d.end})보다 앞섭니다.` },
      promote_before_hire: { title: (d) => `승진일이 임용일보다 앞선 사람 ${NF.format(d.n)}명`, text: (d) => `“${d.sample || "—"}” — 임용 전에 승진할 수는 없습니다. 발령일을 확인하세요.` },
      promote_no_prior: { title: (d) => `승진했는데 전직급이 없는 사람 ${NF.format(d.n)}명`, text: (d) => `“${d.sample || "—"}” — 승진은 아래 직급에서 올라온 것이므로 전직급이 남아야 합니다.` },
      promote_before_regular: { title: (d) => `정규임용 전에 승진한 사람 ${NF.format(d.n)}명`, text: (d) => `“${d.sample || "—"}” — 승진일이 정규임용일보다 앞섭니다.` },
      move_before_hire: { title: (d) => `전보일이 임용일보다 앞선 사람 ${NF.format(d.n)}명`, text: (d) => `“${d.sample || "—"}” — 임용 전 전보 기록은 순서가 어긋난 것입니다.` },
      dual_high: { title: (d) => `겸직이 셋 이상인 사람 ${NF.format(d.n)}명`, text: (d) => `“${d.sample || "—"}” — 겸직 ${NF.format(d.n)}건입니다. 겸임 발령의 근거와 기간을 확인하세요.` },
      leave_no_end: { title: (d) => `종료일이 없는 휴직 ${NF.format(d.n)}명`, text: (d) => `“${d.sample || "—"}” — 휴직은 기간이 정해져야 복직을 셀 수 있습니다.` },
      leave_overdue: { title: (d) => `휴직이 끝났는데 복직하지 않은 사람 ${NF.format(d.n)}명`, text: (d) => `“${d.sample || "—"}” — 휴직 종료일 ${d.end}에서 ${NF.format(d.days)}일이 지났습니다. 복직 발령을 확인하세요.` },
      return_early: { title: (d) => `복직일이 휴직 종료일보다 앞선 사람 ${NF.format(d.n)}명`, text: (d) => `“${d.sample || "—"}” — 복직일과 휴직 종료일을 맞춰 주세요.` },
      exit_before_hire: { title: (d) => `퇴직일이 임용일보다 앞선 사람 ${NF.format(d.n)}명`, text: (d) => `“${d.sample || "—"}” — 날짜의 순서가 뒤집혀 있습니다.` },
      exit_no_handover: { title: (d) => `퇴직했는데 인계·서약일이 없는 사람 ${NF.format(d.n)}명`, text: (d) => `“${d.sample || "—"}” — 퇴직한 지 ${NF.format(d.days)}일입니다. 인계와 비밀유지 서약을 남기세요.` },
      date_after_exit: { title: (d) => `퇴직 뒤에 발령이 있는 사람 ${NF.format(d.n)}명`, text: (d) => `“${d.sample || "—"}” — 퇴직일 뒤의 정규임용·승진·전보·복직 날짜가 적혀 있습니다.` },
      order_missing: { title: (d) => `발령번호가 없는 행 ${NF.format(d.n)}건`, text: () => `발령번호가 있어야 발령 대장과 인사기록을 맞출 수 있습니다.` },
      retain_missing: { title: (d) => `퇴직자에게 보존연한이 없는 경우 ${NF.format(d.n)}명`, text: () => `퇴직자의 인사기록은 보존기간을 적고 기록관 이관을 준비합니다.` },
      retain_short: { title: (d) => `보존연한이 10년에 못 미치는 사람 ${NF.format(d.n)}명`, text: (d) => `“${d.sample || "—"}” — 보존 ${NF.format(d.years)}년으로 적혀 있습니다. 기록관리기준표를 확인하세요.` },
    },
    fixLost: (v) => `−${d1(v)}점`,
    fixEmpty: "잃은 점수가 없습니다. 남은 것은 발령일 확인과 다음 인사기록 정리입니다.",
    fixNote: (n) => `${NF.format(n)}건 확인`,
    next: {
      staff: "사번·성명·소속·직급·직위를 줄마다 채웁니다. 직급이 있어야 시보 기준을 정할 수 있습니다.",
      probation: "신규 채용자의 임용일과 휴직기간을 확인해 시보 종료일을 다시 잡습니다. 5급은 1년, 6급 이하는 6개월에 시보 중 휴직일수를 더합니다.",
      regular: "시보가 끝난 사람에게 정규임용 발령을 확인해 날짜를 남깁니다. 정규임용일이 시보 종료일보다 앞서지 않게 맞춥니다.",
      promotion: "승진일이 임용일·정규임용일보다 뒤인지 확인하고 전직급을 남깁니다. 발령일과 시행일을 함께 봅니다.",
      transfer: "전보일이 임용일보다 뒤인지 확인하고, 겸직은 근거와 기간을 남겨 셋 미만으로 관리합니다.",
      leave: "휴직에는 시작일과 종료일을 모두 적고, 종료일이 지난 휴직은 복직 발령과 복직일을 남깁니다.",
      exit: "퇴직자에게 인계·비밀유지 서약일을 남기고, 퇴직일 뒤의 발령 날짜가 섞여 있지 않은지 확인합니다.",
      record: "발령번호와 보존연한을 적습니다. 퇴직자의 인사기록은 기록관리기준표에 따라 이관을 준비합니다.",
    },
    report: (r) => [
      `인사·발령 대장 ${NF.format(r.stats.rows)}명(신규 채용 ${NF.format(r.stats.newHires)}명·퇴직 ${NF.format(r.stats.retired)}명)을 기재, 시보, 정규임용, 승진, 전보·겸직, 휴직·복직, 퇴직·인계, 기록·보존의 여덟 신호에 견주었습니다(기준일 ${r.ruleDate}).`,
      `시보 종료일이 없거나 기준보다 짧은 사람은 ${NF.format(r.stats.probationMissing + r.stats.probationShort)}명이고, 평균 시보 기간은 ${NF.format(r.stats.avgProbationDays)}일입니다. 시보가 끝났는데 정규임용일이 없는 사람은 ${NF.format(r.stats.regularMissing)}명입니다.`,
      `승진일이 임용일보다 앞선 사람은 ${NF.format(r.stats.promoteBeforeHire)}명, 겸직이 셋 이상인 사람은 ${NF.format(r.stats.dualHigh)}명입니다. 휴직자는 ${NF.format(r.stats.onLeave)}명이며 그중 종료일이 지났는데 복직일이 없는 사람이 ${NF.format(r.stats.leaveOverdue)}명, 종료일 자체가 없는 사람이 ${NF.format(r.stats.leaveNoEnd)}명입니다.`,
      `퇴직자 ${NF.format(r.stats.retired)}명 가운데 인계·서약일이 없는 사람이 ${NF.format(r.stats.exitNoHandover)}명, 퇴직 뒤 발령이 적힌 사람이 ${NF.format(r.stats.dateAfterExit)}명입니다. 지적은 모두 ${NF.format(r.stats.findings)}가지(높음 ${NF.format(r.stats.highCount)}·보통 ${NF.format(r.stats.medCount)}·낮음 ${NF.format(r.stats.lowCount)})이고, 행 점수 평균은 ${d1(r.stats.avgRow)}점, 가장 낮은 행은 ${r.stats.worst ? `${r.stats.worst.i}번 “${r.stats.worst.title}” ${d1(r.stats.worst.score)}점` : "—"}입니다. 판정은 ${r.score.toFixed(1)} ${r.grade}입니다: ${AXES.map((s) => `${s.ko} ${d1(r.axes[s.key])}/${s.max}`).join(" · ")}.`,
      `이 도구는 대장에 적힌 날짜·직급·숫자만 셉니다. 임용의 적법성, 징계·승진의 타당성, 인사평가, 개인의 자격을 판정하지 않으며, 인사위원회의 심의나 감사를 대신하지 않습니다. 시보 기간은 국가공무원법 제29조의 기본값(5급 1년·6급 이하 6개월, 휴직·직위해제·정직·감봉 기간 제외)이고, 기관이 시보를 면제·단축했거나 다른 보존기간을 두면 그 값이 우선입니다. 이 페이지는 감사나 인사 평가가 아닙니다.`,
    ],
    copied: "복사했습니다.",
    copyFail: "복사하지 못했습니다. 문장을 골라 직접 복사해 주세요.",
    savedMd: "Markdown을 저장했습니다.",
    savedTxt: "텍스트를 저장했습니다.",
    savedJson: "JSON을 저장했습니다.",
    savedCsv: "CSV를 저장했습니다.",
    fileBig: "2MB가 넘는 파일입니다. 필요한 부분만 붙여넣어 주세요.",
    fileOk: (n) => `${NF.format(n)}행을 읽었습니다.`,
    fileError: "파일을 읽지 못했습니다.",
    mapNote: (a) => `${NF.format(a)}명`,
    stageNote: (full) => `${NF.format(full)} / ${NF.format(state ? state.stats.rows : 0)}명이 일곱 단계를 모두 채움`,
    identNote: (n) => `${NF.format(n)}행`,
    identEmpty: "조건에 맞는 행이 없습니다.",
    identHint: (n) => (n ? `${NF.format(n)}행을 보여 줍니다. “시보·정규”는 시보가 비었거나 짧거나 정규임용이 어긋난 행, “승진·전보”는 승진일·전보일·겸직이 어긋난 행, “휴직”은 휴직 종료일이나 복직일이 비었거나 순서가 뒤집힌 행, “퇴직·기록”은 인계·보존·발령번호가 어긋난 행입니다.` : "—"),
    band: {
      ready: "순서를 지킨 대장 — 남은 것은 발령일 확인과 다음 인사기록",
      partial: "순서는 대체로 맞지만 정규임용·기록이 얇은 대장",
      poor: "아직 인사대장이 아닌 목록 — 사번·직급·임용일부터 세우세요",
      blocked: "시보·정규임용·휴직·퇴직 중 빠진 것이 있는 대장 — 그 사람부터 보세요",
    },
    verdict: { staff: "기재 미비", probation: "시보 미비", regular: "정규임용 미비", promotion: "승진 미비", transfer: "전보·겸직 미비", leave: "휴직·복직 미비", exit: "퇴직·인계 미비", record: "기록 미비", clear: "정상" },
    countCell: (n) => (n ? `${NF.format(n)}` : "0"),
    probCell: (c) => (c.probationDays === null ? "—" : `${NF.format(c.probationDays)}${EN ? "d" : "일"}`),
    leaveCell: (c) => {
      if (c.leaveStart === null && c.leaveEnd === null) return "—";
      if (c.leaveEnd === null) return EN ? "no end" : "종료 없음";
      return `${fmtDate(c.leaveEnd).slice(5)}${c.returned === null && c.leaveEnd < Date.UTC(2026, 11, 10) ? (EN ? " · no return" : " · 복직 없음") : ""}`;
    },
    exitCell: (c) => (c.retired === null ? "—" : `${fmtDate(c.retired).slice(2, 7)}${c.hasHandover ? (EN ? " · ok" : " · 인계") : (EN ? " · no handover" : " · 인계 없음")}`),
    retainCell: (c) => (c.retain === null ? "—" : `${NF.format(c.retain)}${EN ? "y" : "년"}`),
  },
  en: {
    ready: (s) => `${pp(s.stats.rows)} · ${NF.format(s.stats.probationShort + s.stats.probationMissing)} short probation · ${NF.format(s.stats.regularMissing)} no regular appointment · ${NF.format(s.stats.leaveOverdue)} no return · reference ${s.ruleDate}`,
    empty: "Waiting for an appointments register.",
    noDoc: "No appointments register to judge.",
    badHeader: "No employee-number (or name) column in the header. Put column names on the first line.",
    emptyTable: "The register has no rows to read.",
    scoreNote: (v) => `rules ${v} · 8 signals`,
    axesNote: (p) => `${p} / 8 signals full`,
    sev: { high: "High", med: "Medium", low: "Low" },
    noFindings: "No finding was raised. What remains is checking order dates and tidying the personnel file.",
    axes: AXES.reduce((o, s) => ({ ...o, [s.key]: s.en }), {}),
    code: {
      no_missing: { title: (d) => `${pr(d.n)} without an employee number`, text: () => `Without a number, a person and their order cannot be traced.` },
      name_missing: { title: (d) => `${pr(d.n)} without a name`, text: (d) => `“${d.sample || "—"}” — a row needs a person.` },
      org_missing: { title: (d) => `${pp(d.n)} without an org`, text: (d) => `“${d.sample || "—"}” — without the org the place of the appointment cannot be checked.` },
      rank_missing: { title: (d) => `${pp(d.n)} without a rank`, text: (d) => `“${d.sample || "—"}” — without the rank the probation basis (one year or six months) cannot be set.` },
      position_missing: { title: (d) => `${pp(d.n)} without a position`, text: () => `The position shows the post and any dual appointment.` },
      probation_missing: { title: (d) => `${pp(d.n)} newly hired with no probation end`, text: (d) => `“${d.sample || "—"}” — grade 5 serves one year and grade 6 and below six months before regular appointment.` },
      probation_short: { title: (d) => `${pp(d.n)} with probation below the basis`, text: (d) => `“${d.sample || "—"}” — ${NF.format(d.days)} days against ${NF.format(d.base)}${d.leave ? ` plus ${NF.format(d.leave)} days of leave` : ""}.` },
      probation_before_hire: { title: (d) => `${pp(d.n)} whose probation ends before hiring`, text: (d) => `“${d.sample || "—"}” — the dates are the wrong way round.` },
      regular_missing: { title: (d) => `${pp(d.n)} whose probation ended without a regular appointment`, text: (d) => `“${d.sample || "—"}” — ${NF.format(d.days)} days since probation ended with no record.` },
      regular_early: { title: (d) => `${pp(d.n)} appointed regular before probation ended`, text: (d) => `“${d.sample || "—"}” — the regular date is before the probation end (${d.end}).` },
      promote_before_hire: { title: (d) => `${pp(d.n)} promoted before being hired`, text: (d) => `“${d.sample || "—"}” — no one is promoted before appointment. Check the order date.` },
      promote_no_prior: { title: (d) => `${pp(d.n)} promoted with no previous rank`, text: (d) => `“${d.sample || "—"}” — a promotion comes from the rank below, so that rank belongs on the record.` },
      promote_before_regular: { title: (d) => `${pp(d.n)} promoted before regular appointment`, text: (d) => `“${d.sample || "—"}” — the promotion date is before the regular appointment date.` },
      move_before_hire: { title: (d) => `${pp(d.n)} moved before being hired`, text: (d) => `“${d.sample || "—"}” — a transfer before appointment is out of order.` },
      dual_high: { title: (d) => `${pp(d.n)} holding three or more posts`, text: (d) => `“${d.sample || "—"}” — ${NF.format(d.n)} concurrent posts. Check the basis and term of each.` },
      leave_no_end: { title: (d) => `${pp(d.n)} on leave with no end date`, text: (d) => `“${d.sample || "—"}” — leave needs a term before a return can be counted.` },
      leave_overdue: { title: (d) => `${pp(d.n)} whose leave ended without a return`, text: (d) => `“${d.sample || "—"}” — leave ended ${d.end}, ${NF.format(d.days)} days ago. Check the return order.` },
      return_early: { title: (d) => `${pp(d.n)} returning before the leave ended`, text: (d) => `“${d.sample || "—"}” — match the return date to the leave end.` },
      exit_before_hire: { title: (d) => `${pp(d.n)} retiring before being hired`, text: (d) => `“${d.sample || "—"}” — the dates are the wrong way round.` },
      exit_no_handover: { title: (d) => `${pp(d.n)} retired without a handover`, text: (d) => `“${d.sample || "—"}” — ${NF.format(d.days)} days since retirement. Record the handover and confidentiality undertaking.` },
      date_after_exit: { title: (d) => `${pp(d.n)} with an order after retirement`, text: (d) => `“${d.sample || "—"}” — a regular appointment, promotion, transfer or return is dated after retirement.` },
      order_missing: { title: (d) => `${pr(d.n)} without an order number`, text: () => `The order number ties the register to the personnel file.` },
      retain_missing: { title: (d) => `${pp(d.n)} retired with no retention period`, text: () => `A retired person's file needs a retention period and a transfer plan.` },
      retain_short: { title: (d) => `${pp(d.n)} keeping the file under ten years`, text: (d) => `“${d.sample || "—"}” — the register says ${NF.format(d.years)} year(s). Check the records schedule.` },
    },
    fixLost: (v) => `−${d1(v)}`,
    fixEmpty: "No points were lost. What remains is checking order dates and tidying the personnel file.",
    fixNote: (n) => `${NF.format(n)} findings`,
    next: {
      staff: "Fill the employee number, name, org, rank and position on every row. The rank sets the probation basis.",
      probation: "Check the hire date and any leave, then set the probation end again: one year for grade 5, six months for grade 6 and below, plus leave taken during probation.",
      regular: "Confirm the regular appointment order for anyone whose probation has ended and record the date. It should not fall before the probation end.",
      promotion: "Check that the promotion follows both the hire date and the regular appointment, and record the previous rank. Read the order date with its effective date.",
      transfer: "Check that the transfer follows the hire date, and keep each dual post with its basis and term, under three.",
      leave: "Record both the start and end of every leave; for leave that has ended, record the return order and date.",
      exit: "Record the handover and confidentiality undertaking for every retirement, and check that no order date falls after it.",
      record: "Record the order number and the retention period. A retired person's file is transferred under the records schedule.",
    },
    report: (r) => [
      `${NF.format(r.stats.rows)} people (${NF.format(r.stats.newHires)} newly hired, ${NF.format(r.stats.retired)} retired) were judged on the roster entry, probation, regular appointment, promotion, transfer and dual posts, leave and return, retirement and handover, and record (reference ${r.ruleDate}).`,
      `${NF.format(r.stats.probationMissing + r.stats.probationShort)} people have no probation end or one below the basis, and the average probation is ${NF.format(r.stats.avgProbationDays)} days. ${NF.format(r.stats.regularMissing)} passed probation with no regular appointment on record.`,
      `${NF.format(r.stats.promoteBeforeHire)} people were promoted before being hired and ${NF.format(r.stats.dualHigh)} hold three or more posts. ${NF.format(r.stats.onLeave)} are on leave: ${NF.format(r.stats.leaveOverdue)} have an ended leave with no return and ${NF.format(r.stats.leaveNoEnd)} have no end date at all.`,
      `Of ${NF.format(r.stats.retired)} retirements, ${NF.format(r.stats.exitNoHandover)} have no handover and ${NF.format(r.stats.dateAfterExit)} carry an order dated after retirement. ${NF.format(r.stats.findings)} kinds of finding were raised (${NF.format(r.stats.highCount)} high, ${NF.format(r.stats.medCount)} medium, ${NF.format(r.stats.lowCount)} low); the average row scores ${d1(r.stats.avgRow)} and the weakest row is ${r.stats.worst ? `#${r.stats.worst.i} “${r.stats.worst.title}” at ${d1(r.stats.worst.score)}` : "—"}. The verdict is ${r.score.toFixed(1)} ${r.grade}: ${AXES.map((s) => `${s.en} ${d1(r.axes[s.key])}/${s.max}`).join(" · ")}.`,
      `This tool counts only the dates, ranks and numbers written in the register. It does not judge whether an appointment was lawful, whether a promotion or disciplinary action was sound, the quality of anyone's work or their qualifications, and does not replace a personnel committee or an audit. Probation periods are the defaults of article 29 of the State Public Officials Act (one year for grade 5, six months for grade 6 and below, excluding leave, suspension, suspension from duty and salary reduction); where an institution shortens or waives probation or sets another retention period, that prevails. This page is not an audit or a staff appraisal.`,
    ],
    copied: "Copied.",
    copyFail: "Could not copy. Select the text and copy it yourself.",
    savedMd: "Markdown saved.",
    savedTxt: "Text saved.",
    savedJson: "JSON saved.",
    savedCsv: "CSV saved.",
    fileBig: "The file is over 2 MB. Paste only the part you need.",
    fileOk: (n) => `Read ${NF.format(n)} rows.`,
    fileError: "Could not read the file.",
    mapNote: (a) => `${NF.format(a)} people`,
    stageNote: (full) => `${NF.format(full)} / ${NF.format(state ? state.stats.rows : 0)} people fill all seven stages`,
    identNote: (n) => `${NF.format(n)} rows`,
    identEmpty: "No row matches the filter.",
    identHint: (n) => (n ? `${NF.format(n)} rows shown. “Probation” is a row with a missing, short or early probation or regular appointment; “Promotion” a row whose promotion, transfer or dual posts are out of order; “Leave” a row missing a leave end or a return, or with the order reversed; “Retirement” a row whose handover, retention or order number does not line up.` : "—"),
    band: {
      ready: "A register in order — what remains is order dates and the next personnel file",
      partial: "Largely in order, but regular appointments and records are thin",
      poor: "Not yet a personnel register — rebuild the employee numbers, ranks and hire dates",
      blocked: "People missing probation, a regular appointment, a leave return or a handover — start with them",
    },
    verdict: { staff: "Roster entry", probation: "Probation", regular: "Regular", promotion: "Promotion", transfer: "Transfer", leave: "Leave", exit: "Retirement", record: "Record", clear: "Clear" },
    countCell: (n) => (n ? `${NF.format(n)}` : "0"),
    probCell: (c) => (c.probationDays === null ? "—" : `${NF.format(c.probationDays)}d`),
    leaveCell: (c) => {
      if (c.leaveStart === null && c.leaveEnd === null) return "—";
      if (c.leaveEnd === null) return "no end";
      return `${fmtDate(c.leaveEnd).slice(5)}${c.returned === null && c.leaveEnd < Date.UTC(2026, 11, 10) ? " · no return" : ""}`;
    },
    exitCell: (c) => (c.retired === null ? "—" : `${fmtDate(c.retired).slice(2, 7)}${c.hasHandover ? " · ok" : " · no handover"}`),
    retainCell: (c) => (c.retain === null ? "—" : `${NF.format(c.retain)}y`),
  },
};

const t = T[EN ? "en" : "ko"];
const signalName = (key) => t.axes[key] || key;

function renderEmpty() {
  for (const id of ["#score", "#grade"]) $(id).textContent = "—";
  $("#gate").textContent = t.noDoc;
  $("#gate").dataset.pass = "0";
  for (const id of ["#c-high", "#c-med", "#c-low", "#k-rows", "#k-prob", "#k-reg", "#k-leave"]) $(id).textContent = "0";
  for (const id of ["#axis-bars", "#findings", "#row-chart", "#stage-grid", "#fix-cards", "#fix-list", "#report-body"]) $(id).innerHTML = "";
  $("#ident-table tbody").innerHTML = "";
  $("#map-note").textContent = "—";
  $("#stage-note").textContent = "—";
  $("#ident-note").textContent = "—";
  $("#ident-hint").textContent = "—";
}

function run() {
  state = analyze($("#doc-text").value);
  render();
}

function render() {
  const r = state;
  if (!r || r.ok === false) {
    if (r && r.error === "header") $("#input-status").textContent = t.badHeader;
    else if (r && r.error === "empty") $("#input-status").textContent = t.emptyTable;
    renderEmpty();
    return;
  }
  $("#input-status").textContent = t.ready(r);
  $("#score").textContent = r.score.toFixed(1);
  $("#grade").textContent = r.grade;
  $("#grade").dataset.grade = r.grade;
  $("#score-note").textContent = t.scoreNote(r.ruleDate);
  const full = AXES.filter((s) => r.axes[s.key] >= s.max - 0.05).length;
  $("#axes-note").textContent = t.axesNote(full);
  $("#gate").textContent = t.band[r.band];
  $("#gate").dataset.pass = r.band === "ready" ? "1" : "0";
  $("#c-high").textContent = String(r.stats.highCount);
  $("#c-med").textContent = String(r.stats.medCount);
  $("#c-low").textContent = String(r.stats.lowCount);

  renderAxes(r);
  renderFindings(r);
  renderRowChart(r);
  renderStages(r);
  renderIdentTable(r);
  renderFixes(r);
  renderReport(r);
}

function renderAxes(r) {
  const box = $("#axis-bars");
  box.innerHTML = "";
  for (const s of AXES) {
    const v = r.axes[s.key];
    const row = document.createElement("div");
    row.className = "axis";
    row.dataset.on = v >= s.max - 0.05 ? "1" : "0";
    const name = document.createElement("span");
    name.className = "axis__name";
    name.textContent = signalName(s.key);
    const track = document.createElement("span");
    track.className = "axis__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.max(0, Math.min(100, (v / s.max) * 100))}%`;
    track.appendChild(fill);
    const val = document.createElement("span");
    val.className = "axis__val";
    val.textContent = `${v.toFixed(1)} / ${s.max}`;
    row.append(name, track, val);
    box.appendChild(row);
  }
}

function findingText(f) {
  const c = t.code[f.code] || { title: () => f.code, text: () => "" };
  const data = { ...f.data, n: f.rows.length || f.data.n || 0 };
  return { title: c.title(data), text: c.text(data) };
}

function renderFindings(r) {
  const box = $("#findings");
  box.innerHTML = "";
  const list = r.findings.filter((f) => filter === "all" || f.severity === filter);
  if (!list.length) {
    const li = document.createElement("li");
    li.className = "finding--empty";
    li.textContent = t.noFindings;
    box.appendChild(li);
    return;
  }
  for (const f of list) {
    const { title, text } = findingText(f);
    const li = document.createElement("li");
    li.dataset.sev = f.severity;
    const badge = document.createElement("span");
    badge.className = "sev";
    badge.dataset.sev = f.severity;
    badge.textContent = t.sev[f.severity];
    const body = document.createElement("div");
    body.className = "finding__body";
    const head = document.createElement("div");
    head.className = "finding__head";
    const h = document.createElement("b");
    h.className = "finding__title";
    h.textContent = title;
    head.appendChild(h);
    if (f.rows.length) {
      const where = document.createElement("span");
      where.className = "finding__line";
      where.textContent = EN
        ? `row ${f.rows.slice(0, 8).join(", ")}${f.rows.length > 8 ? ` +${f.rows.length - 8}` : ""}`
        : `행 ${f.rows.slice(0, 8).join(", ")}${f.rows.length > 8 ? ` 외 ${f.rows.length - 8}` : ""}`;
      head.appendChild(where);
    }
    const p = document.createElement("p");
    p.className = "finding__text";
    p.textContent = text;
    body.append(head, p);
    li.append(badge, body);
    box.appendChild(li);
  }
}

function renderRowChart(r) {
  const box = $("#row-chart");
  box.innerHTML = "";
  $("#map-note").textContent = t.mapNote(r.stats.rows);
  for (const row of r.rowScore) {
    const el = document.createElement("div");
    el.className = "srow";
    el.dataset.status = row.score >= 90 ? "ok" : row.score >= 75 ? "watch" : "tight";
    el.title = `${row.i}. ${row.title}`;
    const name = document.createElement("span");
    name.className = "srow__name";
    name.textContent = String(row.i).padStart(2, "0");
    const track = document.createElement("span");
    track.className = "srow__track";
    const fill = document.createElement("i");
    fill.style.width = `${Math.max(0, Math.min(100, row.score))}%`;
    track.appendChild(fill);
    const mark = document.createElement("b");
    mark.className = "srow__cap";
    mark.style.left = "90%";
    track.appendChild(mark);
    const val = document.createElement("span");
    val.className = "srow__val";
    val.textContent = d1(row.score);
    el.append(name, track, val);
    box.appendChild(el);
  }
  $("#k-rows").textContent = NF.format(r.stats.rows);
  $("#k-prob").textContent = t.countCell(r.stats.probationShort + r.stats.probationMissing);
  $("#k-reg").textContent = t.countCell(r.stats.regularMissing);
  $("#k-leave").textContent = t.countCell(r.stats.leaveOverdue);
}

function renderStages(r) {
  const box = $("#stage-grid");
  box.innerHTML = "";

  const head = document.createElement("div");
  head.className = "qhead";
  const h0 = document.createElement("span");
  h0.textContent = EN ? "Person" : "성명";
  head.appendChild(h0);
  for (const st of STAGES) {
    const s = document.createElement("span");
    s.textContent = EN ? st.en : st.ko;
    head.appendChild(s);
  }
  const hVal = document.createElement("span");
  hVal.textContent = EN ? "Verdict" : "판정";
  head.appendChild(hVal);
  box.appendChild(head);

  let full = 0;
  for (const row of r.rows) {
    const st = stageOf(row);
    const c = classifyRow(row);
    const filled = Object.values(st).filter(Boolean).length;
    if (filled === STAGES.length) full++;
    const verdict = rowVerdict(row);
    const el = document.createElement("div");
    el.className = "qrow";
    el.dataset.k = filled === STAGES.length ? "ok" : "short";
    el.title = `${row.nameRaw || row.noRaw} — ${t.verdict[verdict] || verdict}`;
    const name = document.createElement("span");
    name.className = "qrow__name";
    name.textContent = clip(row.nameRaw || row.noRaw || "—", 16);
    el.appendChild(name);
    for (const stage of STAGES) {
      const cell = document.createElement("span");
      cell.className = "cell";
      const late = (stage.key === "probation" && (c.probationMissing || c.probationShort || c.probationBeforeHire)) ||
        (stage.key === "regular" && (c.probationOver || c.regularEarly)) ||
        (stage.key === "leave" && (c.leaveNoEnd || c.leaveOverdue || c.returnEarly)) ||
        (stage.key === "retire" && (c.exitNoHandover || c.dateAfterExit || c.exitBeforeHire));
      cell.dataset.k = late ? "late" : "stage";
      cell.dataset.on = st[stage.key] ? "1" : "0";
      cell.style.margin = "0 auto";
      el.appendChild(cell);
    }
    const val = document.createElement("span");
    val.className = "qrow__val";
    val.textContent = t.verdict[verdict] || verdict;
    el.appendChild(val);
    box.appendChild(el);
  }
  $("#stage-note").textContent = t.stageNote(full);
}

function flagsOf(row) {
  const c = classifyRow(row);
  return {
    probation: c.probationMissing || c.probationShort || c.probationBeforeHire || c.probationOver || c.regularEarly,
    promotion: c.promoteBeforeHire || c.promoteMissingPrior || c.promoteBeforeRegular || c.moveBeforeHire || c.dualHigh,
    leave: c.leaveNoEnd || c.leaveOverdue || c.returnEarly,
    exit: c.exitBeforeHire || c.exitNoHandover || c.dateAfterExit || !c.hasOrder || (!c.hasRetain && c.hasRetired) || c.retainShort,
  };
}

function renderIdentTable(r) {
  const tb = $("#ident-table tbody");
  tb.innerHTML = "";
  const rows = r.rows.filter((row) => (codeFilter === "all" ? true : flagsOf(row)[codeFilter]));
  $("#ident-note").textContent = t.identNote(rows.length);
  $("#ident-hint").textContent = t.identHint(rows.length);
  if (!rows.length) {
    const tr = document.createElement("tr");
    const td = document.createElement("td");
    td.colSpan = 6;
    td.textContent = t.identEmpty;
    tr.appendChild(td);
    tb.appendChild(tr);
    return;
  }
  for (const row of rows) {
    const c = classifyRow(row);
    const verdict = rowVerdict(row);
    const cells = [
      [clip(row.nameRaw || row.noRaw || "—", 20), ""],
      [t.probCell(c), c.probationMissing || c.probationShort ? "bad" : ""],
      [t.leaveCell(c), c.leaveNoEnd || c.leaveOverdue ? "bad" : ""],
      [t.exitCell(c), c.exitNoHandover || c.dateAfterExit ? "bad" : ""],
      [t.retainCell(c), c.retainShort || (!c.hasRetain && c.hasRetired) ? "bad" : ""],
      [t.verdict[verdict] || verdict, verdict === "clear" ? "ok" : "bad"],
    ];
    const tr = document.createElement("tr");
    for (const [text, cls] of cells) {
      const td = document.createElement("td");
      td.textContent = String(text);
      if (cls) td.dataset.k = cls;
      tr.appendChild(td);
    }
    tb.appendChild(tr);
  }
}

function renderFixes(r) {
  const box = $("#fix-cards");
  box.innerHTML = "";
  const ranked = AXES.map((s) => ({ s, lost: Math.round((s.max - r.axes[s.key]) * 10) / 10 })).sort((x, y) => y.lost - x.lost);
  const top = ranked.filter((x) => x.lost > 0.05).slice(0, 3);
  if (!top.length) {
    const p = document.createElement("p");
    p.className = "hint";
    p.textContent = t.fixEmpty;
    box.appendChild(p);
  }
  top.forEach(({ s, lost }, i) => {
    const card = document.createElement("article");
    card.className = "fixcard";
    const num = document.createElement("span");
    num.className = "fixcard__num";
    num.textContent = String(i + 1).padStart(2, "0");
    const h = document.createElement("h3");
    h.textContent = signalName(s.key);
    const lostEl = document.createElement("span");
    lostEl.className = "fixcard__lost";
    lostEl.textContent = t.fixLost(lost);
    const next = document.createElement("p");
    next.className = "fixcard__next";
    const n = t.next[s.key];
    next.textContent = typeof n === "function" ? n(r) : n;
    card.append(num, h, lostEl, next);
    box.appendChild(card);
  });

  const ol = $("#fix-list");
  ol.innerHTML = "";
  for (const f of r.findings.slice(0, 12)) {
    const { title, text } = findingText(f);
    const li = document.createElement("li");
    li.textContent = `${title} — ${text}`;
    ol.appendChild(li);
  }
  $("#fix-note").textContent = t.fixNote(r.findings.length);
}

function renderReport(r) {
  const ol = $("#report-body");
  ol.innerHTML = "";
  for (const line of t.report(r)) {
    const li = document.createElement("li");
    li.textContent = line;
    ol.appendChild(li);
  }
}

function reportText() {
  if (!state || state.ok === false) return "";
  return t.report(state).map((l, i) => `${i + 1}. ${l}`).join("\n");
}

function download(name, text, type) {
  const blob = new Blob([text], { type });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

async function copyText(text, statusEl) {
  try {
    await navigator.clipboard.writeText(text);
    statusEl.textContent = t.copied;
  } catch (e) {
    statusEl.textContent = t.copyFail;
  }
}

function useSample(kind, focus = true) {
  $("#doc-text").value = sample(kind, EN ? "en" : "ko");
  run();
  if (focus) $("#doc-text").focus({ preventScroll: true });
}

function wire() {
  $("#run-btn").addEventListener("click", run);
  $("#clear-btn").addEventListener("click", () => {
    $("#doc-text").value = "";
    state = null;
    renderEmpty();
    $("#input-status").textContent = t.empty;
    $("#doc-text").focus();
  });
  $("#sample-bad").addEventListener("click", () => useSample("bad"));
  $("#sample-bad-2").addEventListener("click", () => useSample("bad"));
  $("#sample-clean").addEventListener("click", () => useSample("clean"));

  $("#file-input").addEventListener("change", async (e) => {
    const file = (e.target.files || [])[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      $("#input-status").textContent = t.fileBig;
      return;
    }
    try {
      const text = await file.text();
      $("#doc-text").value = text;
      $("#input-status").textContent = t.fileOk(text.split(/\r?\n/).filter((l) => l.trim()).length - 1);
      run();
    } catch (err) {
      $("#input-status").textContent = t.fileError;
    }
  });

  $$(".seg").forEach((b) => {
    b.addEventListener("click", () => {
      filter = b.dataset.sev;
      $$(".seg").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      if (state && state.ok !== false) renderFindings(state);
    });
  });

  $$(".seg2[data-code]").forEach((b) => {
    b.addEventListener("click", () => {
      codeFilter = b.dataset.code;
      $$(".seg2[data-code]").forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      if (state && state.ok !== false) renderIdentTable(state);
    });
  });

  $("#copy-report").addEventListener("click", () => copyText(reportText(), $("#report-status")));
  $("#export-txt").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    download("orderline-report.txt", t.report(state).join("\n") + "\n", "text/plain;charset=utf-8");
    $("#report-status").textContent = t.savedTxt;
  });
  $("#export-json").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    const payload = {
      tool: "orderline", version: state.version, ruleDate: state.ruleDate,
      score: state.score, grade: state.grade, band: state.band, axes: state.axes,
      stats: state.stats, findings: state.findings.map((f) => ({ code: f.code, severity: f.severity, rows: f.rows })),
      rows: state.rowScore,
    };
    download("orderline-register.json", JSON.stringify(payload, null, 2) + "\n", "application/json;charset=utf-8");
    $("#report-status").textContent = t.savedJson;
  });
  $("#export-md").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    const md = `# ${EN ? "Appointments register review — Orderline" : "인사·발령 대장 판정 — Orderline"}\n\n` + t.report(state).map((l) => `- ${l}`).join("\n") + "\n";
    download("orderline-report.md", md, "text/markdown;charset=utf-8");
    $("#report-status").textContent = t.savedMd;
  });
  $("#export-csv").addEventListener("click", () => {
    if (!state || state.ok === false) return;
    download("orderline-register.csv", toCsv(state, EN ? "en" : "ko"), "text/csv;charset=utf-8");
    $("#report-status").textContent = t.savedCsv;
  });
  $("#print-report").addEventListener("click", () => window.print());
}

wire();
useSample("bad", false);
