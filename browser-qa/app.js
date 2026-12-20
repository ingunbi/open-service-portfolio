const storageKey = 'qa-support-tickets-v1';
const seed = [
  { id: 'T-001', subject: '주문 목록 확인 요청', type: '업무 문의', status: 'open' },
  { id: 'T-002', subject: '파일 다운로드 확인', type: '기술 지원', status: 'done' },
  { id: 'T-003', subject: '다음 배포 일정 문의', type: '업무 문의', status: 'open' },
];
const form = document.querySelector('#ticket-form');
const subject = document.querySelector('#subject');
const type = document.querySelector('#type');
const error = document.querySelector('#form-error');
const filter = document.querySelector('#filter');
const list = document.querySelector('#ticket-list');
let tickets = loadTickets();

function loadTickets() {
  try {
    const saved = localStorage.getItem(storageKey);
    return saved === null ? structuredClone(seed) : JSON.parse(saved);
  } catch {
    return structuredClone(seed);
  }
}
function saveTickets() {
  localStorage.setItem(storageKey, JSON.stringify(tickets));
}
function element(tag, text, className) {
  const node = document.createElement(tag);
  node.textContent = text;
  if (className) node.className = className;
  return node;
}
function render() {
  const openCount = tickets.filter(item => item.status === 'open').length;
  document.querySelector('#total-count').textContent = tickets.length;
  document.querySelector('#open-count').textContent = openCount;
  document.querySelector('#done-count').textContent = tickets.length - openCount;
  list.replaceChildren();
  const visible = tickets.filter(item => filter.value === 'all' || item.status === filter.value);
  document.querySelector('#empty').hidden = visible.length !== 0;
  for (const item of visible) {
    const row = element('article', '', 'ticket-row');
    row.dataset.ticketId = item.id;
    row.setAttribute('aria-label', item.subject);
    const details = element('div', '');
    details.append(element('h3', item.subject), element('p', `${item.type} · ${item.id}`));
    const actions = element('div', '', 'actions');
    actions.append(element('span', item.status === 'open' ? '대기' : '완료', `status ${item.status}`));
    const toggle = element('button', item.status === 'open' ? '완료 처리' : '다시 열기');
    toggle.type = 'button';
    toggle.addEventListener('click', () => {
      item.status = item.status === 'open' ? 'done' : 'open';
      saveTickets();
      render();
    });
    const remove = element('button', '삭제', 'delete');
    remove.type = 'button';
    remove.addEventListener('click', () => {
      tickets = tickets.filter(ticket => ticket.id !== item.id);
      saveTickets();
      render();
    });
    actions.append(toggle, remove);
    row.append(details, actions);
    list.append(row);
  }
}
form.addEventListener('submit', event => {
  event.preventDefault();
  const value = subject.value.trim();
  if (!value) {
    error.textContent = '문의 제목을 입력해 주세요.';
    subject.focus();
    return;
  }
  tickets.push({ id: crypto.randomUUID().slice(0, 8), subject: value, type: type.value, status: 'open' });
  saveTickets();
  filter.value = 'all';
  form.reset();
  error.textContent = '';
  render();
});
filter.addEventListener('change', render);
render();
