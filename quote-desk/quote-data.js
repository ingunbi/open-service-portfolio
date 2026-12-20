const QuoteData = (() => {
  const MAX_ROWS = 100;
  const MAX_QUANTITY = 99999;
  const MAX_PRICE = 99999999;
  const MAX_DISCOUNT = 999999999999999;

  function csvError(line, message) {
    return new Error(`CSV ${line}행: ${message}`);
  }

  function parseAmount(value, line, title, minimum, maximum) {
    if (!/^(?:\d+|\d{1,3}(?:,\d{3})+)$/.test(value)) {
      throw csvError(line, `${title}에는 정수를 입력해 주세요.`);
    }

    const amount = Number(value.replaceAll(",", ""));
    if (amount < minimum || amount > maximum) {
      throw csvError(line, `${title}에는 ${minimum.toLocaleString("ko-KR")}~${maximum.toLocaleString("ko-KR")} 사이의 값을 입력해 주세요.`);
    }
    return amount;
  }

  function parseItemsCsv(text) {
    const source = text.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
    const items = [];
    let headerFound = false;
    let fields = [];
    let field = "";
    let insideQuotes = false;
    let closedQuote = false;
    let line = 1;
    let rowLine = 1;

    function finishRow() {
      if (fields.length === 0 && !closedQuote && field.trim() === "") return;

      const cells = [...fields, field].map((value) => value.trim());
      if (!headerFound) {
        const header = cells.join(",").toLowerCase();
        if (cells.length !== 3 || !["품목,수량,단가", "name,quantity,price"].includes(header)) {
          throw csvError(rowLine, "첫 줄에 품목, 수량, 단가 열을 순서대로 넣어 주세요.");
        }
        headerFound = true;
        return;
      }

      if (cells.length !== 3) {
        throw csvError(rowLine, "품목, 수량, 단가 열 3개가 필요합니다. 쉼표가 포함된 값은 큰따옴표로 감싸 주세요.");
      }
      if (items.length >= MAX_ROWS) {
        throw csvError(rowLine, `품목은 최대 ${MAX_ROWS}개까지 불러올 수 있습니다.`);
      }

      const [name, quantity, price] = cells;
      if (!name) throw csvError(rowLine, "품목명을 입력해 주세요.");
      if (name.length > 160) throw csvError(rowLine, "품목명은 160자까지 입력할 수 있습니다.");
      items.push({
        name: name.replaceAll("\n", " "),
        quantity: parseAmount(quantity, rowLine, "수량", 1, MAX_QUANTITY),
        price: parseAmount(price, rowLine, "단가", 0, MAX_PRICE),
      });
    }

    for (let index = 0; index < source.length; index += 1) {
      const character = source[index];
      if (insideQuotes) {
        if (character === '"' && source[index + 1] === '"') {
          field += '"';
          index += 1;
        } else if (character === '"') {
          insideQuotes = false;
          closedQuote = true;
        } else {
          field += character;
          if (character === "\n") line += 1;
        }
        continue;
      }

      if (character === ",") {
        fields.push(field);
        field = "";
        closedQuote = false;
      } else if (character === "\n") {
        finishRow();
        fields = [];
        field = "";
        closedQuote = false;
        line += 1;
        rowLine = line;
      } else if (character === '"' && field === "" && !closedQuote) {
        insideQuotes = true;
      } else if (closedQuote || character === '"') {
        throw csvError(line, "큰따옴표의 위치를 확인해 주세요.");
      } else {
        field += character;
      }
    }

    if (insideQuotes) throw csvError(rowLine, "큰따옴표가 닫히지 않았습니다.");
    finishRow();
    if (!headerFound) throw csvError(1, "품목, 수량, 단가가 들어 있는 CSV 파일을 선택해 주세요.");
    if (items.length === 0) throw csvError(rowLine, "머리글 아래에 품목을 한 개 이상 입력해 주세요.");
    return items;
  }

  function previewAmount(value, maximum) {
    const amount = Number(value);
    if (!Number.isSafeInteger(amount) || amount < 0) return 0;
    return Math.min(amount, maximum);
  }

  function calculate(items, discount, taxRate) {
    const subtotal = items.reduce((sum, { quantity, price }) => (
      sum + previewAmount(quantity, MAX_QUANTITY) * previewAmount(price, MAX_PRICE)
    ), 0);
    const appliedDiscount = Math.min(previewAmount(discount, MAX_DISCOUNT), subtotal);
    const taxableAmount = subtotal - appliedDiscount;
    const rate = Number(taxRate);
    const basisPoints = Number.isFinite(rate) ? Math.round(Math.max(0, Math.min(rate, 100)) * 100) : 0;
    // Use integer arithmetic so the multiplication stays exact even for large quotes.
    const tax = Number((BigInt(taxableAmount) * BigInt(basisPoints) + 5000n) / 10000n);

    return { subtotal, discount: appliedDiscount, tax, total: taxableAmount + tax };
  }

  return { parseItemsCsv, calculate, MAX_ROWS, MAX_QUANTITY, MAX_PRICE, MAX_DISCOUNT };
})();
