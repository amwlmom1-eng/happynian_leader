# 엘쌤 AI 예약

AI와 나눈 대화가 미용실 예약으로 이어지는 프로그램입니다. 엘쌤 한 명으로 먼저 시험합니다.

모든 예약은 **신청**으로 들어오고, 디자이너가 승인해야 확정됩니다.

| 파일 | 하는 일 |
|---|---|
| `engine.js` | 예약 규칙. 빈 시간, 겹침 방지, 승인, 취소. 화면과 서버가 같이 쓴다 |
| `page/` | 테스트 화면. 손님 대화, 예약함, 매장 정보. `npm run page`로 `dist/index.html`을 만든다 |
| `server.mjs` | AI가 접속하는 예약 서버(MCP). `/mcp` AI 접속, `/owner` 디자이너 예약함, `/` 공개 소개 |
| `shop.sample.json` | 예시 매장 정보. 가격과 시간은 실제 값이 아니다 |

## 실행

```
npm install
npm test
ALLOW_SAMPLE=1 OWNER_TOKEN=$(openssl rand -hex 24) npm start      # 예시 정보로 시험
SHOP_FILE=private/shop.json OWNER_TOKEN=... npm start              # 실제 정보
```

`private/`에는 실제 매장 정보와 손님 개인정보가 들어갑니다. 공개 저장소이므로 올리지 않습니다.

## AI가 쓰는 도구

| 도구 | 기능 |
|---|---|
| `get_salon_info` | 메뉴, 시작 가격, 영업시간, 위치 |
| `find_open_times` | 빈 시간 찾기 |
| `request_booking` | 예약 신청. 손님 동의가 있어야 한다 |
| `get_booking` | 승인 여부 확인 |
| `cancel_booking` | 예약 취소 |

## 공개 전에 필요한 것

- https 주소가 있는 서버. 예약 파일이 지워지지 않는 디스크가 있어야 하고, 한 대로만 운영한다
- 새 신청 알림(지금은 디자이너가 예약함을 열어야 보인다)
- 매장에서 쓰는 예약 프로그램과 시간 맞추기. 지금은 자동으로 이어지지 않아, 테스트 화면의 "막아 둘 시간"이나 설정 파일의 `blocks`에 직접 넣는다
- 개인정보 처리방침과 보유 기간(`keepDays`, 기본 90일) 확정
- 요청 횟수 제한(앞단 프록시에서 건다)
