(function (root) {
  "use strict";
  const fields = {
    name: "업무명",
    status: "상태",
    due: "마감일",
    priority: "우선순위",
  };
  const columns = ["업무명", "상태", "마감일", "우선순위"];
  const defaultMapping = {
    업무명: "name",
    상태: "status",
    마감일: "due",
    우선순위: "priority",
  };
  function makeTask(values, id) {
    const name = String(values.name || "").trim();
    const due = String(values.due || "");
    if (!name || name.length > 80)
      throw new Error("업무명 1~80자를 입력하세요.");
    if (
      !["접수", "진행중", "완료"].includes(values.status) ||
      !["보통", "긴급", "낮음"].includes(values.priority)
    )
      throw new Error("상태와 우선순위를 확인하세요.");
    const parsed = new Date(due + "T00:00:00Z");
    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(due) ||
      !Number.isFinite(parsed.getTime()) ||
      parsed.toISOString().slice(0, 10) !== due ||
      due < "2000-01-01" ||
      due > "2099-12-31"
    )
      throw new Error("올바른 마감일을 선택하세요.");
    return {
      id,
      name,
      status: values.status,
      due,
      priority: values.priority,
      done: false,
    };
  }
  function validateMapping(mapping) {
    if (mapping["업무명"] !== "name")
      throw new Error("업무명 열은 업무명 속성에 연결해야 합니다.");
    for (const column of columns) {
      if (mapping[column] !== "" && !Object.hasOwn(fields, mapping[column]))
        throw new Error("잘못된 항목 연결입니다.");
    }
    const mapped = columns.map((c) => mapping[c]).filter(Boolean);
    if (new Set(mapped).size !== mapped.length)
      throw new Error("한 원본 속성을 여러 열에 연결하지 마세요.");
  }
  function runNext(state) {
    validateMapping(state.mapping);
    const task = state.tasks.find((item) => !item.done);
    if (!task) throw new Error("실행할 신규 업무가 없습니다.");
    const output = Object.fromEntries(
      columns.map((col) => [
        col,
        state.mapping[col] ? task[state.mapping[col]] : "",
      ]),
    );
    task.done = true;
    state.results.push(output);
    state.history.push({
      id: task.id,
      name: task.name,
      time: new Date().toISOString(),
    });
    return output;
  }
  function sample() {
    return {
      mapping: { ...defaultMapping },
      tasks: [
        makeTask(
          {
            name: "샘플 상품 등록",
            status: "접수",
            due: "2026-12-22",
            priority: "보통",
          },
          1,
        ),
        makeTask(
          {
            name: "샘플 페이지 검수",
            status: "진행중",
            due: "2026-12-24",
            priority: "긴급",
          },
          2,
        ),
      ],
      results: [],
      history: [],
    };
  }
  function csv(results) {
    const quote = (value) => {
      let str = String(value ?? "");
      if (/^[\s]*[=+@-]/.test(str)) str = "'" + str;
      return '"' + str.replaceAll('"', '""') + '"';
    };
    return (
      "\uFEFF" +
      [columns, ...results.map((row) => columns.map((col) => row[col]))]
        .map((row) => row.map(quote).join(","))
        .join("\r\n")
    );
  }
  function specification(mapping) {
    validateMapping(mapping);
    return {
      name: "Notion → Google Sheets 업무 기록",
      format: "manual-mapping-spec-v1",
      trigger: "Notion / Watch Data Source Items (신규 업무)",
      action: "Google Sheets / Add a Row",
      columns: Object.fromEntries(
        columns.map((col) => [col, fields[mapping[col]] || null]),
      ),
      credentials: "사용자가 각 연결을 직접 승인",
      verification:
        "Make에서 테스트용 신규 업무 1건으로 Run once 후 시트 행 확인",
    };
  }
  const model = {
    fields,
    columns,
    defaultMapping,
    makeTask,
    validateMapping,
    runNext,
    sample,
    csv,
    specification,
  };
  if (typeof module !== "undefined" && module.exports) module.exports = model;
  else root.MakeDemo = model;
})(typeof globalThis === "undefined" ? this : globalThis);
