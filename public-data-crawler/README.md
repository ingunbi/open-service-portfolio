# 공개 데이터 수집 예제

자체 제작한 가상의 생활 품목 목록을 HTTP로 읽어 ID·품목명·분류·가격·단위 5개 항목의 CSV로 정리합니다. 3개 페이지에 있는 중복 품목과 누락 값을 확인할 수 있습니다. 파이썬 표준 라이브러리만 사용합니다.

- [예제 목록 첫 페이지](demo/page-1.html)
- [수집 결과 HTML](examples/report.html)
- [수집 결과 CSV](examples/catalog.csv)

## 실행 방법

Python 3.10 이상에서 첫 터미널로 로컬 데모 서버를 실행합니다.

```sh
python3 -m http.server 8765 --bind 127.0.0.1 --directory demo
```

다른 터미널에서 이 폴더로 이동한 후 수집을 실행합니다.

```sh
python3 crawler.py --output result.csv --report result.html
```

정상 결과는 3개 페이지에서 8개 행 수집, 중복 1개 제외, 누락 1칸입니다. `result.csv`는 Excel 등에서 열 수 있고 `result.html`은 브라우저에서 바로 열 수 있습니다. `--max-rows 4`처럼 행 수를 제한하거나 `--delay 1`처럼 페이지 간 요청 간격을 지정할 수 있습니다. 기존 결과 파일이 있으면 새 경로를 지정하세요.

## 처리 기준 및 범위

- HTTP `http://127.0.0.1:포트/page-N.html` 예제 경로만 허용합니다. 페이지 이동은 같은 포트와 경로 형태로 제한하며 리디렉션을 따라가지 않습니다.
- 제공된 품목 ID로 중복을 제거하고, 가격처럼 원본에 없는 값은 공란으로 남깁니다.
- 최대 300행, 20개 서로 다른 페이지, 페이지당 1MB로 제한하며 페이지 사이에 최소 0.25초 간격을 둡니다.
- 실제 외부 사이트를 수집하지 않습니다. 다른 목록은 해당 사이트의 수집 허용 범위를 먼저 확인하고 목록 구조에 맞춘 변경이 필요합니다.

## English

A standard-library Python crawler for an explicitly permitted, locally hosted fictional catalog. Traverses three HTML pages over HTTP, deduplicates IDs, preserves missing values, and exports an Excel-friendly CSV plus an HTML report. Remote targets and redirects are excluded by design.
