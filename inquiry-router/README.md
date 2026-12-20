# 구글폼 문의 접수·분류 자동화

가상 데이터로 접수, 견적·예약·기타 분류, 담당자 알림 생성 및 확인을 체험하는 독립형 브라우저 작업대입니다. 실제 링크된 구글폼이나 Gmail 계정 없이 실행됩니다.

## 데모 실행

`index.html`을 브라우저에서 바로 열거나 다음 명령으로 로컬 서버를 실행하고 `http://localhost:8000`을 엽니다.

```bash
python3 -m http.server 8000 --bind 127.0.0.1
```

1. 제목과 내용을 입력하고 자동 분류 또는 직접 유형을 선택합니다.
2. 접수 후 조회 필터와 확인 버튼으로 행을 확인합니다. 선택한 유형이 자동 규칙보다 우선합니다. 자동 분류는 예약, 견적 키워드를 순서로 확인하고 나머지를 기타로 처리합니다.
3. 알림 처리 버튼을 누르면 로컬 알림함만 변경됩니다. 실제 메일은 발송되지 않습니다.
4. CSV 저장으로 분류와 확인·알림 상태를 내보낼 수 있습니다. 데이터는 브라우저의 로컬 저장소에 보존되며 예시 데이터 복원 버튼으로 초기화할 수 있습니다. 예시에는 개인정보가 없습니다. 실제 고객 데이터를 데모에 입력하지 마세요.

## Google Workspace 적용 예시

`Code.gs`는 Google Forms 응답이 연결된 Sheets에서 작동하는 Apps Script 예시이며, 다음 설정이 필요합니다.

1. Google Forms에 `문의유형`(자동 분류/견적/예약/기타), `제목`, `문의내용` 필드를 만듭니다. 응답을 Google Sheets에 연결합니다.
2. 응답 시트 오른쪽에 `분류`, `알림상태` 열을 한 번씩 추가합니다. 응답 권한과 알림 대상자의 시트 열람 권한을 확인합니다.
3. Sheets의 확장 프로그램 → Apps Script에서 `Code.gs`를 붙여 넣고 프로젝트 설정의 스크립트 속성으로 `RESPONSE_SHEET`(응답 탭의 정확한 이름), `RECIPIENT`(승인된 담당자 메일 한 곳)를 지정합니다. 인증값이나 실제 메일 주소는 공개 저장소에 넣지 않습니다.
4. Apps Script 트리거 화면에서 실행 함수 `handleInquirySubmit`, 이벤트 소스 `스프레드시트에서`, 이벤트 유형 `양식 제출 시`를 선택합니다. 계정 소유자가 직접 권한을 승인하고 가상 문의 한 건을 제출해 응답 행과 메일을 확인합니다.
5. 설정이 완료된 시트에 실제 문의를 받기 전에 권한과 알림 방식을 검토합니다. 수신 오류와 `처리중` 상태가 남은 행은 실제 발송 여부를 담당자가 확인한 뒤 처리합니다. 자동으로 재발송하지 않습니다.

설치형 트리거와 Gmail 수신 지점은 실제 계정에서 실행 검증하지 않았습니다. Google 서비스의 인증, 송신 할당량 및 계정 정책에 따라 실제 실행이 제한될 수 있습니다. [Google 공식 이벤트 안내](https://developers.google.com/apps-script/guides/triggers/events) · [설치형 트리거 안내](https://developers.google.com/apps-script/guides/triggers/installable)

## English

Open `index.html` for a local inquiry-classification and simulated notification demo. It supports three categories, CSV export, reviewed state and sample reset. `Code.gs` is an optional spreadsheet-bound Google Apps Script example for a properly configured form-submit trigger. Actual email sending requires the owner to configure and authorize their account; the local demo sends no email.
