# 온그릇 — 회사·서비스 소개 반응형 랜딩페이지 데모

가상의 소규모 도예 공방을 소개하는 4개 섹션, 단일 반응형 웹페이지입니다. 브랜드·프로그램·일러스트는 포트폴리오용 예시로 제작했습니다.

## 실행

이 폴더에서 실행합니다.

```sh
python3 -m http.server 8000
```

브라우저에서 http://localhost:8000 을 엽니다. HTML, CSS, JavaScript의 독립 구성으로 빌드나 외부 리소스를 요구하지 않습니다.

## 사용 흐름

1. 첫 화면의 체험 프로그램 버튼으로 프로그램 섹션에 이동합니다.
2. 공방 소개와 두 가지 가상 체험 안내를 확인합니다.
3. 프로그램별 문의 버튼을 누르면 문의 섹션에서 원하는 프로그램이 선택됩니다. 인원을 선택하고 가상 문의 문구를 생성할 수 있습니다.
4. 모바일 크기로 변경해 메뉴 버튼과 카드 배치, 내부 링크를 확인합니다.

실제 문의나 예약·결제는 접수되지 않습니다. 운영 사이트에는 고객 제공 문구·도메인·호스팅 설정 및 필요하면 문의 통신 연결을 별도로 구성해야 합니다. 파일에 진짜 고객 정보나 연락처가 없습니다.

## English

A responsive four-section landing page for a fictional ceramic studio. It features an original CSS illustration, mobile navigation, internal calls to action and a local-only inquiry preview, with no dependencies or backend.
