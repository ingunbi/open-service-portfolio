(function (root) {
  "use strict";
  const kinds = ["견적", "예약", "기타"];
  function classify(kind, subject, message) {
    if (kinds.includes(kind)) return kind;
    const text = `${subject} ${message}`;
    if (/예약|일정|방문|시간|미팅/.test(text)) return "예약";
    if (/견적|가격|비용|금액|단가/.test(text)) return "견적";
    return "기타";
  }
  function create(input, id, now = new Date().toISOString()) {
    const subject = String(input.subject || "").trim();
    const message = String(input.message || "").trim();
    if (!subject || subject.length > 80 || !message || message.length > 500) {
      throw new Error("제목(1~80자)과 문의 내용(1~500자)을 입력하세요.");
    }
    if (![...kinds, "자동 분류"].includes(input.kind))
      throw new Error("알 수 없는 유형입니다.");
    return {
      id,
      subject,
      message,
      kind: classify(input.kind, subject, message),
      created: now,
      read: false,
      sent: false,
    };
  }
  function seed() {
    return [
      {
        ...create(
          {
            kind: "자동 분류",
            subject: "샘플 장비 견적 요청",
            message: "가상 제품 5개 가격 안내를 부탁합니다.",
          },
          1,
          "2026-12-18T01:05:00Z",
        ),
        sent: true,
      },
      {
        ...create(
          {
            kind: "자동 분류",
            subject: "다음 주 방문 예약",
            message: "샘플 상담 일정을 문의합니다.",
          },
          2,
          "2026-12-18T02:18:00Z",
        ),
        sent: true,
        read: true,
      },
      create(
        {
          kind: "기타",
          subject: "사용 안내 문의",
          message: "가상 제품 사용 방법이 궁금합니다.",
        },
        3,
        "2026-12-18T03:30:00Z",
      ),
    ];
  }
  function stats(rows) {
    return {
      total: rows.length,
      unread: rows.filter((row) => !row.read).length,
      quotes: rows.filter((row) => row.kind === "견적").length,
      bookings: rows.filter((row) => row.kind === "예약").length,
      other: rows.filter((row) => row.kind === "기타").length,
    };
  }
  function csv(rows) {
    function escape(value) {
      let text = String(value ?? "");
      if (/^[\s]*[=+@-]/.test(text)) text = "'" + text;
      return '"' + text.replaceAll('"', '""') + '"';
    }
    const values = [
      [
        "접수 번호",
        "접수 시각",
        "제목",
        "문의 내용",
        "분류",
        "확인 상태",
        "알림 상태",
      ],
      ...rows.map((row) => [
        row.id,
        row.created,
        row.subject,
        row.message,
        row.kind,
        row.read ? "확인" : "미확인",
        row.sent ? "처리 완료(모의)" : "대기",
      ]),
    ];
    return (
      "\uFEFF" + values.map((line) => line.map(escape).join(",")).join("\r\n")
    );
  }
  const model = { classify, create, seed, stats, csv };
  if (typeof module !== "undefined" && module.exports) module.exports = model;
  else root.Inquiry = model;
})(typeof globalThis === "undefined" ? this : globalThis);
