# 문서와 답 · Document Q&A

업무 규정과 매뉴얼을 검색하고 근거 문서명과 페이지를 확인하는 사내 문서 질의응답 웹 데모입니다. 기본 문서 3개와 질문 5개는 모두 가상 자료입니다. 기본 검색 모드는 키워드 기반의 관련 페이지 검색과 근거 발췌를 수행합니다. 설정한 경우 OpenAI Responses API로 근거 문장을 요약할 수 있습니다.

## 사용하기

브라우저에서 키 없이 예시 문서를 검색하려면 이 디렉터리에서 `python3 -m http.server 8000`을 실행하고 [http://localhost:8000](http://localhost:8000)을 열어 주세요. 기본 질문을 누르거나 직접 다른 질문을 입력하고 출처 카드에서 근거를 확인할 수 있습니다.

텍스트 PDF를 직접 등록하려면 Python 3.10 이상과 pypdf가 필요합니다.

```sh
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -r requirements.txt
python app.py
```

Windows에서는 `\.venv\Scripts\Activate.ps1` 또는 `.venv\Scripts\python.exe`를 사용하세요. 브라우저 [http://127.0.0.1:8765](http://127.0.0.1:8765/)에서 PDF를 가져올 수 있습니다. 총 20개·100쪽, 파일 1개 5MB 한도이며 이미지 스캔 PDF의 OCR은 포함하지 않습니다. 문서는 브라우저 탭 메모리에 있으며 새로고침하면 기본 샘플로 돌아갑니다.

## 선택적 AI 요약

OpenAI 계정에서 사용할 수 있는 모델 이름을 `DOCUMENT_QA_MODEL` 환경 변수에, 키를 `OPENAI_API_KEY`에 설정한 후 서버를 실행합니다. 웹 화면에서 질문할 때 AI 요약을 선택하면 질문과 검색된 근거 문장만 API에 전송되며 계정 요금이 발생할 수 있습니다. 다른 문서 전체를 업로드하지 않으며 API 설정 없이도 검색과 근거 발췌가 작동합니다. 키를 저장소에 적거나 공유하지 마세요. [Responses API 문서](https://platform.openai.com/docs/api-reference/responses)

## 구현 및 범위

- `search.js`는 한국어 키워드 매칭을 수행하고 점수 순서로 관련 페이지 최대 3개를 표시합니다. 두 개 이상 검색어를 요구해 관련성이 없는 답변을 줄입니다.
- `app.py`는 로컬 주소에만 바인딩되며 PDF 텍스트 추출과 선택적 요약 엔드포인트를 제공합니다.
- 실서비스의 권한 관리, 팀별 문서 접근 제한, 대규모 벡터 인덱스, OCR, 보존 및 삭제 정책은 추가 구현 범위입니다.

**English:** A standalone local document Q&A demo with five sample questions, page citations, PDF text extraction, and an opt-in model summary. Default extractive retrieval uses no API key.
