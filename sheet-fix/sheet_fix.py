#!/usr/bin/env python3
"""Create and correct a bounded, original fictional spreadsheet example."""

import argparse
from pathlib import Path

from openpyxl import Workbook, load_workbook
from openpyxl.comments import Comment
from openpyxl.styles import Alignment, Font, PatternFill
from openpyxl.utils import get_column_letter
from openpyxl.workbook.properties import CalcProperties

LOOKUP_SHEET = '품목 조회'
CLEAN_SHEET = '품목 목록'
BROKEN_FORMULA = '=INDEX($F$7:$F$8,MATCH(B3,$D$7:$D$8,0))'
FIXED_FORMULA = '=INDEX($F$7:$F$9,MATCH(B3,$D$7:$D$9,0))'
HEADERS = ('품목 ID', '품목명', '분류')
MAX_ROWS = 500


def font(cell, *, size=11, bold=False, color='25394F'):
    cell.font = Font(name='Arial', size=size, bold=bold, color=color)
    cell.alignment = Alignment(vertical='center')


def fill(cell, color):
    cell.fill = PatternFill('solid', fgColor=color)


def header(cell):
    font(cell, bold=True, color='FFFFFF')
    fill(cell, '216D75')


def data_style(cell, index):
    font(cell)
    fill(cell, 'F0F5F7' if index % 2 else 'FFFFFF')


def setup_sheet(sheet, widths):
    sheet.sheet_view.showGridLines = False
    for idx, width in enumerate(widths, 1):
        sheet.column_dimensions[get_column_letter(idx)].width = width
    for row in range(1, 14):
        sheet.row_dimensions[row].height = 24


def save_new(workbook, path):
    if path.exists():
        raise ValueError(f'기존 파일을 덮어쓸 수 없습니다: {path}')
    workbook.save(path)


def create_lookup(path):
    workbook = Workbook()
    sheet = workbook.active
    sheet.title = LOOKUP_SHEET
    setup_sheet(sheet, [16, 25, 4, 16, 25, 18])
    sheet.merge_cells('A1:F1')
    sheet['A1'] = '품목 단가 조회 | 가상 예제 (교정 전)'
    font(sheet['A1'], size=18, bold=True, color='14344B')
    sheet['A3'] = '조회할 ID'
    sheet['B3'] = 'K-003'
    sheet['B3'].comment = Comment('파란색 입력 셀. 표 D7:D9의 가상 ID를 입력합니다.', 'Demo')
    font(sheet['A3'], bold=True)
    font(sheet['B3'], bold=True, color='1258B0')
    fill(sheet['B3'], 'E4EFFC')
    sheet['A4'] = '조회 단가 (원)'
    sheet['B4'] = BROKEN_FORMULA
    font(sheet['A4'], bold=True)
    font(sheet['B4'], bold=True, color='A52538')
    fill(sheet['B4'], 'FCE4E7')
    sheet['B4'].number_format = '#,##0'
    sheet['B4'].comment = Comment('의도적으로 잘못된 조회 범위입니다. 마지막 품목 K-003은 두 조회 범위에서 누락됐습니다.', 'Demo')
    sheet.merge_cells('A6:B6')
    sheet['A6'] = '예제 설명'
    font(sheet['A6'], bold=True, color='216D75')
    sheet.merge_cells('A7:B8')
    sheet['A7'] = '표의 마지막 행이 조회 범위에서 빠져 오류가 발생합니다.'
    font(sheet['A7']); sheet['A7'].alignment = Alignment(wrap_text=True, vertical='center')
    sheet.merge_cells('D11:F11')
    sheet['D11'] = '모든 품목과 가격은 가상 데이터입니다.'
    font(sheet['D11'], color='61778A')
    for cell, label in zip(sheet[6][3:6], ['품목 ID', '품목명', '단가 (원)']):
        cell.value = label
        header(cell)
    for row, values in enumerate([('K-001', '노트', 6500), ('K-002', '트레이', 18000), ('K-003', '수납 상자', 25000)], 7):
        for column, value in enumerate(values, 4):
            cell = sheet.cell(row, column, value)
            data_style(cell, row)
            if column == 6:
                cell.number_format = '#,##0'
    workbook.calculation = CalcProperties(calcMode='auto', fullCalcOnLoad=True)
    save_new(workbook, path)


def fix_lookup(source, dest):
    workbook = load_workbook(source)
    if workbook.sheetnames != [LOOKUP_SHEET]:
        raise ValueError('이 예제의 품목 조회 시트만 지원합니다.')
    sheet = workbook[LOOKUP_SHEET]
    if sheet['B4'].value != BROKEN_FORMULA:
        raise ValueError('교정 대상으로 설계한 조회식과 일치하지 않습니다.')
    sheet['B4'] = FIXED_FORMULA
    sheet['B4'].comment = Comment('조회 범위를 D7:D9, F7:F9로 교정했습니다. 표의 K-003 단가는 25,000원입니다.', 'Demo')
    font(sheet['B4'], bold=True, color='126B55')
    fill(sheet['B4'], 'DCF5E8')
    sheet['A1'] = '품목 단가 조회 | 가상 예제 (교정 후)'
    sheet['A7'] = '조회 범위에 마지막 행을 포함해 올바른 단가를 조회합니다.'
    workbook.calculation = CalcProperties(calcMode='auto', fullCalcOnLoad=True)
    save_new(workbook, dest)


def write_clean_sheet(path, rows, corrected=False):
    workbook = Workbook()
    sheet = workbook.active
    sheet.title = CLEAN_SHEET
    setup_sheet(sheet, [18, 28, 20])
    sheet.merge_cells('A1:C1')
    sheet['A1'] = '가상 품목 목록 | 중복 정리 ' + ('후' if corrected else '전')
    font(sheet['A1'], size=18, bold=True)
    sheet.merge_cells('A2:C2')
    sheet['A2'] = '품목 ID 기준으로 첫 행을 유지합니다.'
    font(sheet['A2'], color='61778A')
    sheet.append(list(HEADERS))
    for cell in sheet[3]:
        header(cell)
    seen = set()
    for index, row in enumerate(rows, 4):
        sheet.append(row)
        for cell in sheet[index]:
            data_style(cell, index)
            if row[0] in seen:
                fill(cell, 'FCE4E7')
        seen.add(row[0])
    sheet.freeze_panes = 'A4'
    sheet.auto_filter.ref = f'A3:C{3+len(rows)}'
    save_new(workbook, path)


def clean_duplicates(source, dest):
    workbook = load_workbook(source)
    if workbook.sheetnames != [CLEAN_SHEET]:
        raise ValueError('이 예제의 품목 목록 시트만 지원합니다.')
    sheet = workbook[CLEAN_SHEET]
    if tuple(cell.value for cell in sheet[3]) != HEADERS:
        raise ValueError('예제 열 구조와 일치하지 않습니다.')
    records = []
    seen = set()
    duplicates = 0
    for row in sheet.iter_rows(min_row=4, max_col=3, values_only=True):
        if all(value is None for value in row):
            continue
        if len(records) + duplicates >= MAX_ROWS:
            raise ValueError('입력 데이터 최대 500행을 초과했습니다.')
        key = row[0]
        if not isinstance(key, str) or not key.strip():
            raise ValueError('모든 데이터 행에 텍스트 품목 ID가 필요합니다.')
        if key in seen:
            duplicates += 1
            continue
        seen.add(key)
        records.append(row)
    if not records:
        raise ValueError('정리할 데이터 행이 없습니다.')
    write_clean_sheet(dest, records, corrected=True)
    print(f'{len(records) + duplicates}행 입력 → {len(records)}행 결과 (중복 {duplicates}행 제외)')


def make_examples(directory):
    directory.mkdir(parents=True, exist_ok=True)
    names = ['lookup-before.xlsx', 'lookup-after.xlsx', 'cleanup-before.xlsx', 'cleanup-after.xlsx']
    for name in names:
        if (directory / name).exists():
            raise ValueError('예제 파일이 이미 존재합니다. 새로운 폴더를 지정해 주세요.')
    create_lookup(directory / names[0])
    fix_lookup(directory / names[0], directory / names[1])
    write_clean_sheet(directory / names[2], [
        ('S-001', '파우치', '생활'), ('S-002', '노트', '문구'), ('S-002', '노트', '문구'),
        ('S-003', '머그', '주방'), ('S-001', '파우치', '생활'), ('S-004', '트레이', '문구'),
    ])
    clean_duplicates(directory / names[2], directory / names[3])
    print(f'예제 4개 생성: {directory}')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    commands = parser.add_subparsers(dest='command', required=True)
    examples = commands.add_parser('make-examples')
    examples.add_argument('directory', type=Path)
    for command in ('fix-lookup', 'clean-duplicates'):
        sub = commands.add_parser(command)
        sub.add_argument('source', type=Path)
        sub.add_argument('dest', type=Path)
    args = parser.parse_args()
    try:
        if args.command == 'make-examples':
            make_examples(args.directory)
        elif args.command == 'fix-lookup':
            fix_lookup(args.source, args.dest)
        else:
            clean_duplicates(args.source, args.dest)
    except (OSError, ValueError) as error:
        parser.exit(1, f'오류: {error}\n')


if __name__ == '__main__':
    main()
