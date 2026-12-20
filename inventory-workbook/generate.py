"""Generate a location-specific, formula-driven inventory workbook with fictional data."""

import argparse
from datetime import date
from pathlib import Path

from openpyxl import Workbook
from openpyxl.formatting.rule import FormulaRule
from openpyxl.styles import Alignment, Font, PatternFill
from openpyxl.utils import get_column_letter
from openpyxl.workbook.defined_name import DefinedName
from openpyxl.worksheet.datavalidation import DataValidation


ITEM_END = 204
MOVE_END = 1004
NAVY = "203C50"
TEAL = "11796C"
LIGHT = "EAF5FB"
CALC = "F3F6F7"
ORANGE = "FFE7CF"
RED = "FDE2E2"
INK = "234356"
QTY_FORMAT = '#,##0;[Red](#,##0);0'


def style_sheet(ws, title, note, headers, widths):
    cols = len(headers)
    for row, value in ((1, title), (2, note)):
        ws.merge_cells(start_row=row, start_column=1, end_row=row, end_column=cols)
        cell = ws.cell(row, 1, value)
        cell.fill = PatternFill("solid", fgColor=NAVY if row == 1 else "F4F7F8")
        cell.font = Font(name="맑은 고딕", bold=row == 1, size=18 if row == 1 else 11,
                         color="FFFFFF" if row == 1 else INK)
        cell.alignment = Alignment(vertical="center", wrap_text=True)
        ws.row_dimensions[row].height = 38 if row == 1 else 34
    for index, label in enumerate(headers, 1):
        cell = ws.cell(4, index, label)
        cell.fill = PatternFill("solid", fgColor=TEAL)
        cell.font = Font(name="맑은 고딕", bold=True, color="FFFFFF")
        cell.alignment = Alignment(vertical="center", wrap_text=True)
        ws.column_dimensions[get_column_letter(index)].width = widths[index - 1]
    ws.row_dimensions[4].height = 28
    ws.freeze_panes = "A5"
    ws.sheet_view.showGridLines = False


def style_cells(ws, start, end, inputs, formulas):
    for row in ws.iter_rows(min_row=5, max_row=end, min_col=start, max_col=inputs + formulas):
        for cell in row:
            is_input = cell.column <= inputs
            cell.fill = PatternFill("solid", fgColor=LIGHT if is_input else CALC)
            cell.font = Font(name="맑은 고딕", size=11, color="1363A0" if is_input else INK)
            cell.alignment = Alignment(vertical="center")
    ws.auto_filter.ref = f"A4:{get_column_letter(inputs + formulas)}{end}"


def apply_validation(ws, ref, kind, formula1, formula2=None, operator=None, message="입력 형식을 확인하세요."):
    validation = DataValidation(type=kind, operator=operator, formula1=formula1, formula2=formula2,
                                allow_blank=True, showErrorMessage=True, errorStyle="stop",
                                errorTitle="입력 확인", error=message)
    ws.add_data_validation(validation)
    validation.add(ref)


def issue_rule(ws, ref, formula, color):
    ws.conditional_formatting.add(ref, FormulaRule(formula=[formula], fill=PatternFill("solid", fgColor=color)))


def build():
    wb = Workbook()
    overview = wb.active
    overview.title = "개요"
    items = wb.create_sheet("품목")
    moves = wb.create_sheet("입출고")
    review = wb.create_sheet("발주검토")

    style_sheet(overview, "재고관리 · 단일 창고", "가상 데이터 예시 | 파란색 셀에 입력하면 나머지 시트가 계산됩니다.",
                ("지표", "수량", "확인 기준"), (28, 17, 57))
    status_range = f"'품목'!$H$5:$H${ITEM_END}"
    move_state = f"'입출고'!$F$5:$F${MOVE_END}"
    panels = [
        ("유효 품목", f'=COUNTIF({status_range},"정상")+COUNTIF({status_range},"발주검토")+COUNTIF({status_range},"음수재고")', "필수 항목 및 품목코드가 유효한 품목 수"),
        ("현재고 합계", f"=SUM('품목'!G5:G{ITEM_END})", "유효 품목별 단위 수량 합계"),
        ("안전재고 이하", f'=COUNTIF({status_range},"발주검토")+COUNTIF({status_range},"음수재고")', "현재고가 안전재고보다 작거나 같음"),
        ("음수 재고", f'=COUNTIF({status_range},"음수재고")', "입고·출고 수량과 초기재고 확인 필요"),
        ("품목 입력 오류", f'=COUNTIF({status_range},"입력 확인")', "코드 중복 및 값의 형식 확인"),
        ("입출고 입력 오류", f'=COUNTIF({move_state},"입력 확인")', "잘못 입력된 거래행은 집계에서 제외"),
    ]
    for row, values in enumerate(panels, 5):
        for idx, value in enumerate(values, 1):
            cell = overview.cell(row, idx, value)
            cell.font = Font(name="맑은 고딕", bold=idx == 2, size=13 if idx == 2 else 11, color=INK)
            cell.fill = PatternFill("solid", fgColor=CALC if row % 2 else "FFFFFF")
            cell.alignment = Alignment(wrap_text=True, vertical="center")
            if idx == 2:
                cell.number_format = QTY_FORMAT
        overview.row_dimensions[row].height = 31
    overview.merge_cells("A12:C12")
    overview["A12"] = "입력 및 검토 순서"
    overview["A12"].font = Font(name="맑은 고딕", size=14, bold=True, color=TEAL)
    instructions = (
        "1. 품목 시트에서 고유 코드, 품명, 초기재고, 안전재고를 입력하세요.",
        "2. 입출고 시트의 날짜, 품목코드, 입고·출고 및 양수 수량을 기록하세요.",
        "3. 개요에서 입력 오류를 확인하고 발주검토 시트의 품목을 검토하세요.",
        "4. 현재고가 음수인 품목의 기록과 기초 재고를 점검하세요. 발주 결정은 담당자가 합니다.",
        f"예시 양식의 범위는 품목 {ITEM_END - 4}개, 거래 {MOVE_END - 4}행이며 모든 예시 자료는 가상입니다.",
    )
    for row, line in enumerate(instructions, 13):
        overview.merge_cells(start_row=row, start_column=1, end_row=row, end_column=3)
        cell = overview.cell(row, 1, line)
        cell.font = Font(name="맑은 고딕", size=11, color=INK)
        cell.alignment = Alignment(wrap_text=True, vertical="center")
        overview.row_dimensions[row].height = 26

    style_sheet(items, "품목과 현재고", "파란색 영역은 입력용입니다. 코드는 영문·숫자·하이픈처럼 고유하게 지정하고 수량은 0 이상 정수로 입력하세요.",
                ("품목코드", "품명", "초기재고", "안전재고", "누적 입고", "누적 출고", "현재고", "상태", "검토순번", "입력 검증"),
                (18, 29, 14, 14, 14, 14, 14, 18, 13, 14))
    style_cells(items, 1, ITEM_END, 4, 6)
    for row in range(5, ITEM_END + 1):
        valid = f'AND(A{row}<>"",B{row}<>"",ISNUMBER(C{row}),ISNUMBER(D{row}),SUMPRODUCT(--($A$5:$A${ITEM_END}=A{row}))=1,ISERROR(FIND("*",A{row})),ISERROR(FIND("?",A{row})),ISERROR(FIND("~",A{row})))'
        items[f"J{row}"] = f'=IF(COUNTA(A{row}:D{row})=0,"",IFERROR(IF({valid},IF(AND(C{row}>=0,D{row}>=0,C{row}<=1000000000,D{row}<=1000000000,MOD(C{row},1)=0,MOD(D{row},1)=0),"정상","입력 확인"),"입력 확인"),"입력 확인"))'
        for col, kind in (("E", "입고"), ("F", "출고")):
            items[f"{col}{row}"] = f'=IF(J{row}<>"정상","",SUMPRODUCT(--(\'입출고\'!$B$5:$B${MOVE_END}=A{row}),--(\'입출고\'!$C$5:$C${MOVE_END}="{kind}"),--(\'입출고\'!$F$5:$F${MOVE_END}="정상"),IFERROR(1*\'입출고\'!$D$5:$D${MOVE_END},0)))'
        items[f"G{row}"] = f'=IF(J{row}<>"정상","",C{row}+E{row}-F{row})'
        items[f"H{row}"] = f'=IF(J{row}<>"정상",J{row},IF(G{row}<0,"음수재고",IF(G{row}<=D{row},"발주검토","정상")))'
        items[f"I{row}"] = f'=IF(OR(H{row}="발주검토",H{row}="음수재고"),COUNTIF(H$5:H{row},"발주검토")+COUNTIF(H$5:H{row},"음수재고"),"")'
        items[f"A{row}"].number_format = "@"
        for col in "CDEFG":
            items[f"{col}{row}"].number_format = QTY_FORMAT
    items.column_dimensions["I"].hidden = True
    items.column_dimensions["J"].hidden = True
    items.auto_filter.ref = f"A4:H{ITEM_END}"
    wb.defined_names.add(DefinedName("ItemCodes", attr_text=f"'품목'!$A$5:$A${ITEM_END}"))
    sample_items = [("ITM-01", "원두 200g", 40, 15), ("ITM-02", "드립 필터", 20, 12), ("ITM-03", "종이컵", 35, 10), ("ITM-04", "선물 상자", 8, 8)]
    for row_index, values in enumerate(sample_items, 5):
        for col, value in enumerate(values, 1):
            items.cell(row_index, col, value)
    apply_validation(items, f"C5:D{ITEM_END}", "whole", "0", "1000000000", "between", "0 이상 정수(최대 10억)를 입력하세요.")
    issue_rule(items, f"H5:H{ITEM_END}", '$H5="발주검토"', ORANGE)
    issue_rule(items, f"H5:H{ITEM_END}", 'OR($H5="음수재고",$H5="입력 확인")', RED)

    style_sheet(moves, "입출고 기록", "고유 품목코드를 선택하고 입고 또는 출고를 구분해 수량을 입력하세요. 유효한 행만 현재고 집계에 반영됩니다.",
                ("일자", "품목코드", "구분", "수량", "메모", "검증"), (17, 20, 15, 14, 42, 18))
    style_cells(moves, 1, MOVE_END, 5, 1)
    for row in range(5, MOVE_END + 1):
        valid = f'AND(ISNUMBER(A{row}),A{row}>=DATE(2000,1,1),A{row}<DATE(2100,1,1),MOD(A{row},1)=0,B{row}<>"",ISERROR(FIND("*",B{row})),ISERROR(FIND("?",B{row})),ISERROR(FIND("~",B{row})),SUMPRODUCT(--(\'품목\'!$A$5:$A${ITEM_END}=B{row}),--(\'품목\'!$J$5:$J${ITEM_END}="정상"))=1,OR(C{row}="입고",C{row}="출고"),ISNUMBER(D{row}),D{row}>0,D{row}<=1000000000,MOD(D{row},1)=0)'
        moves[f"F{row}"] = f'=IF(COUNTA(A{row}:E{row})=0,"",IFERROR(IF({valid},"정상","입력 확인"),"입력 확인"))'
        moves[f"A{row}"].number_format = "yyyy-mm-dd"
        moves[f"B{row}"].number_format = "@"
        moves[f"D{row}"].number_format = QTY_FORMAT
    entries = [
        (date(2026,12,1),"ITM-01","입고",10,"가상 입고 A"),
        (date(2026,12,1),"ITM-01","출고",12,"가상 출고 A"),
        (date(2026,12,2),"ITM-02","입고",3,"가상 입고 B"),
        (date(2026,12,3),"ITM-02","출고",15,"가상 출고 B"),
        (date(2026,12,3),"ITM-03","출고",5,"가상 출고 C"),
    ]
    for row_index, values in enumerate(entries, 5):
        for col, value in enumerate(values, 1):
            moves.cell(row_index, col, value)
    apply_validation(moves, f"A5:A{MOVE_END}", "date", "DATE(2000,1,1)", "DATE(2099,12,31)", "between", "날짜를 입력하세요.")
    apply_validation(moves, f"B5:B{MOVE_END}", "list", "ItemCodes", message="등록된 품목코드를 선택하세요.")
    apply_validation(moves, f"C5:C{MOVE_END}", "list", '"입고,출고"', message="입고 또는 출고를 선택하세요.")
    apply_validation(moves, f"D5:D{MOVE_END}", "whole", "1", "1000000000", "between", "1 이상 정수(최대 10억)를 입력하세요.")
    issue_rule(moves, f"F5:F{MOVE_END}", '$F5="입력 확인"', RED)

    style_sheet(review, "안전재고 이하 · 발주 검토", "안전재고 이하 품목과 음수재고를 자동 표시합니다. 실제 발주 수량 및 여부는 담당자가 결정합니다.",
                ("품목코드", "품명", "현재고", "안전재고", "상태"), (20, 34, 15, 15, 21))
    style_cells(review, 1, ITEM_END, 0, 5)
    for row in range(5, ITEM_END + 1):
        for output, source in (("A", "A"),("B", "B"),("C", "G"),("D", "D"),("E", "H")):
            review[f"{output}{row}"] = f'=IFERROR(INDEX(\'품목\'!${source}$5:${source}${ITEM_END},MATCH(ROWS($A$5:A{row}),\'품목\'!$I$5:$I${ITEM_END},0)),"")'
        for col in "CD":
            review[f"{col}{row}"].number_format = QTY_FORMAT
    issue_rule(review, f"E5:E{ITEM_END}", '$E5="발주검토"', ORANGE)
    issue_rule(review, f"E5:E{ITEM_END}", '$E5="음수재고"', RED)
    wb.calculation.fullCalcOnLoad = True
    wb.calculation.forceFullCalc = True
    return wb


def main():
    parser = argparse.ArgumentParser(description="가상 예시 재고관리 엑셀을 생성합니다.")
    parser.add_argument("-o", "--output", type=Path, default=Path("inventory.xlsx"))
    args = parser.parse_args()
    if args.output.suffix.lower() != ".xlsx":
        parser.error("XLSX 경로를 지정하세요.")
    build().save(args.output)
    print(f"생성: {args.output}")


if __name__ == "__main__":
    main()
