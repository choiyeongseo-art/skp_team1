# App Store 개인정보 신고 준비

검토일: 2026-11-10. 이 문서는 입력 준비표이며 App Store Connect에 저장·게시한 결과가 아니다.

## 확인된 신고 후보

앱은 WKWebView로 운영 웹 화면을 제공한다. Apple 안내에 따라 웹뷰를 통해 수집하는 정보도 포함한다. 선택적 통계는 계정 ID와 연결되므로 선택적 수집이라는 이유만으로 신고를 생략하지 않는다.

| Apple 분류 | 실제 처리 | 목적 | 계정 연결 |
| --- | --- | --- | --- |
| Contact Info — Name | Google·Apple에서 인증 서비스에 저장되는 이름/프로필 | App Functionality | 예 |
| Contact Info — Email Address | Google·Apple·기존 이메일 계정의 이메일 | App Functionality | 예 |
| Identifiers — User ID | 인증 UID, 제공자 ID, 아이디 계정 내부 식별값 | App Functionality / Analytics(동의 시) | 예 |
| Usage Data — Product Interaction | 화면·좋아요·플랜 단계·지도 이동·수동 방문 표시 | Analytics | 로그인 상태에서는 예 |
| User Content — Other User Content | 사용자가 작성한 플랜 제목·선택 장소·순서·방문 진행 | App Functionality | 로그인 저장 시 예 |
| Diagnostics — Other Diagnostic Data (후보) | 선택적 기능 오류 코드, 호스팅/인증 요청 로그 | Analytics / App Functionality | 통계 오류는 계정 연결 가능; 공급자 로그 상세 확인 필요 |

- IP를 포함한 공급자 로그의 실제 용도에 따라 Apple 분류가 달라질 수 있다. IP가 있다는 이유로 정밀 위치 또는 Device ID로 일괄 신고하지 않는다.
- 브라우저 방문자/세션 ID의 Identifiers 세부 분류는 지속 범위와 사용 목적을 확인해 결정한다. 광고 ID(IDFA)는 구현에서 확인되지 않았다.
- 플랜의 목적지 좌표는 장소 데이터이며 기기의 현재 위치와 구분한다. 검색한 1차 앱 코드에서 getCurrentPosition/watchPosition/CLLocation/Geolocate 호출은 발견되지 않았다. 외부 Mapbox 코드의 요청·로그를 포함해 위치 미수집 최종 판단은 별도 확인한다.
- 앱 내 구매·결제 카드·건강 정보·연락처 목록·사용자 사진/음성 업로드 기능은 현재 확인되지 않았다.
- 광고 추적/데이터 브로커 공유 코드는 1차 앱 코드에서 확인되지 않았다. 외부 공급자까지 확인 후 Tracking 응답을 확정한다. 단순 이용 통계와 Apple의 광고 목적 Tracking은 동일 개념이 아니다.
- 문의 이메일은 선택적 외부 메일 작성이다. Apple의 선택적 공개 예외는 모든 조건을 만족해야 하므로 자동으로 예외로 취급하지 않는다.

## 보관 기준

- 계정·좋아요·저장 플랜: 개별 삭제 또는 탈퇴 전까지. 탈퇴 시 운영 DB 삭제.
- 이용 통계: 90일 초과 매일 04:00 KST 정리. 최대 약 91일. 최근 자식 기록이 참조하는 세션은 보존.
- 문의 이메일: 처리 완료 후 1년, 수동 점검. 자동 삭제 기능 없음.
- 공급자 내부 로그/재해 복구 사본의 세부 보유·파기 일정: 미확인. 자동 삭제 범위에 포함된다고 안내하지 않음.

## 공개 문서

- 지원: https://busandrop.vercel.app/busandrop/support.html
- 개인정보: https://busandrop.vercel.app/busandrop/privacy.html (검토용, 시행일 미정)
- 약관: https://busandrop.vercel.app/busandrop/terms.html (검토용)
- 앱과 웹의 문서 원문: busan-drop/data/legal-documents.js

## 다음 입력 전 확인

1. Mapbox GL JS 3.6.0의 실제 데이터 전송·보유·광고 추적 사용 범위와 호스팅/인증 로그 범위.
2. 국외 처리 공급자별 항목·국가·시기·방법·기간·근거와 거부 방법을 실제 계약/설정에 맞게 정리.
3. 공개 문서 시행일과 가입 대상 안내를 실제 가입 흐름과 대조. 현재 18세 기준은 준비 문구이며 나이 검증 기능으로 보지 않음.
4. 위 내용을 확정한 뒤 App Store Connect 신고 응답 저장. 스크린샷·연령 등급·지역/가격·심사 계정·최종 빌드 선택 후 제출.

## 공식 근거

- Apple App Privacy Details: https://developer.apple.com/app-store/app-privacy-details/
- Supabase 지역·국외 처리 FAQ(2026-10-06판): https://supabase.com/legal/privacy-resources/data-residency-and-transfers-faq
- Mapbox 개인정보 안내: https://www.mapbox.com/legal/privacy
- Vercel 개인정보 안내: https://vercel.com/legal/privacy-notice

글로벌 무료 배포 방향과 모든 국가의 개인정보 법률 적합성 확인 완료는 다른 상태다. 확인되지 않은 항목을 미수집·익명·국내 전용 처리로 단정하지 않는다.
