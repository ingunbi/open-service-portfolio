# 웹 수정 실험실 — 웹 오류 재현 및 수정 데모

CSS 화면 넘침과 JavaScript 설정 저장 문제를 각각 수정 전후로 재현하는 독립 웹 데모입니다. 오류는 각 비교 영역 내부에서만 재현되며 전체 사이트의 주 UI와 페이지 폭에는 영향을 주지 않습니다.

## 실행

이 폴더에서 실행합니다.

```sh
python3 -m http.server 8000
```

브라우저에서 http://localhost:8000 을 엽니다. 외부 라이브러리와 빌드가 필요 없습니다.

## 사용 흐름

1. 가상 화면 너비를 220~420px 범위에서 조절하고 고정 너비와 반응형 구성의 실제 가로 초과값을 비교합니다.
2. 수정 전후의 알림 설정을 각각 켜고 저장합니다. 다시 열기 시뮬레이션에서 메모리만 저장한 예제는 초기화되고 브라우저 저장소를 사용하는 예제는 값이 유지됩니다.
3. 전체 검증 실행 버튼을 누르면 CSS 오류 재현 및 수정, JavaScript 오류 재현 및 수정 결과 네 가지를 비교합니다. JavaScript 검증은 격리된 메모리 저장소를 사용하므로 현재 화면 설정을 교체하지 않습니다.
4. 예제 초기화로 테스트와 저장된 가상 설정을 제거할 수 있습니다. 다른 브라우저 데이터는 접근하지 않습니다.

코드의 수정 예시는 CSS 폭과 배치 규칙, JavaScript 저장소 이용 방식의 변경을 보여 줍니다. 가상 주문과 설정은 실제 업체나 서비스와 관련이 없습니다. 고객 프로젝트에는 재현 자료와 실행 환경을 기준으로 오류 수정 범위를 별도로 확인해야 합니다.

## English

An interactive before/after web repair lab with an isolated responsive-layout failure, a settings persistence bug, and four runnable verification checks. It uses synthetic examples and local browser storage only.
