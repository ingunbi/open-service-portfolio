"""Produce a reviewable one-shop settlement workbook from a CSV or XLSX export."""

import argparse
import csv
import io
import re
from collections import Counter
from datetime import date, datetime
from decimal import Decimal, InvalidOperation
from pathlib import Path
from zipfile import BadZipFile

from openpyxl import Workbook, load_workbook
from openpyxl.styles import Alignment, Font, PatternFill
from openpyxl.utils import get_column_letter
from openpyxl.utils.exceptions import IllegalCharacterError, InvalidFileException


HEADERS = ("주문번호", "주문일", "상태", "매출", "수수료", "환불", "정산금")
STATUSES = ("완료", "부분환불", "취소", "환불")
BLUE = "22496D"
TEAL = "0F766E"
PALE = "EAF2F8"
WARN = "FDE7D8"
EXCEL_MAX = 999_999_999_999_999


def read_matrix(path):
    if path.suffix.lower() == ".xlsx":
        workbook = load_workbook(path, read_only=True, data_only=True)
        try:
            return list(workbook.active.values)
        finally:
            workbook.close()
    if path.suffix.lower() != ".csv":
        raise ValueError("CSV 또는 XLSX 파일을 지정하세요.")
    data = path.read_bytes()
    for encoding in ("utf-8-sig", "cp949"):
        try:
            return list(csv.reader(io.StringIO(data.decode(encoding), newline=""), strict=True))
        except UnicodeDecodeError:
            continue
    raise ValueError("CSV 인코딩은 UTF-8 또는 CP949여야 합니다.")


def clean(value):
    return "" if value is None else str(value).strip()


def read_orders(path):
    matrix = read_matrix(path)
    if not matrix:
        raise ValueError("입력 파일에 헤더가 없습니다.")
    labels = [clean(value) for value in matrix[0]]
    if any(labels.count(header) != 1 for header in HEADERS):
        raise ValueError("필수 열을 정확히 한 번씩 지정하세요: " + ", ".join(HEADERS))
    positions = [labels.index(header) for header in HEADERS]
    rows = []
    for number, values in enumerate(matrix[1:], 2):
        if not any(clean(value) for value in values):
            continue
        row = {header: values[i] if i < len(values) else None for header, i in zip(HEADERS, positions)}
        row["원본행"] = number
        rows.append(row)
    return rows


def parse_won(value):
    if isinstance(value, bool) or not clean(value):
        raise ValueError("빈값 또는 논리값")
    raw = clean(value).removeprefix("₩").strip()
    if isinstance(value, str) and not re.fullmatch(r"[+-]?(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.0+)?", raw):
        raise ValueError("금액 형식 오류")
    try:
        amount = Decimal(raw.replace(",", ""))
        if not amount.is_finite() or amount != amount.to_integral_value():
            raise ValueError("정수 원 단위 필요")
        # Excel's 15-significant-digit precision also limits exact report cells.
        if abs(amount) > EXCEL_MAX:
            raise ValueError("엑셀 정수 표시 범위 초과")
        return int(amount)
    except InvalidOperation as exc:
        raise ValueError("금액 형식 오류") from exc


def parse_date(value):
    if isinstance(value, datetime):
        return value.date()
    if isinstance(value, date):
        return value
    return date.fromisoformat(clean(value))


def analyze(rows):
    duplicate_counts = Counter(clean(row["주문번호"]) for row in rows)
    report = []
    totals = {key: 0 for key in ("매출", "수수료", "환불", "순매출", "정산금", "계산정산", "정산차이")}
    for row in rows:
        order_id = clean(row["주문번호"])
        status = clean(row["상태"])
        errors = []
        if not order_id:
            errors.append("주문번호 누락")
        elif duplicate_counts[order_id] > 1:
            errors.append("중복 주문번호")
        try:
            order_date = parse_date(row["주문일"])
        except (ValueError, TypeError):
            order_date = clean(row["주문일"])
            errors.append("주문일 확인")
        if status not in STATUSES:
            errors.append("상태 확인")
        amounts = {}
        for key in ("매출", "수수료", "환불", "정산금"):
            try:
                amounts[key] = parse_won(row[key])
            except (ValueError, TypeError):
                amounts[key] = None
                errors.append(f"{key} 누락/형식")
        gross, refund = amounts["매출"], amounts["환불"]
        if gross is not None and refund is not None:
            if gross < 0 or not 0 <= refund <= gross:
                errors.append("매출/환불 범위")
            elif status == "완료" and refund != 0:
                errors.append("완료 건 환불액")
            elif status in ("취소", "환불") and refund != gross:
                errors.append("전액 환불 확인")
            elif status == "부분환불" and not 0 < refund < gross:
                errors.append("부분환불 확인")
        valid = not errors
        difference = None
        calculated = None
        net = None
        if all(amount is not None for amount in amounts.values()):
            net = gross - refund
            calculated = net - amounts["수수료"]
            difference = amounts["정산금"] - calculated
            if any(abs(amount) > EXCEL_MAX for amount in (net, calculated, difference)):
                raise ValueError(f"원본 {row['원본행']}행의 정산 계산값이 엑셀 정수 표시 범위를 넘었습니다.")
        if valid:
            for key, amount in amounts.items():
                totals[key] += amount
            totals["순매출"] += net
            totals["계산정산"] += calculated
            totals["정산차이"] += difference
        warnings = errors + (["기록정산과 차이"] if difference else [])
        report.append({"원본행": row["원본행"], "주문번호": order_id, "주문일": order_date,
                       "상태": status, **amounts, "순매출": net, "계산정산": calculated,
                       "정산차이": difference, "집계 포함": "포함" if valid else "제외",
                       "확인 사항": " / ".join(warnings) if warnings else "정상"})
    if any(abs(value) > EXCEL_MAX for value in totals.values()):
        raise ValueError("집계 금액이 엑셀에서 정수 원 단위로 정확하게 표시 가능한 범위를 넘었습니다.")
    return report, totals


def format_sheet(sheet, title, note, columns, widths, rows):
    count = len(columns)
    sheet.merge_cells(start_row=1, start_column=1, end_row=1, end_column=count)
    sheet["A1"] = title
    sheet["A1"].fill = PatternFill("solid", fgColor=BLUE)
    sheet["A1"].font = Font(name="맑은 고딕", bold=True, size=18, color="FFFFFF")
    sheet["A1"].alignment = Alignment(vertical="center")
    sheet.row_dimensions[1].height = 36
    sheet.merge_cells(start_row=2, start_column=1, end_row=2, end_column=count)
    sheet["A2"] = note
    sheet["A2"].font = Font(name="맑은 고딕", italic=True, color="475569", size=10)
    sheet.row_dimensions[2].height = 27
    for i, value in enumerate(columns, 1):
        cell = sheet.cell(4, i, value)
        cell.fill = PatternFill("solid", fgColor=TEAL)
        cell.font = Font(name="맑은 고딕", bold=True, color="FFFFFF")
        cell.alignment = Alignment(vertical="center")
        sheet.column_dimensions[get_column_letter(i)].width = widths[i - 1]
    sheet.row_dimensions[4].height = 26
    for r, values in enumerate(rows, 5):
        for c, value in enumerate(values, 1):
            cell = sheet.cell(r, c, value)
            if isinstance(value, str):
                cell.data_type = "s"  # preserve literal text, including possible spreadsheet expressions
            cell.font = Font(name="맑은 고딕", size=10, color="19324D")
            if r % 2:
                cell.fill = PatternFill("solid", fgColor=PALE)
            if isinstance(value, int):
                cell.number_format = '#,##0;[Red](#,##0);0'
            elif isinstance(value, date):
                cell.number_format = 'yyyy-mm-dd'
            cell.alignment = Alignment(vertical="center")
    sheet.freeze_panes = "A5"
    sheet.sheet_view.showGridLines = False
    sheet.auto_filter.ref = f"A4:{get_column_letter(count)}{max(sheet.max_row, 4)}"


def write_report(output, rows, report, totals):
    wb = Workbook()
    summary = wb.active
    summary.title = "정산요약"
    included = sum(row["집계 포함"] == "포함" for row in report)
    issues = sum(row["확인 사항"] != "정상" for row in report)
    summary_rows = [
        ("원본 주문행", len(rows), "빈 행 제외"),
        ("집계 포함 주문행", included, "필수 값과 상태가 유효한 단일 주문번호"),
        ("집계 제외 주문행", len(rows) - included, "중복·누락·잘못된 상태 및 금액 제외"),
        ("확인 필요 행", issues, "정산 차이는 집계에 포함하되 확인 표시"),
        ("매출 합계", totals["매출"], "원본 매출"),
        ("환불 합계", totals["환불"], "양수 환불액"),
        ("순매출", totals["순매출"], "매출 - 환불"),
        ("수수료 합계", totals["수수료"], "원본 수수료"),
        ("원본 정산금", totals["정산금"], "기록된 정산금"),
        ("계산 정산금", totals["계산정산"], "순매출 - 수수료"),
        ("정산 차이", totals["정산차이"], "원본 - 계산 정산금"),
    ]
    format_sheet(summary, "쇼핑몰 정산 요약", "검토 도구 | 합의된 예시 기준 | 금액 단위 원", ("항목", "합계", "기준"), (25, 18, 49), summary_rows)
    details = wb.create_sheet("검토목록")
    keys = ("원본행", "주문번호", "주문일", "상태", "매출", "수수료", "환불", "정산금", "순매출", "계산정산", "정산차이", "집계 포함", "확인 사항")
    format_sheet(details, "주문별 정산 검토", "제외 행은 자동 집계에서 제외했습니다. 중복 주문은 원본을 확인해 다시 실행하세요.", keys,
                 (10, 18, 15, 15, 14, 14, 14, 14, 14, 14, 14, 14, 42),
                 ([row[key] for key in keys] for row in report))
    for index, row in enumerate(report, 5):
        if row["확인 사항"] != "정상":
            for cell in details[index]:
                cell.fill = PatternFill("solid", fgColor=WARN)
    raw = wb.create_sheet("원본")
    format_sheet(raw, "원본 주문 행", "개인정보가 없는 가상 샘플 또는 사용자가 지정한 파일의 필수 열", ("원본행", *HEADERS), (10,18,15,15,15,15,15,15),
                 ([row["원본행"], *(row[key] for key in HEADERS)] for row in rows))
    wb.save(output)


def main():
    parser = argparse.ArgumentParser(description="한 쇼핑몰의 주문 자료를 엑셀 정산 검토표로 변환합니다.")
    parser.add_argument("input", type=Path, help="입력 CSV 또는 XLSX")
    parser.add_argument("-o", "--output", type=Path, default=Path("settlement-report.xlsx"))
    args = parser.parse_args()
    try:
        if args.output.suffix.lower() != ".xlsx" or args.input.resolve() == args.output.resolve():
            raise ValueError("원본과 다른 XLSX 출력 경로를 지정하세요.")
        rows = read_orders(args.input)
        report, totals = analyze(rows)
        write_report(args.output, rows, report, totals)
        print(f"저장: {args.output} | {len(rows)}행 | 순매출 {totals['순매출']:,}원 | 원본 정산금 {totals['정산금']:,}원")
    except (ValueError, OSError, csv.Error, BadZipFile, InvalidFileException, IllegalCharacterError) as exc:
        parser.exit(1, f"변환 실패: {exc}\n")


if __name__ == "__main__":
    main()
