# 브라우저 QA 자동화 예제

가상의 고객 문의 작업대를 만들어 Chromium에서 3가지 핵심 사용자 흐름을 검증합니다. 브라우저의 로컬 저장소에 예제 문의와 상태를 저장하며, 입력값 검증·등록·필터·완료·삭제·재접속 기능이 실제로 동작합니다.

![가상 문의 작업대 화면](preview.png)

## 실행

Node.js와 npm이 필요합니다. 외부 API, 계정, 데이터베이스는 사용하지 않습니다.

```sh
npm ci
npx playwright install chromium
npm test
npm run report
```

Playwright는 로컬 서버를 시작하고 Chromium에서 독립된 브라우저 컨텍스트로 각 테스트를 실행합니다. 설치된 Chrome으로 검증하려면 macOS/Linux에서 `QA_CHROME=1 npm test`를 실행해도 됩니다. Windows PowerShell에서는 `$env:QA_CHROME='1'; npm test`입니다. 실패 시 테스트 결과 폴더에 추가 조사용 trace가 저장됩니다. `npm run report`로 실행 후 HTML 결과를 열 수 있습니다.

직접 화면을 사용하려면 `npm start` 후 `http://127.0.0.1:4180`을 방문하세요.

## 테스트 범위

| 사용자 흐름 | 검증 항목 |
| --- | --- |
| 문의 접수 | 빈 제목 검증, 문의 등록, 유형과 건수 반영 |
| 처리 완료 | 완료 처리, 대기/완료 목록 필터에 반영, 집계 업데이트 |
| 재접속 | 추가/완료한 자료 재로딩, 삭제 후 다시 로딩해도 유지 |

예제는 자체 제작한 단일 페이지로, 실제 사이트나 고객 데이터에 접근하지 않습니다. 브라우저 하나의 로컬 저장소를 사용하기 때문에 공유 사용자, 실서비스 장애, 외부 연동, 보안 검증이나 운영환경 CI까지 다루지는 않습니다.

## English

A self-contained support desk demo and three real Playwright end-to-end tests. Covers validation and creation, status filtering, and persistence/deletion across reloads. Run the app with `npm start` or the tests with `npm test` after installing dependencies and Chromium.
