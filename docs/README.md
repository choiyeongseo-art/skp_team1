# 부산드롭 개발 문서

실행 방법은 [소스코드 README](../README.md)에서 확인합니다. 아래 문서는 로컬 개발·운영에 필요한 절차와 증빙입니다.

## 운영·인수인계

- [HANDOFF.md](operations/HANDOFF.md)
- [LOCAL_ADMIN.md](../../../03_%EB%B0%B0%ED%8F%AC%EC%9A%B4%EC%98%81/LOCAL_ADMIN.md)
- [iOS](../ios/README.md)
- [Android](../android/README.md)
- [iOS 출시 점검](../ios/distribution/RELEASE_CHECKLIST.md)

## 이벤트 데이터

- [이벤트 데이터 기준 목차](../../../../04_%EB%8D%B0%EC%9D%B4%ED%84%B0%EA%B4%80%EB%A6%AC/01_%EB%8D%B0%EC%9D%B4%ED%84%B0%EA%B8%B0%EC%A4%80/README.md)

- [event-saves-storage.md](events/event-saves-storage.md)
- [이벤트 입력·렌더링 규칙](../../../../04_데이터관리/03_가공등록/이벤트/busandrop_이벤트_렌더링_규칙.md)
- [이벤트_재조사_작업현황.md](../../../../04_%EB%8D%B0%EC%9D%B4%ED%84%B0%EA%B4%80%EB%A6%AC/04_%ED%92%88%EC%A7%88%EA%B4%80%EB%A6%AC/%EC%9D%B4%EB%B2%A4%ED%8A%B8_%EC%9E%AC%EC%A1%B0%EC%82%AC_%EC%9E%91%EC%97%85%ED%98%84%ED%99%A9.md)
- [이벤트 조사 절차](../internal/event-research/PROCEDURE.md)
- [이벤트 입력 도구](../internal/event-workflow/README.md)
- [이미지 처리](../internal/thumbnail-pipeline/README.md)
- [콘텐츠 검증 기록](../internal/CONTENT_VERIFICATION.md)

## 인증·계정

- [AUTH-SETUP.md](auth/AUTH-SETUP.md)
- [비밀번호 인증](../supabase/ACCOUNT_PASSWORD_AUTH.md)
- [이메일 인증](../supabase/EMAIL_AUTH_SETUP.md)
- [계정별 저장](../supabase/ACCOUNT_PERSISTENCE.md)

## 분석·KPI

- [ADMIN_KPI_DEFINITIONS.md](../../../../05_%EB%8D%B0%EC%9D%B4%ED%84%B0%EB%B6%84%EC%84%9D/01_KPI/ADMIN_KPI_DEFINITIONS.md)
- [ga4-campaign-funnel.md](../../../../05_%EB%8D%B0%EC%9D%B4%ED%84%B0%EB%B6%84%EC%84%9D/02_%EC%B8%A1%EC%A0%95%EC%84%A4%EA%B3%84/ga4-campaign-funnel.md)
- [분석 집계 SQL](../supabase/PRODUCT_ANALYTICS.md)
- [분석 데이터 보관](../supabase/ANALYTICS_RETENTION.md)

## 보안

- [SECURITY-REVIEW-20261115.md](../../../../09_%EB%B3%B4%EC%95%88/03_%EB%B3%B4%EC%95%88%EC%A0%90%EA%B2%80/SECURITY-REVIEW-20261115.md)

## 검증 증빙

- [QA 검수 결과](../../../../08_QA/02_%EA%B2%80%EC%88%98%EA%B2%B0%EA%B3%BC/README.md)

- [2026-11-23 집계 확인과 점검용 SQL](qa-evidence/2026-11-23-analytics/)
- [2026-11-16 UTM 전송 확인](qa-evidence/2026-11-16-analytics/)
- [2026-11-16 화면 색상 확인](qa-evidence/2026-11-16-ui/)
- [이벤트·다국어·지도·배포 검수 보고서](../reports/README.md)
