# 입출고 재고관리 엑셀

매장 또는 창고 한 곳의 재고를 기록하고 품목별 현재고와 안전재고 이하 목록을 확인하는 독립형 XLSX 통합문서입니다. 실제 고객·매장 자료 대신 가상의 품목과 거래를 포함합니다.

## 사용 방법

1. `inventory.xlsx`를 Microsoft Excel에서 엽니다. 필요시 자동 계산을 켭니다.
2. `품목`에서 고유 품목코드, 품명, 초기재고, 안전재고(모두 파란색 입력 영역)를 수정하거나 빈 행에 입력합니다. 코드에 `*`, `?`, `~` 문자는 사용하지 않습니다. 대소문자를 구분해 별도 코드를 만들지 않습니다.
3. `입출고`에서 거래일, 품목코드, 입고/출고, 양수 정수 수량과 메모를 기록합니다. 드롭다운으로 품목·구분을 선택할 수 있습니다.
4. `개요`에서 입력 오류 수를 먼저 확인하고 `발주검토`의 안전재고 이하 및 음수재고 품목을 검토합니다.

잘못된 거래행은 검증 열에 `입력 확인`으로 나타나고 재고 계산에서 제외됩니다. 품목 코드 중복이나 숫자 형식 오류도 확인 대상으로 표시됩니다. 직접 붙여 넣으면 Excel 자체 입력 검증을 통과하지 못할 수 있으므로 검증 지표를 확인하세요. 수량과 설정값은 정수입니다. 초기재고와 안전재고는 0 이상, 이동 수량은 1 이상입니다. 회색 열은 계산식이므로 수정하지 않습니다.

가상 샘플의 현재고는 ITM-01 38, ITM-02 8, ITM-03 30, ITM-04 8이며, 총 84개입니다. ITM-02와 ITM-04가 발주검토 목록에 표시됩니다. 사용자가 안전재고를 바꾸거나 거래를 추가하면 목록이 갱신됩니다.

기본 범위는 200개 품목과 1,000개 거래행입니다. 동일한 한 개 창고를 전제로 합니다. 상품 단위 수량만 집계하며 원가, 로트, 바코드, 자동 발주 및 외부 API 연동은 포함하지 않습니다.

## 재생성

Python 3.10 이상에서 실행하면 가상 자료가 포함된 동일 양식을 재생성할 수 있습니다.

```bash
python3 -m pip install -r requirements.txt
python3 generate.py -o inventory.xlsx
```

## English

Open `inventory.xlsx` in Excel. The blue cells accept item codes, opening and safety stock, and stock movement records. The workbook validates inputs, calculates each current balance and builds a compact low-stock review list. It supports one fictional location with 200 item rows and 1,000 movement rows. Run `python3 generate.py -o inventory.xlsx` to regenerate the sample after installing requirements.
