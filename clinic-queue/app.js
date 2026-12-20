"use strict";
const STORAGE_KEY = "kmong-demo-clinic-v1";
const statuses = ["예약", "접수", "대기", "완료", "취소"];
const statusClasses = {
  예약: "scheduled",
  접수: "received",
  대기: "waiting",
  완료: "completed",
  취소: "cancelled",
};
const elements = Object.fromEntries(
  [
    "date",
    "statusFilter",
    "search",
    "dayLabel",
    "total",
    "scheduled",
    "waiting",
    "completed",
    "records",
    "empty",
    "queue",
    "queueCount",
    "editor",
    "editorForm",
    "dialogTitle",
    "announcement",
  ].map((id) => [id, document.getElementById(id)]),
);
let editing = null;
let records = loadRecords();
elements.date.value = dateKey(new Date());

function dateKey(date) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}
function shifted(date, days) {
  const next = new Date(date + "T12:00:00");
  next.setDate(next.getDate() + days);
  return dateKey(next);
}
function makeSamples() {
  const today = dateKey(new Date());
  const now = Date.now();
  return [
    ["09:00", "방문 001", "초진 예약", "완료", now - 300000],
    ["09:30", "방문 002", "재진 예약", "대기", now - 240000],
    ["10:00", "방문 003", "상담 예약", "접수", now - 180000],
    ["10:30", "방문 004", "재진 예약", "예약", null],
    ["11:00", "방문 005", "초진 예약", "예약", null],
    ["14:00", "방문 006", "상담 예약", "취소", null],
  ].map(([time, visitor, kind, status, receivedAt], i) => ({
    id: "sample-" + i,
    date: today,
    time,
    visitor,
    kind,
    status,
    receivedAt,
  }));
}
function loadRecords() {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (data) {
      const parsed = JSON.parse(data);
      if (
        Array.isArray(parsed) &&
        parsed.every(
          (item) =>
            item &&
            typeof item.id === "string" &&
            typeof item.date === "string" &&
            typeof item.visitor === "string" &&
            statuses.includes(item.status),
        )
      )
        return parsed;
    }
  } catch {
    /* Restricted storage: demo still works within this page. */
  }
  return makeSamples();
}
function save() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
  } catch {
    notify("현재 브라우저에 저장할 수 없어 이 화면에만 정보를 유지합니다.");
  }
}
function notify(message) {
  elements.announcement.textContent = message;
}
function node(tag, text, css) {
  const element = document.createElement(tag);
  if (text !== undefined) element.textContent = text;
  if (css) element.className = css;
  return element;
}
function badge(status) {
  return node("span", status, "status status-" + statusClasses[status]);
}
function action(label, id, type, css = "") {
  const button = node("button", label, "action " + css);
  button.type = "button";
  button.dataset.id = id;
  button.dataset.action = type;
  return button;
}
function dayRecords() {
  return records
    .filter((item) => item.date === elements.date.value)
    .sort(
      (a, b) =>
        a.time.localeCompare(b.time) ||
        a.visitor.localeCompare(b.visitor, "ko"),
    );
}
function render() {
  const day = dayRecords();
  const active = day.filter((item) => item.status !== "취소");
  elements.dayLabel.textContent = elements.date.value
    ? new Intl.DateTimeFormat("ko-KR", { dateStyle: "full" }).format(
        new Date(elements.date.value + "T12:00:00"),
      )
    : "";
  elements.total.textContent = active.length;
  elements.scheduled.textContent = day.filter(
    (item) => item.status === "예약",
  ).length;
  elements.waiting.textContent = day.filter((item) =>
    ["접수", "대기"].includes(item.status),
  ).length;
  elements.completed.textContent = day.filter(
    (item) => item.status === "완료",
  ).length;
  const query = elements.search.value.trim().toLocaleLowerCase("ko");
  const rows = day.filter(
    (item) =>
      (!elements.statusFilter.value ||
        item.status === elements.statusFilter.value) &&
      (!query || item.visitor.toLocaleLowerCase("ko").includes(query)),
  );
  elements.records.replaceChildren();
  elements.empty.hidden = rows.length > 0;
  for (const record of rows) {
    const tr = node("tr");
    tr.append(
      node("td", record.time, "time"),
      node("td", record.visitor, "name"),
      node("td", record.kind),
    );
    const statusCell = node("td");
    statusCell.append(badge(record.status));
    tr.append(statusCell);
    const actionCell = node("td");
    const actions = node("div", undefined, "actions");
    const transitions = {
      예약: ["접수하기", "receive"],
      접수: ["대기 전환", "wait"],
      대기: ["완료 처리", "finish"],
    };
    if (transitions[record.status])
      actions.append(
        action(
          transitions[record.status][0],
          record.id,
          transitions[record.status][1],
        ),
      );
    if (record.status === "예약") {
      actions.append(
        action("수정", record.id, "edit", "secondary"),
        action("취소", record.id, "cancel", "danger"),
      );
    }
    if (["접수", "대기"].includes(record.status)) {
      actions.append(action("취소", record.id, "cancel", "danger"));
    }
    if (["완료", "취소"].includes(record.status)) {
      actions.append(node("span", "처리 완료", "muted"));
    }
    actionCell.append(actions);
    tr.append(actionCell);
    elements.records.append(tr);
  }
  const queue = day
    .filter((item) => ["접수", "대기"].includes(item.status))
    .sort((a, b) => (a.receivedAt || 0) - (b.receivedAt || 0));
  elements.queueCount.textContent = queue.length + "건";
  elements.queue.replaceChildren();
  for (const [index, record] of queue.entries()) {
    const card = node("div", undefined, "queue-item");
    const detail = node("div");
    detail.append(
      node("strong", record.visitor),
      node("small", record.time + " · " + record.kind),
    );
    card.append(
      node("span", String(index + 1).padStart(2, "0") + "번", "queue-index"),
      detail,
      badge(record.status),
    );
    elements.queue.append(card);
  }
  if (!queue.length)
    elements.queue.append(node("p", "대기 중인 접수가 없습니다.", "muted"));
}
function openEditor(record) {
  editing = record?.id ?? null;
  elements.dialogTitle.textContent = editing ? "예약 변경" : "새 예약";
  elements.editorForm.elements.date.value =
    record?.date ?? elements.date.value ?? dateKey(new Date());
  elements.editorForm.elements.time.value = record?.time ?? "10:00";
  elements.editorForm.elements.visitor.value = record?.visitor ?? "";
  elements.editorForm.elements.kind.value = record?.kind ?? "초진 예약";
  elements.editor.showModal();
  elements.editorForm.elements.visitor.focus();
}
function transition(id, type) {
  const record = records.find((item) => item.id === id);
  if (!record) return;
  if (type === "edit" && record.status === "예약") {
    openEditor(record);
    return;
  }
  const permitted = {
    receive: ["예약", "접수"],
    wait: ["접수", "대기"],
    finish: ["대기", "완료"],
  };
  if (type === "cancel" && ["예약", "접수", "대기"].includes(record.status)) {
    record.status = "취소";
  } else if (permitted[type]?.[0] === record.status) {
    record.status = permitted[type][1];
    if (type === "receive") record.receivedAt = Date.now();
  } else return;
  save();
  render();
  notify(record.visitor + " · " + record.status + " 상태를 저장했습니다.");
}
elements.records.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (button) transition(button.dataset.id, button.dataset.action);
});
document
  .getElementById("create")
  .addEventListener("click", () => openEditor(null));
for (const id of ["closeDialog", "dismiss"])
  document
    .getElementById(id)
    .addEventListener("click", () => elements.editor.close());
elements.editorForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const form = elements.editorForm.elements;
  const visitor = form.visitor.value.trim();
  if (!visitor) {
    form.visitor.focus();
    return;
  }
  const values = {
    date: form.date.value,
    time: form.time.value,
    visitor,
    kind: form.kind.value,
  };
  if (editing) {
    const record = records.find((item) => item.id === editing);
    if (!record || record.status !== "예약") return;
    Object.assign(record, values);
  } else
    records.push({
      id:
        crypto.randomUUID?.() ??
        "record-" + Date.now() + "-" + Math.random().toString(36).slice(2),
      ...values,
      status: "예약",
      receivedAt: null,
    });
  elements.date.value = values.date;
  elements.statusFilter.value = "";
  elements.search.value = "";
  save();
  elements.editor.close();
  render();
  notify(visitor + " 예약을 저장했습니다.");
});
for (const id of ["date", "statusFilter"])
  elements[id].addEventListener("change", render);
elements.search.addEventListener("input", render);
document.getElementById("prev").addEventListener("click", () => {
  elements.date.value = shifted(elements.date.value || dateKey(new Date()), -1);
  render();
});
document.getElementById("next").addEventListener("click", () => {
  elements.date.value = shifted(elements.date.value || dateKey(new Date()), 1);
  render();
});
document.getElementById("today").addEventListener("click", () => {
  elements.date.value = dateKey(new Date());
  render();
});
function csvCell(value) {
  let safe = String(value ?? "");
  if (/^[=+\-@\t\r]/.test(safe)) safe = "'" + safe;
  return '"' + safe.replaceAll('"', '""') + '"';
}
document.getElementById("export").addEventListener("click", () => {
  const rows = [
    ["날짜", "시간", "가상 방문자", "예약 유형", "상태"],
    ...dayRecords().map(({ date, time, visitor, kind, status }) => [
      date,
      time,
      visitor,
      kind,
      status,
    ]),
  ];
  const url = URL.createObjectURL(
    new Blob(
      ["\uFEFF", rows.map((row) => row.map(csvCell).join(",")).join("\r\n")],
      { type: "text/csv;charset=utf-8" },
    ),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = "clinic-" + elements.date.value + ".csv";
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  notify("선택한 날짜의 CSV 내보내기를 시작했습니다.");
});
document.getElementById("reset").addEventListener("click", () => {
  if (!confirm("이 브라우저의 데모 예약을 예제 자료로 바꾸시겠습니까?")) return;
  records = makeSamples();
  elements.date.value = dateKey(new Date());
  elements.statusFilter.value = "";
  elements.search.value = "";
  save();
  render();
  notify("가상 예제 자료로 초기화했습니다.");
});
render();
