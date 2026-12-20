"use strict";

const { MAX_ROWS, MAX_QUANTITY, MAX_PRICE, MAX_DISCOUNT, calculate, parseItemsCsv } = QuoteData;
const storageKey = "quote-desk-library-v1";
const byId = (id) => document.getElementById(id);
const statusLine = byId("status");
const historySelect = byId("quote-history");
const itemsBody = byId("items-body");
const quoteForm = byId("quote-form");
const textFields = {
  number: "quote-number",
  date: "quote-date",
  title: "quote-title",
  supplier: "supplier-name",
  supplierContact: "supplier-contact",
  customer: "customer-name",
  customerContact: "customer-contact",
  memo: "memo",
};
const textLimits = {
  number: 40,
  date: 10,
  title: 100,
  supplier: 100,
  supplierContact: 200,
  customer: 100,
  customerContact: 200,
  memo: 1500,
};
const discountInput = byId("discount");
const taxRateInput = byId("tax-rate");
const countFormat = new Intl.NumberFormat("ko-KR");
const numberFrom = (input) => Number(input.value.replaceAll(",", ""));
const won = (value) => countFormat.format(value) + "원";
const integerInRange = (value, minimum, maximum) =>
  Number.isSafeInteger(value) && value >= minimum && value <= maximum;

let library = [];
let currentId;
let dirty = false;

function status(message = "", kind = "info") {
  statusLine.textContent = message;
  statusLine.dataset.kind = kind;
}

function today() {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, "0");
  const day = String(now.getDate()).padStart(2, "0");
  return [now.getFullYear(), month, day].join("-");
}

function newId() {
  const parts = crypto.getRandomValues(new Uint32Array(4));
  return Array.from(parts, (part) => part.toString(16).padStart(8, "0")).join("-");
}

function newQuote() {
  const id = newId();
  const date = today();
  return {
    id,
    date,
    number: "QT-" + date.replaceAll("-", "") + "-" + id.slice(0, 5).toUpperCase(),
    title: "",
    supplier: "",
    supplierContact: "",
    customer: "",
    customerContact: "",
    memo: "",
    items: [],
    discount: 0,
    taxRate: 10,
  };
}

function exampleQuote() {
  return {
    ...newQuote(),
    title: "카페 온기 웹사이트 제작",
    supplier: "모아 스튜디오",
    supplierContact: "hello@example.com",
    customer: "카페 온기",
    customerContact: "담당자 운영팀",
    memo: "견적일로부터 14일간 유효합니다.\n작업 범위와 일정은 착수 전에 협의합니다.",
    items: [
      { name: "홈페이지 디자인", quantity: 1, price: 480000 },
      { name: "메뉴·매장 안내 페이지", quantity: 2, price: 160000 },
      { name: "초기 운영 안내", quantity: 1, price: 90000 },
    ],
    discount: 50000,
  };
}

function validDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function boundedTaxRate(value) {
  return Number.isFinite(value) && value >= 0 && value <= 100 &&
    Math.abs(value * 100 - Math.round(value * 100)) < 0.000001;
}

function validate(quote) {
  for (const [key, limit] of Object.entries(textLimits)) {
    if (typeof quote[key] !== "string" || quote[key].length > limit) {
      return "입력한 텍스트가 너무 길거나 형식이 올바르지 않습니다.";
    }
  }
  if (![quote.number, quote.title, quote.supplier, quote.customer].every((value) => value.trim()) ||
      !validDate(quote.date)) {
    return "견적 번호, 날짜, 제목, 공급처, 거래처를 입력해 주세요.";
  }
  if (!Array.isArray(quote.items) || quote.items.length < 1 || quote.items.length > MAX_ROWS) {
    return "견적 품목을 1개 이상 " + MAX_ROWS + "개 이하로 입력해 주세요.";
  }
  for (const [index, item] of quote.items.entries()) {
    if (!item || typeof item.name !== "string" || !item.name.trim() || item.name.length > 160 ||
        !integerInRange(item.quantity, 1, MAX_QUANTITY) ||
        !integerInRange(item.price, 0, MAX_PRICE)) {
      return (index + 1) + "번째 품목의 이름, 수량, 단가를 확인해 주세요.";
    }
  }
  if (!integerInRange(quote.discount, 0, MAX_DISCOUNT) ||
      quote.discount > calculate(quote.items, 0, 0).subtotal) {
    return "할인액은 품목 합계 이내의 원 단위 금액을 입력해 주세요.";
  }
  if (!boundedTaxRate(quote.taxRate)) {
    return "부가세율은 0~100% 사이에서 소수점 둘째 자리까지 입력해 주세요.";
  }
  return "";
}

function setAmount(input, value, max) {
  input.value = countFormat.format(value);
  input.dataset.value = input.value;
  input.dataset.max = max;
}

function formatAmount(input) {
  const raw = input.value;
  const digits = raw.replaceAll(",", "");
  const amount = Number(digits);
  if (!/^\d*$/.test(digits) || !integerInRange(amount, 0, Number(input.dataset.max))) {
    input.value = input.dataset.value;
    return;
  }

  const digitsAfterCaret = raw.slice(input.selectionStart).replaceAll(",", "").length;
  input.value = digits ? countFormat.format(amount) : "";
  input.dataset.value = input.value;
  let caret = input.value.length;
  let digitsRemaining = digitsAfterCaret;
  while (digitsRemaining > 0 && caret > 0) {
    caret -= 1;
    if (input.value[caret] !== ",") digitsRemaining -= 1;
  }
  input.setSelectionRange(caret, caret);
}

function addRow(item = { name: "", quantity: 1, price: 0 }) {
  const row = byId("item-row-template").content.firstElementChild.cloneNode(true);
  const [name, quantity, price] = row.querySelectorAll("input[data-field]");
  name.value = item.name;
  setAmount(quantity, item.quantity, MAX_QUANTITY);
  setAmount(price, item.price, MAX_PRICE);
  itemsBody.append(row);
  return name;
}

function formItems() {
  return Array.from(itemsBody.rows, (row) => {
    const [name, quantity, price] = row.querySelectorAll("input[data-field]");
    const item = { name: name.value.trim(), quantity: numberFrom(quantity), price: numberFrom(price) };
    row.querySelector("[data-line-total]").textContent = countFormat.format(item.quantity * item.price);
    return item;
  });
}

function readQuote() {
  const quote = { id: currentId };
  for (const [key, id] of Object.entries(textFields)) quote[key] = byId(id).value.trim();
  quote.items = formItems().filter((item) => item.name || item.price);
  quote.discount = numberFrom(discountInput);
  quote.taxRate = taxRateInput.validity.badInput ? NaN : Number(taxRateInput.value);
  return quote;
}

function refreshPreview() {
  const quote = readQuote();
  const fields = {
    "preview-number": quote.number,
    "preview-date": quote.date,
    "preview-title": quote.title,
    "preview-supplier-name": quote.supplier,
    "preview-supplier-contact": quote.supplierContact,
    "preview-customer-name": quote.customer,
    "preview-customer-contact": quote.customerContact,
    "preview-memo": quote.memo,
  };
  for (const [id, value] of Object.entries(fields)) byId(id).textContent = value || "—";

  const rows = quote.items.map((item) => {
    const row = document.createElement("tr");
    const cells = [
      item.name || "—",
      countFormat.format(item.quantity),
      countFormat.format(item.price),
      countFormat.format(item.quantity * item.price),
    ];
    for (const value of cells) {
      const cell = row.insertCell();
      cell.textContent = value;
    }
    return row;
  });
  if (!rows.length) {
    const empty = document.createElement("tr");
    const cell = empty.insertCell();
    cell.colSpan = 4;
    cell.textContent = "품목을 입력해 주세요.";
    rows.push(empty);
  }
  byId("preview-items").replaceChildren(...rows);
  const taxRate = boundedTaxRate(quote.taxRate) ? quote.taxRate : 0;
  const amounts = calculate(quote.items, quote.discount, taxRate);
  for (const [key, value] of Object.entries(amounts)) {
    byId("preview-" + key).textContent = won(value);
  }
  byId("add-item").disabled = itemsBody.rows.length >= MAX_ROWS;
}

function updateHistory() {
  historySelect.replaceChildren(new Option(library.length ? "저장한 견적 선택" : "저장된 견적이 없습니다", ""));
  for (const quote of library) {
    const label = [quote.date, quote.customer, quote.title, quote.number].join(" · ");
    historySelect.add(new Option(label, quote.id));
  }
  historySelect.value = library.some((quote) => quote.id === currentId) ? currentId : "";
  updateHistoryButtons();
  byId("backup-quotes").disabled = !library.length;
}

function updateHistoryButtons() {
  byId("load-quote").disabled = !historySelect.value;
  byId("duplicate-quote").disabled = !historySelect.value;
}

function fillForm(quote) {
  currentId = quote.id;
  for (const [key, id] of Object.entries(textFields)) byId(id).value = quote[key];
  setAmount(discountInput, quote.discount, MAX_DISCOUNT);
  taxRateInput.value = quote.taxRate;
  itemsBody.replaceChildren();
  for (const item of quote.items) addRow(item);
  if (!quote.items.length) addRow();
  dirty = false;
  updateHistory();
  refreshPreview();
}

function markChanged() {
  dirty = true;
  status();
  refreshPreview();
}

function confirmReplace() {
  return !dirty || window.confirm("저장하지 않은 편집 내용을 지우고 계속할까요?");
}

function parseLibrary(text) {
  let data;
  try {
    data = JSON.parse(text);
  } catch {
    throw new Error("백업 파일의 JSON 형식이 올바르지 않습니다.");
  }
  if (data?.version !== 1 || !Array.isArray(data.quotes)) {
    throw new Error("견적서 작업대 백업 파일을 선택해 주세요.");
  }
  const seen = new Set();
  for (const quote of data.quotes) {
    if (!quote || typeof quote.id !== "string" || !/^[a-zA-Z0-9-]{1,64}$/.test(quote.id) ||
        seen.has(quote.id) || validate(quote)) {
      throw new Error("백업 파일의 견적 내용에 오류가 있습니다.");
    }
    seen.add(quote.id);
  }
  return data;
}

async function persist(updateQuotes, lastId) {
  function write() {
    const stored = localStorage.getItem(storageKey);
    const latest = stored ? parseLibrary(stored).quotes : [];
    const next = updateQuotes(latest);
    localStorage.setItem(storageKey, JSON.stringify({ version: 1, quotes: next, lastId }));
    library = next;
  }

  try {
    if (navigator.locks) {
      await navigator.locks.request(storageKey, write);
    } else {
      write();
    }
    return true;
  } catch {
    status("브라우저에 저장할 수 없습니다. 기존 견적 파일이나 브라우저 저장 공간을 확인해 주세요.", "error");
    return false;
  }
}

function getValidQuote() {
  const quote = readQuote();
  const error = validate(quote);
  if (!error) return quote;
  status(error, "error");
  statusLine.scrollIntoView({ block: "nearest" });
  return null;
}

async function save() {
  const quote = getValidQuote();
  if (!quote) return;
  const updateQuotes = (latest) => [quote, ...latest.filter((saved) => saved.id !== quote.id)];
  if (!await persist(updateQuotes, quote.id)) return;
  dirty = false;
  updateHistory();
  status("견적서를 저장했습니다. 저장한 견적 목록에서 다시 열 수 있습니다.", "success");
}

function printQuote() {
  if (getValidQuote()) window.print();
}

async function openHistory(duplicate) {
  const chosen = library.find((quote) => quote.id === historySelect.value);
  if (!chosen || !confirmReplace()) return;
  if (duplicate) {
    const { id, number, date } = newQuote();
    fillForm({ ...chosen, id, number, date });
    dirty = true;
    status("견적을 복제했습니다. 저장하면 새 견적으로 추가됩니다.", "info");
    return;
  }
  if (!await persist((latest) => latest, chosen.id)) return;
  const latest = library.find((quote) => quote.id === chosen.id);
  if (latest) fillForm(latest);
  status("저장한 견적을 불러왔습니다.", "success");
}

async function importCsv() {
  const input = byId("csv-input");
  const file = input.files[0];
  input.value = "";
  if (!file) return;

  try {
    if (file.size > 1024 * 1024) throw new Error("CSV 파일은 1MB 이하로 준비해 주세요.");
    const imported = parseItemsCsv(await file.text());
    const hasEntries = formItems().some((item) => item.name || item.price);
    if (hasEntries && !window.confirm("현재 품목을 CSV의 품목으로 바꿀까요?")) return;
    itemsBody.replaceChildren();
    for (const item of imported) addRow(item);
    markChanged();
    status("품목 " + imported.length + "개를 불러왔습니다.", "success");
  } catch (error) {
    status(error.message || "CSV 파일을 불러오지 못했습니다.", "error");
  }
}

function downloadBackup() {
  const blob = new Blob([JSON.stringify({ version: 1, quotes: library, lastId: currentId }, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "quote-backup-" + today() + ".json";
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  status("저장한 견적의 백업을 내려받았습니다.", "success");
}

async function restoreBackup() {
  const input = byId("backup-input");
  const file = input.files[0];
  input.value = "";
  if (!file) return;
  try {
    if (file.size > 10 * 1024 * 1024) throw new Error("백업 파일은 10MB 이하로 준비해 주세요.");
    const { quotes } = parseLibrary(await file.text());
    let addedCount;
    const addMissing = (latest) => {
      const existingIds = new Set(latest.map((quote) => quote.id));
      const added = quotes.filter((quote) => !existingIds.has(quote.id));
      addedCount = added.length;
      return [...latest, ...added];
    };
    if (!await persist(addMissing, currentId)) return;
    updateHistory();
    if (addedCount) {
      status("백업에서 견적 " + addedCount + "건을 추가했습니다.", "success");
    } else {
      status("새로 추가할 견적이 없습니다.", "info");
    }
  } catch (error) {
    status(error.message || "백업을 불러오지 못했습니다.", "error");
  }
}

quoteForm.addEventListener("submit", (event) => event.preventDefault());
quoteForm.addEventListener("beforeinput", (event) => {
  const input = event.target;
  if (!input.matches("input[data-max]") || input.selectionStart !== input.selectionEnd) return;
  const caret = input.selectionStart;
  if (event.inputType === "deleteContentBackward" && input.value[caret - 1] === ",") {
    event.preventDefault();
    input.setRangeText("", caret - 2, caret, "end");
  } else if (event.inputType === "deleteContentForward" && input.value[caret] === ",") {
    event.preventDefault();
    input.setRangeText("", caret, caret + 2, "end");
  } else {
    return;
  }
  formatAmount(input);
  markChanged();
});
quoteForm.addEventListener("input", (event) => {
  if (event.target.matches("input[data-max]")) formatAmount(event.target);
  markChanged();
});
itemsBody.addEventListener("click", (event) => {
  const button = event.target.closest("[data-remove-item]");
  if (!button) return;
  button.closest("tr").remove();
  if (!itemsBody.rows.length) addRow();
  markChanged();
});

byId("add-item").addEventListener("click", () => {
  if (itemsBody.rows.length >= MAX_ROWS) return;
  addRow().focus();
  markChanged();
});
byId("import-csv").addEventListener("click", () => byId("csv-input").click());
byId("csv-input").addEventListener("change", importCsv);
byId("load-sample").addEventListener("click", () => {
  if (!confirmReplace()) return;
  fillForm(exampleQuote());
  status("가상 거래처의 예시 견적을 불러왔습니다.", "info");
});
byId("new-quote").addEventListener("click", () => {
  if (!confirmReplace()) return;
  fillForm(newQuote());
  status();
  byId("quote-title").focus();
});
byId("save-quote").addEventListener("click", save);
byId("print-quote").addEventListener("click", printQuote);
historySelect.addEventListener("change", updateHistoryButtons);
byId("load-quote").addEventListener("click", () => openHistory(false));
byId("duplicate-quote").addEventListener("click", () => openHistory(true));
byId("backup-quotes").addEventListener("click", downloadBackup);
byId("restore-quotes").addEventListener("click", () => byId("backup-input").click());
byId("backup-input").addEventListener("change", restoreBackup);

try {
  const stored = localStorage.getItem(storageKey);
  const data = stored ? parseLibrary(stored) : { quotes: [] };
  library = data.quotes;
  fillForm(library.find((quote) => quote.id === data.lastId) || library[0] || exampleQuote());
} catch {
  fillForm(exampleQuote());
  status("브라우저에 저장된 견적을 읽을 수 없습니다. 다른 브라우저에서 백업 파일을 열어 주세요.", "error");
}
