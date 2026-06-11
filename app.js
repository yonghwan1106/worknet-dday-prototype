// 채용통보 공시제 프로토타입 — D-day 알림 · 미통보 원클릭 신고 · 신뢰도 대시보드

// ── 날짜 유틸 ─────────────────────────────────────────────
function parseDate(s) { return s ? new Date(s + 'T00:00:00+09:00') : null; }
function daysBetween(a, b) { return Math.round((b - a) / 86400000); }
function fmt(s) {
  if (!s) return '-';
  const d = parseDate(s);
  return (d.getMonth() + 1) + '/' + d.getDate();
}

// ── 상태 판정 ─────────────────────────────────────────────
// 통보완료(예정일 내) / 통보완료(지연) / 대기 D-n / 예정일 경과 → 신고 가능 / 신고 접수됨
function statusOf(app) {
  const due = parseDate(app.dueDate);
  const dday = daysBetween(TODAY, due); // 양수 = 남음
  if (app.reported) return { key: 'reported', label: '신고 접수', dday };
  if (app.notified) {
    const late = parseDate(app.notifiedDate) > due;
    return late
      ? { key: 'late', label: '통보완료 · 지연', dday }
      : { key: 'done', label: '통보완료 · 예정일 내', dday };
  }
  if (dday >= 0) return { key: 'waiting', label: 'D-' + (dday === 0 ? 'day' : dday), dday };
  return { key: 'overdue', label: '예정일 ' + Math.abs(dday) + '일 경과', dday };
}

const STATUS_STYLE = {
  done:     { color: '#16a34a', bg: '#ecfdf5' },
  late:     { color: '#d97706', bg: '#fffbeb' },
  waiting:  { color: '#1f6fb2', bg: '#eff6ff' },
  overdue:  { color: '#dc2626', bg: '#fef2f2' },
  reported: { color: '#7c3aed', bg: '#f5f3ff' },
};

// ── 탭 전환 ───────────────────────────────────────────────
document.querySelectorAll('.tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('on'));
    document.querySelectorAll('.tab-page').forEach(p => p.classList.remove('show'));
    btn.classList.add('on');
    document.getElementById('page-' + btn.dataset.tab).classList.add('show');
  });
});

// ── ① 내 지원현황 렌더 ────────────────────────────────────
function renderApplications() {
  const wrap = document.getElementById('app-cards');
  wrap.innerHTML = '';
  let alertCount = 0;
  APPLICATIONS.forEach(app => {
    const st = statusOf(app);
    if (st.key === 'overdue' || (st.key === 'waiting' && st.dday <= 1)) alertCount++;
    const sty = STATUS_STYLE[st.key];
    const card = document.createElement('div');
    card.className = 'app-card';
    card.innerHTML = `
      <div class="app-top">
        <div>
          <span class="app-co">${app.company}</span>
          <span class="app-title">${app.title}</span>
          <span class="app-meta">${app.region} · 지원 ${fmt(app.appliedDate)}${app.interviewDate ? ' · 면접 ' + fmt(app.interviewDate) : ' · 서류전형 중'}</span>
        </div>
        <span class="status-chip" style="color:${sty.color};background:${sty.bg};border-color:${sty.color}33">${st.label}</span>
      </div>
      <div class="app-due">
        <span>결과 통보 예정일 <b>${app.dueDate.replaceAll('-', '.')}</b></span>
        ${renderDueAction(app, st)}
      </div>
      <div class="report-flow" id="flow-${app.id}"></div>`;
    wrap.appendChild(card);
    if (app.reported && app.reportStatus) {
      document.getElementById('flow-' + app.id).innerHTML =
        `<div class="flow-done">✓ ${app.reportDate.replaceAll('-', '.')} 신고 접수 — 처리상태: <b>${app.reportStatus}</b> (개별 신고는 비공개, 통계에만 반영)</div>`;
    }
  });
  document.getElementById('alert-count').textContent = alertCount;
}

function renderDueAction(app, st) {
  if (st.key === 'waiting') {
    return `<span class="due-note">예정일 당일까지 자동알림 푸시 (워크넷 앱·문자)</span>`;
  }
  if (st.key === 'overdue') {
    return `<button class="report-btn" onclick="startReport('${app.id}')">아직 결과를 못 받으셨나요? — 미통보 신고</button>`;
  }
  if (st.key === 'done') return `<span class="due-note ok">예정일 내 통보 — 기업 신뢰도 가점 반영</span>`;
  if (st.key === 'late') return `<span class="due-note warn">예정일 이후 통보 — 지연 통계 반영</span>`;
  return '';
}

// ── ② 미통보 원클릭 신고 (자동 대조 시뮬레이션) ───────────
function startReport(id) {
  const app = APPLICATIONS.find(a => a.id === id);
  const flow = document.getElementById('flow-' + id);
  const steps = [
    '① 워크넷 본인 지원이력 조회 — 지원일 ' + fmt(app.appliedDate) + (app.interviewDate ? ' · 면접일 ' + fmt(app.interviewDate) : ''),
    '② 공고 통보예정일(' + fmt(app.dueDate) + ') 경과 사실 자동 대조 — 일치',
    '③ 허위·중복 신고 검증 통과 (본인 이력 한정 · 무서류)',
    '④ 신고 접수 완료 — 기업에 소명·이의 절차 안내 발송',
  ];
  flow.innerHTML = '<div class="flow-box"></div>';
  const box = flow.querySelector('.flow-box');
  let i = 0;
  const tick = () => {
    if (i < steps.length) {
      const line = document.createElement('div');
      line.className = 'flow-step';
      line.textContent = steps[i];
      box.appendChild(line);
      i++;
      setTimeout(tick, 550);
    } else {
      app.reported = true;
      app.reportDate = '2026-06-11';
      app.reportStatus = '접수 완료 · 기업 소명 대기';
      const done = document.createElement('div');
      done.className = 'flow-done';
      done.innerHTML = '✓ 신고가 접수되었습니다. 개별 신고는 비공개이며, 일정 표본 누적 시 기업별 통보 신뢰도 <b>통계에만</b> 반영됩니다.';
      box.appendChild(done);
      renderKpis();
    }
  };
  tick();
}

// ── ③ 신뢰도 대시보드 ─────────────────────────────────────
const GRADE_COLORS = { A: '#16a34a', B: '#1f6fb2', C: '#d97706', D: '#dc2626' };

function renderDashboard() {
  const tbody = document.getElementById('co-rows');
  tbody.innerHTML = '';
  [...COMPANIES].sort((a, b) => b.onTimeRate - a.onTimeRate).forEach(co => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><b>${co.name}</b><span class="co-sub">최근 1년 공고 ${co.postings}건</span></td>
      <td><div class="bar"><i style="width:${co.dueWriteRate}%;background:#1f6fb2"></i></div><span class="bar-val">${co.dueWriteRate}%</span></td>
      <td><div class="bar"><i style="width:${co.onTimeRate}%;background:#18a0a6"></i></div><span class="bar-val">${co.onTimeRate}%</span></td>
      <td class="num">${co.reports}건</td>
      <td><span class="grade-pill" style="background:${GRADE_COLORS[co.grade]}">${co.grade}</span></td>`;
    tbody.appendChild(tr);
  });
}

function renderKpis() {
  document.getElementById('kpi-write').textContent = SYSTEM_KPI.dueWriteRate + '%';
  document.getElementById('kpi-ontime').textContent = SYSTEM_KPI.onTimeRate + '%';
  document.getElementById('kpi-resolve').textContent = SYSTEM_KPI.reportResolveRate + '%';
  const reportedNow = APPLICATIONS.filter(a => a.reported).length;
  document.getElementById('kpi-myreports').textContent = reportedNow + '건';
}

// ── ④ 공고 등록 데모 (기업용) ─────────────────────────────
function initEmployerDemo() {
  const due = document.getElementById('emp-due');
  const preview = document.getElementById('emp-preview');
  const closing = document.getElementById('emp-closing');
  function update() {
    if (!due.value) { preview.innerHTML = '<i>통보예정일을 선택하면 구직자 화면 미리보기가 표시됩니다.</i>'; return; }
    const d = new Date(due.value + 'T00:00:00+09:00');
    const dd = daysBetween(TODAY, d);
    const closeD = closing.value ? new Date(closing.value + 'T00:00:00+09:00') : null;
    let warn = '';
    if (closeD && d <= closeD) {
      warn = '<p class="emp-warn">⚠ 통보예정일이 마감일보다 빠르거나 같습니다 — 등록 시 자동 검증으로 반려됩니다.</p>';
    }
    preview.innerHTML = warn + `
      <div class="preview-card">
        <span class="preview-label">구직자에게 이렇게 표시됩니다</span>
        <p>결과 통보 예정일 <b>${due.value.replaceAll('-', '.')}</b>
        <span class="status-chip" style="color:#1f6fb2;background:#eff6ff;border-color:#1f6fb233">${dd >= 0 ? 'D-' + (dd === 0 ? 'day' : dd) : '경과'}</span></p>
        <p class="preview-sub">예정일 당일까지 D-day 자동알림이 발송되고, 경과 시 '미통보 신고' 버튼이 노출됩니다.</p>
      </div>`;
  }
  due.addEventListener('change', update);
  closing.addEventListener('change', update);
  update();
}

// ── 초기화 ────────────────────────────────────────────────
renderApplications();
renderDashboard();
renderKpis();
initEmployerDemo();
