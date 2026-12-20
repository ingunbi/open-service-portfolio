# Make 노션·구글시트 업무 자동화 예시

노션에 가상 업무가 등록되면 구글시트에 한 행을 추가하는 트리거 1개, 액션 1개의 흐름을 체험하는 로컬 데모입니다. 실제 Notion, Google Sheets, Make 계정이나 인증값이 필요하지 않습니다.

## 실행

브라우저에서 `index.html`을 열거나 이 디렉터리에서 다음 명령으로 로컬 서버를 실행합니다. 이후 `http://localhost:8000`을 엽니다.

```bash
python3 -m http.server 8000 --bind 127.0.0.1
```

1. 새 업무를 입력하거나 초기 샘플을 활용합니다.
2. 출력 시트의 열과 원본 업무 속성의 연결을 선택합니다. 업무명은 고정이며 나머지 속성을 각각 연결하거나 연결 해제할 수 있습니다.
3. `다음 신규 업무 1건 실행`을 눌러 대기 업무를 한 건씩 기록하고 실행 이력을 확인합니다. 모의 환경에서는 처리 상태로 중복 실행을 제한합니다.
4. 출력 CSV 및 현재 매핑 명세 JSON을 저장할 수 있습니다. 브라우저에 예시 상태가 저장되며 예시 초기화 버튼으로 되돌릴 수 있습니다. 실제 개인정보나 인증값을 입력하지 않습니다.

## 실제 Make 시나리오 적용 방법

`make-mapping.json`은 모듈 이름과 열 매핑을 기록한 수동 설정용 명세입니다. Make가 직접 가져오는 Blueprint 파일 형식이 아닙니다. 직접 연결한 시나리오에서 Blueprint를 내보낼 수 있습니다.

1. Notion 데이터베이스에 업무명(제목), 상태(선택), 마감일(날짜), 우선순위(선택) 속성을 준비합니다. `sample-sheet.csv` 헤더(업무명/상태/마감일/우선순위)를 구글시트에 가져오거나 첫 행에 동일한 헤더를 만듭니다.
2. Make에서 새 시나리오를 만들고 Notion의 `Watch Data Source Items` 모듈을 선택합니다. 소유자가 OAuth 승인을 진행하고 대상 데이터 원본을 선택합니다. 신규 생성 기준을 설정하고 시작점을 현재 시점으로 제한할 수 있는지 확인합니다. 가능하다면 테스트 시 실행당 1건으로 제한합니다.
3. Google Sheets의 `Add a Row` 모듈을 연결합니다. 소유자가 직접 Google 접근을 승인하고 해당 스프레드시트와 탭을 선택합니다. 헤더가 포함되어 있음을 지정하고 업무명, 상태의 이름, 마감일의 시작일, 우선순위 이름을 각각 대응하는 열에 매핑합니다. 계정별 출력 구조가 다를 수 있으므로 모듈의 실제 출력으로 값을 확인합니다. 외부 입력이 수식으로 실행되지 않도록 값 입력 방식을 `Raw`로 설정합니다.
4. 시나리오를 활성화하기 전에 `Run once`와 가상 신규 업무를 이용해 시트에 한 행이 기록되는지 검증합니다. 사용할 주기와 Make 사용량 정책을 확인한 뒤 운영 계정에서 활성화합니다. 테스트 완료 후 시나리오 화면에서 Blueprint를 내보내 전달할 수 있습니다.

현재 데모는 Notion/Sheets UI의 이벤트와 결과 모의를 제공합니다. 실제 Make 계정에 로그인해 자동화 모듈이나 가져오기용 Blueprint를 검증하지 않았습니다. 기존 업무 수정 감시나 중복 방지용 영구 저장소, 여러 단계, AI 모듈, 실제 실행 스케줄은 별도의 설계가 필요합니다. [Notion Make 공식 문서](https://apps.make.com/notion) · [Google Sheets 모듈](https://apps.make.com/google-sheets-modules) · [Blueprint](https://help.make.com/blueprints)

## English

Open `index.html` for an interactive, local one-trigger/one-action workflow. The simulator creates fictional source tasks, maps four properties into a mock spreadsheet, runs one pending task, and exports rows or a mapping spec. `make-mapping.json` and `sample-sheet.csv` can guide manual setup in Make with your authorized connections. No live connector or importable Make blueprint is supplied or verified.
