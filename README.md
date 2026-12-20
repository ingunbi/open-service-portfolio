# Open Projects · 오픈소스 서비스 포트폴리오

실행 가능한 15개 독립 프로젝트를 모은 포트폴리오입니다. 웹 서비스, 업무 자동화, 데이터·엑셀 도구, 테스트 코드로 구성했습니다. 각 프로젝트는 공개 가능한 가상의 자료로 기능을 시연하며 실제 고객의 납품 결과로 소개하지 않습니다.

[온라인 포트폴리오 갤러리](https://ingunbi.github.io/open-service-portfolio/) · [GitHub 소스 저장소](https://github.com/ingunbi/open-service-portfolio)

## 한눈에 실행하기

저장소를 내려받고 이 디렉터리에서 다음 명령을 실행합니다. [http://localhost:8000](http://localhost:8000/)에 접속하면 실행 화면 또는 결과 미리보기로 이동할 수 있는 갤러리가 열립니다.

```sh
python3 -m http.server 8000 --bind 127.0.0.1
```

Python 및 Node가 필요한 개별 프로젝트의 실행 방법은 아래 README를 참고하세요. 다운로드된 원본 파일과 예제 출력은 해당 프로젝트 안에 있습니다. 브라우저형 앱은 로컬 저장소를 사용하며 예제 데이터로 먼저 체험할 수 있습니다. 서버형 예제는 별도로 작성된 로컬 실행 명령을 사용합니다.

| 프로젝트 | 시연 범위 | 실행 및 소스 |
|---|---|---|
| [리밸런싱 대시보드](rebalance-dashboard/) | 가상 계좌와 목표 비중 비교, 모의 주문 | [기존 공개 데모](https://ingunbi.github.io/rebalancing-tool/demo.html#home) · [실행](rebalance-dashboard/README.md) |
| [사내 문서 검색 AI](document-qa/) | 문서 검색, 페이지 근거, PDF 추출, 선택적 AI 요약 | [브라우저](document-qa/index.html) · [실행](document-qa/README.md) |
| [예약·접수·대기 관리](clinic-queue/) | 가상 병원 한 곳의 예약과 대기 상태 | [브라우저](clinic-queue/index.html) · [실행](clinic-queue/README.md) |
| [교육 평가·피드백](education-feedback/) | 평가 기준, 가상 평가 기록, 피드백 및 결과 출력 | [브라우저](education-feedback/index.html) · [실행](education-feedback/README.md) |
| [웹 오류 수정 실습](web-repair-lab/) | CSS 및 JavaScript 문제 재현과 수정 전후 비교 | [브라우저](web-repair-lab/index.html) · [실행](web-repair-lab/README.md) |
| [견적서 PDF 작업대](quote-desk/) | 견적서 편집, CSV 입력, PDF 출력과 저장 | [브라우저](quote-desk/index.html) · [실행](quote-desk/README.md) |
| [쇼핑몰 정산 검토](shop-settlement/) | 정산 계산, 취소·환불, 중복과 차이 표시 | [결과 미리보기](previews/shop-settlement.html) · [실행](shop-settlement/README.md) |
| [고객 문의 접수·분류](inquiry-router/) | 문의 유형별 분류, 기록, 가상 알림 | [브라우저](inquiry-router/index.html) · [실행](inquiry-router/README.md) |
| [브라우저 테스트 자동화](browser-qa/) | 예제 업무 앱과 Playwright 테스트 | [브라우저](browser-qa/index.html) · [실행](browser-qa/README.md) |
| [입출고 재고관리 엑셀](inventory-workbook/) | 품목, 초기재고, 입출고·현재고·안전재고 | [결과 미리보기](previews/inventory-workbook.html) · [실행](inventory-workbook/README.md) |
| [공개 데이터 수집](public-data-crawler/) | 로컬 데모 페이지 탐색, 중복 처리, CSV 추출 | [수집 결과](public-data-crawler/examples/report.html) · [실행](public-data-crawler/README.md) |
| [엑셀 함수 수정·데이터 정리](sheet-fix/) | 조회 오류 수정, 중복·공백 정리 XLSX | [수정 전후](sheet-fix/preview.html) · [실행](sheet-fix/README.md) |
| [반응형 랜딩페이지](landing-page/) | 가상의 회사 소개 원페이지 웹사이트 | [브라우저](landing-page/index.html) · [실행](landing-page/README.md) |
| [Make 업무 앱 자동화](make-workflow/) | 트리거·액션을 연결하는 로컬 시뮬레이션 및 설정 예시 | [브라우저](make-workflow/index.html) · [실행](make-workflow/README.md) |
| [파이썬 소형 프로그램](python-small-tool/) | 원본 파일 보존, 일괄 이름 변환과 대응표 | [실행 결과](previews/python-small-tool.html) · [실행](python-small-tool/README.md) |

## 기여와 라이선스

새로운 기능을 구현하거나 예시를 개선하려면 관련 프로젝트의 실행 방법과 입력·출력 기준을 확인해주세요. 공개 이슈 및 변경 제안에도 가상 자료를 사용합니다. 이 저장소의 자체 제작 코드에는 [MIT 라이선스](LICENSE)가 적용됩니다. 기존 Rebalance Kit 소스에는 해당 폴더의 원본 MIT 라이선스를 보관했습니다. 외부 도구 및 연동 서비스는 각자의 라이선스와 이용 조건을 따릅니다.

**English:** Fifteen standalone portfolio projects covering browser tools, automation, spreadsheets, retrieval-based document Q&A, and QA. Everything uses fictional samples, with the implementation and run instructions kept in each separate project directory. Run the gallery with `python3 -m http.server 8000 --bind 127.0.0.1`. MIT licensed.
