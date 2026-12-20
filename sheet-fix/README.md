# 엑셀 함수 수정과 데이터 정리 예제

가상 품목표를 이용한 두 가지 독립된 작업 예제입니다. 교정 전후의 실제 XLSX 파일, 처리 코드, 브라우저용 비교 화면을 제공합니다.

[결과 비교 화면](preview.html)

| 작업 | 수정 전 | 수정 후 |
| --- | --- | --- |
| 조회 함수 교정 | [lookup-before.xlsx](examples/lookup-before.xlsx) | [lookup-after.xlsx](examples/lookup-after.xlsx) |
| 중복 행 제거 | [cleanup-before.xlsx](examples/cleanup-before.xlsx) | [cleanup-after.xlsx](examples/cleanup-after.xlsx) |

## 조회 함수 교정

조회 품목 K-003은 표의 D9/F9에 존재합니다. 기존 수식의 범위가 8행에서 끝나도록 의도적으로 만든 오류 예제가 `lookup-before.xlsx`입니다. 수정 대상은 B4 셀 하나이고, 참조 범위의 마지막 행을 포함하도록 교정했습니다.

```text
수정 전 =INDEX($F$7:$F$8,MATCH(B3,$D$7:$D$8,0))
수정 후 =INDEX($F$7:$F$9,MATCH(B3,$D$7:$D$9,0))
```

LibreOffice(Calc)로 실제 재계산한 결과는 교정 전 `#N/A`, 교정 후 `25,000`입니다. 저장된 예제 파일에는 검증된 계산값이 포함되어 있습니다. B3 값을 K-001 또는 K-002로 바꿔도 각각 표의 해당 단가를 조회합니다. 이 공식은 Excel과 Google Sheets에서 사용할 수 있습니다. 예제에서는 Excel 워크북만 다뤘습니다.

## 데이터 정리

품목 ID를 기준으로 6개 데이터 행에서 뒤에 나온 중복 2개를 제외하고 최초 행을 유지합니다. 결과는 4행이며 원래 행 순서와 남은 항목 값을 유지합니다. 예제 코드의 입력 상한은 500행입니다.

## 재현 방법

Python 3.10 이상과 `openpyxl`이 필요합니다.

```sh
python3 -m venv .venv
# macOS/Linux
source .venv/bin/activate
# Windows PowerShell에서는 .venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python sheet_fix.py make-examples generated
python sheet_fix.py fix-lookup examples/lookup-before.xlsx own-lookup-after.xlsx
python sheet_fix.py clean-duplicates examples/cleanup-before.xlsx own-cleanup-after.xlsx
```

결과 파일 경로는 기존 파일이 없는 위치로 지정하세요. 스크립트가 새로 저장한 수식은 오픈 시 Excel이나 LibreOffice로 재계산합니다. `openpyxl`은 수식을 쓰고 보존하지만 자체 계산 엔진은 없습니다. 이 도구는 명시한 예제 워크북의 구조를 전제로 하며 다른 템플릿에 자동 적용하지 않습니다.

## English

A real XLSX before/after formula-fix example and independent deduplication example. The checked-in workbooks include the intentional `#N/A` before value and a LibreOffice-recalculated corrected value of 25,000. The provided Python script uses pinned openpyxl to reproduce workbook creation, formula repair and deduplication; it does not implement a formula evaluator.
