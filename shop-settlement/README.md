# 쇼핑몰 매출 정산 검토 도구

한 쇼핑몰의 가상 주문 내역을 읽어 매출, 환불, 수수료, 정산금과 검토 대상 행을 XLSX로 정리하는 공개 작업 예시입니다. 실제 고객 정보나 특정 쇼핑몰의 내부 포맷은 포함하지 않습니다.

## 실행

Python 3.10 이상을 설치한 뒤 이 디렉터리에서 실행합니다.

```bash
python3 -m pip install -r requirements.txt
python3 settlement.py sample-orders.csv -o settlement-report.xlsx
```

미리 생성한 `sample-report.xlsx`를 엑셀에서 바로 열어 확인할 수 있습니다. 실제 주문 파일을 사용하는 경우 `sample-orders.csv`와 같은 헤더로 변환해 원본 파일 대신 입력합니다. UTF-8/CP949 CSV 및 첫 행에 헤더가 있는 활성 XLSX 시트를 처리합니다. 주문번호는 텍스트로 저장해야 선행 0이 보존됩니다. 금액은 정수 원으로 입력합니다.

## 집계 기준

- `매출`에는 취소 전 판매 금액, `환불`에는 원본의 양수 환불 금액을 기록합니다. `완료`는 환불 0, `부분환불`은 매출보다 적은 양수, `취소`·`환불`은 매출 전액을 환불하는 상태입니다.
- 순매출은 매출에서 환불을 빼고, 계산 정산금은 순매출에서 기록된 수수료를 뺍니다. 기록 정산금과 계산 정산금의 차이를 별도로 표시합니다. 수수료 및 정산금의 음수 조정을 허용합니다.
- 중복 주문번호는 해당하는 모든 행을 제외하고 확인 대상으로 표시합니다. 주문 식별값, 일자, 상태, 금액 누락·형식 오류 또한 제외합니다. 유효한 행의 정산 차이는 합계에 포함한 뒤 검토 사항으로 표시합니다.
- 검토 목록에는 원본 행 번호와 입력 금액, 차이, 집계 포함 여부가 기록됩니다. 원본 탭을 대조해 원본 파일을 수정한 뒤 다시 실행합니다.

가상 샘플은 입력 8행, 집계 4행, 제외 4행입니다. 매출 265,000원, 환불 65,000원, 순매출 200,000원, 수수료 10,000원, 기록 정산금 189,900원, 계산 정산금 190,000원 및 차이 -100원으로 검증했습니다.

쇼핑몰마다 정산 형식과 수수료·부분환불 규칙이 다릅니다. 이 예시는 단일 주문번호와 원 단위 자료의 한 가지 집계 규칙을 구현한 것이며 실제 정산에 적용하기 전 해당 쇼핑몰의 기준을 확인해야 합니다. 복수 쇼핑몰, 정산 예정일 계산, 세무 처리, API 연결은 범위 외입니다.

## English

Run `python3 settlement.py sample-orders.csv -o settlement-report.xlsx` after installing `requirements.txt`. The workbook includes a Korean settlement summary, row-level review and original required fields for fictional one-shop orders. Integer KRW totals exclude duplicates and structurally invalid rows. Actual marketplace schemas and accounting policies require adaptation.
