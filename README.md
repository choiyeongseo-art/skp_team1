# busandrop 로컬 소스코드

웹과 모바일 앱이 공유하는 서비스 소스입니다.

## 로컬 실행

Node.js 24.x를 사용합니다. 이 폴더에서 의존성이 필요하면 `npm ci`를 실행한 뒤, 아래 명령으로 시작합니다.

```sh
npm run dev
```

기본 미리보기 주소는 [로컬 서비스](http://127.0.0.1:5002/busandrop/home)입니다. `dev`와 `preview`는 모두 웹 빌드 후 같은 미리보기 서버를 실행합니다. 환경 변수 예시는 `.env.example`을 확인합니다. 인증 설정은 [OAuth 설정 가이드](docs/auth/AUTH-SETUP.md)에 있습니다.

## 주요 위치

| 위치 | 내용 |
| --- | --- |
| [busan-drop](busan-drop/) | 웹·앱 공통 화면과 데이터 |
| [api](api/) · [lib](lib/) | API와 서버 공통 로직 |
| [ios](ios/) · [android](android/) | 모바일 앱 패키징 |
| [supabase](supabase/) | SQL 마이그레이션과 DB 구성 |
| [scripts](scripts/) · [tests](tests/) | 빌드·로컬 실행 도구와 테스트 |
| [docs](docs/README.md) | 이벤트, 인증, 분석, 운영, 보안 문서와 증빙 |
| [reports](reports/README.md) | 주제별 검수 보고서와 작업 증빙 |

화면을 수정할 때는 `busan-drop/`에서 작업합니다. `public/busandrop/`은 `npm run build`가 생성합니다.

## 확인 명령

```sh
npm run build
npm test
```

`npm run verify:handoff`는 2026-11-12 디자이너 인수인계 시점과 현재 파일을 비교합니다. 당시의 작업 내용은 [운영 인수인계 기록](docs/operations/HANDOFF.md)에 있습니다.
