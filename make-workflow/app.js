"use strict";
const $ = (id) => document.getElementById(id);
const key = "make-workflow-demo-v1";
let state = MakeDemo.sample();
try {
  const stored = JSON.parse(localStorage.getItem(key));
  if (
    stored &&
    Array.isArray(stored.tasks) &&
    Array.isArray(stored.results) &&
    Array.isArray(stored.history) &&
    stored.mapping
  ) {
    MakeDemo.validateMapping(stored.mapping);
    if (
      stored.tasks.every(
        (task) =>
          Number.isInteger(task.id) &&
          typeof task.done === "boolean" &&
          MakeDemo.makeTask(task, task.id),
      ) &&
      stored.results.every((row) =>
        MakeDemo.columns.every((col) => typeof row[col] === "string"),
      ) &&
      stored.history.every(
        (log) => typeof log.name === "string" && typeof log.time === "string",
      )
    )
      state = stored;
  }
} catch {
  /* storage is optional */
}
function save() {
  try {
    localStorage.setItem(key, JSON.stringify(state));
  } catch {}
}
function element(tag, text, cls) {
  const node = document.createElement(tag);
  node.textContent = text;
  if (cls) node.className = cls;
  return node;
}
function feedback(id, message, error = false) {
  $(id).textContent = message;
  $(id).className = "feedback" + (error ? " error" : "");
}
function renderMapping() {
  $("mapping").replaceChildren();
  MakeDemo.columns.forEach((col, index) => {
    const row = document.createElement("div");
    row.className = "mapping-row";
    const label = element("label", col);
    label.htmlFor = `map-${index}`;
    const input = document.createElement("select");
    input.id = `map-${index}`;
    for (const [value, text] of [
      ["", "미연결"],
      ...Object.entries(MakeDemo.fields),
    ]) {
      const option = element("option", text);
      option.value = value;
      input.append(option);
    }
    input.value = state.mapping[col];
    input.disabled = col === "업무명";
    input.addEventListener("change", () => {
      const candidate = { ...state.mapping, [col]: input.value };
      try {
        MakeDemo.validateMapping(candidate);
        state.mapping = candidate;
        save();
        feedback("run-feedback", "항목 연결이 변경되었습니다.");
      } catch (error) {
        input.value = state.mapping[col];
        feedback("run-feedback", error.message, true);
      }
    });
    row.append(label, element("span", "←"), input);
    $("mapping").append(row);
  });
}
function render() {
  $("waiting").textContent =
    `${state.tasks.filter((task) => !task.done).length}건 대기`;
  $("written").textContent = `${state.results.length}행 기록`;
  $("queue").replaceChildren();
  state.tasks.forEach((task) => {
    const row = document.createElement("article");
    row.className = "queue-item";
    const description = document.createElement("div");
    description.append(
      element("strong", task.name),
      element("small", `${task.status} · ${task.due} · ${task.priority}`),
    );
    row.append(
      description,
      element(
        "span",
        task.done ? "실행 완료" : "대기",
        task.done ? "done" : "",
      ),
    );
    $("queue").append(row);
  });
  $("run").disabled = !state.tasks.some((task) => !task.done);
  $("results").replaceChildren();
  state.results.forEach((result) => {
    const row = document.createElement("tr");
    MakeDemo.columns.forEach((col) =>
      row.append(element("td", result[col] || "—")),
    );
    $("results").append(row);
  });
  $("no-results").hidden = state.results.length > 0;
  $("download-csv").disabled = state.results.length === 0;
  $("history").replaceChildren();
  if (state.history.length === 0)
    $("history").append(element("p", "아직 실행된 업무가 없습니다.", "sub"));
  state.history
    .slice()
    .reverse()
    .forEach((log) => {
      const row = document.createElement("article");
      row.className = "history-item";
      row.append(
        element("b", "성공(모의)"),
        element(
          "span",
          `${log.name} · ${new Date(log.time).toLocaleString("ko-KR")}`,
        ),
      );
      $("history").append(row);
    });
}
function download(filename, text, mime) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([text], { type: mime }));
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 500);
}
$("task-form").addEventListener("submit", (event) => {
  event.preventDefault();
  try {
    const task = MakeDemo.makeTask(
      {
        name: $("name").value,
        status: $("task-status").value,
        due: $("due").value,
        priority: $("priority").value,
      },
      Math.max(0, ...state.tasks.map((item) => item.id)) + 1,
    );
    state.tasks.push(task);
    save();
    event.target.reset();
    render();
    feedback("task-feedback", "신규 업무를 대기열에 추가했습니다.");
  } catch (error) {
    feedback("task-feedback", error.message, true);
  }
});
$("run").addEventListener("click", () => {
  try {
    const output = MakeDemo.runNext(state);
    save();
    render();
    feedback(
      "run-feedback",
      `“${output["업무명"]}” 항목을 시트에 1행 추가했습니다.`,
    );
  } catch (error) {
    feedback("run-feedback", error.message, true);
  }
});
$("download-csv").addEventListener("click", () =>
  download(
    "workflow-rows.csv",
    MakeDemo.csv(state.results),
    "text/csv;charset=utf-8",
  ),
);
$("download-mapping").addEventListener("click", () =>
  download(
    "workflow-mapping.json",
    JSON.stringify(MakeDemo.specification(state.mapping), null, 2),
    "application/json",
  ),
);
$("reset").addEventListener("click", () => {
  if (!confirm("현재 로컬 예시 데이터를 초기 상태로 복원할까요?")) return;
  state = MakeDemo.sample();
  save();
  renderMapping();
  render();
  feedback("task-feedback", "");
  feedback("run-feedback", "");
});
renderMapping();
render();
