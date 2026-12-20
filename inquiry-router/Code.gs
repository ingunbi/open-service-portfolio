// Optional Google Apps Script deployment. The local browser demo never calls this code.
function classifyInquiry_(category, subject, message) {
  if (['견적', '예약', '기타'].includes(category)) return category;
  const content = `${subject} ${message}`;
  if (/예약|일정|방문|시간|미팅/.test(content)) return '예약';
  if (/견적|가격|비용|금액|단가/.test(content)) return '견적';
  return '기타';
}

function handleInquirySubmit(e) {
  if (!e || !e.range || !e.namedValues) throw new Error('스프레드시트 양식 제출 트리거로 실행하세요.');
  const lock = LockService.getScriptLock();
  lock.waitLock(30000);
  try {
    const sheet = e.range.getSheet();
    const target = String(PropertiesService.getScriptProperties().getProperty('RESPONSE_SHEET') || '');
    if (!target || sheet.getName() !== target) return;
    const recipient = String(PropertiesService.getScriptProperties().getProperty('RECIPIENT') || '').trim();
    if (!/^[^\s@,;]+@[^\s@,;]+\.[^\s@,;]+$/.test(recipient)) throw new Error('RECIPIENT에 권한 있는 담당자 한 명을 지정하세요.');
    const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getDisplayValues()[0];
    const categoryColumn = headers.indexOf('분류') + 1;
    const stateColumn = headers.indexOf('알림상태') + 1;
    if (!categoryColumn || !stateColumn) throw new Error('응답 시트에 분류와 알림상태 열을 추가하세요.');
    const row = e.range.getRow();
    const status = sheet.getRange(row, stateColumn);
    if (status.getDisplayValue()) return; // uncertain or completed deliveries require manual review
    const field = name => String((e.namedValues[name] || [''])[0]).trim();
    const category = classifyInquiry_(field('문의유형'), field('제목'), field('문의내용'));
    sheet.getRange(row, categoryColumn).setValue(category);
    status.setValue('처리중');
    SpreadsheetApp.flush();
    try {
      const url = sheet.getParent().getUrl() + '#gid=' + sheet.getSheetId() + '&range=A' + row;
      // Only category and link are sent, so raw personal content stays in the access-controlled sheet.
      MailApp.sendEmail(recipient, `새 문의 접수 (${category})`, `새 문의 유형: ${category}\n접수번호: ${row}\n응답 시트에서 확인하세요.\n${url}`);
      status.setValue('완료');
    } catch (error) {
      status.setValue('확인 필요');
      throw error;
    }
  } finally {
    lock.releaseLock();
  }
}
