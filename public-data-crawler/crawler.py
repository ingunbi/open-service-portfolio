#!/usr/bin/env python3
"""Collect the explicitly permitted, local fictional catalog over HTTP."""

import argparse
import csv
import html
import re
import time
from html.parser import HTMLParser
from pathlib import Path
from urllib.error import URLError
from urllib.parse import urljoin, urlsplit
from urllib.request import HTTPRedirectHandler, Request, build_opener, ProxyHandler

FIELDS = ('id', 'name', 'category', 'price', 'unit')
LABELS = ('품목 ID', '품목명', '분류', '가격', '단위')
MAX_ROWS = 300
MAX_PAGES = 20
MAX_BYTES = 1_000_000
MIN_DELAY = 0.25


class CatalogParser(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.records = []
        self.next_url = None
        self.record = None
        self.field = None

    def handle_starttag(self, tag, attrs):
        attributes = dict(attrs)
        if tag == 'article' and attributes.get('data-record-id'):
            self.record = {'id': attributes['data-record-id']}
        elif self.record is not None and tag == 'span' and attributes.get('data-field') in FIELDS[1:]:
            self.field = attributes['data-field']
            self.record[self.field] = ''
        elif tag == 'a' and 'next' in attributes.get('rel', '').split():
            self.next_url = attributes.get('href')

    def handle_data(self, data):
        if self.record is not None and self.field is not None:
            self.record[self.field] += data

    def handle_endtag(self, tag):
        if tag == 'span':
            self.field = None
        elif tag == 'article' and self.record is not None:
            self.records.append({key: self.record.get(key, '').strip() for key in FIELDS})
            self.record = None
            self.field = None


class NoRedirects(HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None


def validate_url(url, expected_port=None):
    parsed = urlsplit(url)
    if (
        parsed.scheme != 'http' or parsed.hostname != '127.0.0.1'
        or not parsed.port or parsed.username or parsed.password or parsed.query or parsed.fragment
        or not re.fullmatch(r'/page-[1-9][0-9]*\.html', parsed.path)
        or (expected_port is not None and parsed.port != expected_port)
    ):
        raise ValueError('로컬 예제 서버의 page-N.html 주소만 수집할 수 있습니다.')
    return parsed.port


def collect(start_url, max_rows=MAX_ROWS, delay=0.5):
    if not 1 <= max_rows <= MAX_ROWS or not MIN_DELAY <= delay <= 5:
        raise ValueError('최대 행 수 1~300, 요청 간격 0.25~5초 범위를 사용하세요.')
    port = validate_url(start_url)
    opener = build_opener(ProxyHandler({}), NoRedirects())
    records = []
    seen_ids = set()
    seen_pages = set()
    duplicates = 0
    url = start_url
    while url and len(records) < max_rows:
        validate_url(url, port)
        if url in seen_pages or len(seen_pages) >= MAX_PAGES:
            raise ValueError('페이지 반복 또는 페이지 상한 초과로 중단합니다.')
        if seen_pages:
            time.sleep(delay)
        request = Request(url, headers={'User-Agent': 'PublicCatalogDemo/1.0 (local opt-in example)'})
        with opener.open(request, timeout=10) as response:
            raw = response.read(MAX_BYTES + 1)
        if len(raw) > MAX_BYTES:
            raise ValueError('페이지 크기 상한을 초과했습니다.')
        parser = CatalogParser()
        parser.feed(raw.decode('utf-8'))
        parser.close()
        if not parser.records:
            raise ValueError('예제 목록 구조에서 품목을 찾을 수 없습니다.')
        seen_pages.add(url)
        for row in parser.records:
            if row['id'] in seen_ids:
                duplicates += 1
                continue
            seen_ids.add(row['id'])
            records.append(row)
            if len(records) == max_rows:
                break
        url = urljoin(url, parser.next_url) if parser.next_url else None
    return records, {'pages': len(seen_pages), 'duplicates': duplicates, 'missing': sum(not row[key] for row in records for key in FIELDS)}


def write_csv(path, rows):
    with path.open('x', encoding='utf-8-sig', newline='') as handle:
        writer = csv.writer(handle)
        writer.writerow(LABELS)
        writer.writerows([row[key] for key in FIELDS] for row in rows)


def write_report(path, rows, stats):
    heading = ''.join(f'<th>{html.escape(name)}</th>' for name in LABELS)
    body = ''.join('<tr>' + ''.join(f'<td>{html.escape(row[key]) or "<em>누락</em>"}</td>' for key in FIELDS) + '</tr>' for row in rows)
    output = f'''<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>공개 목록 수집 결과</title>
<style>body{{font:16px/1.6 system-ui,-apple-system,sans-serif;max-width:960px;margin:40px auto;padding:0 20px;background:#f3f6f9;color:#20334a}}header{{border-bottom:1px solid #d2dee7;margin-bottom:24px;padding-bottom:18px}}h1{{margin:0;font-size:36px;letter-spacing:-2px}}header p{{color:#647a8b}}.stats{{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin:20px 0}}.stats div{{background:white;border:1px solid #dae4eb;border-radius:12px;padding:16px}}strong{{font-size:24px;display:block;color:#157974}}.table{{overflow-x:auto}}table{{width:100%;border-collapse:collapse;background:white}}th,td{{text-align:left;padding:12px 15px;border-bottom:1px solid #e3eaf0}}th{{background:#17445b;color:white}}em{{color:#976316}}small{{color:#576c7c}}</style>
<header><h1>공개 목록 수집 결과</h1><p>자체 제작한 가상 카탈로그 · HTTP 페이지 탐색 및 CSV 변환 예제</p></header><div class="stats"><div>수집 행<strong>{len(rows)}개</strong></div><div>방문 페이지<strong>{stats['pages']}개</strong></div><div>중복 제외 / 누락 값<strong>{stats['duplicates']} / {stats['missing']}</strong></div></div><div class="table"><table><thead><tr>{heading}</tr></thead><tbody>{body}</tbody></table></div><p><small>가격과 품목 정보는 모두 가상입니다. 빈 값은 임의로 채우지 않습니다.</small></p></html>'''
    with path.open('x', encoding='utf-8') as handle:
        handle.write(output)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--url', default='http://127.0.0.1:8765/page-1.html')
    parser.add_argument('--max-rows', type=int, default=MAX_ROWS)
    parser.add_argument('--delay', type=float, default=0.5)
    parser.add_argument('--output', type=Path, default=Path('result.csv'))
    parser.add_argument('--report', type=Path, help='추가 HTML 결과 파일 경로')
    args = parser.parse_args()
    try:
        if args.output.exists() or (args.report and args.report.exists()):
            raise ValueError('결과 파일은 아직 존재하지 않는 새 경로로 지정해 주세요.')
        if args.report and args.output.resolve() == args.report.resolve():
            raise ValueError('CSV와 HTML 경로는 달라야 합니다.')
        rows, stats = collect(args.url, args.max_rows, args.delay)
        write_csv(args.output, rows)
        if args.report:
            try:
                write_report(args.report, rows, stats)
            except OSError:
                args.output.unlink(missing_ok=True)
                raise
        print(f"{len(rows)}행 수집 / {stats['pages']}페이지 / 중복 {stats['duplicates']}개 제외 / 누락 {stats['missing']}칸")
        print(f'CSV 결과: {args.output}')
    except (OSError, URLError, ValueError) as error:
        parser.exit(1, f'오류: {error}\n')


if __name__ == '__main__':
    main()
