# busandrop iPhone 설치 빌드

## TestFlight 업로드 완료 — 2026-11-10 16:14 KST

- 정식 앱 `com.busandrop.app`, 버전 **0.1.0 (1)** 아카이브 업로드 성공.
- Xcode 결과: `Upload succeeded`, `EXPORT SUCCEEDED`, exit 0.
- Apple 후처리 중이며, TestFlight 빌드 표시·테스트 가능 여부는 별도 확인 필요.
- 상세 이력: `distribution/RELEASE_CHECKLIST.md`. 외부 초대·스토어 심사 제출·공개 출시는 미진행.


## 최신 출시 준비 상태 — 2026-11-10

- 사용자 결정: iOS 우선, Apple Developer 개인 명의, 정식 Bundle ID `com.busandrop.app` 승인.
- Debug/Release 식별자와 URL scheme은 정식 ID를 사용한다. 로그인 로거도 현재 Bundle ID에서 식별자를 읽는다.
- 정식 식별자의 Release 아카이브 생성 성공. 실제 Info.plist에서 ID·표시명 busandrop·버전 0.1.0(1)·iOS 16.0+·iPhone 전용·복귀 scheme을 확인했다.
- `codesign --verify --deep --strict` 통과. 서명의 `get-task-allow=true`로 개발 서명임을 확인했다. App Store 배포 서명/업로드용 IPA 검증 완료를 의미하지 않는다.
- 로컬 보관: `.local/releases/BusanDrop-0.1.0-1-com.busandrop.app-20261110.xcarchive` (Git 제외).
- OAuth 경로 검사는 정식 scheme 기준 38개. 이전 preview scheme은 정식 앱에서 거절한다.
- Supabase 현재 허용 목록은 localhost 웹 콜백과 `com.busandrop.preview://auth/callback` 2개를 UI에서 확인했다. 새 `com.busandrop.app://auth/callback`은 사용자의 저장 승인 후 등록했다. 허용 URL 총 3개와 새 주소를 UI에서 확인했고 기존 목록과 Site URL은 유지했다.
- 정식 ID 앱을 사용자 설치·실행 승인 후 연결된 iPad Air 4세대에 설치했다. devicectl 설치 결과 bundleID=com.busandrop.app 및 outcome=success, 실행 결과 outcome=success를 확인했다. 기존 preview 앱은 삭제하지 않았다. 실제 화면 표시·Google/Apple 로그인·앱 재실행 후 복원은 사용자 확인이 필요하다.
- 다음: 정식 ID 앱의 실기기 로그인/복원 검증 → App Store Connect 앱 레코드/배포 서명 확인 → 배포용 export/업로드 준비. 공개 출시·스토어 심사 제출은 아직 하지 않았다.
- App Store Connect busandrop 등록 완료(Apple ID 6832880324). Xcode 자동 프로비저닝 후 App Store IPA export 성공. Apple Distribution 서명, get-task-allow=false, codesign 검증 exit 0 확인. IPA: `.local/releases/app-store-export-20261110/BusanDrop.ipa`(4,978,421 bytes), 같은 폴더 `verification.json`에 검증 기록. TestFlight 업로드·서버 검증·심사 제출 미진행. 상세: `distribution/RELEASE_CHECKLIST.md`.
- 아래 문서의 preview ID와 당시 미완료 항목은 과거 기록이며 현재 설정은 이 절을 우선한다.


2026-11-10 시작. 기존 운영 웹을 WKWebView로 불러오는 UIKit 앱이다. 전체 네이티브 재개발이나 정적 웹 자산 번들이 아니다.

## Xcode에서 실행

1. `BusanDrop.xcodeproj`를 연다.
2. Scheme `BusanDrop`, 실행 대상으로 iPhone 시뮬레이터를 선택하고 Run.
3. 실제 iPhone은 USB 연결·신뢰·개발자 모드를 확인하고 Signing & Capabilities에서 가입한 Apple Developer Team을 선택한다.
4. `com.busandrop.preview`는 개발용 임시 Bundle ID다. 운영 ID 확정 후 변경하고 프로비저닝한다. 버전은 0.1.0(1), iPhone 전용, 최소 iOS 16.0, 세로 화면이다.

```sh
xcodebuild -project ios/BusanDrop.xcodeproj -scheme BusanDrop \
  -configuration Debug -sdk iphonesimulator \
  -derivedDataPath ios/build CODE_SIGNING_ALLOWED=NO build
```

## 구성과 동작

- 시작 주소: https://busandrop.vercel.app/busandrop/home
- 운영 웹의 상대 API 경로와 공개 인증 설정을 그대로 이용한다. 네이티브 프로젝트에는 서버 키·환경 파일·관리자 소스·웹 빌드 자산을 복사하지 않는다.
- 최상위 WebView 이동은 운영 호스트의 `/busandrop/` 아래로 제한한다. 동일 호스트의 다른 경로는 차단한다.
- 외부 HTTPS/길찾기/전화/이메일 링크는 시스템에 전달한다. 지도 iframe과 자산 요청은 별도이며 최상위 이동 제한이 네트워크 전체 차단을 뜻하지 않는다.
- 웹의 production-shell과 viewport-fit=cover가 노치·홈 인디케이터 여백을 담당한다. 네이티브에서 여백을 중복 적용하지 않는다.
- WKWebsiteDataStore.default()로 앱 내 저장소를 유지한다. Safari의 기존 세션·로컬 초안이 앱에 자동 이전되는 구조는 아니다.
- 초기 로딩 실패 시 재시도 화면을 제공한다. 오프라인 웹 자산은 번들하지 않으므로 인터넷 연결이 필요하다.
- 디자이너 변경을 운영 웹에 배포하면 앱이 다음에 해당 웹을 로드할 때 반영된다. 네이티브 변경은 재빌드·재설치가 필요하다. 운영 웹 변경은 앱에도 직접 영향을 준다.
- WKWebView 검사 기능은 Debug에서만 켠다.

## 미완료와 출시 전 확인

- Google·Apple OAuth의 앱 복귀 코드를 추가했다. 기존 웹에서 생성한 PKCE challenge를 유지해 ASWebAuthenticationSession에서 인증하고, `com.busandrop.preview://auth/callback`으로 받은 code만 기존 WKWebView의 HTTPS 콜백으로 전달한다. 기존 웹 클라이언트가 verifier로 교환하고 getUser() 검증·계정 동기화를 담당한다. 취소/잘못된 복귀 URL/프로세스 종료는 로그인 완료로 처리하지 않는다. 실계정 종단 검증은 아직 하지 않았다.
- **실기기 OAuth 검증 전 Supabase 설정 필요:** 인증 프로젝트 `yinxfrdkxohyttmkuaxa` → Authentication → URL Configuration → Redirect URLs에 정확히 `com.busandrop.preview://auth/callback` 한 줄을 추가한다. 기존 웹 callback과 Site URL은 유지한다. 현재 허용 목록은 직접 조회하지 못했으며, 공개 인증 시작 응답만으로 등록 여부를 확정할 수 없었다. Bundle ID 변경 시 scheme·허용 주소도 함께 변경한다.
- 이메일 인증 UI와 게스트 경로는 기존 웹을 이용한다. 실제 이메일 발송·로그인·계정 저장 복원 종단 검증은 아직 하지 않았다.
- 위치 사용 설명은 Info.plist에 포함했다. 실기기 위치 허용·거절·설정 복귀와 지도/외부 길찾기를 검증해야 한다.
- 실제 iPhone 13 mini 화면·키보드·백그라운드 복귀·앱 재실행·통신 실패 검증이 남아 있다.
- iPad 공식 지원, 정식 Bundle ID, 아이콘/시작 화면, 개인정보 문서/삭제 기능/신고, 스토어 자료와 앱 심사 준비는 별도다. 이 빌드는 제출용 완성본이 아니다.
- 2026-11-10 점검: Xcode 27.2, iOS 27.2 시뮬레이터 설치 확인. Node는 로컬 v25.9.0으로 웹 명시 버전 24.x와 다르다. 웹 빌드 성공, 웹 테스트 191개 중 190개 기본 권한 통과 + 로컬 서버 권한 제한 테스트 1개 재실행 통과.
- iPhone 18 Pro / iOS 27.2 시뮬레이터에서 Debug 빌드·설치·실행 성공. 운영 홈의 이벤트 배너, 통계 동의 안내, 하단 5개 탭 표시를 캡처로 확인했다. 탭별 기능·로그인·계정 저장·실기기 검증 완료를 의미하지 않는다.
- iphoneos 대상의 서명 없는 컴파일도 성공했다. 실제 기기에 설치 가능한 서명된 IPA를 만든 것은 아니다.
- Apple Developer 팀 `H3G2F2N2M4` 설정과 유효한 개발 서명 1개를 확인했다. iPad Air 4세대(iPadOS 26.6.2), 기기 이름은 `정민욱의 iPhone`으로 연결되어 있다. 사용자가 개발자 모드·기기 등록·키체인 승인을 완료했고 첫 빌드의 실제 앱 화면을 제공했다. 실제 iPhone 연결·검증은 아직 하지 않았다.

## OAuth 코드 검증

```sh
xcrun swiftc ios/BusanDrop/OAuthRoute.swift ios/Tests/main.swift -o /tmp/busandrop-oauth-route-tests
/tmp/busandrop-oauth-route-tests
```

인증 호스트·원래 웹 callback·provider·S256 challenge 검증, code 단독 전달, 잘못된 scheme/host/path·중복 code·오류·토큰 fragment 거부 등 29개 검사 통과. OAuth 추가 후 시뮬레이터 컴파일 성공. 실제 Google/Apple 계정 로그인 성공이나 계정 데이터 복원 완료를 의미하지 않는다.

OAuth 추가 빌드는 시뮬레이터 재설치·홈 화면 표시까지 확인했다. 실기기용 Debug 빌드도 개발 서명까지 성공했고 devicectl로 iPad 업데이트 설치를 완료했다. Supabase 앱 복귀 주소 추가·저장은 사용자가 완료했다고 확인했다. 실제 Google/Apple 로그인은 실기기에서 사용자 검증이 필요하다.

참고: [Supabase 네이티브 앱 복귀](https://supabase.com/docs/guides/auth/native-mobile-deep-linking), [Apple 시스템 웹 인증 세션](https://developer.apple.com/documentation/authenticationservices/aswebauthenticationsession).

## 2026-11-10 웹 로그인 진입 수정·재배포

- 운영과 개발 원본/Git 체크아웃의 my-library.js, auth-client.js, login.js, my-library.css 4개 파일 해시가 모두 같았다. 배포 누락이 아니라 게스트의 마이페이지에 로그인 버튼을 렌더링하지 않는 분기 누락이었다. 로그인한 브라우저에는 로그아웃이 보여 차이가 발생했다.
- 마이페이지 설정 마지막 항목을 게스트는 로그인, 인증된 계정은 로그아웃으로 표시한다. 기존 로그인 이동 처리(data-library-login)를 재사용한다. 개발 원본과 Git 소스에 동일 반영하고 JS 자산 버전을 올렸다.
- 전체 웹 테스트 192개 통과. 로컬 운영 미리보기와 실제 운영 웹에서 게스트 로그인 버튼 및 클릭 후 Google/Apple/이메일 로그인 화면 이동을 확인했다. 실제 계정 로그인 성공·저장 복원은 아직 사용자 검증이 남아 있다.
- 운영 배포: `dpl_CEgdVo3CQsPxo1tstPnGWUWewaKk` / https://busandrop-e7l4t0jme-manoken2.vercel.app / https://busandrop.vercel.app alias 반영 완료.
- Vercel 업로드에서 ios/를 제외했다. 네이티브 빌드/서명 데이터·키 파일·로컬 어드민을 웹에 포함하지 않는다. Git 커밋/푸시는 수행하지 않았다.

## Google 인증 후 로그인 화면 복귀 조사

- 사용자가 Google 문자 인증을 마친 후 인증용 브라우저 표시 없이 busandrop 로그인 화면으로 돌아온다고 보고했다. Google의 인증 방법 선택은 그대로 유지한다. 임시로 작성했던 이메일 폼 기본 펼침/브라우저 세션 재사용 변경은 사용자 요청으로 되돌렸고 배포·설치하지 않았다.
- 앱의 OAuth 복귀에서 웹 전체를 다시 로드하는 대신 WKWebView의 기존 BUSAN_AUTH.completeOAuthCode(code)를 호출하도록 수정했다. 완료 시 서버 getUser 검증을 거쳐 마이페이지로 이동한다. 실패 시 완료로 표시하지 않는다.
- 웹 callback은 인증 준비를 await하기 전에 URL 파라미터를 보관하도록 수정했다. URL이 준비 도중 변경되는 회귀, 네이티브 완료의 클라이언트 재사용, 코드 교환 도중 로그아웃 경합 검사를 추가했다. 전체 웹 테스트 195개 통과.
- 개발 로그에는 callback 수신/검증 성공/허용된 실패 유형만 남긴다. 인증 코드·access/refresh token·이메일·비밀번호는 로그에 기록하지 않는다.
- 이 변경이 사용자 실기기 증상을 해결했는지는 재설치 후 실제 로그인 재검증이 필요하다.
- 웹 운영 배포 `dpl_8ypuSgnJWaAhZttb4naPMUXawgWm` READY 및 운영 auth-client.js/index.html의 빌드본 일치 확인. 실기기용 앱도 개발 서명 빌드 성공.
- 사용자가 이 수정본에서도 같은 증상이 발생한다고 보고했다. 해결 완료로 간주하지 않는다. Debug 빌드에서 `Library/Caches/BusanDropOAuthDiagnostic.json`에 최근 12개 인증 단계만 기록하도록 추가했다. stage/고정된 실패 유형/복귀 URL 형식 일치 여부와 code 존재 여부의 Boolean만 기록하며 URL·코드·토큰·이메일·원본 오류는 저장하지 않는다. 이 파일만 devicectl로 읽고 WebKit 저장소는 복사하지 않는다. Release에는 이 진단 기록이 포함되지 않는다.

이번 변경은 `ios/`에만 추가했다. 기존 미커밋 어드민 변경을 유지했으며 운영 배포·Git 커밋/푸시는 수행하지 않았다.

## 2026-11-10 시작 영상 및 콜백 검사 보정

- 실기기 진단: started → returned → callback_rejected. scheme/host/path 모두 일치, code 존재, provider/session 오류 없음. 따라서 코드 교환 이전의 네이티브 URL 검사에서 거절된 것은 확인했다. 이전 진단은 fragment 종류를 기록하지 않았으므로 정확한 거절 조건은 확정할 수 없다.
- callback fragment의 nil만 허용하던 검사를 빈 fragment 및 비밀값 없는 Supabase 표식 sb/sb=도 허용하도록 보정했다. 코드만 웹에 전달하고 fragment는 제거한다. 토큰/오류/임의 fragment는 계속 거절한다. 8개 회귀 검사를 추가하여 총 37개 통과. 새 Debug 진단은 빈 fragment/표식/port/userinfo/code 중복 여부 Boolean도 남긴다. 인증 완료는 실제 계정 재시험 전까지 미확인이다.
- 첨부 영상(720×1280, 5.042초)을 LaunchIntro.mp4로 앱에 포함했다. 첫 프레임 LaunchPoster.png를 표시하고 AVPlayer 영상 준비 후 교체한다. 무음, 화면 채움, 로컬 재생이며 종료/재생 실패 시 기존 웹 로그인 화면을 보여준다. 로그인은 영상 아래에서 미리 로드한다. 기존 유효 세션 복원 동작을 유지하며 강제 로그아웃하지 않는다.
- LaunchViewController는 scene 생성 시 한 번만 재생한다. OAuth 복귀 시 기존 WKWebView를 유지하고 영상은 재실행하지 않는다. 백그라운드에서는 일시정지하고 돌아오면 이어서 재생한다.
- iPhone 시뮬레이터와 개발 서명 실기기 빌드 모두 성공. 시뮬레이터에서 재생 장면과 종료 후 로그인 화면을 캡처해 확인했다. 캡처: /tmp/bd-intro-finished.png(재생 중), /tmp/bd-intro-after.png(로그인 화면). 첫 cold launch는 OS 초기 로딩 때문에 고정된 캡처 시점과 영상 시점이 일치하지 않았다.
- 이번 변경은 네이티브 앱과 해당 검증/문서만 변경했다. 기존 운영 웹을 그대로 사용하므로 Vercel 재배포는 필요하지 않다. Git 커밋/푸시는 수행하지 않았다.

## 시작 영상 터치 건너뛰기

- 영상 전체 영역을 투명 UIButton으로 덮어 한 번 터치하면 기존 finishIntro 경로로 즉시 종료한다. 재생 정지·옵저버 정리 후 아래에서 미리 로드하는 로그인 화면을 표시한다. 실제 웹 로딩이 완료되지 않았다면 기존 로딩 표시를 사용한다.
- VoiceOver에 '시작 영상 건너뛰기' 버튼을 제공한다. 영상 자연 종료와 중복 터치 모두 기존 finished 가드로 한 번만 처리한다.
- 개발 서명 실기기 빌드 성공. 물리적 터치 결과는 사용자 확인이 필요하다.

## 로그인 유지 시 인트로 다음 홈 이동

- 사용자가 Google 인증 후 마이페이지 이동 및 재실행 후 로그인 유지 성공을 확인했다. 기존의 실제 로그인 성공 검증 대기 상태를 갱신한다.
- 인트로 터치/자연 종료/재생 실패 공통 종료 경로에서 finishLaunch를 호출한다. 웹 문서 로드와 BUSAN_AUTH.ready 완료를 기다린 뒤 검증된 계정은 home, 비로그인 사용자는 signup(로그인)으로 이동한다. 새 Google 인증을 완료했을 때 마이페이지로 이동하는 동작은 유지한다.
- 추출한 실제 시작 라우팅 JS를 지연된 ready와 로그인/비로그인 2개 조건으로 실행해 준비 전 이동 없음, 준비 후 각각 home/signup 이동을 검증했다. 개발 서명 실기기 빌드 성공. 수정 후 실제 기기 홈 전환은 사용자 확인이 필요하다.

## 좋아요 배너 숫자 갱신

- 사용자가 이벤트 하트 및 플랜 기록 저장·복원에 문제가 없다고 확인했다.
- 기존 API counts는 익명 브라우저 집계인데 계정 로그인 경로는 하트 saved 상태만 갱신하고 해당 숫자를 갱신하지 않았다. 계정 로그인 여부와 현재 계정 saved 상태로 화면의 기여분 0/1을 계산한다. 매번 가산하는 방식이 아니어서 hydration/다시 렌더/주기 조회로 중복 증가하지 않는다.
- 로그인 상태에서도 기존 브라우저 합계 API를 조회한다. 브라우저 응답의 saved가 계정 저장목록을 덮어쓰지 않게 분리했다. 비로그인 상태는 API가 이미 방문자 저장을 포함하므로 추가 가산하지 않는다.
- 현재 표시 범위는 기존 익명 브라우저 집계 + 현재 계정의 저장 0/1이다. 전체 계정의 Supabase 저장 수를 합산한 글로벌 총합은 아니다. 기존 API에 전체 계정 집계가 없어 이번 수정이 다른 계정들의 저장 총합까지 제공한다고 주장하지 않는다. 게스트와 계정은 기존 저장소의 별도 주체 기준이다.
- 1→2→1, 복원/반복 조회 시 중복 없음, 계정 전환/로그아웃, 저장 실패 및 0 처리 회귀 테스트 4개 추가. 전체 199개 통과. event-social.js/index.html은 개발 원본 public/busan에도 동기화했다. 네이티브 재빌드는 필요하지 않고 운영 웹 자산 갱신으로 적용한다.

## 로그인 직후 홈 이동 통일

- 사용자가 Apple 로그인 성공을 확인했다. 기존 동작은 신규 로그인 완료 시 마이페이지로 이동했으나, 요청에 따라 신규 로그인 완료 후에도 홈으로 통일한다.
- 네이티브 ASWebAuthenticationSession의 Google/Apple 코드 교환 성공, 웹 OAuth callback 성공, 이메일 코드 인증 성공의 목적지를 모두 home으로 변경했다. 인트로/기존 세션 복원 후 홈 이동도 유지한다. 인증 실패는 로그인 화면에 남는다.
- 기존 이메일 테스트의 목적지를 갱신하고 웹 callback 성공/실패 및 실제 네이티브 JS의 인증 대기/검증 성공/실패 분기 실행 검사를 추가했다. 전체 테스트 201개 통과. 개발 서명 iPad 빌드 성공. 실제 사용자 인증 재검증은 사용자가 수행한다.

## 확정 앱 아이콘 적용

- 사용자 확정 원본 `/Users/manok2ne/Desktop/busandrop_로고.png`(1254×1254, 알파 없음)을 AppIcon 자산으로 적용했다. 원본 디자인은 유지하고 iPhone/iPad 홈 화면 및 1024px 배포용 크기로 리사이즈했다.
- Assets.xcassets를 Resources에 추가하고 Debug/Release의 ASSETCATALOG_COMPILER_APPICON_NAME=AppIcon을 지정했다. 개발 서명 빌드 성공 및 생성된 앱 Info.plist의 CFBundlePrimaryIcon=AppIcon을 확인했다. 연결된 iPad에 업데이트 설치했다.

## 앱 아이콘 원본 교체

- 최종 아이콘 원본을 사용자 재지정 이미지 `/Users/manok2ne/Desktop/ae8a60cc-79a6-49b7-8021-a6997cdb6ac5.png`로 교체했다. 노란 배경이 모서리까지 채워진 정사각형이며 원본1254×1254, 알파 없음. AppIcon의 13개 크기 파일을 모두 다시 생성하고 180px 결과를 시각 확인했다.
- 개발 서명 실기기 빌드 성공. 기존 둥근 모서리·흰 여백 원본 대신 새 원본을 사용한다.

### 2026-11-12 배포 준비 점검

0.1.0(2) archive 및 App Store Connect 방식 IPA 내보내기 통과. `.local/releases/ios-0.1.0-2-20261112/BusanDrop.ipa`. 사용하지 않는 위치 권한 설명을 제거했으며 native GPS 수집 코드가 없음을 확인. 최종 디자인과 스크린샷 수령 전이며 업로드·심사 제출하지 않음. 공통 웹 검사 225개, Android 경로 검사 53개 통과. 권리 확인 현황은 `distribution/review-package/rights-evidence.csv`, 상세 후속 상태는 `android/README.md`의 2026-11-12 항목 참조.
