const languageOptions=[{code:'ko',native:'한국어',label:'Korean'},{code:'ja',native:'日本語',label:'Japanese'},{code:'zh',native:'简体中文',label:'Simplified Chinese'},{code:'zh-TW',native:'繁體中文',label:'Traditional Chinese'},{code:'en',native:'English',label:'English'}];
// An explicit saved choice wins; otherwise use the device's first preferred language.
function initialLanguage(savedLanguage, device = typeof navigator === 'undefined' ? {} : navigator) {
  if (languageOptions.some(option => option.code === savedLanguage)) return savedLanguage;
  const preferred = device.languages?.[0] || device.language || '';
  const parts = String(preferred).trim().replace(/_/g, '-').toLowerCase().split('-');
  if (parts[0] === 'ko') return 'ko';
  if (parts[0] === 'ja') return 'ja';
  if (parts[0] === 'zh') {
    if (parts.includes('hant')) return 'zh-TW';
    if (parts.includes('hans')) return 'zh';
    return parts.some(part => ['tw', 'hk', 'mo'].includes(part)) ? 'zh-TW' : 'zh';
  }
  return 'en';
}
function isNativeLaunch() {
  return ['ios','android'].includes(window.BUSAN_NATIVE_PLATFORM)||/BusanDropApp/.test(navigator.userAgent||'');
}
function showLaunchLanguage() {
  if(window.BUSAN_RETURNING_VISITOR||state.languageReady||languageOptions.some(option=>option.code===stored.language))return false;
  if(state.screen==='language'&&state.languageNext==='login')return true;
  state.pendingLanguage=state.language;
  state.languageNext='login';
  nav('language');
  return true;
}
const languageWelcome={ko:['사용할 언어를<br>선택해주세요.','부산 여행, 편한 언어로 시작하세요.','선택한 언어로 시작하기'],ja:['言語を<br>選択してください。','使い慣れた言語で、釜山の旅を。','この言語で始める'],zh:['请选择<br>您的语言。','用熟悉的语言，开启釜山之旅。','以此语言开始'],en:['Your trip.<br>Your language.','Explore Busan in your preferred language.','Continue in English']};
languageWelcome['zh-TW']=['請選擇<br>您的語言。','用熟悉的語言，開啟釜山之旅。','以此語言開始'];
function languagePicker(){const lang=state.pendingLanguage||'ko',copy=languageWelcome[lang]||languageWelcome.ko;return `<section class="language-screen">${state.languageNext==='login'?'':'<button class="language-back" data-action="back">뒤로가기</button>'}<div class="language-intro"><h2 lang="${lang}">${copy[0]}</h2></div><div class="language-options" role="group" aria-label="Language">${languageOptions.map(l=>`<button data-language-choice="${l.code}" aria-pressed="${lang===l.code}" class="${lang===l.code?'selected':''}"><span><strong lang="${l.code}">${l.native}</strong><small>${l.label}</small></span><span class="language-check" aria-hidden="true">${lang===l.code?'✓':''}</span></button>`).join('')}</div><button class="primary language-enter" data-language-enter="true" lang="${lang}">${copy[2]} ${icon('arrow')}</button></section>`}
/* Translate interface labels; product names and sourced information retain their original wording. */
const interfaceTranslations=[['드롭 플랜','ドロッププラン','日程计划','Drop Plan'],['나만의 드롭 플랜 만들기','自分だけのドロッププランを作る','创建我的 Drop Plan','Create my Drop Plan'],
['부산에 있는 매장 찾기','釜山の店舗を探す','查找釜山门店','Find stores in Busan'],
['매장찾기','店舗検索','查找门店','Stores'],['매장 찾기','店舗検索','查找门店','Find stores'],['상품 보기','商品を見る','查看商品','Shop now'],['부산 둘러보기','釜山を探索','探索釜山','Explore Busan'],['상품 둘러보기','商品を探す','浏览商品','Explore products'],['저장한 혜택','保存した特典','已收藏优惠','Saved offers'],['서비스 안내','サービスについて','服务介绍','About this service'],['혜택 찾아보기','特典を探す','浏览优惠','Explore offers'],['마음에 든 혜택','保存した特典','已收藏优惠','Saved offers'],['아직 비어 있는 패스','保存した商品はありません','暂无收藏商品','Your collection is empty'],['혜택 카드의 하트를 누르면','商品のハートをタップすると','点击商品卡片上的爱心','Tap the heart on a product'],['이곳에 모아둘 수 있어요.','ここに保存できます。','即可收藏到这里。','to save it here.'],['등록된 상품이 없어요','商品はまだありません','暂无商品','No products yet'],['상품을 준비하고 있어요','商品を準備中です','商品准备中','Products are on their way'],['브랜드관에서 공식 상품군을 둘러보세요.','ブランドページで商品をご覧ください。','请前往品牌专区浏览商品。','Explore collections in the brand pages.'],['브랜드관','ブランド','品牌专区','Brands'],['언어 설정','言語設定','语言设置','Language'],['전체 보기','すべて見る','查看全部','View all'],['여성의류','レディース','女装','Women'],['남성의류','メンズ','男装','Men'],['키즈·베이비','キッズ・ベビー','童装·婴幼儿','Kids & baby'],['신발·가방','シューズ・バッグ','鞋包','Shoes & bags'],['패션잡화','ファッション小物','时尚配饰','Accessories'],['스킨케어','スキンケア','护肤','Skincare'],['메이크업','メイクアップ','彩妆','Makeup'],['바디·헤어','ボディ・ヘア','身体·头发护理','Body & hair'],['향수','香水','香水','Fragrance'],['일정 미확정','日程未定','日期待定','Dates to be confirmed'],['부산의 취향을','釜山の魅力に','探索釜山','Discover Busan.'],['발견하는 순간.','出会う瞬間。','独特风格。','Find your style.'],['로컬 브랜드 · 팝업 · 바다의 도시','ローカルブランド・ポップアップ・海の街','本地品牌 · 快闪 · 海滨城市','Local brands · Pop-ups · Seaside'],['올영 블랙프라이데이','オリヤン ブラックフライデー','OLIVE YOUNG 黑色星期五','Olive Young Black Friday'],['겨울 감사제 소식','冬の感謝祭情報','冬季感谢祭资讯','Winter thank-you event'],['블랙프라이데이 소식','ブラックフライデー情報','黑色星期五资讯','Black Friday updates'],['텐텐데이','テンテンデー','TENTEN DAY','TENTEN DAY'],['탑텐','トップテン','TOPTEN','TOPTEN'],['올리브영','オリーブヤング','OLIVE YOUNG','OLIVE YOUNG'],['유니클로','ユニクロ','优衣库','UNIQLO'],['자라','ZARA','ZARA','ZARA'],['부산','釜山','釜山','Busan'],['상품','商品','商品','Products'],['브랜드','ブランド','品牌','Brands'],['전체','すべて','全部','All'],['저장','保存','收藏','Saved'],['마이','マイページ','我的','My page'],['홈','ホーム','首页','Home'],['패션','ファッション','时尚','Fashion'],['뷰티','ビューティー','美妆','Beauty'],['추천순','おすすめ順','推荐排序','Recommended'],['할인율순','割引率順','按折扣排序','Biggest discount'],['닫기','閉じる','关闭','Close'],['뒤로','戻る','返回','Back'],['게스트','ゲスト','访客','Guest'],['드롭 플랜 만들기','ドロッププランを作る','创建 Drop Plan','Create a Drop Plan'],['오늘 마감','本日終了','今日结束','Ends today'],['종료 D-','終了まで D-','结束倒计时 D-','Ends in D-']
];
function translateText(text){const idx={ja:1,zh:2,'zh-TW':2,en:3}[state.language];if(!idx)return text;const rows=[...interfaceTranslations].sort((a,b)=>b[0].length-a[0].length);const lookup=new Map(rows.map(r=>[r[0],r[idx]]));const pattern=rows.map(r=>r[0].replace(/[.*+?^${}()|[\]\\]/g,'\\$&')).join('|');return text.replace(new RegExp(pattern,'g'),s=>lookup.get(s))}
function localizeHtml(html){if(state.screen==='language')return html;return html.split(/(<[^>]+>)/g).map(part=>part.startsWith('<')?part.replace(/(aria-label|placeholder)="([^"]*)"/g,(_,attr,value)=>`${attr}="${translateText(value)}"`):translateText(part)).join('')}
