# iOS 배포 준비 — 2026-11-10

## 확정 사항

- iOS 우선 / Apple Developer 개인 명의(사용자 확인).
- 표시명: busandrop. 추후 변경 가능.
- 정식 Bundle ID: `com.busandrop.app`(사용자 승인).
- 버전 0.1.0 / 빌드 1 / 최소 iOS 16.0 / iPhone 전용.
- 기존 Apple Team: H3G2F2N2M4.
- Supabase 허용 주소: `com.busandrop.app://auth/callback` 저장 완료.

## 확인한 결과

| 단계 | 상태 |
|---|---|
| 정식 ID Release 아카이브 | 성공 |
| 아카이브 코드 서명 검증 | 통과 / 개발 서명(get-task-allow=true) |
| 정식 ID 앱 iPad 설치·프로세스 실행 | 성공 |
| 정식 ID 실계정 로그인·재실행 복원 | 사용자 확인 미완료 |
| OAuth 라우팅 검사 | 38개 통과 |
| App Store용 IPA export | 성공 / Apple Distribution 서명 |
| App Store Connect 로그인·앱 등록 상태 | 완료 / busandrop / Apple ID 6832880324 |
| IPA 서명 검증 | 통과 / get-task-allow=false / codesign exit 0 |
| 서버 검증·업로드 | 성공 / 2026-11-10 16:14 KST / Xcode Upload succeeded |
| TestFlight 초대·스토어 심사·공개 출시 | 미진행 |

개발 서명 앱의 설치 성공을 App Store 배포 준비 완료로 보지 않는다.

## 로컬 파일

- 아카이브: `../../.local/releases/BusanDrop-0.1.0-1-com.busandrop.app-20261110.xcarchive` (이 문서 기준).
- Export 설정: `ExportOptions.plist`.
- Export 결과 경로: 체크아웃 루트 `.local/releases/app-store-export-20261110/`.
- 진단 로그: `/private/tmp/busandrop-appstore-export-20261110.log`.

체크아웃 루트에서 실행:

```sh
xcodebuild -exportArchive \
  -archivePath .local/releases/BusanDrop-0.1.0-1-com.busandrop.app-20261110.xcarchive \
  -exportOptionsPlist ios/distribution/ExportOptions.plist \
  -exportPath .local/releases/app-store-export-20261110
```

ExportOptions의 destination은 export이다. 로컬 내보내기이며 업로드하지 않는다. 최초 시도는 개발자 포털 자동 변경 옵션 없이 수행했다. 후속 -allowProvisioningUpdates 실행으로 배포 프로비저닝을 확보하고 export 및 서명 검증에 성공했다. 개인 키를 저장소에 넣지 않는다.

## App Store Connect 등록 완료

- 플랫폼: iOS
- 이름: busandrop
- 기본 언어: 한국어
- Bundle ID: com.busandrop.app
- SKU: busandrop-ios-v1
- 기본 카테고리 제안: 여행
- 소개 초안: 부산의 이벤트와 매장을 발견하고, 관심 있는 이벤트를 저장해 나만의 여행 플랜으로 연결하세요. 관광지와 맛집을 일정에 더하고 방문 순서와 다음 목적지를 확인할 수 있습니다. 한국어·영어·일본어·중국어 간체·번체를 지원합니다.

배포 명의·스토어 공개 이름은 실제 계정 정보를 확인해 사용한다. 운영 주체, 지원 이메일·URL, 개인정보처리방침 URL, 계정 삭제 경로, 앱 개인정보 신고, 연령 등급, 스크린샷은 최종 확정이 필요하다. 수집하지 않는다고 확인하지 않은 데이터를 ‘미수집’으로 신고하지 않는다.

## 다음 작업 순서

1. 정식 ID 앱의 실계정 로그인/재실행 복원, 위치 권한·외부 지도·네트워크 실패 검증.
2. 버전 0.1.0(1) 빌드 업로드 및 Apple 처리 결과 확인.
3. TestFlight 테스트 정보와 수출 규정 질문 검토.
4. 내부 테스트 구성. 외부 초대·공개 심사·출시는 별도 진행.

App Store Connect: https://appstoreconnect.apple.com/apps/6832880324/distribution
배포 IPA: `.local/releases/app-store-export-20261110/BusanDrop.ipa` (체크아웃 루트 기준), 4,978,421 bytes. 같은 폴더의 `verification.json`에 SHA-256 및 서명 검증 결과 기록. 2026-11-10 16:14 KST 동일 아카이브 업로드 성공. Apple 후처리 확인 중.
성공 로그: `/private/tmp/busandrop-appstore-export-provisioning-20261110.log`.

공식 근거:
- https://developer.apple.com/help/app-store-connect/manage-builds/upload-builds
- https://developer.apple.com/documentation/xcode/preparing-your-app-for-distribution

## TestFlight 업로드 — 2026-11-10 16:14 KST

- `UploadOptions.plist`: app-store-connect / destination=upload / 버전·빌드 자동 변경 없음.
- 기존 정식 Release 아카이브 0.1.0(1)을 Xcode 계정으로 업로드.
- 결과: `Upload succeeded`, `Uploaded BusanDrop`, `EXPORT SUCCEEDED`, exit 0.
- 로그: `/private/tmp/busandrop-appstore-upload-20261110.log`.
- 업로드 성공과 TestFlight 테스트 가능 상태는 구분한다. Apple 후처리·수출 규정·테스터 구성 확인이 남았다.
- 외부 테스터 초대·스토어 심사 제출·공개 출시는 하지 않았다.

## TestFlight 내부 테스트 준비 — 2026-11-10

- Apple 처리 완료. 빌드 ID bda784af-7d04-4eb3-a7dd-7e2a0f4a606c / 0.1.0(1).
- 암호화 질문: 위에 언급된 알고리즘에 모두 해당하지 않음. 네이티브 코드/링크 의존성에서 자체 암호화 구현 없음, WKWebView/운영체제 HTTPS 사용 기준. 서버의 Apple 토큰 서명은 앱 바이너리 포함 코드가 아님.
- 답변 저장 후 수출 문서 누락 해소, 테스트 준비 완료 표시 확인.
- 내부 그룹 busandrop 내부 테스트 생성. group ID 56fcff3d-8c04-4671-8fb3-cca2c6148bba. 자동 배포 꺼짐.
- 0.1.0(1) 그룹 연결 완료: 0 testers / 1 build, 테스트 준비 완료.
- 계정 소유자 내부 초대는 사용자 응답 대기. 외부 테스터/공개 심사 미진행.
- Apple 실제 계정 탈퇴와 정식 TestFlight 설치 후 로그인 복원 검증은 미완료.

## 내부 테스터 초대 완료

- 사용자가 본인 계정 uk_e22@icloud.com 초대 발송을 명시 승인.
- busandrop 내부 테스트 그룹에 정민욱 계정 추가 성공.
- UI: 내부 그룹 1명의 테스터 / 1개의 빌드, 해당 계정 상태 '초대됨'.
- 설치/초대 수락은 사용자 기기에서 진행 필요. 외부 테스트 초대·스토어 심사 제출 아님.
- 확인 화면: /private/tmp/busandrop-testflight-invited.png.

## 운영 정보 확정 및 공개 URL

- 사용자 확정: 서비스 운영자 정민욱(Minuk Jeong), 공개 고객 문의 manok2ne@gmail.com, 글로벌 무료 출시 방향.
- 개인 Apple 계정 개발자/판매자 표시는 계정의 법적 이름이며 앱 이름 busandrop과 구분.
- 지원 URL: https://busandrop.vercel.app/busandrop/support.html (한국어·영어, 로그인 불필요).
- 개인정보 URL: https://busandrop.vercel.app/busandrop/privacy.html (현재 검토용 초안).
- 이용약관 URL: https://busandrop.vercel.app/busandrop/terms.html (현재 검토용 초안).
- 앱 내 문서와 정적 페이지는 data/legal-documents.js의 같은 원문 사용. scripts/build-service-pages.cjs에서 생성.
- 운영 파일 일치 및 HTTP 정상 응답 확인. 로그인 문서 관련 테스트 13개 통과.
- 아직 미확정: 개인정보 보유·백업 기간, 국외 처리 상세, 시행일. 초안 URL을 최종 시행 문서로 간주하거나 심사 완료로 보지 않음.
- 글로벌 가격/지역의 실제 App Store Connect 저장은 아직 진행하지 않음.

## 통계 보관 자동화 — 2026-11-10

- 사용자 명시 승인 후 운영 인증 DB에 90일 초과 통계 정리 예약 등록 완료(jobid=1, active=true). 한국 시간 매일 04:00 실행.
- 계정·좋아요·저장 플랜은 대상에서 제외. 검증용 기록을 이용한 롤백 테스트 통과.
- 실제 예약 실행 이력은 아직 미확인. 상세: supabase/ANALYTICS_RETENTION.md.

## 개인정보 안내 현행화 및 배포 — 2026-11-10

- 앱·웹 공통 원문에 계정·탈퇴·90일 초과 통계 정리·문의 이메일 보관 기준 반영.
- 이전 '통계 자동 삭제 미설정' 문구 제거. 외부 공급자 로그/백업 및 시행일은 미확정으로 명시하고 검토용 표시 유지.
- App Store 신고 준비표: ios/distribution/APP_PRIVACY_REVIEW.md. 실제 Connect 응답 저장·게시 및 심사 제출은 미진행.
- 빌드 성공, 로그인/문서 관련 테스트 13개 통과.
- Vercel 배포 dpl_AApvY2wk8eezgZtvNGBGktQjhs5q READY, 운영 별칭 busandrop.vercel.app 연결 완료.
- 운영 privacy.html과 로컬 생성 결과 바이트 일치, 브라우저 공개 화면 확인 완료.
- 화면 증빙: /private/tmp/busandrop-privacy-retention-live.png.
