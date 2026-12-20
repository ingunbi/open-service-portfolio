"use strict";
const $ = (id) => document.getElementById(id);
const KEY = "kmong-demo-repair-settings-v1";
const slider = $("viewport");
const before = $("beforeScreen");
const after = $("afterScreen");
const memoryFallback = new Map();
function storageAdapter() {
  return {
    getItem(key) {
      try {
        return localStorage.getItem(key);
      } catch {
        return memoryFallback.get(key) ?? null;
      }
    },
    setItem(key, value) {
      try {
        localStorage.setItem(key, value);
      } catch {
        memoryFallback.set(key, value);
      }
    },
    removeItem(key) {
      try {
        localStorage.removeItem(key);
      } catch {
        memoryFallback.delete(key);
      }
    },
  };
}
const adapter = storageAdapter();
function createSetting(store, persistent) {
  let temporary = false;
  return {
    save(value) {
      temporary = !!value;
      if (persistent) store.setItem(KEY, String(temporary));
      return temporary;
    },
    reopen() {
      temporary = persistent && store.getItem(KEY) === "true";
      return temporary;
    },
  };
}
const broken = createSetting(adapter, false),
  fixed = createSetting(adapter, true);
function displayCase(prefix, value, message) {
  $(prefix + "Toggle").checked = value;
  $(prefix + "SwitchText").textContent = value ? "켜짐" : "꺼짐";
  $(prefix + "State").textContent = value ? "켜짐" : "꺼짐";
  if (message) $(prefix + "Log").textContent = message;
}
function initSettings() {
  displayCase("broken", broken.reopen());
  displayCase("fixed", fixed.reopen());
}
function bindSettings(prefix, setting) {
  $(prefix + "Toggle").addEventListener("change", (event) => {
    $(prefix + "SwitchText").textContent = event.target.checked
      ? "켜짐"
      : "꺼짐";
  });
  $(prefix + "Save").addEventListener("click", () => {
    const value = setting.save($(prefix + "Toggle").checked);
    displayCase(
      prefix,
      value,
      "저장 동작을 완료했습니다. 다시 열기를 실행해 보세요.",
    );
  });
  $(prefix + "Reload").addEventListener("click", () => {
    const value = setting.reopen();
    displayCase(
      prefix,
      value,
      prefix === "broken"
        ? "메모리 값이 초기화되었습니다."
        : "저장된 값을 불러왔습니다.",
    );
  });
}
bindSettings("broken", broken);
bindSettings("fixed", fixed);
initSettings();
function setViewport() {
  const width = slider.value + "px";
  $("viewportValue").textContent = width;
  before.style.width = width;
  after.style.width = width;
  measure();
}
function overflow(element) {
  return Math.max(0, element.scrollWidth - element.clientWidth);
}
function measure() {
  for (const [element, label] of [
    [before, $("beforeMeasure")],
    [after, $("afterMeasure")],
  ]) {
    const excess = overflow(element);
    label.textContent = excess ? "가로 초과 " + excess + "px" : "영역 안 배치";
    label.classList.toggle("fail", excess > 0);
    label.classList.toggle("pass", excess === 0);
  }
}
slider.addEventListener("input", setViewport);
setViewport();
if (typeof ResizeObserver !== "undefined") {
  const observer = new ResizeObserver(measure);
  observer.observe(before);
  observer.observe(after);
} else window.addEventListener("resize", measure);
for (const button of document.querySelectorAll("[data-local-action]"))
  button.addEventListener("click", () => {
    const message = $("detailMessage");
    message.textContent = "가상 주문 #A-001 · 상세 보기 동작을 확인했습니다.";
    message.hidden = false;
  });
function node(tag, value, classes) {
  const elem = document.createElement(tag);
  if (value !== undefined) elem.textContent = value;
  if (classes) elem.className = classes;
  return elem;
}
function testStore() {
  const values = new Map();
  return {
    getItem: (key) => values.get(key) ?? null,
    setItem: (key, value) => values.set(key, value),
  };
}
function runTests() {
  slider.value = "250";
  setViewport();
  requestAnimationFrame(() => {
    const invalid = createSetting(testStore(), false),
      valid = createSetting(testStore(), true);
    invalid.save(true);
    valid.save(true);
    const cases = [
      {
        name: "CSS · 수정 전 가로 넘침 재현",
        detail: "가상 너비 250px에서 고정 카드의 실제 가로 초과를 측정",
        expected: overflow(before) > 0,
      },
      {
        name: "CSS · 수정 후 부모 영역 내 배치",
        detail: "가상 너비 250px에서 가로 초과 0px 확인",
        expected: overflow(after) === 0,
      },
      {
        name: "JS · 수정 전 설정 손실 재현",
        detail: "저장 후 다시 열기에서 값을 잃는 동작 확인",
        expected: invalid.reopen() === false,
      },
      {
        name: "JS · 수정 후 저장값 복원",
        detail: "저장 후 다시 열기에서 켜짐 값 유지 확인",
        expected: valid.reopen() === true,
      },
    ];
    const results = $("testResults");
    results.replaceChildren();
    for (const test of cases) {
      const row = node("div", undefined, "test-row");
      const label = node("span", test.name);
      label.append(node("small", test.detail));
      row.append(
        label,
        node(
          "span",
          test.expected ? "기대 동작 확인" : "확인 필요",
          "test-badge" + (test.expected ? "" : " unexpected"),
        ),
      );
      results.append(row);
    }
    const count = cases.filter((test) => test.expected).length;
    $("summaryResult").textContent = count + "/4";
    $("testBadge").textContent = count + "/4 확인";
    $("announcement").textContent =
      count + "개 검증 항목에서 기대 동작을 확인했습니다.";
  });
}
$("runTests").addEventListener("click", runTests);
$("reset").addEventListener("click", () => {
  adapter.removeItem(KEY);
  initSettings();
  $("brokenLog").textContent = "설정을 저장한 뒤 다시 열어 보세요.";
  $("fixedLog").textContent = "설정을 저장한 뒤 다시 열어 보세요.";
  slider.value = "260";
  setViewport();
  $("testResults").replaceChildren(
    node(
      "p",
      "상단의 전체 검증 실행 버튼을 누르면 네 가지 결과가 여기에 표시됩니다.",
      "empty",
    ),
  );
  $("summaryResult").textContent = "미실행";
  $("testBadge").textContent = "실행 대기";
  $("detailMessage").hidden = true;
  $("announcement").textContent = "두 오류 예제를 초기화했습니다.";
});
