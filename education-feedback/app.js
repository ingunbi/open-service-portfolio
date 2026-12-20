"use strict";
const KEY = "kmong-demo-education-v1";
const byId = (id) => document.getElementById(id);
const ids = [
  "count",
  "complete",
  "reviewed",
  "average",
  "totalMax",
  "rubricSummary",
  "tableHeader",
  "tableBody",
  "empty",
  "selectedName",
  "reviewStatus",
  "feedbackPanel",
  "noSelection",
  "scoreSummary",
  "feedback",
  "markReviewed",
  "rubricDialog",
  "rubricFields",
  "rubricForm",
  "file",
  "announcement",
];
const el = Object.fromEntries(ids.map((id) => [id, byId(id)]));
let data = load();
let selected = data.learners[0]?.id ?? null;
function uid() {
  return (
    crypto.randomUUID?.() ??
    Date.now() + "-" + Math.random().toString(36).slice(2)
  );
}
function seed() {
  return {
    criteria: [
      {
        label: "이해도",
        max: 30,
        good: "핵심 개념을 잘 이해했습니다.",
        improve: "핵심 개념을 다시 확인해 보세요.",
      },
      {
        label: "문제 해결",
        max: 40,
        good: "해결 절차가 구체적입니다.",
        improve: "해결 절차를 단계별로 설명해 보세요.",
      },
      {
        label: "결과 정리",
        max: 30,
        good: "결과를 명확히 정리했습니다.",
        improve: "결과와 근거를 함께 정리해 보세요.",
      },
    ],
    learners: [
      {
        id: "demo1",
        alias: "학습자 001",
        scores: ["26", "34", "25"],
        feedback:
          "핵심 개념을 잘 이해했습니다. 해결 절차가 구체적입니다. 결과를 명확히 정리했습니다.",
        reviewed: true,
      },
      {
        id: "demo2",
        alias: "학습자 002",
        scores: ["19", "29", "24"],
        feedback: "",
        reviewed: false,
      },
      {
        id: "demo3",
        alias: "학습자 003",
        scores: ["24", "20", "26"],
        feedback: "",
        reviewed: false,
      },
      {
        id: "demo4",
        alias: "학습자 004",
        scores: ["28", "", "23"],
        feedback: "",
        reviewed: false,
      },
    ],
  };
}
function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (
      saved &&
      Array.isArray(saved.criteria) &&
      saved.criteria.length === 3 &&
      saved.criteria.every(
        (c) =>
          typeof c.label === "string" &&
          c.max > 0 &&
          typeof c.good === "string" &&
          typeof c.improve === "string",
      ) &&
      Array.isArray(saved.learners) &&
      saved.learners.length <= 100 &&
      saved.learners.every(
        (l) =>
          typeof l.id === "string" &&
          typeof l.alias === "string" &&
          Array.isArray(l.scores) &&
          l.scores.length === 3 &&
          typeof l.feedback === "string",
      )
    )
      return saved;
  } catch {}
  return seed();
}
function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify(data));
  } catch {
    announce(
      "현재 브라우저에서는 저장할 수 없어 페이지에만 변경 사항을 보관합니다.",
    );
  }
}
function announce(message) {
  el.announcement.textContent = message;
}
function node(tag, value, classes) {
  const elem = document.createElement(tag);
  if (value !== undefined) elem.textContent = value;
  if (classes) elem.className = classes;
  return elem;
}
function number(value, max) {
  if (String(value).trim() === "") return null;
  const num = Number(value);
  return Number.isFinite(num) && num >= 0 && num <= max ? num : null;
}
function total(learner) {
  const values = learner.scores.map((v, i) => number(v, data.criteria[i].max));
  return values.every((v) => v !== null)
    ? values.reduce((sum, v) => sum + v, 0)
    : null;
}
function formatValue(value) {
  return Number.isInteger(value)
    ? String(value)
    : String(Math.round(value * 100) / 100);
}
function updateStats() {
  const totals = data.learners.map(total).filter((v) => v !== null);
  el.count.textContent = data.learners.length + "명";
  el.complete.textContent = totals.length + "명";
  el.reviewed.textContent =
    data.learners.filter(
      (learner) =>
        learner.reviewed && total(learner) !== null && learner.feedback.trim(),
    ).length + "명";
  el.average.textContent = totals.length
    ? (totals.reduce((a, b) => a + b, 0) / totals.length).toFixed(1) + "점"
    : "—";
  el.totalMax.textContent =
    "3개 항목 · 총 " + data.criteria.reduce((sum, c) => sum + c.max, 0) + "점";
}
function renderRubric() {
  el.rubricSummary.replaceChildren();
  for (const c of data.criteria) {
    const item = node("div", undefined, "criterion");
    item.append(node("span", c.label), node("strong", c.max + "점"));
    el.rubricSummary.append(item);
  }
}
function scoreInput(learner, index) {
  const input = document.createElement("input");
  input.type = "number";
  input.min = "0";
  input.max = data.criteria[index].max;
  input.step = "any";
  input.inputMode = "decimal";
  input.value = learner.scores[index];
  input.dataset.index = index;
  input.setAttribute(
    "aria-label",
    learner.alias + " " + data.criteria[index].label + " 점수",
  );
  return input;
}
function refreshRow(row, learner) {
  for (const input of row.querySelectorAll("input[data-index]")) {
    input.classList.toggle(
      "invalid",
      input.value !== "" &&
        number(input.value, data.criteria[Number(input.dataset.index)].max) ===
          null,
    );
  }
  const sum = total(learner);
  row.querySelector(".total-cell").textContent =
    sum === null ? "미완료" : formatValue(sum) + "점";
  const status = row.querySelector(".row-pill");
  status.textContent = learner.reviewed
    ? "검토 완료"
    : sum === null
      ? "점수 확인"
      : "검토 대기";
  status.classList.toggle("good", !!learner.reviewed);
  row.classList.toggle("selected", learner.id === selected);
}
function renderTable() {
  el.tableHeader.replaceChildren();
  for (const title of [
    "학습자 번호",
    ...data.criteria.map((c) => c.label + " / " + c.max),
    "합계",
    "검토",
    "관리",
  ]) {
    const th = node("th", title);
    th.scope = "col";
    el.tableHeader.append(th);
  }
  el.tableBody.replaceChildren();
  el.empty.hidden = data.learners.length > 0;
  for (const learner of data.learners) {
    const tr = node("tr");
    tr.dataset.id = learner.id;
    const alias = node("input");
    alias.type = "text";
    alias.value = learner.alias;
    alias.maxLength = 30;
    alias.className = "alias";
    alias.setAttribute("aria-label", "가상 학습자 번호");
    const aliasCell = node("td");
    aliasCell.append(alias);
    tr.append(aliasCell);
    for (let i = 0; i < data.criteria.length; i++) {
      const td = node("td");
      td.append(scoreInput(learner, i));
      tr.append(td);
    }
    tr.append(node("td", "", "total-cell"));
    const marker = node("td");
    marker.append(node("span", "", "row-pill"));
    tr.append(marker);
    const actions = node("td");
    const choose = node("button", "검토", "select-learner");
    choose.dataset.action = "select";
    choose.setAttribute("aria-label", learner.alias + " 피드백 검토");
    const remove = node("button", "삭제", "remove-learner");
    remove.dataset.action = "remove";
    remove.setAttribute("aria-label", learner.alias + " 삭제");
    actions.append(choose, document.createTextNode(" "), remove);
    tr.append(actions);
    refreshRow(tr, learner);
    el.tableBody.append(tr);
  }
}
function current() {
  return data.learners.find((l) => l.id === selected);
}
function renderFeedback() {
  const learner = current();
  el.feedbackPanel.hidden = !learner;
  el.noSelection.hidden = !!learner;
  el.selectedName.textContent = learner
    ? learner.alias || "가상 학습자"
    : "학습자를 선택하세요.";
  el.reviewStatus.textContent = learner
    ? learner.reviewed
      ? "검토 완료"
      : total(learner) === null
        ? "점수 확인"
        : "검토 대기"
    : "미선택";
  el.scoreSummary.replaceChildren();
  if (!learner) return;
  for (const [index, c] of data.criteria.entries()) {
    const row = node("li");
    const value = number(learner.scores[index], c.max);
    row.append(
      node("span", c.label),
      node(
        "strong",
        value === null ? "확인 필요" : formatValue(value) + " / " + c.max,
      ),
    );
    el.scoreSummary.append(row);
  }
  if (document.activeElement !== el.feedback)
    el.feedback.value = learner.feedback;
  el.markReviewed.checked = learner.reviewed;
  el.markReviewed.disabled =
    total(learner) === null || !learner.feedback.trim();
}
function refreshAll() {
  renderRubric();
  renderTable();
  renderFeedback();
  updateStats();
}
function changeSelection(id) {
  selected = id;
  for (const row of el.tableBody.querySelectorAll("tr"))
    row.classList.toggle("selected", row.dataset.id === id);
  renderFeedback();
}
el.tableBody.addEventListener("input", (event) => {
  const input = event.target;
  if (!(input instanceof HTMLInputElement)) return;
  const row = input.closest("tr");
  const learner = data.learners.find((l) => l.id === row?.dataset.id);
  if (!learner) return;
  if (input.classList.contains("alias")) learner.alias = input.value;
  else if (input.dataset.index !== undefined) {
    learner.scores[Number(input.dataset.index)] = input.value;
    learner.reviewed = false;
  }
  refreshRow(row, learner);
  if (learner.id === selected) renderFeedback();
  updateStats();
  save();
});
el.tableBody.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const id = button.closest("tr").dataset.id;
  if (button.dataset.action === "select") {
    changeSelection(id);
    return;
  }
  if (
    button.dataset.action === "remove" &&
    confirm("선택한 가상 학습자의 평가를 삭제할까요?")
  ) {
    data.learners = data.learners.filter((l) => l.id !== id);
    if (selected === id) selected = data.learners[0]?.id ?? null;
    save();
    refreshAll();
    announce("가상 학습자를 삭제했습니다.");
  }
});
byId("add").addEventListener("click", () => {
  if (data.learners.length >= 100) {
    alert("데모는 최대 100명까지 평가할 수 있습니다.");
    return;
  }
  let next = 1;
  while (
    data.learners.some(
      (l) => l.alias === "학습자 " + String(next).padStart(3, "0"),
    )
  )
    next++;
  const learner = {
    id: uid(),
    alias: "학습자 " + String(next).padStart(3, "0"),
    scores: ["", "", ""],
    feedback: "",
    reviewed: false,
  };
  data.learners.push(learner);
  selected = learner.id;
  save();
  refreshAll();
  el.tableBody.lastElementChild.querySelector("input").focus();
});
function draft(learner) {
  return data.criteria
    .map((criterion, index) =>
      Number(learner.scores[index]) >= criterion.max * 0.7
        ? criterion.good
        : criterion.improve,
    )
    .join(" ");
}
byId("generate").addEventListener("click", () => {
  const learner = current();
  if (!learner) return;
  if (total(learner) === null) {
    alert("빈칸 또는 범위를 벗어난 점수를 확인하세요.");
    return;
  }
  if (
    learner.feedback.trim() &&
    !confirm("기존 피드백 문구를 새 규칙 초안으로 바꿀까요?")
  )
    return;
  learner.feedback = draft(learner);
  learner.reviewed = false;
  save();
  refreshAll();
  announce("규칙에 따른 피드백 초안을 생성했습니다.");
});
byId("generateAll").addEventListener("click", () => {
  let count = 0;
  for (const learner of data.learners) {
    if (total(learner) === null || learner.feedback.trim()) continue;
    learner.feedback = draft(learner);
    learner.reviewed = false;
    count++;
  }
  save();
  refreshAll();
  announce(count + "명의 빈 피드백 초안을 채웠습니다.");
});
el.feedback.addEventListener("input", () => {
  const learner = current();
  if (!learner) return;
  learner.feedback = el.feedback.value;
  learner.reviewed = false;
  renderFeedback();
  const row = Array.from(el.tableBody.rows).find(
    (r) => r.dataset.id === learner.id,
  );
  if (row) refreshRow(row, learner);
  updateStats();
  save();
});
el.markReviewed.addEventListener("change", () => {
  const learner = current();
  if (!learner) return;
  learner.reviewed =
    el.markReviewed.checked &&
    total(learner) !== null &&
    !!learner.feedback.trim();
  save();
  refreshAll();
  announce(
    learner.reviewed
      ? "검토 완료를 저장했습니다."
      : "검토 상태를 해제했습니다.",
  );
});
byId("rubricOpen").addEventListener("click", () => {
  el.rubricFields.replaceChildren();
  for (const c of data.criteria) {
    const group = node("div", undefined, "rubric-field");
    for (const [key, title] of [
      ["label", "항목 이름"],
      ["max", "만점"],
      ["good", "70% 이상 긍정 문구"],
      ["improve", "70% 미만 보완 문구"],
    ]) {
      const label = node(
        "label",
        title + (key === "max" ? " (점)" : ""),
        ["good", "improve"].includes(key) ? "wide" : "",
      );
      const input = document.createElement("input");
      input.type = key === "max" ? "number" : "text";
      input.value = c[key];
      input.required = true;
      input.dataset.key = key;
      if (key === "max") {
        input.min = 1;
        input.max = 100;
      } else input.maxLength = key === "label" ? 35 : 150;
      label.append(input);
      group.append(label);
    }
    el.rubricFields.append(group);
  }
  el.rubricDialog.showModal();
});
for (const id of ["rubricClose", "rubricDismiss"])
  byId(id).addEventListener("click", () => el.rubricDialog.close());
el.rubricForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const next = Array.from(el.rubricFields.children).map((group) =>
    Object.fromEntries(
      Array.from(group.querySelectorAll("input")).map((input) => [
        input.dataset.key,
        input.dataset.key === "max" ? Number(input.value) : input.value.trim(),
      ]),
    ),
  );
  if (
    next.some((c) => !c.label || !c.good || !c.improve) ||
    new Set(next.map((c) => c.label)).size !== next.length
  ) {
    alert("서로 다른 항목 이름과 두 피드백 문구를 입력하세요.");
    return;
  }
  data.criteria = next;
  for (const learner of data.learners) learner.reviewed = false;
  save();
  el.rubricDialog.close();
  refreshAll();
  announce("기준을 저장했습니다. 기존 피드백은 다시 검토하세요.");
});
function download(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function csvCell(value) {
  let safe = String(value ?? "");
  if (/^[=+\-@\t\r]/.test(safe)) safe = "'" + safe;
  return '"' + safe.replaceAll('"', '""') + '"';
}
byId("sample").addEventListener("click", () => {
  const rows = [
    ["가상번호", ...data.criteria.map((c) => c.label)],
    ["학습자 001", "", "", ""],
  ];
  download(
    new Blob(
      ["\uFEFF", rows.map((row) => row.map(csvCell).join(",")).join("\r\n")],
      { type: "text/csv;charset=utf-8" },
    ),
    "평가표-예제.csv",
  );
});
function parseCsv(text) {
  const rows = [];
  let row = [],
    field = "",
    quoted = false;
  const content = text.replace(/^\uFEFF/, "");
  for (let i = 0; i < content.length; i++) {
    const char = content[i];
    if (char === '"') {
      if (quoted && content[i + 1] === '"') {
        field += '"';
        i++;
      } else quoted = !quoted;
    } else if (!quoted && char === ",") {
      row.push(field);
      field = "";
    } else if (!quoted && (char === "\n" || char === "\r")) {
      if (char === "\r" && content[i + 1] === "\n") i++;
      row.push(field);
      rows.push(row);
      row = [];
      field = "";
    } else field += char;
  }
  if (quoted) throw Error("따옴표가 닫히지 않은 CSV입니다.");
  if (field || row.length) {
    row.push(field);
    rows.push(row);
  }
  return rows.filter((row) => row.some((value) => value.trim()));
}
byId("import").addEventListener("click", () => el.file.click());
el.file.addEventListener("change", async () => {
  const file = el.file.files[0];
  el.file.value = "";
  if (!file) return;
  try {
    if (file.size > 500000)
      throw Error("500KB 이내의 가상 예제 CSV 파일을 사용하세요.");
    const rows = parseCsv(await file.text());
    const expected = ["가상번호", ...data.criteria.map((c) => c.label)];
    const header = rows.shift();
    if (
      !header ||
      header.length !== 4 ||
      header.some((v, i) => v.trim() !== expected[i])
    )
      throw Error("예제 양식과 열 이름이 일치해야 합니다.");
    if (
      rows.length > 100 ||
      !rows.length ||
      rows.some(
        (row) =>
          row.length !== 4 || !row[0].trim() || row[0].trim().length > 30,
      )
    )
      throw Error("1~100개의 가상번호와 3개의 점수 열이 필요합니다.");
    if (!confirm("현재 평가표를 가져온 가상 자료로 교체할까요?")) return;
    data.learners = rows.map((row) => ({
      id: uid(),
      alias: row[0].trim(),
      scores: row.slice(1).map((value) => value.trim()),
      feedback: "",
      reviewed: false,
    }));
    selected = data.learners[0].id;
    save();
    refreshAll();
    announce(rows.length + "명의 가상 평가표를 불러왔습니다.");
  } catch (error) {
    alert(error.message);
  }
});
byId("export").addEventListener("click", () => {
  const rows = [
    [
      "가상 학습자 번호",
      ...data.criteria.map((c) => c.label + " (만점 " + c.max + ")"),
      "합계",
      "검토 상태",
      "피드백",
    ],
    ...data.learners.map((l) => [
      l.alias,
      ...l.scores.map(
        (v, i) =>
          number(v, data.criteria[i].max) ?? (v.trim() ? "범위 확인" : ""),
      ),
      total(l) ?? "미완료",
      l.reviewed ? "검토 완료" : total(l) === null ? "점수 확인" : "검토 대기",
      l.feedback,
    ]),
  ];
  download(DemoWorkbook.exportRows(rows), "가상-교육-평가-결과.xlsx");
  announce("평가 결과 엑셀 파일 내보내기를 시작했습니다.");
});
byId("reset").addEventListener("click", () => {
  if (!confirm("현재 데모 평가를 예제 자료로 초기화할까요?")) return;
  data = seed();
  selected = data.learners[0].id;
  save();
  refreshAll();
  announce("가상 예제 자료로 초기화했습니다.");
});
refreshAll();
