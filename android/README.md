# busandrop Android 패키지

기준일: 2026-11-11. 기존 운영 웹을 Android WebView로 제공하는 앱이다. iOS 소스와 웹 기능을 다른 프레임워크로 전환하지 않는다.

## 앱 구성

- applicationId: `com.busandrop.app` (첫 Android 등록용)
- 버전: 0.1.0, versionCode 1
- minSdk 26(Android 8.0), compile/targetSdk 36(Android 16)
- AGP 8.13.2 / Gradle 8.13 / Temurin JDK 17
- Java Activity + AndroidX Activity 1.10.1. 게임 엔진/NDK 없음.
- 운영 URL: https://busandrop.vercel.app/busandrop/login
- 제공된 BD 아이콘과 iOS와 같은 인트로 MP4 사용. 영상 터치로 건너뛰기, 종료/오류 시 진입. 로그인 복원 상태에 따라 홈/로그인 화면으로 이동.
- 앱 저장소는 Android WebView 자체에 유지한다. Safari·iOS·Chrome 저장소를 자동 복사하지 않는다. 같은 계정의 서버 저장 자료는 로그인 후 불러온다.
- 최상위 웹 탐색은 HTTPS 운영 호스트 `/busandrop/` 경로로 제한. 외부 HTTPS 지도/사이트·전화·메일 링크는 외부 앱으로 전달한다. HTTP/파일/임의 intent·JavaScript URL은 차단한다.
- Google·Apple OAuth는 시스템 브라우저에서 진행한다. 웹에서 생성한 S256 PKCE 요청을 검증하고 기존 허용 콜백 `com.busandrop.app://auth/callback`으로 돌아온 코드를 원래 WebView에 전달한다. 네이티브는 비밀번호·인증 토큰을 취급하지 않는다.
- 콜백은 앱에서 시작한 인증이 15분 이내에 대기 중일 때만 처리하며 중복·변조된 콜백은 거절한다. PKCE 검증은 Supabase 웹 클라이언트가 수행한다.
- 필요한 Android 런타임 위치 권한은 요청하지 않는다. 현재 위치 길찾기는 Google Maps에서 처리한다.
- TLS 오류 우회 없음, 혼합 콘텐츠/파일/콘텐츠 접근 차단, JavaScript 네이티브 브리지 없음. 디버그 WebView 검사 기능은 debug 빌드에만 허용.
- 앱 백업·기기 이전에서 인증·WebView 데이터를 제외한다.

## 개발 도구 및 명령

도구는 저장소 밖 시스템 경로 대신 체크아웃의 `.local/android-toolchain`에 설치했다. 약 5GB 이상 공간이 필요할 수 있으며 에뮬레이터 디스크가 추가로 증가한다. 도구·캐시·빌드 결과·키는 Git 제외다. Android Studio에 `android/` 폴더를 열어도 된다. 시스템 Java/SDK가 있다면 JAVA_HOME/ANDROID_HOME으로 지정할 수 있다.

```sh
android/tools/test.sh
android/tools/build.sh assembleDebug lintDebug
android/tools/release.sh
```

- test.sh: OAuth·URL 검증용 Java 테스트. 개발 계정 생성/삭제 없음.
- build.sh: Gradle wrapper 사용. 최초에는 공식 의존성 다운로드가 필요하다. 기본 실행은 debug APK·release AAB·debug lint를 생성하며, 키 환경이 없으면 AAB는 미서명이다.
- release.sh: `.local/android-signing`의 승인된 로컬 업로드 키로 release APK·AAB 생성 및 release lint. 구성 캐시에 키 비밀번호를 저장하지 않도록 해당 빌드의 configuration cache를 끈다.
- prepare-upload-key.sh: 사용자의 2026-11-11 명시 승인으로 첫 업로드 키를 생성했다. 기존 키가 있으면 덮어쓰지 않는다. 이후 업데이트에 임의로 새 키를 생성하지 않는다.
- SDK 설치는 사용자 승인 후 Android SDK 라이선스를 수락했다. 라이선스/필수 버전 변경이 있으면 다시 확인한다.

## 서명 파일 보관

실제 로컬 경로(체크아웃 기준): `.local/android-signing/upload.jks`, `.local/android-signing/upload-password`.

두 파일 모두 소유자 읽기/쓰기 권한만 부여했다. 비밀번호를 README·채팅·Git에 적지 않는다. Google Play에 첫 업로드하기 전에 별도의 안전한 장소에 키와 비밀번호를 백업해야 한다. 원본 파일을 앱·서버·Git에 업로드하지 않는다. 이 키는 업로드 키이며, Play App Signing 등록·동의·배포까지 완료한 상태는 아니다.

Debug와 release는 같은 applicationId를 사용하지만 서명이 다르다. debug를 설치한 기기에 release를 설치할 때에는 기존 debug 제거가 필요할 수 있으며 앱 로컬 자료가 삭제된다. 실제 사용자 기기에서는 삭제 전에 확인해야 한다.

## 테스트

- `tests/RouteTests.java`: 변조 호스트·비HTTPS·중복 파라미터·잘못된 PKCE·토큰 포함 콜백·인코딩·경로 우회 등 53개 검사.
- `app/src/androidTest/.../SmokeInstrumentation.java`: 실제 에뮬레이터 WebView에서 시작·로컬 보안 설정·로그인 UI·탭 탐색·시스템 뒤로가기·대기 없는 콜백 거절 확인. 실제 계정은 사용하지 않는다.
- 테스트 실행 전 기존 앱 프로세스를 종료한다. singleTask 기존 Activity가 있으면 Instrumentation.startActivitySync가 재사용 시 대기할 수 있다.
- Google·Apple 실계정 로그인 완료, 재실행 세션 복원, 좋아요/플랜 동기화, 탈퇴, Google Maps 등 외부 앱의 실제 연결은 실기기 검증이 필요하다. 에뮬레이터 검사만으로 통과했다고 간주하지 않는다.

## 최초 빌드 당시 남은 항목 (2026-11-11, 최신 현황은 아래 참고)

1. 안드로이드 실기기에 release APK 설치 후 핵심 기능 검증.
2. 업로드 키 안전한 별도 백업.
3. Play Console 앱 레코드 생성·Play App Signing·AAB 등록. 아직 수행하지 않았다.
4. 연락처 인증·판매자 상태·스토어 소개/스크린샷·Data safety·콘텐츠 등급·계정 삭제 URL 등 Google Play 입력.
5. 적용 대상 신규 개인 계정은 별도의 비공개 테스트 요건 확인. 개발자 기기 액세스 인증과 별개다.

## 공식 참고

- https://developer.android.com/develop/ui/views/layout/webapps/webview
- https://developer.android.com/privacy-and-security/risks/unsafe-uri-loading
- https://developer.android.com/build/releases/agp-8-13-0-release-notes
- https://developer.android.com/tools/sdkmanager

## 2026-11-11 검증 완료

- OAuth·URL 정책 53개 검사 통과.
- Android 16 ARM 에뮬레이터 WebView 11개 검사 통과. 초기 로그인 화면·건너뛰기·홈·플랜 날짜 입력·Android 뒤로가기·대기 없는 콜백 거절 확인.
- 최신 release APK/AAB 생성 및 서명 검증 통과. APK zipalign 통과. package=com.busandrop.app, version=0.1.0(1), minSdk=26, targetSdk=36.
- native .so 라이브러리 및 .p8/.jks/.keystore/.env 파일이 패키지에 포함되지 않았음을 확인.
- Android Lint: 오류 0, 경고 9. 경고는 PKCE 대기 상태의 즉시 디스크 기록(commit), 호환 버전 고정 의존성, 세로 방향, 필요한 WebView JavaScript, 미사용 문구, 선택적 단색 런처 아이콘에 관한 항목이다. 오류를 숨기는 baseline은 사용하지 않았다.
- Debug와 다른 서명의 release를 테스트용 에뮬레이터에 새로 설치하고 cold launch 성공(Status: ok), 인트로 종료 후 실제 로그인 화면 표시 확인.
- 산출물: `.local/releases/android-0.1.0-1-20261111/` 아래 `BusanDrop-0.1.0-1.apk`, `BusanDrop-0.1.0-1.aab`, verification.json 및 서명·패키지 정보 파일.
- 실행 화면: 같은 폴더 android-login.png.
- 실계정 Google·Apple 인증 완료·로그인 유지·계정 자료 동기화·탈퇴·외부 앱 연결은 실기기 확인 전이다.
- Play Console 앱 생성/업로드/서명 동의/비공개 테스트 배포는 수행하지 않았다.


## 2026-11-12 Play Console 인수인계

이 항목이 위 최초 빌드 당시 기록보다 우선한다. 사용자 요청: 디자인 최종본 반영 전에는 비공개 테스트 시작, Google 검토 전송, 공개 출시, Apple 심사 제출을 하지 않는다.

- 개발자 ID `6282844156095019487`, 앱 레코드 ID `4973247812168176908`, package `com.busandrop.app`.
- 사용자 확인: Android APK 실기기 테스트 및 Play 내부 테스트 설치·기능 테스트 이슈 없음 (11월 11일).
- 앱 생성·연락처 인증·판매자 선언 완료. AAB 0.1.0(1)은 내부 테스트에서 제공 중.
- 비공개 Alpha: 대한민국, 기존 2명 이메일 목록, 피드백 `manok2ne@gmail.com`, 기존 AAB 1 초안 준비. 배포 시작하지 않음. 목록 등록만으로 테스트 참여 인원이나 14일 테스트가 인정되는 것은 아니다.
- 앱 콘텐츠: 미완료 선언 0개임을 콘솔에서 확인. Data safety, 광고 ID 미사용, 정부 앱 아님, 금융 기능 없음, 건강 기능 없음, 기존 판매자 상태 적용 저장.
- 기존 콘텐츠 등급은 3+/전체이용가이며 대상 연령은 사용자가 18세 이상으로 저장했다. 두 항목은 서로 다름.
- 여행 및 지역정보 카테고리 저장. 공개 문의 이메일과 고객지원 웹 주소 저장·게시됨. 개인 심사 전화번호는 공개 스토어 연락처에 추가하지 않음.
- 기본 스토어: ko-KR, en-US, ja-JP, zh-CN, zh-TW 총 5개 언어의 앱 이름·간단한 설명·자세한 설명을 임시 저장. 정확한 콘솔 문구는 콘솔 초안이 기준. 설명 기반 자료는 `ios/distribution/review-package/metadata.json`.
- 확정 BD 아이콘을 512×512 PNG로 업로드·임시 저장. 기본 언어 그래픽은 다른 언어에 별도 그래픽이 없을 때 사용됨.
- 그래픽 이미지 1024×500 및 휴대전화 스크린샷 최소 2장은 디자이너 최종본 대기. 사용자가 디자인 마무리 후 스크린샷을 제공하기로 함. 임시 화면으로 채우지 않음.
- 저장 증빙: `.local/releases/android-0.1.0-1-20261111/google-play-console-saved.png`.

### Data safety 저장 내용과 제출 전 점검

수집 예, 전송 암호화 예, 계정 생성은 사용자 이름·비밀번호 및 OAuth. 계정 삭제와 개별 데이터 삭제 안내 URL은 모두 `https://busandrop.vercel.app/busandrop/support.html`.

선택 데이터 유형 9개: 이름, 이메일 주소, 사용자 ID, 앱 상호작용, 기타 사용자 생성 콘텐츠, 기타 작업, 웹 탐색 기록(선택적 통계의 유입 호스트), 진단(오류 코드), 기기 또는 기타 ID(방문·세션 식별자). 수집만 선택, 공유는 선택하지 않음. 각 항목 처리 완료·저장 확인. 좋아요/플랜/계정 관리 및 선택적 통계 처리에 맞춰 목적을 지정했다.

전송 전 최종 확인이 필요하다: 지도 SDK의 과금용 세션/서비스 로그가 선택 사항으로 처리되는지, IP로부터 실제 위치 추론이 이뤄지는지, 운영 데이터와 개인정보처리방침의 보관 기간 일치. 추정만으로 위치 데이터를 추가하거나 수집하지 않는다고 확정하지 않는다. 선택적 통계만 90일 초과 자동 정리되며 계정·좋아요·플랜 전체의 자동 삭제가 아니다.

### 2026-11-12 후속 작업 결과

- 사용자 1~7 진행 승인 후 지원 페이지 운영 반영 완료. 최종 운영 배포 `dpl_BoUv7zbu3BBgJEKb5phR4wE6YeQ9` (https://busandrop.vercel.app). 삭제 경로, 개별 좋아요·플랜 삭제, 동기화·통계 거부 및 보관 안내를 한국어·영어로 제공.
- 실제 운영 웹에서 심사용 일반 계정 busandrop_admin 로그인 → 홈 → 새로고침 → 로그인 유지 확인. 비밀번호는 기록하지 않음.
- Mapbox GL JS 3.6.0의 선택적 성능 통계를 5개 파일·8개 지도 생성 지점에서 비활성화. 과금·세션·보안 요청은 필수 처리로 유지. Google Play 데이터 보안의 기기/기타 ID를 필수 수집으로 정정하고 앱 기능·보안 목적을 추가해 임시저장 확인.
- 개인정보처리방침은 2026-11-12 검토본으로 갱신. Mapbox IP·세션 식별자 처리 및 통상 30일 IP 보관 안내 추가. 국외 이전 근거·공급자 로그/보관 상세가 미확정이므로 최종 시행본이라고 표시하지 않음.
- 웹 검사 225/225, Android OAuth/탐색 검사 53/53 통과. Android assembleRelease·bundleRelease·lintRelease 통과. APK v2 서명 검증 및 AAB jar 검증 통과 (업로드 키는 자체 서명 인증서).
- Android 0.1.0(2) APK·AAB: `.local/releases/android-0.1.0-2-20261112/`. iOS 0.1.0(2) IPA: `.local/releases/ios-0.1.0-2-20261112/`. 파일 SHA-256은 `.local/releases/verification-20261112.json`에 기록.
- 이미지 권리 조사 결과: `ios/distribution/review-package/rights-evidence.csv`. API 접근·출처 표시만으로 모든 이미지의 상업 이용권을 확정할 수 없음. 원본별 공공누리/제작도구 조건·허락 증빙 미확인 항목을 명시.

### 다음에 이어갈 조건

1. 디자이너 최종본 및 스토어 스크린샷·1024×500 그래픽 수령. 현재 테스트 빌드는 최종 디자인판이 아님.
2. 최종 디자인 반영 시 Android versionCode와 iOS 빌드 번호를 2보다 큰 값으로 증가. 기존 업로드 키 유지.
3. 이미지 원본 이용조건과 개인정보 국외 이전·공급자 보관/공유 판정 확인 후 시행일 확정. GPS 미수집과 IP 기반 대략 위치 추론은 다른 항목이므로 후자는 공급자 설정으로 추가 확인.
4. 새 빌드 실기기 확인 후 사용자 일정에 맞춰 Google 비공개 테스트와 Apple 심사 제출. 이번 작업에서는 새 파일 업로드·검토 전송·테스트 시작을 하지 않음.
