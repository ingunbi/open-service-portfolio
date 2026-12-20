# 파이썬 소형 프로그램 · 파일명 정리 도구

원본 파일을 변경하지 않고 정해진 이름의 복사본을 별도 폴더로 만드는 작은 CLI 프로그램입니다. 예제는 가상의 제품 자료 3개를 `상품_001.txt`처럼 이름을 붙여 정리합니다. 각 원본과 결과의 대응 관계는 `manifest.csv`로 기록합니다.

[실제 예제 출력 대응표](example-output/manifest.csv)와 [이름을 바꾼 파일](example-output/상품_001.txt)을 확인할 수 있습니다.

## 실행 방법

Python 3.10 이상에서 외부 라이브러리 설치 없이 실행합니다.

```sh
# 실행 계획만 확인 (기본 동작)
python3 rename_copy.py sample result --prefix 상품 --ext .txt

# 실제 파일 복사
python3 rename_copy.py sample result --prefix 상품 --ext .txt --apply
```

Windows에서 Python 명령이 `py`로 등록되어 있다면 `python3` 대신 `py`를 사용합니다. 출력 폴더는 입력과 별도의 아직 존재하지 않는 경로여야 합니다. 위 첫 명령은 다음과 같은 미리보기를 표시하며 파일을 만들지 않습니다.

```text
IMG_0001.txt -> 상품_001.txt
IMG_0002.txt -> 상품_002.txt
IMG_0003.txt -> 상품_003.txt
미리보기 3개. 출력 폴더에 변경 사항이 없습니다.
```

두 번째 명령은 `result/`에 복사본 3개와 CSV 대응표를 생성합니다. 원본 폴더에는 쓰지 않습니다. 파일명에 적용할 접두사와 확장자 필터를 바꿀 수 있습니다.

## 범위

- 폴더 한 곳의 일반 파일 최대 100개. 하위 폴더와 심볼릭 링크는 건너뜁니다.
- 다중 확장자에 대응하며 선택적으로 하나의 확장자를 필터링합니다. 같은 입력 목록은 같은 순서로 정렬합니다.
- 복사본을 준비한 뒤 결과 디렉터리로 옮깁니다. 기존 출력 경로 덮어쓰기를 거부하며 입력 원본을 보존합니다.
- 실행 파일 패키징, 재귀 탐색, 외부 API, 특수 이름 규칙은 포함하지 않습니다. 입력 파일이 실행 중 다른 프로그램으로 변경되지 않는 상황을 전제로 합니다.

## English

A standard-library Python CLI that copies up to 100 local files into a new folder with deterministic, numbered filenames. Preview is the default; `--apply` generates copies and a CSV manifest without changing original files.
