# 한결 접수실 — 병원 예약·접수 관리 데모

한 지점의 예약 등록, 변경, 취소, 접수, 대기, 완료를 직원 화면에서 연습할 수 있는 독립 실행형 웹 데모입니다. 모든 예시 방문자 번호와 진료 유형은 가상 자료입니다.

## 실행

이 폴더에서 실행합니다.

```sh
python3 -m http.server 8000
```

브라우저에서 http://localhost:8000 을 엽니다. 빌드나 외부 서비스가 필요 없습니다.

## 사용 흐름

1. 오늘의 가상 예약 6건을 확인하고 날짜 또는 상태를 선택합니다.
2. 새 예약으로 가상 방문자 번호와 일시, 예약 종류를 입력합니다. 아직 접수하지 않은 예약은 수정 및 취소할 수 있습니다.
3. 예약을 접수한 후 대기, 완료 상태로 전환합니다. 접수·대기 패널에 먼저 접수한 항목이 앞에 표시됩니다.
4. 선택한 날짜의 내역을 CSV로 내보내거나 예제 자료로 초기화할 수 있습니다.

저장 내용은 해당 브라우저의 localStorage에만 보관됩니다. 실제 의료기관 운영에는 별도 서버, 인증과 권한 관리, 개인정보 보호 및 의료정보 보안 설계가 필요합니다. 실제 환자 정보를 입력하지 마세요.

## English

A standalone prototype for appointment, reception, and queue management at a fictional single-location clinic. It uses synthetic data and browser-only persistence, with date filtering, CSV export and sample reset.
