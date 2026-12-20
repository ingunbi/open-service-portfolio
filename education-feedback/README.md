# 평가 작업실 — 교육 평가·피드백 데모

가상 학습자 번호에 평가 기준을 적용해 점수를 합산하고, 담당자가 검토할 문구 초안을 만드는 독립 실행형 웹 데모입니다.

## 실행

이 폴더에서 실행합니다.

```sh
python3 -m http.server 8000
```

브라우저에서 http://localhost:8000 을 엽니다. 빌드 및 외부 API가 필요 없습니다.

## 사용 흐름

1. 기본 평가 기준 3개의 이름, 만점, 70% 이상·미만에 적용할 문구를 확인하거나 편집합니다.
2. 학습자 번호와 점수를 직접 입력합니다. 입력 열은 1세트, 최대 100명의 가상 번호를 지원합니다. 엑셀에서 CSV UTF-8로 내보낸 자료는 예제 양식과 열 이름을 일치시켜 가져올 수 있습니다.
3. 점수가 모두 유효한 학습자의 합계가 표시됩니다. 한 명의 피드백 초안을 생성하거나 입력된 점수가 유효한 모든 빈 초안을 채울 수 있습니다. 기존 편집 내용은 전체 채우기에서 유지합니다.
4. 담당자가 문구를 검토·편집하고 검토 완료로 표시합니다. 기준이나 점수 변경 시 검토 상태가 해제됩니다.
5. XLSX 내보내기로 점수·합계·검토 상태·피드백을 한 엑셀 파일로 받습니다. 빈칸 및 범위 초과는 확인 필요 상태로 출력됩니다.

데이터는 현재 브라우저 localStorage에 저장됩니다. 실제 학생 정보나 성적을 입력하지 마세요. 데모는 규칙에 따른 문구 초안을 제공하며 교육상의 판단이나 평가 확정은 담당자가 진행해야 합니다. 운영 환경에는 기관별 양식 연결, 데이터 접근 제어, 보호 정책이 필요합니다.

## English

A standalone Korean-language rubric and learner feedback prototype. It validates scores, creates rule-based draft feedback for human review, supports CSV input and exports an actual XLSX workbook without external libraries.
