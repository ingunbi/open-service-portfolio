#!/usr/bin/env python3
"""Copy files into a fresh directory with predictable names; never rename originals."""

import argparse
import csv
import re
import shutil
import tempfile
from pathlib import Path

MAX_FILES = 100


def plan_files(source, output, prefix, extension):
    source = source.resolve(strict=True)
    output = output.resolve()
    if not source.is_dir():
        raise ValueError('입력 경로는 폴더여야 합니다.')
    if source == output or source in output.parents or output in source.parents:
        raise ValueError('출력 폴더는 입력 폴더와 분리해 주세요.')
    if output.exists() or not output.parent.is_dir():
        raise ValueError('상위 경로가 존재하며 아직 생성되지 않은 출력 폴더가 필요합니다.')
    if not re.fullmatch(r'[A-Za-z0-9가-힣_-]{1,40}', prefix):
        raise ValueError('접두사는 영문·숫자·한글·밑줄·하이픈만 최대 40자입니다.')
    if extension and not re.fullmatch(r'\.[A-Za-z0-9]{1,12}', extension):
        raise ValueError('확장자는 .txt 또는 .png처럼 입력해 주세요.')
    candidates = sorted(source.iterdir(), key=lambda p: (p.name.casefold(), p.name))
    files = [p for p in candidates if not p.is_symlink() and p.is_file()
             and (not extension or p.suffix.casefold() == extension.casefold())]
    if not 1 <= len(files) <= MAX_FILES:
        raise ValueError(f'선택된 파일 수는 1~{MAX_FILES}개여야 합니다 (현재 {len(files)}개).')
    return [(file, f'{prefix}_{index:03d}{file.suffix}') for index, file in enumerate(files, 1)]


def apply_plan(plan, output):
    output = output.resolve()
    # Finish all writes to staging first. Reserve the final directory exclusively before moving it.
    with tempfile.TemporaryDirectory(prefix='.rename-copy-', dir=output.parent) as staging:
        staged = Path(staging) / 'result'
        staged.mkdir()
        for source, target in plan:
            shutil.copy2(source, staged / target, follow_symlinks=False)
            if (staged / target).is_symlink():
                raise ValueError(f'입력 파일이 작업 중 링크로 변경되었습니다: {source.name}')
        with (staged / 'manifest.csv').open('w', encoding='utf-8-sig', newline='') as manifest:
            writer = csv.writer(manifest)
            writer.writerow(['원본 파일명', '결과 파일명'])
            writer.writerows((source.name, target) for source, target in plan)
        output.mkdir(exist_ok=False)
        moved = []
        try:
            for item in staged.iterdir():
                target = output / item.name
                item.rename(target)
                moved.append(target)
        except BaseException:
            # Roll back our own files; never recursively delete an output directory.
            for target in moved:
                target.unlink(missing_ok=True)
            output.rmdir()
            raise


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('source', type=Path, help='원본 폴더')
    parser.add_argument('output', type=Path, help='신규 사본 폴더')
    parser.add_argument('--prefix', default='item', help='새 파일명 접두사')
    parser.add_argument('--ext', default='', help='선택적 확장자 필터 (예: .txt)')
    parser.add_argument('--apply', action='store_true', help='실제로 사본 생성. 기본값은 미리보기')
    args = parser.parse_args()
    try:
        plan = plan_files(args.source, args.output, args.prefix, args.ext)
        for source, target in plan:
            print(f'{source.name} -> {target}')
        if args.apply:
            apply_plan(plan, args.output)
            print(f'{len(plan)}개 사본과 manifest.csv를 {args.output}에 만들었습니다.')
        else:
            print(f'미리보기 {len(plan)}개. 출력 폴더에 변경 사항이 없습니다.')
    except (OSError, ValueError) as error:
        parser.exit(1, f'오류: {error}\n')


if __name__ == '__main__':
    main()
