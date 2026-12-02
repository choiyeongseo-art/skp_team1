'use strict';
(() => {
  const panel = document.querySelector('#ga4-panel');
  const filters = document.querySelector('#filters');
  if (!panel || !filters) return;
  const el = selector => panel.querySelector(selector);
  const escape = value => String(value ?? '—').replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[char]));
  const number = value => Number(value || 0).toLocaleString('ko-KR');
  const errors = {
    access_denied: 'GA4 조회 권한 또는 Google Analytics Data API 활성화를 확인해 주세요.',
    authentication_failed: 'GA4 인증 정보가 만료되었거나 유효하지 않습니다.',
    invalid_credentials: '서버의 GA4 서비스 계정 파일을 확인해 주세요.',
    quota_exceeded: 'GA4 조회 한도에 도달했습니다. 잠시 후 다시 조회해 주세요.',
    invalid_filters: '기간과 필터를 확인해 주세요.',
    report_unavailable: 'GA4 보고서를 조회하지 못했습니다.'
  };
  function table(selector, headers, rows, empty = '선택 조건에서 수신된 데이터가 없습니다.') {
    el(selector).innerHTML = '<table><thead><tr>' + headers.map(h => '<th>' + escape(h) + '</th>').join('') +
      '</tr></thead><tbody>' + (rows.length ? rows.map(row => '<tr>' + row.map(value => '<td>' + escape(value) + '</td>').join('') + '</tr>').join('') :
      '<tr><td colspan="' + headers.length + '" class="empty">' + escape(empty) + '</td></tr>') + '</tbody></table>';
  }
  const identity = row => JSON.stringify([
    row.sessionSource, row.sessionMedium, row.sessionCampaignName, row.sessionManualAdContent, row.country
  ]);
  function render(data) {
    el('#ga4-results').hidden = true;
    if (data.status === 'not_configured') {
      el('#ga4-state').textContent = 'GA4 조회 인증 연결 필요';
      el('#ga4-message').textContent = '수집 ID는 연결됐습니다. 보고서를 가져오려면 서버에 조회용 서비스 계정 키를 등록하고 BUSANDROP 속성에 뷰어 권한을 부여해 주세요. 속성 ID 564404386.';
      return;
    }
    if (data.status === 'production_only') {
      el('#ga4-state').textContent = '운영 데이터에서 조회 가능';
      el('#ga4-message').textContent = '상단 환경 필터에서 운영 데이터를 선택해 주세요.';
      return;
    }
    if (data.status !== 'ok') {
      el('#ga4-state').textContent = 'GA4 조회 확인 필요';
      el('#ga4-message').textContent = errors[data.error] || 'GA4 서버 연결을 확인해 주세요.';
      return;
    }
    el('#ga4-results').hidden = false;
    el('#ga4-state').textContent = 'GA4 조회 연결됨';
    el('#ga4-message').textContent = '조회 ' + new Date(data.fetchedAt).toLocaleString('ko-KR') +
      ' · GA4 속성 시간대 기준 · 일반 보고서에는 처리 지연이 있습니다.';
    const actionRows = data.actions.rows || [];
    const grouped = new Map();
    for (const row of actionRows) {
      const key = identity(row), group = grouped.get(key) || { ...row, counts: {} };
      group.counts[row.eventName] = (group.counts[row.eventName] || 0) + row.eventCount;
      grouped.set(key, group);
    }
    for (const row of data.acquisition.rows || []) {
      const key = identity(row);
      grouped.set(key, { ...grouped.get(key), ...row, counts: grouped.get(key)?.counts || {} });
    }
    const rows = [...grouped.values()].sort((a, b) => (b.sessions || 0) - (a.sessions || 0));
    table('#ga4-channels',
      ['플랫폼', '매체', '계정·영상', '캠페인', '국가', '세션', '이벤트 조회', '이벤트 저장', '플랜 저장', '계정 동기화'],
      rows.map(row => [row.sessionSource, row.sessionMedium, row.sessionManualAdContent, row.sessionCampaignName, row.country,
        row.sessions === undefined ? '—' : number(row.sessions),
        ...['event_detail_viewed', 'event_like_added', 'plan_saved', 'plan_cloud_synced'].map(name => data.actions.status === 'ok' ? number(row.counts[name]) : '—')
      ]),
      data.acquisition.status === 'error' ? errors[data.acquisition.error] : undefined);
    const stepName = {
      plan_view_dates: '일정', plan_view_events: '이벤트 선택', plan_view_sights: '관광지',
      plan_view_food: '맛집', plan_view_review: '플랜 확인', plan_step_skipped: '건너뛰기',
      plan_saved: '플랜 저장', plan_cloud_synced: '계정 동기화'
    };
    table('#ga4-actions', ['행동', '발생 횟수'], Object.entries(stepName).map(([name, label]) => [
      label, data.actions.status === 'ok' ? number(actionRows.filter(row => row.eventName === name).reduce((n, row) => n + row.eventCount, 0)) : '—'
    ]));
    const funnelRows = data.funnel.rows || [];
    table('#ga4-funnel', ['단계', '국가', '활성 사용자', '다음 단계 완료율', '이탈 사용자', '이탈률'],
      funnelRows.map(row => [
        row.funnelStepName, row.country === 'RESERVED_TOTAL' ? '전체' : row.country,
        number(row.activeUsers),
        /플랜 저장$/.test(row.funnelStepName) || row.funnelStepCompletionRate === undefined ? '—' : (row.funnelStepCompletionRate * 100).toFixed(1) + '%',
        /플랜 저장$/.test(row.funnelStepName) ? '—' : number(row.funnelStepAbandonments),
        /플랜 저장$/.test(row.funnelStepName) || row.funnelStepAbandonmentRate === undefined ? '—' : (row.funnelStepAbandonmentRate * 100).toFixed(1) + '%'
      ]), data.funnel.status === 'error' ? errors[data.funnel.error] || '퍼널 보고서 조회를 확인해 주세요.' : undefined);
    const reports = [data.acquisition, data.actions];
    const flags = [];
    if (reports.some(r => r.status === 'error')) flags.push('일부 보고서 조회 실패');
    if (reports.some(r => r.truncated)) flags.push('조회 행 제한으로 일부만 표시');
    if (reports.some(r => r.metadata?.some(m => m.subjectToThresholding))) flags.push('GA4 개인정보 보호 임계값 적용');
    if (reports.some(r => r.metadata?.some(m => m.dataLossFromOtherRow))) flags.push('GA4 기타 행에 포함된 데이터 있음');
    if (data.funnel.metadata?.samplingMetadatas?.length) flags.push('퍼널 표본 집계 적용');
    el('#ga4-quality').textContent = flags.join(' · ');
  }
  let request = 0;
  async function load(refresh = false) {
    const current = ++request;
    el('#ga4-state').textContent = 'GA4 조회 중';
    el('#ga4-results').hidden = true;
    const query = new URLSearchParams(new FormData(filters));
    for (const input of panel.querySelectorAll('[data-ga4-filter]')) query.set(input.name, input.value.trim());
    if (refresh) query.set('refresh', '1');
    try {
      const response = await fetch('/api/local-admin/ga4?' + query, { cache: 'no-store' });
      const data = await response.json();
      if (current === request) render(data);
    } catch {
      if (current === request) render({ status: 'error', error: 'report_unavailable' });
    }
  }
  el('#ga4-apply').addEventListener('click', () => load());
  filters.addEventListener('submit', () => load());
  document.querySelector('#refresh').addEventListener('click', () => load(true));
  document.querySelectorAll('[data-days]').forEach(button => button.addEventListener('click', () => queueMicrotask(() => load())));
  load();
})();
