# Rebalance Kit · 주식 리밸런싱 대시보드

한국투자증권 Open API 기반 리밸런싱 도구의 포트폴리오 프로젝트입니다. 기존에 개발해 MIT 라이선스로 공개한 [Rebalance Kit](https://github.com/ingunbi/rebalancing-tool)의 2026년 12월 16일 확인 버전(`9e62772`) 소스 스냅샷과 테스트를 포함합니다.

[실시간 브라우저 데모 (가상 계좌)](https://ingunbi.github.io/rebalancing-tool/demo.html#home)

## 로컬 실행

```sh
python3 -m venv .venv
source .venv/bin/activate
python -m pip install -e .
rebalance --targets targets.example.yaml ui --demo
```

Windows에서는 `.venv\Scripts\Activate.ps1`을 사용합니다. 터미널에서 비교 결과만 출력하려면 `rebalance --targets targets.example.yaml plan --demo`를 실행하세요.

## 시연 시나리오

1. 가상 계좌의 통화별 평가액과 종목별 잔고를 확인합니다.
2. 미국 주식 목표 비중과 잔여 현금 비중을 변경합니다.
3. 현재 비중과 목표 비중 및 거래 후 예상 비중을 비교하고 모의 주문을 체험합니다.

포트폴리오에는 가상 계좌를 사용합니다. 실계좌 연결은 본인 계정 및 API 키를 사용하는 별도 환경에서 진행하며 이 저장소의 시연 및 테스트에는 실계좌 접근이 필요하지 않습니다.

## 테스트

```sh
python -m pip install -e '.[dev]'
python -m pytest -q
```

**English:** A source snapshot of the existing MIT-licensed Rebalance Kit, featuring allocation planning, mock orders, account management, and KIS API integration. The portfolio demonstration runs exclusively with fictional accounts.
