"use strict";
const $ = (id) => document.getElementById(id);
const stateKey = "inquiry-router-demo-v1";
let rows = Inquiry.seed();
try {
  const saved = JSON.parse(localStorage.getItem(stateKey));
  if (
    Array.isArray(saved) &&
    saved.every(
      (row) =>
        Number.isInteger(row.id) &&
        typeof row.subject === "string" &&
        typeof row.message === "string" &&
        ["견적", "예약", "기타"].includes(row.kind) &&
        typeof row.created === "string" &&
        typeof row.read === "boolean" &&
        typeof row.sent === "boolean",
    )
  )
    rows = saved;
} catch {
  /* Local storage is optional for this demo. */
}
function save() {
  try {
    localStorage.setItem(stateKey, JSON.stringify(rows));
  } catch {}
}
function element(tag, text, cls) {
  const node = document.createElement(tag);
  node.textContent = text;
  if (cls) node.className = cls;
  return node;
}
function displayTime(value) {
  return new Date(value).toLocaleString("ko-KR", {
    dateStyle: "short",
    timeStyle: "short",
  });
}
function markStatus(target, message, error = false) {
  $(target).textContent = message;
  $(target).className = "status" + (error ? " error" : "");
}
function render() {
  for (const [key, value] of Object.entries(Inquiry.stats(rows)))
    $(key).textContent = value;
  const visible = rows
    .filter(
      (row) => $("filter").value === "전체" || $("filter").value === row.kind,
    )
    .slice()
    .reverse();
  $("rows").replaceChildren();
  $("empty").hidden = visible.length > 0;
  visible.forEach((row) => {
    const tr = document.createElement("tr");
    tr.append(element("td", `IN-${String(row.id).padStart(3, "0")}`));
    const subject = document.createElement("td");
    subject.append(
      element("strong", row.subject),
      element("small", displayTime(row.created)),
    );
    const detail = document.createElement("details");
    detail.append(element("summary", "내용 보기"), element("p", row.message));
    subject.append(detail);
    tr.append(subject);
    const type = document.createElement("td");
    type.append(element("span", row.kind, "tag " + row.kind));
    tr.append(type);
    const td = document.createElement("td");
    const btn = element("button", row.read ? "확인됨" : "확인하기", "outline");
    btn.type = "button";
    btn.disabled = row.read;
    btn.addEventListener("click", () => {
      row.read = true;
      save();
      render();
    });
    td.append(btn);
    tr.append(td);
    $("rows").append(tr);
  });
  $("alerts").replaceChildren();
  rows
    .slice()
    .reverse()
    .forEach((row) => {
      const item = document.createElement("article");
      item.className = "alert-item";
      const content = document.createElement("div");
      content.append(
        element("strong", `${row.kind} 문의 · ${row.subject}`),
        element(
          "small",
          `가상 담당자 · 접수 번호 IN-${String(row.id).padStart(3, "0")}`,
        ),
      );
      item.append(
        content,
        element(
          "span",
          row.sent ? "처리 완료(모의)" : "처리 대기",
          "queue" + (row.sent ? " sent" : ""),
        ),
      );
      $("alerts").append(item);
    });
  $("send").disabled = !rows.some((row) => !row.sent);
}
$("form").addEventListener("submit", (event) => {
  event.preventDefault();
  try {
    const record = Inquiry.create(
      {
        kind: $("kind").value,
        subject: $("subject").value,
        message: $("message").value,
      },
      Math.max(0, ...rows.map((row) => row.id)) + 1,
    );
    rows.push(record);
    save();
    event.target.reset();
    $("filter").value = "전체";
    render();
    markStatus(
      "form-status",
      `${record.kind} 유형으로 접수하고 가상 알림을 만들었습니다.`,
    );
  } catch (error) {
    markStatus("form-status", error.message, true);
  }
});
$("filter").addEventListener("change", render);
$("send").addEventListener("click", () => {
  const count = rows.filter((row) => !row.sent).length;
  rows.forEach((row) => {
    row.sent = true;
  });
  save();
  render();
  markStatus("alert-status", `${count}개 알림을 로컬에서 처리했습니다.`);
});
$("csv").addEventListener("click", () => {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(
    new Blob([Inquiry.csv(rows)], { type: "text/csv;charset=utf-8" }),
  );
  link.download = "inquiries.csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 500);
});
$("reset").addEventListener("click", () => {
  if (!confirm("현재 로컬 예시 데이터를 초기 상태로 복원할까요?")) return;
  rows = Inquiry.seed();
  save();
  $("filter").value = "전체";
  markStatus("form-status", "");
  markStatus("alert-status", "");
  render();
});
render();
