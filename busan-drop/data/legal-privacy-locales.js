/* Complete privacy policy translations; rendered as whole documents. */
window.BUSAN_PRIVACY_LOCALES={
  "ko": {
    "title": "개인정보처리방침",
    "note": "Google·Apple·일반 아이디 계정·비회원의 처리 항목, 기능용 쿠키와 서버 저장, 선택적 이용 통계를 반영한 검토용 문서입니다. 공급자 로그·국외 처리의 미확정 상세와 시행일은 최종 확인이 필요합니다.",
    "sections": [
      [
        "1. 적용 범위와 개인정보 보호 담당자",
        [
          "BUSAN DROP은 부산 방문 전 이벤트·쇼핑 혜택을 탐색하고 이벤트장·관광지·맛집을 묶은 드롭 플랜을 만드는 서비스입니다. 이 방침은 BUSAN DROP 앱·웹에서 처리하는 정보와 앱·브라우저에 보관하는 정보에 적용됩니다.",
          "운영자 및 개인정보 보호 담당자: 정민욱(Minuk Jeong). 개인정보 관련 문의: manok2ne@gmail.com. 지원 페이지: https://busandrop.vercel.app/busandrop/support.html.",
          "문서 버전: draft-2026-11-13. 시행일은 미정이며, 공급자 로그·국외 처리의 미확정 상세와 시행 절차를 확인한 뒤 시행본을 확정합니다."
        ]
      ],
      [
        "2. 가입 기준과 로그인",
        [
          "계정 가입·이용 대상은 만 18세 이상을 기준으로 운영합니다. 별도의 생년월일·신분증을 수집하는 연령 인증은 제공하지 않으며, Google·Apple 로그인 성공을 연령 인증으로 취급하지 않습니다.",
          "인증 설정이 연결된 환경에서는 전용 Supabase Auth를 통해 Google·Apple 소셜 로그인 또는 아이디·비밀번호 계정 로그인을 제공합니다. 기존 이메일 계정 로그인도 지원합니다. 아이디 계정·Google·Apple 로그인을 제공하며, 계정에 저장한 자료를 로그인 후 다시 불러올 수 있습니다.",
          "계정 식별·로그인 유지를 위해 사용자 ID, 제공자 식별자, 이메일 및 제공자가 반환하는 이름·프로필 정보, 인증 상태와 세션 정보 등을 인증 서비스에서 처리합니다. Google·Apple 원본 비밀번호는 입력받지 않습니다. 계정 로그인을 선택하면 아이디에 대응하는 내부 식별값(기존 이메일 계정은 이메일)과 비밀번호를 Supabase 인증 서비스로 전달합니다. 일반 아이디 가입에는 실제 이메일 주소를 요구하지 않습니다. 비밀번호는 앱의 플랜 데이터나 분석 기록에 저장하지 않습니다.",
          "로그인 세션은 해당 앱·브라우저의 전용 저장소에 보관하고 인증 갱신·로그아웃에 사용합니다. 계정과 계정 저장 자료는 탈퇴 또는 개별 삭제 전까지 보관하며, 탈퇴 시 운영 데이터베이스에서 삭제합니다.",
          "Google 로그인: Google 인증 결과에 따라 제공자 식별자, 이메일, 반환되는 이름·프로필 정보와 Supabase 사용자 ID·로그인 세션을 처리합니다. Apple 로그인: Apple이 반환하는 제공자 식별자, 이메일·이름과 Supabase 사용자 ID·로그인 세션을 처리합니다. 제공 범위는 제공자·이용자 설정 및 최초·재로그인 여부에 따라 다르며, Apple 이메일 가리기를 이용하면 중계 이메일이 처리될 수 있습니다. 제공되지 않은 이름 등을 별도로 요구하지 않습니다.",
          "일반 아이디 회원가입·로그인: 가입 아이디, 아이디를 내부 인증용 주소로 변환한 식별값, 비밀번호 인증 정보와 Supabase 사용자 ID·로그인 세션을 처리합니다. 내부 인증용 주소는 실제 수신용 이메일이 아니며, 실제 이메일·실명·전화번호·신분증은 일반 아이디 가입의 필수 입력 항목이 아닙니다. 비밀번호는 Supabase Auth가 인증 목적으로 처리하며, 앱의 플랜 데이터나 이용 통계에는 저장하지 않습니다.",
          "먼저 둘러보기: 회원 계정을 만들지 않고 이용할 수 있습니다. 일반 계정과 비회원 모두 IP 주소를 앱의 계정 ID나 이용 통계의 방문자 ID로 사용하지 않습니다. 비회원 저장은 기능용 쿠키·기기 저장소로, 선택적 통계는 허용 후 생성되는 임의 방문자·세션 ID로 구분합니다. 임의 식별자가 있다는 이유만으로 모든 기록이 재식별 불가능한 익명정보라고 보지는 않습니다."
        ]
      ],
      [
        "3. 기능별 처리 목적·항목·수집 경로",
        [
          "기기 보관과 계정 저장: 선택 언어, 여행 기간, 쇼핑 취향, 선택한 이벤트장·관광지·맛집, 플랜 제목·장소·주소·좌표·방문 순서, 작성 중인 초안과 방문 완료·취소 상태 등을 화면 복원과 여행 진행을 위해 앱·브라우저 저장소에 보관합니다. 로그인하면 저장한 이벤트, 완성한 플랜과 방문 진행 상태, 마지막 선택 언어를 Supabase에 계정별로 저장하고 같은 계정의 다른 기기에서 불러옵니다. 작성 중 초안의 상세 내용은 기기에 보관합니다. 비회원 좋아요의 별도 서버 저장은 다음 항목과 같습니다.",
          "비회원 좋아요: 이벤트 저장·취소와 좋아요 수 집계를 위해 기능용 방문자 쿠키의 해시 식별값, 이벤트 ID, 선택한 매장 ID, 저장 시각을 Supabase의 비공개 데이터베이스에 기록합니다. 이 기능은 선택적 이용 통계 허용 여부와 별개로 이용자가 요청한 저장 기능을 제공합니다. 쿠키는 좋아요 상태·개수 조회 시에도 발급될 수 있습니다. 계정이 없어도 서버에 기록되는 항목이며, 비회원 플랜 상세는 이 좋아요 저장소에 보내지 않습니다.",
          "방문 완료 스탬프는 이용자가 직접 누른 결과입니다. 실제 도착 여부를 GPS로 검증하거나 이동 이력을 기록하는 기능이 아닙니다.",
          "Google Maps 길찾기를 선택하면 목적지의 좌표 또는 주소를 외부 지도 URL로 전달합니다. 현재 위치 확인·권한 요청 및 길찾기는 Google Maps에서 처리하며 BUSAN DROP이 이 버튼을 통해 이용자의 현재 GPS 위치를 받아 저장하지 않습니다.",
          "페이지·지도·사진 등의 요청 과정에서 외부 제공자에게 IP 주소, 요청 URL·시각, 브라우저·기기 정보 등 기술정보가 전달될 수 있습니다. 실제 공급자와 처리 범위는 배포 환경에 맞춰 확인합니다.",
          "선택적 서비스 이용 통계: Google·Apple·일반 아이디 로그인 및 먼저 둘러보기 모두 통계 수집을 허용한 경우에만 Supabase에 전송합니다. 목적은 화면·이벤트 탐색과 플랜 이용 흐름 개선, 기능 오류 확인입니다. 항목은 임의 브라우저 방문자 ID·세션 ID, 발생 시각, 로그인 상태·로그인 방식, 로그인한 경우의 계정 ID, 화면 조회, 로그인 시도·성공·실패·세션 복원·로그아웃, 비회원 진입, 이벤트 상세 조회·매장 찾기·선택, 좋아요 클릭·추가·취소, 플랜 생성·작성 단계·저장·동기화·열기·삭제, 길찾기 클릭, 방문 완료·취소, 언어 변경, 실패 작업·오류 구분값, 기기 종류, 선택 언어, 유입 사이트 호스트, 캠페인 구분값입니다. 행동에 따라 이벤트·매장·플랜·초안 ID, 선택한 이벤트·관광지·맛집 개수 및 편집·저장 범위 등 요약을 함께 처리합니다. 비회원 통계에는 로그인 계정 ID가 없습니다. 분석 전송 항목에는 IP 주소, 이메일, 이름, 비밀번호, 인증코드·인증 토큰, 플랜 제목, 전체 유입 URL, 주소·정밀 위치를 넣지 않습니다. 단, 접속을 받는 공급자의 별도 통신·보안 로그는 아래 외부 처리 안내와 구분합니다."
        ]
      ],
      [
        "4. 처리 근거와 선택권",
        [
          "개인정보처리방침은 수집·이용 내용을 설명하는 문서입니다. 로그인 화면을 열거나 약관을 확인했다는 사실만으로 선택적 통계·마케팅·민감정보 처리 또는 별도 동의가 필요한 국외 이전에 모두 동의한 것으로 보지 않습니다.",
          "별도 동의가 필요한 기능은 목적·항목·보유 기간·거부권과 영향을 알린 뒤 동의를 받도록 구성합니다. 현재 탐색과 브라우저 내 플랜 보관은 비로그인 상태에서도 이용할 수 있습니다.",
          "처리 근거의 구분: 이용자가 요청한 계정 생성·인증·로그인 유지, 좋아요 저장·취소, 플랜 저장·동기화·삭제와 문의 응대에 필요한 최소 항목은 서비스 계약 이행 또는 이용자의 요청에 따른 조치에 필요한 범위에서 처리합니다(개인정보 보호법 제15조 제1항 제4호). 선택적 서비스 이용 통계는 별도 허용을 근거로 처리합니다(같은 항 제1호). 기술 제공자의 독립적인 처리 또는 국외 이전의 근거가 이 설명만으로 모두 충족된 것으로 보지는 않습니다.",
          "통계를 허용하지 않거나 나중에 철회해도 로그인·이벤트 탐색·좋아요·플랜 기능을 이용할 수 있습니다. 마이 → 통계 수집 설정에서 허용 여부를 변경할 수 있고, 철회하면 이후 행동 통계의 수집·전송을 중지하고 기기에 남은 분석 전송 대기 기록을 정리합니다. 이미 서버에 전송된 통계가 철회만으로 즉시 삭제되는 것은 아니며, 보유기간에 따른 정리·계정 탈퇴 또는 개인정보 삭제 요청 절차가 적용됩니다."
        ]
      ],
      [
        "5. 쿠키와 브라우저 저장소",
        [
          "현재 플랜·초안·언어·찜·방문 완료 등은 로컬 저장소를 사용합니다. 자동 만료가 없는 값은 해당 항목이나 브라우저 데이터를 삭제할 때까지 남을 수 있습니다. 브라우저 데이터 삭제·기기 변경·저장소 제한으로 기기 내 자료가 사라질 수 있습니다.",
          "브라우저의 개인정보·사이트 데이터 설정에서 저장소를 확인·차단·삭제할 수 있습니다. 차단하면 언어 기억이나 플랜 저장 등이 작동하지 않을 수 있습니다. 공용 기기에서 이용한 경우 보관 내용을 확인해주세요.",
          "인증 세션은 전용 브라우저 저장소에 보관합니다. 선택적 서비스 이용 통계는 허용한 경우에만 수집하며, 마이페이지의 통계 수집 설정에서 선택을 변경할 수 있습니다. 거부해도 로그인·탐색·좋아요·플랜 기능을 이용할 수 있습니다.",
          "분석 전송 대기 기록은 최대 1,000개를 브라우저에 보관하고 6일이 지난 기록은 다음 기록 시 제외합니다. 방문 세션은 30분 동안 활동이 없으면 새로 구분합니다. 서버 이용 통계는 기록 시점부터 90일을 초과하면 매일 한국 시간 오전 4시 정리 작업에서 삭제합니다. 플랜 작성 통계 요약은 마지막 활동 시점부터 계산하며, 최근 기록이 참조하는 세션은 해당 기록이 정리될 때까지 유지합니다. 이 작업은 계정에 저장한 플랜 원본이나 좋아요를 삭제하지 않습니다.",
          "기능용 쿠키 busandrop_visitor: 비회원 좋아요 저장·복원과 개수 집계에 사용하며 임의 토큰을 브라우저에 최대 365일 보관합니다. 서버에서는 토큰의 SHA-256 해시로 좋아요를 구분합니다. IP 주소의 해시가 아닙니다. 쿠키 삭제·만료는 기존 서버 좋아요 기록을 자동으로 지우지 않으며, 기존 쿠키가 남아 있을 때 해당 이벤트의 하트를 해제하면 서버 좋아요 기록이 삭제됩니다. 현재 비회원 좋아요 서버 기록의 자동 만료 작업은 구현되어 있지 않습니다. 쿠키를 먼저 삭제하면 기존 기록을 브라우저에서 다시 찾거나 해제하기 어려울 수 있어 삭제 전 해제를 권장하며, 문제가 있으면 개인정보 문의처로 요청할 수 있습니다.",
          "통계용 기기 저장소: busan-analytics-consent-v1은 허용·거부 선택, busan-analytics-visitor-v1은 허용 후 발급되는 임의 방문자 ID, busan-analytics-session-v1은 세션 구분, busan-analytics-queue-v1은 전송 대기 기록에 사용합니다. 이 값들은 광고 식별자나 IP 기반 식별값이 아닙니다. 동의 선택·방문자 ID는 자동 만료가 없는 기기 값으로 사이트 데이터 삭제 시 제거할 수 있습니다. 기능용 좋아요 쿠키와 선택적 통계용 방문자 ID는 서로 다른 식별 수단입니다."
        ]
      ],
      [
        "6. 외부 처리업무와 제3자 제공",
        [
          "지도 표시에는 Mapbox, 외부 길찾기에는 Google Maps를 이용합니다. Supabase Auth와 선택한 Google·Apple 제공자가 인증을 처리합니다. 외부 웹사이트·지도에서 입력하거나 허용한 정보에는 해당 제공자의 약관·개인정보 정책이 적용됩니다.",
          "지도 표시 과정에서 Mapbox에 IP 주소와 지도 요청, 과금·세션용 임의 식별자가 전달될 수 있습니다. 이는 지도 제공·과금 및 보안 처리이며, BUSAN DROP의 선택적 이용 통계 동의와 별개입니다. 지도 SDK의 선택적 성능 통계 전송은 비활성화했습니다. Mapbox는 IP 주소를 과금·보안 목적으로 통상 30일 보관하며, 보안 조사 등 예외가 있을 수 있다고 안내합니다. 이 앱은 지도에 이용자의 GPS 좌표를 전달하지 않습니다.",
          "웹·앱 화면 제공은 Vercel, 계정 인증·계정 저장 및 선택적 이용 통계는 Supabase, 소셜 로그인은 이용자가 선택한 Google 또는 Apple, 지도 표시는 Mapbox를 이용합니다. 고객 문의 이메일은 Gmail로 수신합니다. 인증·계정 저장·통계 데이터베이스는 Supabase 서울 리전에 설정되어 있습니다. Vercel 함수는 서울 리전 설정이며 콘텐츠는 CDN을 통해 제공됩니다. 공급자 로그·지원 업무 등은 데이터베이스와 다른 지역에서 처리될 수 있습니다.",
          "비회원 좋아요 저장의 수탁 서비스는 Supabase이며, 쿠키 해시 식별값과 이벤트·매장·저장 시각을 저장·조회·삭제하는 업무에 이용합니다. 계정 인증·계정 저장 및 선택적 통계는 Supabase, 화면·API 제공은 Vercel, 지도 표시는 Mapbox를 이용합니다. Google·Apple 로그인과 외부 Google Maps는 해당 서비스를 이용할 때 관련 요청을 받습니다. 위탁 업무와 제공자의 독립적인 처리, 별도 동의가 필요한 제3자 제공은 같은 것으로 취급하지 않습니다.",
          "법령상 근거나 필요한 동의 없이 본래 목적을 벗어나 개인정보를 제공하지 않는 것을 기준으로 합니다.",
          "접속 IP와 GA4: 인터넷 요청을 받는 Vercel·Supabase·Mapbox 등은 접속 IP와 요청 시각·URL·브라우저 정보 등을 통신·보안·서비스 제공 과정에서 처리할 수 있습니다. BUSAN DROP은 IP 주소를 계정·비회원 좋아요·선택적 통계의 사용자 식별값으로 사용하지 않습니다. Google Analytics 4(선택): 운영 사이트에서 별도로 허용한 경우 Google Analytics에 방문 페이지 경로, 참여 시간, 유입 사이트와 캠페인 구분값, 쿠키 식별자, 브라우저·기기 정보, 이벤트 상세 열기·저장 및 플랜 작성 단계 표시·완료·건너뛰기·저장 여부가 전송됩니다. 유입 채널, 접속 지역 및 서비스 이용 흐름을 집계하는 데 사용합니다. Google은 수집 시 IP로 국가·도시 등 대략적인 위치를 추정한 뒤 IP를 폐기한다고 안내합니다. 계정 ID, 이름, 이메일, 주소, 정밀 위치, 플랜 내용은 GA4에 전송하지 않습니다. Google Signals와 광고 개인 최적화는 사용하지 않습니다. 전송은 HTTPS로 이루어지며 Google 인프라에서 국외 처리될 수 있습니다. 사용자·이벤트 수준 데이터의 보유기간은 GA4 속성 설정에 따릅니다. 거부해도 서비스 기능을 이용할 수 있으며 마이 → Google Analytics(선택)에서 철회하면 이후 전송을 중지합니다. Google의 데이터 처리 안내 https://policies.google.com/technologies/partner-sites"
        ]
      ],
      [
        "7. 국외 처리와 외부 제공자",
        [
          "인증·계정 저장·통계 데이터베이스의 설정 지역은 한국(서울)입니다. Supabase 공식 안내에 따르면 플랫폼 로그는 EU 데이터센터에서 처리되며, 지원 업무 등은 선택 지역 밖에서 처리될 수 있습니다. Mapbox는 미국 AWS에서 처리하고 CDN은 여러 지역을 이용한다고 안내합니다. Vercel·Google·Apple·Gmail도 해외 처리가 발생할 수 있습니다. 공급자별 이전 항목·시기·방법·보유기간·이전 근거와 거부 방법의 전체 안내는 실제 계약 및 설정 확인 후 시행본에 반영합니다.",
          "제공자 안내: Mapbox 개인정보 안내 https://www.mapbox.com/legal/privacy · Google 개인정보 안내 https://policies.google.com/privacy · Apple 개인정보 안내 https://www.apple.com/legal/privacy/",
          "공급자 공식 안내: Supabase https://supabase.com/legal/privacy-resources/data-residency-and-transfers-faq · Mapbox https://www.mapbox.com/legal/privacy · Vercel https://vercel.com/legal/privacy-notice"
        ]
      ],
      [
        "8. 보유 기간과 파기",
        [
          "브라우저 내 플랜은 이용자가 삭제하거나 브라우저 데이터를 지우면 해당 저장소에서 제거됩니다. 플랜 수정·개별 삭제·방문 완료 취소를 이용할 수 있습니다. 로컬 자료는 별도로 내보내거나 다른 곳에 저장한 복사본까지 자동 삭제하는 기능이 아닙니다.",
          "계정과 계정 저장 자료는 탈퇴 또는 이용자의 개별 삭제 전까지 보관합니다. 선택적 이용 통계는 90일 초과 시 일일 정리하며, 실행 간격으로 인해 최대 약 91일 보관될 수 있습니다. 문의 이메일과 답변은 처리 완료 후 1년을 운영 기준으로 수동 점검·정리합니다. 문의 이메일 자동 삭제 기능은 제공하지 않습니다. 정당한 별도 보존 사유가 있는 자료는 사유와 기간을 구분하여 관리합니다.",
          "비회원 좋아요 서버 기록은 이용자가 해당 좋아요를 해제하면 삭제합니다. 현재 자동 만료가 없어 해제하지 않은 기록이 기능용 쿠키의 만료 후에도 남을 수 있으며, 90일 통계 자동 정리는 이 기록에 적용되지 않습니다. 회원탈퇴와 브라우저 데이터 삭제만으로 별도의 비회원 좋아요 서버 기록이 함께 삭제되지는 않습니다. 계정에 연결된 자료와 기기의 비회원 자료를 구분하여 삭제해야 합니다.",
          "회원탈퇴: 마이페이지에서 안내를 확인하고 탈퇴를 확정하면 계정과 연결된 좋아요·플랜·방문 기록·언어 설정 및 계정 식별자로 연결된 이용 통계를 운영 데이터베이스에서 삭제합니다. Apple 로그인 계정은 연결된 Apple 토큰을 확인·폐기한 뒤 삭제하며, 필요하면 Apple 재인증을 요청합니다. 해당 기기의 계정 캐시와 전송 대기 자료도 정리합니다. 비회원 저장 자료, 다른 기기에 남은 캐시, 외부 제공자의 로그·백업은 같은 요청으로 즉시 모두 삭제된다고 보장하지 않습니다.",
          "현재 Supabase Free 플랜에서 프로젝트 백업 기능은 제공되지 않습니다. 이는 공급자의 내부 재해 복구 사본이나 로그가 존재하지 않는다는 의미가 아닙니다. 공급자 내부 로그·백업의 세부 보유 및 파기 일정은 확인 중이며, 앱의 탈퇴나 통계 정리와 동시에 모두 제거된다고 안내하지 않습니다."
        ]
      ],
      [
        "9. 정보주체와 대리인의 권리",
        [
          "열람·정정·삭제·처리정지·동의 철회 요청은 manok2ne@gmail.com으로 문의할 수 있습니다. 계정 삭제는 마이페이지의 회원탈퇴 메뉴에서 직접 시작할 수 있습니다. 법정대리인 또는 정당한 대리인의 요청도 필요한 권한을 확인한 뒤 처리하는 것을 기준으로 합니다.",
          "확인 자료로 비밀번호나 일회용 인증코드를 요구하지 않습니다. 이용자에게 적용되는 법령상 권리와 법정 처리 기한을 제한하지 않습니다."
        ]
      ],
      [
        "10. 보호조치와 변경 고지",
        [
          "계정별 서버 자료는 인증된 본인의 사용자 ID를 기준으로 접근을 제한합니다. 인증·서버 통신에 HTTPS를 사용하며, Apple 서버 키는 서버 전용 설정으로 보관합니다. 브라우저 저장 정보는 해당 기기·브라우저에 접근할 수 있는 사람이 볼 수 있으므로 공용 기기 사용에 유의해주세요.",
          "일반 변경은 7일 전, 이용자에게 불리한 중요한 변경은 30일 전 안내하는 것을 운영 기준으로 검토하고 있습니다. BUSAN DROP의 공지 채널·시행일·가입 안내 방식과 실제 처리 범위는 최종 확인 대상이며, 이 검토용 문서 게시만으로 해당 절차가 완료된 것은 아닙니다."
        ]
      ]
    ],
    "updatedAt": "2026-11-13",
    "ui": {
      "lang": "ko",
      "close": "← 닫기",
      "updated": "검토용 초안 · 최종 수정",
      "contents": "목차",
      "privacy": "개인정보처리방침",
      "terms": "이용약관"
    }
  },
  "en": {
    "title": "Privacy Policy",
    "note": "This draft reflects the data processed for Google, Apple, standard username accounts and guests, functional cookies and server storage, and optional usage analytics. Unconfirmed details of provider logs and overseas processing, and the effective date, require final verification.",
    "sections": [
      [
        "1. Scope and person responsible for privacy",
        [
          "BUSAN DROP is a service for exploring events and shopping benefits before visiting Busan and creating Drop Plans that combine event venues, attractions and restaurants. This policy applies to information processed by the BUSAN DROP app and website and information stored in the app or browser.",
          "Operator and person responsible for privacy: Minuk Jeong (정민욱). Privacy inquiries: manok2ne@gmail.com. Support page: https://busandrop.vercel.app/busandrop/support.html.",
          "Document version: draft-2026-11-13. The effective date has not been determined. The final policy will be confirmed after the unconfirmed details of provider logs and overseas processing and the implementation procedures have been checked."
        ]
      ],
      [
        "2. Eligibility and sign-in",
        [
          "Account registration and use are intended for people aged 18 or over. We do not provide age verification that separately collects dates of birth or identity documents, and successful Google or Apple sign-in is not treated as age verification.",
          "In environments where authentication is configured, we provide Google and Apple social sign-in or username and password sign-in through dedicated Supabase Auth. Sign-in with existing email accounts is also supported. Username accounts and Google and Apple sign-in allow users to retrieve information saved to their account after signing in.",
          "To identify accounts and maintain sign-in, the authentication service processes user IDs, provider identifiers, email addresses, names and profile information returned by providers, authentication status and session information. We do not ask for original Google or Apple passwords. When account sign-in is selected, the internal identifier corresponding to the username, or the email address for an existing email account, and the password are sent to the Supabase authentication service. Standard username registration does not require a real email address. Passwords are not stored in the app’s plan data or analytics records.",
          "Sign-in sessions are stored in dedicated storage in the relevant app or browser and used to refresh authentication and sign out. Accounts and account-saved information are retained until account deletion or individual deletion and are deleted from the operational database when the account is deleted.",
          "Google sign-in: depending on the Google authentication result, we process the provider identifier, email address, returned name and profile information, Supabase user ID and sign-in session. Apple sign-in: we process the provider identifier, email address and name returned by Apple, Supabase user ID and sign-in session. The information provided varies by provider and user settings and whether this is an initial or subsequent sign-in. If Hide My Email is used, a relay email address may be processed. We do not separately require names or other information that is not provided.",
          "Standard username registration and sign-in: we process the registered username, an identifier created by converting the username into an internal authentication address, password authentication information, Supabase user ID and sign-in session. The internal authentication address is not an email address for receiving messages. A real email address, legal name, telephone number and identity document are not mandatory fields for standard username registration. Supabase Auth processes passwords for authentication; passwords are not stored in app plan data or usage analytics.",
          "Browse first: the service can be used without creating a member account. For both account holders and guests, the app does not use IP addresses as account IDs or analytics visitor IDs. Guest saves use functional cookies and device storage, while optional analytics use random visitor and session IDs generated after permission is granted. The existence of random identifiers does not mean that every record is anonymous information that cannot be reidentified."
        ]
      ],
      [
        "3. Purposes, data and collection methods by feature",
        [
          "Device storage and account saves: the app or browser stores the selected language, travel period, shopping preferences, selected event venues, attractions and restaurants, plan titles, places, addresses, coordinates and visit order, drafts, and visit completion or cancellation status to restore screens and support the trip. After sign-in, saved events, completed plans, visit progress and the last selected language are stored in Supabase by account and can be retrieved on other devices using the same account. Detailed draft content is stored on the device. Separate server storage for guest likes is described below.",
          "Guest likes: to save or unsave events and count likes, we record a hashed identifier derived from the functional visitor cookie, event ID, selected store ID and save time in a private Supabase database. This is a saving feature requested by the user and works independently of optional usage analytics permission. The cookie may also be issued when like status or counts are requested. These items are recorded on the server even without an account. Detailed guest plans are not sent to this likes database.",
          "Visit completion stamps reflect an action taken manually by the user. This feature does not verify actual arrival using GPS or record movement history.",
          "When Google Maps directions are selected, the destination coordinates or address are passed in an external map URL. Google Maps handles current-location access, permission requests and directions. BUSAN DROP does not receive and store the user’s current GPS location through this button.",
          "Requests for pages, maps and photos may transmit technical information such as IP address, request URL and time, and browser or device information to external providers. The actual providers and scope of processing will be checked against the deployment environment.",
          "Optional service usage analytics: for Google, Apple and standard username sign-in and Browse first, data is sent to Supabase only when the user permits analytics collection. Its purposes are to improve screen and event discovery and plan usage flows and identify feature errors. Data includes random browser visitor and session IDs, event times, sign-in status and method, account ID when signed in, screen views, sign-in attempts, successes, failures, session restoration and sign-out, guest entry, event-detail views, store finding and selection, like clicks, additions and removals, plan creation, drafting steps, saving, synchronization, opening and deletion, directions clicks, visit completion and cancellation, language changes, failed-operation and error categories, device type, selected language, referring-site host and campaign identifiers. Depending on the action, event, store, plan and draft IDs, counts of selected events, attractions and restaurants, and summaries such as editing or saving scope are also processed. Guest analytics do not contain a signed-in account ID. Analytics payloads do not include IP addresses, email addresses, names, passwords, verification codes or authentication tokens, plan titles, full referral URLs, addresses or precise locations. Separate communication and security logs maintained by providers receiving connections are distinguished in the external processing information below."
        ]
      ],
      [
        "4. Grounds for processing and choices",
        [
          "The Privacy Policy explains the collection and use of information. Merely opening the sign-in screen or viewing the terms does not constitute blanket consent to optional analytics, marketing, processing of sensitive information or overseas transfers requiring separate consent.",
          "Features requiring separate consent are designed to obtain it after explaining the purpose, data, retention period, right to refuse and consequences of refusal. Current browsing and in-browser plan storage can also be used without signing in.",
          "Processing grounds: the minimum data necessary for user-requested account creation, authentication, maintaining sign-in, saving and removing likes, saving, synchronizing and deleting plans, and responding to inquiries is processed to the extent necessary to perform a service contract or take steps at the user’s request under Article 15(1)(4) of the Personal Information Protection Act. Optional service usage analytics are processed on the basis of separate permission under Article 15(1)(1). This explanation does not establish that all requirements for providers’ independent processing or overseas transfers have been satisfied.",
          "Sign-in, event discovery, likes and plan features remain available if analytics are refused or permission is later withdrawn. Permission can be changed in My → Analytics preferences. Withdrawal stops subsequent collection and transmission of behavioral analytics and clears queued analytics records remaining on the device. Statistics already sent to the server are not immediately deleted solely because permission is withdrawn. Retention-based cleanup, account deletion or the procedure for requesting personal information deletion applies."
        ]
      ],
      [
        "5. Cookies and browser storage",
        [
          "Plans, drafts, language, favorites and visit completion currently use local storage. Values without automatic expiry may remain until the relevant item or browser data is deleted. Browser data deletion, device changes and storage limitations may cause data on the device to be lost.",
          "Storage can be checked, blocked and deleted in the browser’s privacy and site-data settings. Blocking it may prevent features such as remembering language or saving plans from working. Review stored information when using a shared device.",
          "Authentication sessions are kept in dedicated browser storage. Optional service usage analytics are collected only with permission, and choices can be changed in Analytics preferences in My. Refusal does not prevent sign-in, browsing, likes or plan features.",
          "Up to 1,000 queued analytics records are kept in the browser; records older than 6 days are excluded when the next record is created. A new visit session is identified after 30 minutes of inactivity. Server usage analytics older than 90 days from the recording time are deleted by the daily cleanup at 4 a.m. Korea Standard Time. Plan-drafting analytics summaries use the time of last activity, and sessions referenced by recent records are retained until those records are cleaned up. This cleanup does not delete original account-saved plans or likes.",
          "Functional cookie busandrop_visitor: a random token is stored in the browser for up to 365 days to save and restore guest likes and count them. The server distinguishes likes using a SHA-256 hash of the token. This is not an IP-address hash. Deleting or expiring the cookie does not automatically delete existing server-side like records. Unliking the event while the original cookie remains deletes the server record. Automatic expiration of guest like records on the server is not currently implemented. Deleting the cookie first may make the old records difficult to find or remove from the browser, so removing likes before deleting the cookie is recommended. Problems can be reported to the privacy contact.",
          "Device storage for analytics: busan-analytics-consent-v1 stores permission or refusal, busan-analytics-visitor-v1 stores a random visitor ID issued after permission, busan-analytics-session-v1 distinguishes sessions, and busan-analytics-queue-v1 holds queued records. These values are not advertising identifiers or IP-based identifiers. Consent choices and visitor IDs are device values without automatic expiry and can be removed by deleting site data. The functional likes cookie and the optional analytics visitor ID are different identifiers."
        ]
      ],
      [
        "6. External processing and third-party disclosures",
        [
          "Mapbox is used to display maps, and Google Maps is used for external directions. Supabase Auth and the selected Google or Apple provider handle authentication. Information entered or permitted on external websites or maps is subject to the respective provider’s terms and privacy policy.",
          "Map display may transmit an IP address, map requests and random identifiers for billing and sessions to Mapbox. This processing supports map delivery, billing and security and is separate from BUSAN DROP’s optional usage analytics consent. Optional performance telemetry in the map SDK has been disabled. Mapbox states that it generally retains IP addresses for 30 days for billing and security purposes, with possible exceptions such as security investigations. This app does not send the user’s GPS coordinates to the map.",
          "Vercel provides web and app screens. Supabase provides account authentication, account storage and optional usage analytics. Google or Apple, as selected by the user, provides social sign-in, and Mapbox provides map display. Customer inquiry emails are received through Gmail. Authentication, account storage and analytics databases are configured in the Supabase Seoul region. Vercel functions are configured for the Seoul region, and content is delivered through a CDN. Provider logs and support operations may be processed in regions different from the databases.",
          "Supabase is the entrusted service for guest like storage and is used to store, retrieve and delete cookie hash identifiers and event, store and save-time information. Supabase is used for account authentication, account storage and optional analytics, Vercel for screens and APIs, and Mapbox for map display. Google and Apple sign-in and external Google Maps receive relevant requests when those services are used. Entrusted processing, providers’ independent processing and third-party disclosure requiring separate consent are not treated as equivalent.",
          "The operating principle is not to disclose personal information outside its original purpose without a legal basis or necessary consent.",
          "Connection IP addresses and GA4: Vercel, Supabase, Mapbox and other providers receiving internet requests may process connection IP addresses, request times, URLs and browser information for communication, security and service delivery. BUSAN DROP does not use IP addresses to identify account users, guest likes or optional analytics users. Google Analytics 4 (optional): when separately permitted on the production site, visited page paths, engagement time, referring sites and campaign identifiers, cookie identifiers, browser and device information, opening and saving event details, and viewing, completing, skipping and saving plan-creation steps are sent to Google Analytics. This is used to aggregate acquisition channels, access regions and service usage flows. Google states that it uses the IP address to derive approximate locations such as country and city during collection, then discards the IP address. Account IDs, names, email addresses, addresses, precise locations and plan contents are not sent to GA4. Google Signals and ad personalization are not used. Transmission uses HTTPS, and overseas processing may occur on Google infrastructure. Retention of user-level and event-level data follows the GA4 property settings. Service features remain available if permission is refused. Withdrawal in My → Google Analytics (optional) stops subsequent transmission. Google’s data processing information: https://policies.google.com/technologies/partner-sites"
        ]
      ],
      [
        "7. Overseas processing and external providers",
        [
          "The configured region for authentication, account storage and analytics databases is Seoul, South Korea. Supabase’s official guidance states that platform logs are processed in EU data centers and support operations may be processed outside the selected region. Mapbox states that it processes data on AWS in the United States and uses CDNs in multiple regions. Vercel, Google, Apple and Gmail may also involve overseas processing. Complete information on each provider’s transferred data, timing, methods, retention, transfer basis and ways to refuse will be included in the final policy after actual contracts and settings have been verified.",
          "Provider information: Mapbox privacy information https://www.mapbox.com/legal/privacy · Google privacy information https://policies.google.com/privacy · Apple privacy information https://www.apple.com/legal/privacy/",
          "Official provider guidance: Supabase https://supabase.com/legal/privacy-resources/data-residency-and-transfers-faq · Mapbox https://www.mapbox.com/legal/privacy · Vercel https://vercel.com/legal/privacy-notice"
        ]
      ],
      [
        "8. Retention and deletion",
        [
          "Plans stored in the browser are removed from that storage when the user deletes them or clears browser data. Plans can be edited or individually deleted, and visit completion can be canceled. Deleting local information does not automatically delete copies separately exported or saved elsewhere.",
          "Accounts and account-saved information are retained until account deletion or individual deletion by the user. Optional usage analytics older than 90 days are cleaned up daily and may be retained for up to approximately 91 days because of the cleanup interval. Inquiry emails and replies are manually reviewed and cleared under an operating standard of 1 year after resolution. Automatic deletion of inquiry emails is not provided. Information with a separate legitimate retention reason is managed with its reason and period distinguished.",
          "Server-side guest like records are deleted when the user removes the respective like. As there is currently no automatic expiration, likes that have not been removed may remain after the functional cookie expires. The 90-day automatic analytics cleanup does not apply to these records. Account deletion and clearing browser data do not also delete separate server-side guest like records. Account-linked information and device-associated guest information must be distinguished when deleting them.",
          "Account deletion: after reviewing the notice in My and confirming deletion, the account and its linked likes, plans, visit records, language settings and usage analytics linked by account identifier are deleted from the operational database. For an Apple sign-in account, linked Apple tokens are checked and revoked before deletion; Apple reauthentication may be requested when necessary. The account cache and queued data on the relevant device are also cleaned up. We do not guarantee that guest-saved information, caches on other devices and external providers’ logs or backups are all immediately deleted by the same request.",
          "Project backups are not currently available under the Supabase Free plan. This does not mean that provider-internal disaster recovery copies or logs do not exist. Detailed retention and deletion schedules for providers’ internal logs and backups are being verified. We do not state that they are all removed at the same time as app account deletion or analytics cleanup."
        ]
      ],
      [
        "9. Rights of data subjects and representatives",
        [
          "Requests for access, correction, deletion, suspension of processing or withdrawal of consent can be sent to manok2ne@gmail.com. Account deletion can be initiated directly from the Delete account menu in My. The operating principle is also to process requests from legal or duly authorized representatives after verifying the required authority.",
          "We do not request passwords or one-time verification codes as verification material. This policy does not limit the user’s rights under applicable law or statutory response deadlines."
        ]
      ],
      [
        "10. Safeguards and notice of changes",
        [
          "Server-side account information is restricted according to the authenticated user’s own user ID. HTTPS is used for authentication and server communication, and Apple server keys are kept in server-only configuration. Information in browser storage may be viewed by people who can access that device or browser, so take care when using shared devices.",
          "We are considering an operating standard of notice 7 days before ordinary changes and 30 days before significant changes unfavorable to users. BUSAN DROP’s notice channels, effective date, registration notices and actual processing scope require final verification. Posting this draft alone does not complete those procedures."
        ]
      ]
    ],
    "updatedAt": "2026-11-13",
    "ui": {
      "lang": "en",
      "close": "← Close",
      "updated": "Draft for review · Last updated",
      "contents": "Contents",
      "privacy": "Privacy Policy",
      "terms": "Terms of Service"
    }
  },
  "ja": {
    "title": "プライバシーポリシー",
    "note": "Google・Apple・通常のユーザーIDアカウント・ゲストの処理項目、機能用Cookieとサーバー保存、任意の利用統計を反映した確認用文書です。提供者のログ、国外処理の未確定事項および施行日は、最終確認が必要です。",
    "sections": [
      [
        "1. 適用範囲と個人情報保護責任者",
        [
          "BUSAN DROPは、釜山を訪れる前にイベントやショッピング特典を探し、会場・観光地・飲食店を組み合わせたドロッププランを作成するサービスです。本ポリシーは、BUSAN DROPのアプリ・ウェブで処理する情報と、アプリ・ブラウザに保存する情報に適用されます。",
          "運営者および個人情報保護責任者：정민욱（Minuk Jeong）。個人情報に関するお問い合わせ：manok2ne@gmail.com。サポートページ：https://busandrop.vercel.app/busandrop/support.html。",
          "文書バージョン：draft-2026-11-13。施行日は未定です。提供者のログ、国外処理の未確定事項および施行手続きを確認した後、正式版を確定します。"
        ]
      ],
      [
        "2. 登録対象とログイン",
        [
          "アカウントの登録・利用対象は満18歳以上を基準としています。生年月日や身分証明書を別途収集する年齢確認は提供しておらず、Google・Appleのログイン成功を年齢確認として扱いません。",
          "認証設定が接続された環境では、専用のSupabase Authを通じてGoogle・Appleのソーシャルログイン、またはユーザーID・パスワードによるアカウントログインを提供します。既存のメールアドレスアカウントによるログインにも対応しています。ユーザーIDアカウント、Google・Appleログインを利用し、ログイン後にアカウントへ保存したデータを再度読み込めます。",
          "アカウントの識別とログイン維持のため、認証サービスでユーザーID、提供者の識別子、メールアドレス、提供者から返される名前・プロフィール情報、認証状態およびセッション情報などを処理します。Google・Appleの元のパスワードは入力いただきません。アカウントログインを選ぶと、ユーザーIDに対応する内部識別値（既存のメールアドレスアカウントの場合はメールアドレス）とパスワードをSupabaseの認証サービスに送信します。通常のユーザーID登録に実際のメールアドレスは必要ありません。パスワードはアプリのプランデータや分析記録に保存しません。",
          "ログインセッションは、そのアプリ・ブラウザの専用ストレージに保存し、認証の更新とログアウトに使用します。アカウントとアカウント保存データは退会または個別削除まで保持し、退会時に運用データベースから削除します。",
          "Googleログイン：Googleの認証結果に応じて、提供者の識別子、メールアドレス、返される名前・プロフィール情報、SupabaseユーザーIDおよびログインセッションを処理します。Appleログイン：Appleから返される提供者の識別子、メールアドレス・名前、SupabaseユーザーIDおよびログインセッションを処理します。提供範囲は、提供者・利用者の設定や初回・再ログインによって異なります。Appleの「メールを非公開」を利用する場合、転送用メールアドレスを処理することがあります。提供されない名前などを別途必須として求めることはありません。",
          "通常のユーザーID登録・ログイン：登録ユーザーID、ユーザーIDを内部認証用アドレスに変換した識別値、パスワード認証情報、SupabaseユーザーIDおよびログインセッションを処理します。内部認証用アドレスは実際にメールを受信するアドレスではありません。実際のメールアドレス、実名、電話番号、身分証明書は通常のユーザーID登録の必須入力項目ではありません。パスワードはSupabase Authが認証のために処理し、アプリのプランデータや利用統計には保存しません。",
          "まずは見てみる：会員アカウントを作成せずに利用できます。通常アカウント・ゲストともに、IPアドレスをアプリのアカウントIDや利用統計の訪問者IDとして使用しません。ゲストの保存は機能用Cookie・端末ストレージ、任意の統計は許可後に生成するランダムな訪問者・セッションIDで区別します。ランダムな識別子があるだけで、すべての記録を再識別不可能な匿名情報とみなすことはありません。"
        ]
      ],
      [
        "3. 機能別の処理目的・項目・収集経路",
        [
          "端末保存とアカウント保存：選択言語、旅行期間、ショッピングの好み、選択した会場・観光地・飲食店、プラン名・場所・住所・座標・訪問順序、作成中の下書き、訪問完了・取消状態などを、画面の復元と旅行の進行のためアプリ・ブラウザのストレージに保存します。ログインすると、保存したイベント、完成したプラン、訪問の進行状態、最後に選択した言語をSupabaseにアカウント別に保存し、同じアカウントの別の端末で読み込めます。作成中の下書きの詳細は端末に保存します。ゲストのお気に入りの別途サーバー保存については次の項目に記載します。",
          "ゲストのお気に入り：イベントの保存・解除とお気に入り件数の集計のため、機能用訪問者Cookieから生成したハッシュ識別値、イベントID、選択した店舗ID、保存時刻をSupabaseの非公開データベースに記録します。これは利用者が要求した保存機能であり、任意の利用統計の許可とは別に提供します。Cookieはお気に入り状態・件数の照会時にも発行される場合があります。アカウントがなくてもサーバーに記録される項目ですが、ゲストのプラン詳細をこのお気に入り保存先へ送信することはありません。",
          "訪問完了スタンプは、利用者が手動で押した結果です。実際に到着したかをGPSで検証したり、移動履歴を記録したりする機能ではありません。",
          "Google Mapsのルート案内を選択すると、目的地の座標または住所を外部地図URLで渡します。現在地の確認・権限要求とルート案内はGoogle Mapsが処理します。BUSAN DROPは、このボタンを通じて利用者の現在のGPS位置を受け取り保存することはありません。",
          "ページ・地図・写真などのリクエスト時に、IPアドレス、リクエストURL・時刻、ブラウザ・端末情報などの技術情報が外部提供者へ送信される場合があります。実際の提供者と処理範囲は、配信環境に合わせて確認します。",
          "任意のサービス利用統計：Google・Apple・通常のユーザーIDログインと「まずは見てみる」のいずれも、統計収集を許可した場合に限りSupabaseへ送信します。目的は、画面・イベントの検索やプラン利用の流れの改善と、機能エラーの確認です。項目は、ランダムなブラウザ訪問者ID・セッションID、発生時刻、ログイン状態・方法、ログイン時のアカウントID、画面閲覧、ログイン試行・成功・失敗・セッション復元・ログアウト、ゲスト利用開始、イベント詳細閲覧・店舗検索・選択、お気に入りのクリック・追加・解除、プラン作成・作成段階・保存・同期・表示・削除、ルート案内のクリック、訪問完了・取消、言語変更、失敗した操作・エラーの分類値、端末種別、選択言語、流入元サイトのホスト、キャンペーン識別値です。操作に応じてイベント・店舗・プラン・下書きID、選択したイベント・観光地・飲食店の件数、編集・保存範囲などの概要も処理します。ゲスト統計にはログインアカウントIDは含まれません。分析の送信項目にIPアドレス、メールアドレス、名前、パスワード、認証コード・認証トークン、プラン名、流入元の完全なURL、住所・正確な位置は含めません。ただし、接続を受ける提供者の別途の通信・セキュリティログは、以下の外部処理案内と区別します。"
        ]
      ],
      [
        "4. 処理の根拠と選択権",
        [
          "プライバシーポリシーは、収集・利用内容を説明する文書です。ログイン画面を開いたことや利用規約を確認したことだけで、任意の統計・マーケティング・機微な情報の処理、または別途同意が必要な国外移転のすべてに同意したとはみなしません。",
          "別途同意が必要な機能は、目的・項目・保有期間・拒否権とその影響を知らせたうえで同意を得るよう構成します。現在の閲覧とブラウザ内のプラン保存は、ログインせずに利用できます。",
          "処理根拠の区分：利用者が要求したアカウント作成・認証・ログイン維持、お気に入りの保存・解除、プランの保存・同期・削除、お問い合わせ対応に必要な最小限の項目は、サービス契約の履行または利用者の要求に応じた措置に必要な範囲で処理します（韓国の個人情報保護法第15条第1項第4号）。任意のサービス利用統計は、別途の許可を根拠として処理します（同項第1号）。技術提供者による独立した処理や国外移転の根拠が、この説明だけですべて満たされるとはみなしません。",
          "統計を許可しない場合や後から撤回した場合も、ログイン・イベント検索・お気に入り・プラン機能を利用できます。「マイページ → 分析データの設定」で許可を変更できます。撤回すると、その後の行動統計の収集・送信を停止し、端末に残る分析送信待ち記録を整理します。すでにサーバーへ送信された統計は、撤回だけで直ちに削除されるわけではなく、保有期間に基づく整理、退会または個人情報削除の請求手続きが適用されます。"
        ]
      ],
      [
        "5. Cookieとブラウザストレージ",
        [
          "現在、プラン・下書き・言語・お気に入り・訪問完了などにはローカルストレージを使用しています。自動期限のない値は、その項目またはブラウザデータを削除するまで残る場合があります。ブラウザデータの削除、端末変更、ストレージ制限により、端末内のデータが失われる場合があります。",
          "ブラウザのプライバシー・サイトデータ設定で、ストレージの確認・ブロック・削除ができます。ブロックすると、言語の記憶やプラン保存などが動作しない場合があります。共有端末を使用した場合は、保存内容を確認してください。",
          "認証セッションは専用のブラウザストレージに保存します。任意のサービス利用統計は許可した場合のみ収集し、マイページの分析データの設定で選択を変更できます。拒否しても、ログイン・閲覧・お気に入り・プラン機能を利用できます。",
          "分析送信待ち記録はブラウザに最大1,000件保存し、6日を過ぎた記録は次の記録時に除外します。30分間操作がない場合は新しい訪問セッションとして区別します。サーバーの利用統計は、記録時点から90日を超えると、毎日韓国時間午前4時の整理処理で削除します。プラン作成統計の概要は最後の操作時点から計算し、最近の記録が参照するセッションは、その記録が整理されるまで保持します。この処理でアカウントに保存したプラン原本やお気に入りを削除することはありません。",
          "機能用Cookie busandrop_visitor：ゲストのお気に入りの保存・復元と件数集計に使用し、ランダムなトークンをブラウザに最大365日保存します。サーバーではトークンのSHA-256ハッシュでお気に入りを区別します。IPアドレスのハッシュではありません。Cookieの削除・期限切れで既存のサーバー上のお気に入り記録が自動削除されることはありません。元のCookieが残っている間にそのイベントのハートを解除すると、サーバー記録が削除されます。現在、ゲストのお気に入りサーバー記録の自動失効処理は実装されていません。先にCookieを削除すると、ブラウザから既存記録を再び見つけたり解除したりすることが難しくなる場合があるため、削除前の解除を推奨します。問題がある場合は個人情報のお問い合わせ窓口へ請求できます。",
          "統計用端末ストレージ：busan-analytics-consent-v1は許可・拒否の選択、busan-analytics-visitor-v1は許可後に発行するランダムな訪問者ID、busan-analytics-session-v1はセッションの区別、busan-analytics-queue-v1は送信待ち記録に使用します。これらは広告識別子やIPに基づく識別値ではありません。同意の選択・訪問者IDは自動期限のない端末内の値で、サイトデータの削除により除去できます。機能用のお気に入りCookieと任意の統計用訪問者IDは異なる識別手段です。"
        ]
      ],
      [
        "6. 外部での処理業務と第三者提供",
        [
          "地図表示にはMapbox、外部ルート案内にはGoogle Mapsを利用します。Supabase Authと選択したGoogle・Apple提供者が認証を処理します。外部ウェブサイト・地図で入力または許可した情報には、その提供者の利用規約・プライバシーポリシーが適用されます。",
          "地図表示時に、MapboxへIPアドレス、地図リクエスト、課金・セッション用のランダムな識別子が送信される場合があります。これは地図提供・課金・セキュリティの処理であり、BUSAN DROPの任意の利用統計への同意とは別です。地図SDKの任意のパフォーマンス統計送信は無効化しました。Mapboxは、通常IPアドレスを課金・セキュリティ目的で30日保持し、セキュリティ調査などの例外があり得ると案内しています。このアプリは利用者のGPS座標を地図へ送信しません。",
          "ウェブ・アプリの画面提供にはVercel、アカウント認証・アカウント保存・任意の利用統計にはSupabase、ソーシャルログインには利用者が選択したGoogleまたはApple、地図表示にはMapboxを利用します。お問い合わせメールはGmailで受信します。認証・アカウント保存・統計データベースはSupabaseのソウルリージョンに設定しています。Vercelの関数はソウルリージョン設定で、コンテンツはCDNを通じて提供します。提供者のログ・サポート業務などは、データベースとは異なる地域で処理される場合があります。",
          "ゲストのお気に入り保存の委託先サービスはSupabaseで、Cookieのハッシュ識別値、イベント・店舗・保存時刻の保存・照会・削除に利用します。アカウント認証・アカウント保存・任意の統計にはSupabase、画面・API提供にはVercel、地図表示にはMapboxを利用します。Google・Appleログインと外部Google Mapsは、これらのサービス利用時に関連リクエストを受け取ります。委託業務、提供者の独立した処理、別途同意が必要な第三者提供を同じものとして扱いません。",
          "法令上の根拠または必要な同意なしに、本来の目的を超えて個人情報を提供しないことを基準とします。",
          "接続IPとGA4：インターネットリクエストを受けるVercel・Supabase・Mapboxなどは、通信・セキュリティ・サービス提供の過程で、接続IP、リクエスト時刻・URL・ブラウザ情報などを処理する場合があります。BUSAN DROPはIPアドレスを、アカウント・ゲストのお気に入り・任意の統計のユーザー識別値として使用しません。Google Analytics 4（任意）：運用サイトで別途許可した場合、閲覧したページのパス、エンゲージメント時間、流入元サイトとキャンペーン識別値、Cookie識別子、ブラウザ・端末情報、イベント詳細の表示・保存、プラン作成段階の表示・完了・スキップ・保存の状況をGoogle Analyticsへ送信します。流入チャネル、アクセス地域、サービス利用の流れの集計に使用します。Googleは、収集時にIPから国・都市などのおおよその位置を推定した後、IPを破棄すると案内しています。アカウントID、名前、メールアドレス、住所、正確な位置、プラン内容はGA4へ送信しません。Google Signalsと広告のパーソナライズは利用しません。送信はHTTPSで行い、Googleのインフラで国外処理される場合があります。ユーザー・イベント単位データの保有期間はGA4プロパティ設定に従います。拒否してもサービス機能を利用できます。「マイページ → Google Analytics（任意）」で撤回すると、その後の送信を停止します。Googleのデータ処理案内 https://policies.google.com/technologies/partner-sites"
        ]
      ],
      [
        "7. 国外処理と外部提供者",
        [
          "認証・アカウント保存・統計データベースの設定地域は韓国（ソウル）です。Supabaseの公式案内によると、プラットフォームのログはEUのデータセンターで処理され、サポート業務などは選択した地域の外で処理される場合があります。Mapboxは、米国のAWSで処理し、複数の地域のCDNを利用すると案内しています。Vercel・Google・Apple・Gmailでも海外処理が発生する場合があります。提供者別の移転項目・時期・方法・保有期間・移転根拠・拒否方法に関する全体の案内は、実際の契約と設定を確認した後、正式版に反映します。",
          "提供者案内：Mapboxのプライバシー案内 https://www.mapbox.com/legal/privacy · Googleのプライバシー案内 https://policies.google.com/privacy · Appleのプライバシー案内 https://www.apple.com/legal/privacy/",
          "提供者の公式案内：Supabase https://supabase.com/legal/privacy-resources/data-residency-and-transfers-faq · Mapbox https://www.mapbox.com/legal/privacy · Vercel https://vercel.com/legal/privacy-notice"
        ]
      ],
      [
        "8. 保有期間と削除",
        [
          "ブラウザ内のプランは、利用者が削除するかブラウザデータを消去すると、そのストレージから除去されます。プランの編集・個別削除・訪問完了の取消を利用できます。ローカルデータの削除は、別途エクスポートしたり他の場所に保存したりした複製まで自動削除する機能ではありません。",
          "アカウントとアカウント保存データは、退会または利用者による個別削除まで保持します。任意の利用統計は90日超で毎日整理し、実行間隔により最大約91日保持する場合があります。お問い合わせメールと回答は、対応完了後1年を運用基準として手動で点検・整理します。お問い合わせメールの自動削除機能は提供していません。正当な別途の保存理由があるデータは、その理由と期間を区分して管理します。",
          "ゲストのお気に入りサーバー記録は、利用者がそのお気に入りを解除すると削除します。現在は自動失効がないため、解除しない記録は機能用Cookieの期限切れ後も残る場合があります。90日の統計自動整理はこの記録に適用されません。退会やブラウザデータの削除だけでは、別途のゲストのお気に入りサーバー記録も一緒に削除されるわけではありません。アカウントに紐付くデータと端末のゲストデータを区別して削除する必要があります。",
          "退会：マイページで案内を確認して退会を確定すると、アカウントおよび紐付くお気に入り・プラン・訪問記録・言語設定と、アカウント識別子で紐付く利用統計を運用データベースから削除します。Appleログインアカウントは、紐付くAppleトークンを確認・失効させた後に削除し、必要な場合はAppleの再認証を求めます。その端末のアカウントキャッシュと送信待ちデータも整理します。ゲストの保存データ、他の端末に残るキャッシュ、外部提供者のログ・バックアップが同じ請求ですべて直ちに削除されることは保証しません。",
          "現在のSupabase Freeプランでは、プロジェクトのバックアップ機能は提供されていません。これは提供者内部の災害復旧用複製やログが存在しないという意味ではありません。提供者内部のログ・バックアップの詳細な保有・削除日程は確認中であり、アプリの退会や統計整理と同時にすべて除去されるとは案内していません。"
        ]
      ],
      [
        "9. 本人および代理人の権利",
        [
          "閲覧・訂正・削除・処理停止・同意撤回の請求は、manok2ne@gmail.comへお問い合わせいただけます。アカウント削除は、マイページの退会メニューから直接開始できます。法定代理人または正当な代理人による請求も、必要な権限を確認したうえで処理することを基準とします。",
          "確認資料としてパスワードやワンタイム認証コードを求めることはありません。利用者に適用される法令上の権利および法定の処理期限を制限しません。"
        ]
      ],
      [
        "10. 保護措置と変更の通知",
        [
          "アカウント別のサーバーデータは、認証された本人のユーザーIDに基づいてアクセスを制限します。認証・サーバー通信にHTTPSを使用し、Appleのサーバーキーはサーバー専用の設定として保管します。ブラウザ保存情報は、その端末・ブラウザにアクセスできる人が閲覧できるため、共有端末の利用にご注意ください。",
          "通常の変更は7日前、利用者に不利な重要な変更は30日前に通知する運用基準を検討しています。BUSAN DROPの通知チャネル・施行日・登録時の案内方法・実際の処理範囲は最終確認の対象です。この確認用文書を掲載しただけで、これらの手続きが完了したことにはなりません。"
        ]
      ]
    ],
    "updatedAt": "2026-11-13",
    "ui": {
      "lang": "ja",
      "close": "← 閉じる",
      "updated": "確認用草案 · 最終更新",
      "contents": "目次",
      "privacy": "プライバシーポリシー",
      "terms": "利用規約"
    }
  },
  "zh": {
    "title": "隐私政策",
    "note": "本文件为待审核草案，涵盖Google、Apple、普通用户名账户及访客的数据处理项目、功能性Cookie和服务器存储，以及可选的使用统计。服务提供商日志、境外处理的未确定细节及生效日期仍需最终确认。",
    "sections": [
      [
        "1. 适用范围与个人信息保护负责人",
        [
          "BUSAN DROP提供在前往釜山之前查找活动及购物优惠，并将活动场地、景点和餐馆组合为Drop Plan行程的服务。本政策适用于BUSAN DROP应用及网站处理的信息，以及保存在应用或浏览器中的信息。",
          "运营者及个人信息保护负责人：정민욱（Minuk Jeong）。个人信息相关咨询：manok2ne@gmail.com。支持页面：https://busandrop.vercel.app/busandrop/support.html。",
          "文件版本：draft-2026-11-13。生效日期尚未确定。在确认服务提供商日志、境外处理的未确定细节及实施程序后，将确定正式生效版本。"
        ]
      ],
      [
        "2. 注册条件与登录",
        [
          "账户注册及使用对象以年满18周岁为标准。本服务不提供另行收集出生日期或身份证件的年龄验证，也不将成功通过Google或Apple登录视为年龄验证。",
          "在已配置身份验证的环境中，通过专用Supabase Auth提供Google、Apple社交登录或用户名及密码登录，也支持现有电子邮件账户登录。用户可通过用户名账户、Google或Apple登录，在登录后重新加载保存在账户中的资料。",
          "为识别账户及保持登录状态，身份验证服务会处理用户ID、提供商标识符、电子邮件地址、提供商返回的姓名及个人资料、身份验证状态和会话信息等。本服务不要求输入Google或Apple的原始密码。选择账户登录时，与用户名对应的内部标识值（现有电子邮件账户使用电子邮件地址）及密码会发送至Supabase身份验证服务。普通用户名注册无需提供真实电子邮件地址。密码不会保存在应用的行程数据或分析记录中。",
          "登录会话保存在相应应用或浏览器的专用存储中，用于更新身份验证及退出登录。账户及账户内保存的资料会保留至注销账户或逐项删除为止，并在注销账户时从运营数据库中删除。",
          "Google登录：根据Google身份验证结果，处理提供商标识符、电子邮件地址、返回的姓名及个人资料、Supabase用户ID和登录会话。Apple登录：处理Apple返回的提供商标识符、电子邮件地址及姓名、Supabase用户ID和登录会话。提供范围会因提供商及用户设置、首次登录或再次登录而异。使用Apple“隐藏邮件地址”时，可能处理转发电子邮件地址。对于未提供的姓名等信息，不会另行强制要求填写。",
          "普通用户名注册及登录：处理注册用户名、将用户名转换为内部认证地址后形成的标识值、密码验证信息、Supabase用户ID和登录会话。内部认证地址并非用于接收邮件的真实电子邮件地址。真实电子邮件地址、真实姓名、电话号码及身份证件均不是普通用户名注册的必填项。密码由Supabase Auth为身份验证目的处理，不保存在应用的行程数据或使用统计中。",
          "先浏览一下：无需创建会员账户即可使用。对于普通账户和访客，本应用均不使用IP地址作为账户ID或使用统计的访客ID。访客保存功能使用功能性Cookie及设备存储，可选统计则使用在获得许可后生成的随机访客ID及会话ID进行区分。存在随机标识符，并不意味着所有记录都是无法重新识别个人身份的匿名信息。"
        ]
      ],
      [
        "3. 各项功能的处理目的、项目及收集途径",
        [
          "设备保存及账户保存：为了恢复页面和支持旅行进程，应用或浏览器存储会保存所选语言、旅行期间、购物偏好、选定的活动场地、景点和餐馆、行程名称、地点、地址、坐标、访问顺序、编写中的草稿及到访完成或撤销状态等。登录后，已保存活动、已完成行程、到访进度及最后选择的语言将按账户保存在Supabase中，并可在同一账户的其他设备上加载。编写中草稿的详细内容保存在设备内。访客收藏的单独服务器存储见下一项。",
          "访客收藏：为了保存或取消收藏活动并统计收藏数量，将功能性访客Cookie的哈希标识值、活动ID、所选店铺ID及保存时间记录在Supabase的非公开数据库中。这是用户主动请求的保存功能，独立于是否允许可选使用统计。查询收藏状态或数量时也可能签发Cookie。即使没有账户，这些项目仍会记录在服务器中；访客行程的详细内容不会发送至该收藏数据库。",
          "到访完成印章由用户手动点击产生。此功能不通过GPS验证是否实际到达，也不记录移动历史。",
          "选择Google Maps路线导航时，目的地坐标或地址会通过外部地图URL传递。当前位置的获取、权限请求及路线导航由Google Maps处理。BUSAN DROP不会通过此按钮获取并保存用户当前的GPS位置。",
          "在请求页面、地图、照片等内容时，IP地址、请求URL及时间、浏览器及设备信息等技术信息可能传递给外部服务提供商。实际提供商及处理范围将根据部署环境确认。",
          "可选服务使用统计：无论使用Google、Apple、普通用户名登录或“先浏览一下”，都仅在用户允许收集统计时向Supabase发送数据。目的为改善页面及活动查找、行程使用流程，并排查功能错误。项目包括随机浏览器访客ID及会话ID、发生时间、登录状态及登录方式、已登录用户的账户ID、页面浏览、登录尝试、成功、失败、会话恢复及退出登录、访客进入、活动详情浏览、查找店铺及选择、收藏点击、添加及取消、行程创建、编写步骤、保存、同步、打开及删除、导航点击、到访完成及撤销、语言变更、失败操作及错误分类值、设备类型、所选语言、来源网站主机名及推广活动标识值。根据具体操作，也会处理活动、店铺、行程及草稿ID、所选活动、景点和餐馆数量，以及编辑或保存范围等摘要。访客统计不包含已登录账户ID。分析发送项目不包含IP地址、电子邮件地址、姓名、密码、验证码或认证令牌、行程名称、完整来源URL、地址或精确位置。但接收连接的服务提供商单独维护的通信及安全日志，与下文外部处理说明另行区分。"
        ]
      ],
      [
        "4. 处理依据与选择权",
        [
          "隐私政策是说明信息收集及使用情况的文件。仅打开登录页面或查看条款，并不表示用户已一并同意可选统计、营销、敏感信息处理，或需要单独同意的境外传输。",
          "对于需要单独同意的功能，将在告知目的、项目、保留期限、拒绝权及拒绝的影响后取得同意。当前浏览及在浏览器中保存行程，无需登录也可使用。",
          "处理依据的区分：对于用户请求的账户创建、身份验证、保持登录、收藏保存及取消、行程保存、同步及删除、咨询回复所需的最少项目，在履行服务合同或根据用户请求采取措施所必要的范围内处理（韩国《个人信息保护法》第15条第1款第4项）。可选服务使用统计以单独许可为依据处理（同款第1项）。本说明不表示技术提供商独立处理或境外传输的全部依据均已得到满足。",
          "不允许统计或之后撤回许可，仍可使用登录、活动查找、收藏及行程功能。可在“我的 → 统计收集设置”中变更许可。撤回后，将停止后续行为统计的收集及发送，并清理设备内尚未发送的分析记录。已发送至服务器的统计不会仅因撤回许可而立即删除，而适用保留期限清理、账户注销或个人信息删除请求程序。"
        ]
      ],
      [
        "5. Cookie与浏览器存储",
        [
          "当前行程、草稿、语言、收藏、到访完成等使用本地存储。未设自动到期的值可能保留至删除相关项目或浏览器数据为止。删除浏览器数据、更换设备或存储限制可能导致设备内资料丢失。",
          "可在浏览器的隐私及网站数据设置中查看、阻止或删除存储。阻止存储可能导致记住语言或保存行程等功能无法使用。在公用设备上使用时，请检查保存的内容。",
          "身份验证会话保存在专用浏览器存储中。可选服务使用统计仅在获得许可时收集，可在“我的”中的统计收集设置里变更选择。拒绝统计仍可使用登录、浏览、收藏及行程功能。",
          "浏览器最多保存1,000条待发送分析记录，超过6天的记录会在下次记录时排除。连续30分钟没有活动后，将划分为新访问会话。服务器使用统计自记录时间起超过90天后，由每天韩国时间凌晨4点的清理任务删除。行程编写统计摘要按最后活动时间计算；近期记录引用的会话会保留至这些记录清理完成。该任务不会删除账户内保存的行程原件或收藏。",
          "功能性Cookie busandrop_visitor：用于保存及恢复访客收藏并统计数量，在浏览器中保存随机令牌最长365天。服务器使用令牌的SHA-256哈希区分收藏，此值不是IP地址的哈希。Cookie删除或到期不会自动删除已有的服务器收藏记录。在原Cookie仍保留时取消相应活动的收藏，服务器收藏记录就会删除。目前尚未实现访客收藏服务器记录的自动到期任务。先删除Cookie，可能导致难以从浏览器重新找到或取消已有记录，因此建议在删除前取消收藏。如有问题，可向个人信息咨询联系人提出请求。",
          "统计用设备存储：busan-analytics-consent-v1用于保存允许或拒绝的选择，busan-analytics-visitor-v1用于保存许可后签发的随机访客ID，busan-analytics-session-v1用于区分会话，busan-analytics-queue-v1用于保存待发送记录。这些值不是广告标识符或基于IP的标识值。同意选择及访客ID是没有自动到期的设备值，可通过删除网站数据清除。功能性收藏Cookie与可选统计访客ID是不同的识别方式。"
        ]
      ],
      [
        "6. 外部处理业务与第三方提供",
        [
          "地图显示使用Mapbox，外部路线导航使用Google Maps。身份验证由Supabase Auth及所选的Google或Apple提供商处理。在外部网站或地图中输入或授权的信息，适用相应提供商的条款及隐私政策。",
          "显示地图时，IP地址、地图请求以及计费及会话所需的随机标识符可能发送至Mapbox。这属于地图提供、计费及安全处理，与BUSAN DROP的可选使用统计同意相互独立。地图SDK的可选性能统计发送已禁用。Mapbox说明，其通常为计费及安全目的保留IP地址30天，但安全调查等情况可能例外。本应用不会向地图发送用户的GPS坐标。",
          "网页及应用页面由Vercel提供，账户认证、账户保存及可选使用统计使用Supabase，社交登录使用用户选择的Google或Apple，地图显示使用Mapbox。客户咨询邮件通过Gmail接收。认证、账户保存及统计数据库配置在Supabase首尔区域。Vercel函数配置为首尔区域，内容通过CDN提供。服务提供商日志及支持业务等，可能在与数据库不同的地区处理。",
          "访客收藏保存的受托服务为Supabase，用于存储、查询及删除Cookie哈希标识值及活动、店铺、保存时间信息。账户认证、账户保存及可选统计使用Supabase，页面及API提供使用Vercel，地图显示使用Mapbox。使用Google、Apple登录及外部Google Maps时，相应服务会接收有关请求。委托处理业务、提供商的独立处理及需要单独同意的第三方提供，不被视为同一类处理。",
          "本服务以不在缺乏法律依据或必要同意的情况下，超出原有目的向外提供个人信息为原则。",
          "连接IP与GA4：Vercel、Supabase、Mapbox等接收互联网请求的提供商，可能在通信、安全及服务提供过程中处理连接IP、请求时间、URL及浏览器信息等。BUSAN DROP不将IP地址用作账户、访客收藏或可选统计的用户标识值。Google Analytics 4（可选）：在运营网站上单独允许后，会向Google Analytics发送访问页面路径、互动时长、来源网站及推广活动标识值、Cookie标识符、浏览器及设备信息、活动详情的打开及保存，以及行程编写步骤的显示、完成、跳过和保存情况。此数据用于汇总来源渠道、访问地区及服务使用流程。Google说明，在收集时会根据IP推算国家、城市等大致位置，然后丢弃IP。账户ID、姓名、电子邮件地址、地址、精确位置和行程内容不会发送至GA4。不使用Google Signals或广告个性化。数据通过HTTPS发送，可能在Google基础设施中进行境外处理。用户级及事件级数据的保留期限取决于GA4属性设置。拒绝后仍可使用服务功能；在“我的 → Google Analytics（可选）”中撤回后，将停止后续发送。Google的数据处理说明 https://policies.google.com/technologies/partner-sites"
        ]
      ],
      [
        "7. 境外处理与外部提供商",
        [
          "认证、账户保存及统计数据库的配置地区为韩国（首尔）。根据Supabase官方说明，平台日志在欧盟数据中心处理，支持业务等可能在所选区域之外处理。Mapbox说明，其在美国AWS进行处理，并使用多个地区的CDN。Vercel、Google、Apple及Gmail也可能发生境外处理。各提供商传输的项目、时间、方式、保留期限、传输依据及拒绝方式的完整说明，将在核实实际合同及设置后纳入正式生效版本。",
          "提供商说明：Mapbox隐私说明 https://www.mapbox.com/legal/privacy · Google隐私说明 https://policies.google.com/privacy · Apple隐私说明 https://www.apple.com/legal/privacy/",
          "提供商官方说明：Supabase https://supabase.com/legal/privacy-resources/data-residency-and-transfers-faq · Mapbox https://www.mapbox.com/legal/privacy · Vercel https://vercel.com/legal/privacy-notice"
        ]
      ],
      [
        "8. 保留期限与删除",
        [
          "浏览器内的行程在用户删除或清除浏览器数据后，会从相应存储中移除。用户可修改行程、逐项删除或撤销到访完成。本地资料的删除不会自动删除另行导出或保存在其他位置的副本。",
          "账户及账户保存资料会保留至注销账户或用户逐项删除为止。可选使用统计在超过90天后每日清理，由于执行间隔可能最多保留约91天。咨询邮件及回复以处理完成后1年为运营标准，由人工检查及清理，不提供咨询邮件自动删除功能。有正当单独保留理由的资料，将按理由及期限分类管理。",
          "访客收藏服务器记录在用户取消相应收藏后删除。由于目前没有自动到期机制，未取消的记录在功能性Cookie到期后也可能仍保留，90天统计自动清理不适用于这些记录。注销账户及清除浏览器数据，不会同时删除独立的访客收藏服务器记录。应区分账户关联资料与设备内的访客资料进行删除。",
          "注销账户：在“我的”中查看说明并确认注销后，将从运营数据库删除账户及关联的收藏、行程、到访记录、语言设置，以及通过账户标识符关联的使用统计。Apple登录账户会在核实并撤销关联Apple令牌后删除，必要时可能要求重新通过Apple认证。同时清理相应设备上的账户缓存及待发送资料。不保证同一请求会立即删除所有访客保存资料、其他设备的剩余缓存及外部提供商的日志或备份。",
          "目前Supabase Free套餐不提供项目备份功能，但这不意味着提供商内部不存在灾难恢复副本或日志。提供商内部日志及备份的具体保留和删除时间仍在确认中，不会宣称它们均在应用账户注销或统计清理时同步删除。"
        ]
      ],
      [
        "9. 信息主体与代理人的权利",
        [
          "有关查阅、更正、删除、暂停处理及撤回同意的请求，可联系manok2ne@gmail.com。账户删除可直接从“我的”中的注销账户菜单开始。法定代理人或合法授权代理人的请求，也以核实必要权限后予以处理为原则。",
          "不会要求提供密码或一次性验证码作为核实资料。本政策不限制适用于用户的法定权利及法定处理期限。"
        ]
      ],
      [
        "10. 保护措施与变更通知",
        [
          "按账户存储的服务器资料，以经认证的本人用户ID为依据限制访问。认证及服务器通信使用HTTPS，Apple服务器密钥保存在服务器专用配置中。可访问相应设备或浏览器的人可能查看浏览器保存的信息，请谨慎使用公用设备。",
          "目前正在评估以普通变更提前7天、对用户不利的重要变更提前30天通知作为运营标准。BUSAN DROP的通知渠道、生效日期、注册告知方式及实际处理范围仍需最终确认，仅发布本待审核文件并不表示相关程序已经完成。"
        ]
      ]
    ],
    "updatedAt": "2026-11-13",
    "ui": {
      "lang": "zh-Hans",
      "close": "← 关闭",
      "updated": "待审核草案 · 最后更新",
      "contents": "目录",
      "privacy": "隐私政策",
      "terms": "使用条款"
    }
  },
  "zh-TW": {
    "title": "隱私權政策",
    "note": "本文件為審閱草案，涵蓋Google、Apple、一般使用者名稱帳號及訪客的資料處理項目、功能性Cookie與伺服器儲存，以及選用的使用統計。服務供應商日誌、境外處理的未確定細節及生效日期仍須最終確認。",
    "sections": [
      [
        "1. 適用範圍與個人資料保護負責人",
        [
          "BUSAN DROP提供在前往釜山之前尋找活動及購物優惠，並將活動場地、景點和餐廳組合為Drop Plan行程的服務。本政策適用於BUSAN DROP應用程式及網站所處理的資訊，以及儲存在應用程式或瀏覽器中的資訊。",
          "營運者及個人資料保護負責人：정민욱（Minuk Jeong）。個人資料相關洽詢：manok2ne@gmail.com。支援頁面：https://busandrop.vercel.app/busandrop/support.html。",
          "文件版本：draft-2026-11-13。生效日期尚未確定。在確認服務供應商日誌、境外處理的未確定細節及實施程序後，將確定正式生效版本。"
        ]
      ],
      [
        "2. 註冊條件與登入",
        [
          "帳號註冊及使用對象以年滿18歲為基準。本服務不提供另行蒐集出生日期或身分證件的年齡驗證，也不將成功透過Google或Apple登入視為年齡驗證。",
          "在已設定身分驗證的環境中，透過專用Supabase Auth提供Google、Apple社群登入，或使用者名稱及密碼登入，也支援既有電子郵件帳號登入。使用者可透過使用者名稱帳號、Google或Apple登入，在登入後重新載入儲存在帳號中的資料。",
          "為識別帳號及維持登入狀態，身分驗證服務會處理使用者ID、供應商識別碼、電子郵件地址、供應商傳回的姓名及個人檔案、驗證狀態和工作階段資訊等。本服務不要求輸入Google或Apple的原始密碼。選擇帳號登入時，與使用者名稱對應的內部識別值（既有電子郵件帳號使用電子郵件地址）及密碼會傳送至Supabase身分驗證服務。一般使用者名稱註冊不需要提供真實電子郵件地址。密碼不會儲存在應用程式的行程資料或分析紀錄中。",
          "登入工作階段儲存在該應用程式或瀏覽器的專用儲存空間中，用於更新身分驗證及登出。帳號及帳號內儲存的資料會保留至刪除帳號或逐項刪除為止，並在刪除帳號時從營運資料庫移除。",
          "Google登入：依據Google驗證結果，處理供應商識別碼、電子郵件地址、傳回的姓名及個人檔案、Supabase使用者ID和登入工作階段。Apple登入：處理Apple傳回的供應商識別碼、電子郵件地址及姓名、Supabase使用者ID和登入工作階段。提供範圍會因供應商及使用者設定、首次登入或再次登入而異。使用Apple「隱藏我的電子郵件」時，可能處理轉寄電子郵件地址。對於未提供的姓名等資訊，不會另行強制要求填寫。",
          "一般使用者名稱註冊及登入：處理註冊的使用者名稱、將使用者名稱轉換為內部驗證位址後產生的識別值、密碼驗證資訊、Supabase使用者ID和登入工作階段。內部驗證位址並非用於接收郵件的真實電子郵件地址。真實電子郵件地址、真實姓名、電話號碼及身分證件都不是一般使用者名稱註冊的必填項目。密碼由Supabase Auth為身分驗證目的處理，不會儲存在應用程式的行程資料或使用統計中。",
          "先逛逛：不需建立會員帳號即可使用。對於一般帳號和訪客，本應用程式均不使用IP位址作為帳號ID或使用統計的訪客ID。訪客儲存功能使用功能性Cookie及裝置儲存空間；選用統計則使用獲得許可後產生的隨機訪客ID與工作階段ID來區分。存在隨機識別碼，並不表示所有紀錄都是無法重新識別個人身分的匿名資訊。"
        ]
      ],
      [
        "3. 各項功能的處理目的、項目及蒐集途徑",
        [
          "裝置儲存及帳號儲存：為了還原畫面和支援旅行進程，應用程式或瀏覽器儲存空間會儲存所選語言、旅行期間、購物偏好、選定的活動場地、景點和餐廳、行程名稱、地點、地址、座標、造訪順序、編輯中的草稿及造訪完成或取消狀態等。登入後，已儲存活動、完成的行程、造訪進度及最後選擇的語言，將依帳號儲存在Supabase中，並可在同一帳號的其他裝置上載入。編輯中草稿的詳細內容儲存在裝置內。訪客收藏的獨立伺服器儲存說明如下。",
          "訪客收藏：為了儲存或取消收藏活動並統計收藏數量，會將功能性訪客Cookie的雜湊識別值、活動ID、所選店家ID及儲存時間，記錄在Supabase的非公開資料庫中。這是使用者主動要求的儲存功能，與是否允許選用使用統計分開提供。查詢收藏狀態或數量時也可能核發Cookie。即使沒有帳號，這些項目仍會記錄在伺服器中；訪客行程的詳細內容不會傳送至該收藏資料庫。",
          "造訪完成印章由使用者手動點擊產生。此功能不透過GPS驗證是否實際抵達，也不記錄移動歷程。",
          "選擇Google Maps路線導航時，目的地座標或地址會透過外部地圖URL傳遞。所在位置的取得、權限要求及路線導航由Google Maps處理。BUSAN DROP不會透過此按鈕取得並儲存使用者目前的GPS位置。",
          "在請求頁面、地圖、照片等內容時，IP位址、請求URL及時間、瀏覽器及裝置資訊等技術資訊可能傳送給外部服務供應商。實際供應商及處理範圍將依部署環境確認。",
          "選用服務使用統計：不論使用Google、Apple、一般使用者名稱登入或「先逛逛」，都僅在使用者允許蒐集統計時，才向Supabase傳送資料。目的為改善畫面及活動探索、行程使用流程，並確認功能錯誤。項目包括隨機瀏覽器訪客ID及工作階段ID、發生時間、登入狀態及登入方式、已登入使用者的帳號ID、畫面瀏覽、登入嘗試、成功、失敗、工作階段還原及登出、訪客進入、活動詳細資料瀏覽、尋找店家及選擇、收藏點擊、新增及取消、行程建立、編輯步驟、儲存、同步、開啟及刪除、導航點擊、造訪完成及取消、語言變更、失敗操作及錯誤分類值、裝置類型、所選語言、來源網站主機名稱及行銷活動識別值。依具體操作，也會處理活動、店家、行程及草稿ID、所選活動、景點和餐廳數量，以及編輯或儲存範圍等摘要。訪客統計不包含登入帳號ID。分析傳送項目不包含IP位址、電子郵件地址、姓名、密碼、驗證碼或驗證權杖、行程名稱、完整來源URL、地址或精確位置。但接收連線的服務供應商另外維護的通訊及安全日誌，與下文外部處理說明分開區分。"
        ]
      ],
      [
        "4. 處理依據與選擇權",
        [
          "隱私權政策是說明資訊蒐集及使用內容的文件。僅開啟登入畫面或檢視條款，並不代表使用者已一併同意選用統計、行銷、敏感資訊處理，或需要單獨同意的境外傳輸。",
          "對於需要單獨同意的功能，將在告知目的、項目、保留期間、拒絕權及拒絕的影響後取得同意。目前的瀏覽及在瀏覽器內儲存行程，無需登入也能使用。",
          "處理依據的區分：對於使用者要求的帳號建立、身分驗證、維持登入、收藏儲存及取消、行程儲存、同步及刪除、回覆詢問所需的最少項目，會在履行服務契約或依使用者要求採取措施所必要的範圍內處理（韓國《個人資訊保護法》第15條第1項第4款）。選用服務使用統計以另外取得的許可為依據處理（同項第1款）。本說明不表示技術供應商獨立處理或境外傳輸的全部依據均已獲得滿足。",
          "不允許統計或之後撤回許可，仍可使用登入、活動探索、收藏及行程功能。可在「我的 → 統計蒐集設定」中變更許可。撤回後，會停止後續行為統計的蒐集及傳送，並清理裝置內尚未傳送的分析紀錄。已傳送至伺服器的統計，不會僅因撤回許可而立即刪除，而是適用保留期間清理、帳號刪除或個人資料刪除請求程序。"
        ]
      ],
      [
        "5. Cookie與瀏覽器儲存空間",
        [
          "目前行程、草稿、語言、收藏、造訪完成等使用本機儲存空間。未設自動到期的值，可能保留至刪除相關項目或瀏覽器資料為止。刪除瀏覽器資料、更換裝置或儲存空間限制，可能導致裝置內資料遺失。",
          "可在瀏覽器的隱私權及網站資料設定中，檢視、封鎖或刪除儲存內容。封鎖可能導致記住語言或儲存行程等功能無法運作。在共用裝置上使用時，請檢查儲存的內容。",
          "身分驗證工作階段儲存在專用瀏覽器儲存空間中。選用服務使用統計僅在獲得許可時蒐集，可在「我的」中的統計蒐集設定裡變更選擇。拒絕後仍可使用登入、瀏覽、收藏及行程功能。",
          "瀏覽器最多保留1,000筆待傳送分析紀錄，超過6天的紀錄會在下次記錄時排除。連續30分鐘沒有活動後，將劃分為新的造訪工作階段。伺服器使用統計自記錄時間起超過90天後，由每天韓國時間凌晨4點的清理作業刪除。行程編輯統計摘要從最後活動時間起算；近期紀錄所參照的工作階段會保留至這些紀錄清理完成。此作業不會刪除帳號內儲存的行程原件或收藏。",
          "功能性Cookie busandrop_visitor：用於儲存及還原訪客收藏並統計數量，在瀏覽器中保留隨機權杖最長365天。伺服器使用權杖的SHA-256雜湊來區分收藏，此值不是IP位址的雜湊。刪除Cookie或Cookie到期，不會自動刪除既有的伺服器收藏紀錄。在原Cookie仍存在時取消該活動的收藏，就會刪除伺服器紀錄。目前尚未實作訪客收藏伺服器紀錄的自動到期作業。先刪除Cookie，可能導致難以從瀏覽器再次找到或取消既有紀錄，因此建議在刪除前先取消收藏。如有問題，可向個人資料聯絡窗口提出請求。",
          "統計用裝置儲存空間：busan-analytics-consent-v1用於儲存允許或拒絕的選擇，busan-analytics-visitor-v1用於儲存許可後核發的隨機訪客ID，busan-analytics-session-v1用於區分工作階段，busan-analytics-queue-v1用於儲存待傳送紀錄。這些值不是廣告識別碼或基於IP的識別值。同意選擇及訪客ID是沒有自動到期的裝置值，可透過刪除網站資料移除。功能性收藏Cookie與選用統計訪客ID是不同的識別方式。"
        ]
      ],
      [
        "6. 外部處理業務與第三方提供",
        [
          "地圖顯示使用Mapbox，外部路線導航使用Google Maps。身分驗證由Supabase Auth及所選Google或Apple供應商處理。在外部網站或地圖中輸入或授權的資訊，適用該供應商的條款及隱私權政策。",
          "顯示地圖時，IP位址、地圖請求，以及計費及工作階段所需的隨機識別碼，可能傳送至Mapbox。此處理支援地圖提供、計費及安全作業，與BUSAN DROP的選用使用統計同意分開。地圖SDK的選用效能統計傳送已停用。Mapbox說明，其通常會為計費及安全目的保留IP位址30天，但安全調查等情形可能例外。本應用程式不會向地圖傳送使用者的GPS座標。",
          "網站及應用程式畫面由Vercel提供，帳號驗證、帳號儲存及選用使用統計使用Supabase，社群登入使用使用者選擇的Google或Apple，地圖顯示使用Mapbox。客戶詢問郵件透過Gmail接收。驗證、帳號儲存及統計資料庫設定在Supabase首爾區域。Vercel函式設定為首爾區域，內容透過CDN提供。服務供應商日誌及支援業務等，可能在與資料庫不同的地區處理。",
          "訪客收藏儲存的受託服務為Supabase，用於儲存、查詢及刪除Cookie雜湊識別值，以及活動、店家、儲存時間資訊。帳號驗證、帳號儲存及選用統計使用Supabase，畫面及API提供使用Vercel，地圖顯示使用Mapbox。使用Google、Apple登入及外部Google Maps時，相關服務會接收有關請求。委託處理業務、供應商的獨立處理及需要單獨同意的第三方提供，不視為同一類處理。",
          "本服務以不在缺乏法律依據或必要同意的情況下，超出原有目的對外提供個人資料為原則。",
          "連線IP與GA4：Vercel、Supabase、Mapbox等接收網際網路請求的供應商，可能在通訊、安全及服務提供過程中，處理連線IP、請求時間、URL及瀏覽器資訊等。BUSAN DROP不將IP位址用作帳號、訪客收藏或選用統計的使用者識別值。Google Analytics 4（選用）：在營運網站上另行允許後，會向Google Analytics傳送造訪頁面路徑、互動時間、來源網站及行銷活動識別值、Cookie識別碼、瀏覽器及裝置資訊、活動詳情的開啟與儲存，以及行程編輯步驟的顯示、完成、略過和儲存情況。此資料用於彙總來源管道、存取地區及服務使用流程。Google說明，在蒐集時會依IP推算國家、城市等概略位置，然後捨棄IP。帳號ID、姓名、電子郵件地址、地址、精確位置和行程內容不會傳送至GA4。不使用Google Signals或廣告個人化。資料透過HTTPS傳送，可能在Google基礎設施中進行境外處理。使用者層級及事件層級資料的保留期間，取決於GA4資源設定。拒絕後仍可使用服務功能；在「我的 → Google Analytics（選用）」中撤回後，將停止後續傳送。Google的資料處理說明 https://policies.google.com/technologies/partner-sites"
        ]
      ],
      [
        "7. 境外處理與外部供應商",
        [
          "驗證、帳號儲存及統計資料庫的設定地區為韓國（首爾）。依Supabase官方說明，平台日誌在歐盟資料中心處理，支援業務等可能在所選區域以外處理。Mapbox說明，其在美國AWS進行處理，並使用多個地區的CDN。Vercel、Google、Apple及Gmail也可能發生境外處理。各供應商傳輸的項目、時間、方式、保留期間、傳輸依據及拒絕方式的完整說明，將在核實實際合約及設定後納入正式生效版本。",
          "供應商說明：Mapbox隱私權說明 https://www.mapbox.com/legal/privacy · Google隱私權說明 https://policies.google.com/privacy · Apple隱私權說明 https://www.apple.com/legal/privacy/",
          "供應商官方說明：Supabase https://supabase.com/legal/privacy-resources/data-residency-and-transfers-faq · Mapbox https://www.mapbox.com/legal/privacy · Vercel https://vercel.com/legal/privacy-notice"
        ]
      ],
      [
        "8. 保留期間與刪除",
        [
          "瀏覽器內的行程在使用者刪除或清除瀏覽器資料後，會從該儲存空間移除。使用者可修改行程、逐項刪除或取消造訪完成。本機資料的刪除不會自動刪除另行匯出或儲存在其他位置的複本。",
          "帳號及帳號儲存資料會保留至刪除帳號或使用者逐項刪除為止。選用使用統計在超過90天後每天清理，由於執行間隔，可能最多保留約91天。詢問郵件及回覆以處理完成後1年為營運標準，由人工檢查及清理，不提供詢問郵件自動刪除功能。有正當的其他保留理由之資料，會按理由及期間分開管理。",
          "訪客收藏伺服器紀錄在使用者取消相應收藏後刪除。由於目前沒有自動到期機制，未取消的紀錄在功能性Cookie到期後也可能仍保留，90天統計自動清理不適用於這些紀錄。刪除帳號及清除瀏覽器資料，不會同時刪除獨立的訪客收藏伺服器紀錄。應區分帳號關聯資料與裝置上的訪客資料來刪除。",
          "刪除帳號：在「我的」中檢視說明並確認刪除後，將從營運資料庫移除帳號及關聯的收藏、行程、造訪紀錄、語言設定，以及透過帳號識別碼關聯的使用統計。Apple登入帳號會在核實並撤銷關聯的Apple權杖後刪除，必要時可能要求重新透過Apple驗證。同時清理該裝置的帳號快取及待傳送資料。不保證同一請求會立即刪除所有訪客儲存資料、其他裝置的剩餘快取，以及外部供應商的日誌或備份。",
          "目前Supabase Free方案不提供專案備份功能，但這不表示供應商內部不存在災難復原複本或日誌。供應商內部日誌及備份的詳細保留與刪除時程仍在確認中，不會宣稱它們都在應用程式帳號刪除或統計清理時同步移除。"
        ]
      ],
      [
        "9. 資料當事人與代理人的權利",
        [
          "有關查閱、更正、刪除、停止處理及撤回同意的請求，可聯絡manok2ne@gmail.com。帳號刪除可直接從「我的」中的刪除帳號選單開始。法定代理人或合法授權代理人的請求，也以確認必要權限後予以處理為原則。",
          "不會要求提供密碼或一次性驗證碼作為核實資料。本政策不限制適用於使用者的法定權利及法定處理期限。"
        ]
      ],
      [
        "10. 保護措施與變更通知",
        [
          "依帳號儲存的伺服器資料，會以通過驗證的本人使用者ID為依據限制存取。驗證及伺服器通訊使用HTTPS，Apple伺服器金鑰儲存在伺服器專用設定中。可存取該裝置或瀏覽器的人，可能檢視瀏覽器儲存的資訊，請留意共用裝置的使用。",
          "目前正在評估以一般變更提前7天、對使用者不利的重要變更提前30天通知作為營運標準。BUSAN DROP的通知管道、生效日期、註冊告知方式及實際處理範圍仍須最終確認，僅發布本審閱草案並不表示相關程序已完成。"
        ]
      ]
    ],
    "updatedAt": "2026-11-13",
    "ui": {
      "lang": "zh-Hant",
      "close": "← 關閉",
      "updated": "審閱草案 · 最後更新",
      "contents": "目錄",
      "privacy": "隱私權政策",
      "terms": "使用條款"
    }
  }
};
