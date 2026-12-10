// 네이버 EP(가격비교) 보조 데이터 — 상품별 글자 없는 대표 이미지(1000x1000), 검색태그, 국산 원산지.
// 출처: 분석봇 EP 메타 표(2026-11-17)와 글자 없는 썸네일 표. 판매가·공급가·매입처는 들어 있지 않다.
// 이미지는 원본 홈페이지 썸네일에 글자·띠가 있거나 4MB를 넘는 상품을 대체한다(네이버 이미지 규격: 4MB 미만).
// 여기에 없는 상품은 시트의 image 값을 쓴다. 원산지는 '국산'으로 확정된 상품만 넣는다(수입산·미확인은 비움).
export const NAVER_EP_META = {
 "p001": {
  "image": "https://gi.esmplus.com/hunteruk32/단단상회/네이버EP/p001_ep_1000.jpg",
  "tags": "소곱창|소곱창모둠|대창|막창|곱창모둠|소곱창구이|대창구이|막창구이|소대창|캠핑요리"
 },
 "p002": {
  "image": "https://gi.esmplus.com/hunteruk32/%EB%8B%A8%EB%8B%A8%EC%83%81%ED%9A%8C/%EC%88%98%EC%82%B0%EB%AC%BC%EB%A5%98/%EB%B0%94%EB%8B%A4%EC%9E%A5%EC%96%B4_%EC%84%AC%EB%84%A4%EC%9D%BC_02.jpg",
  "tags": "바다장어|통영장어|자연산장어|장어구이|붕장어|아나고|장어1kg|통영바다장어|통영장어구이|자연산바다장어",
  "origin": "국산(경상남도 통영시)"
 },
 "p003": {
  "image": "https://gi.esmplus.com/hunteruk32/단단상회/네이버EP/p003_ep_1000.jpg",
  "tags": "하모|하모샤브샤브|샤브용하모|하모샤브|하모300g|하모세트|하모전골|하모요리",
  "origin": "국산(전라남도 여수시)"
 },
 "p007": {
  "image": "https://gi.esmplus.com/hunteruk32/단단상회/네이버EP/p007_ep_1000.jpg",
  "tags": "홍가리비|홍가리비1kg|세척홍가리비|홍가리비2kg|홍가리비3kg|세척홍가리비1kg|제철홍가리비|조개구이|조개찜|가리비찜",
  "origin": "국산(남해안)"
 },
 "p012": {
  "image": "https://gi.esmplus.com/hunteruk32/단단상회/네이버EP/p012_ep_1000.jpg",
  "tags": "썬골드키위|골드키위|특대과키위|썬골드키위5과|키위5과|황금키위|제철키위|키위선물|과일선물|가정용키위"
 },
 "p013": {
  "image": "https://gi.esmplus.com/hunteruk32/단단상회/네이버EP/p013_ep_1000.jpg",
  "tags": "두리안|냉동두리안|손질두리안|냉동손질두리안|껍질깐두리안|필리핀냉동두리안|열대과일|두리안1팩|냉동열대과일|두리안과일"
 },
 "p014": {
  "image": "https://gi.esmplus.com/hunteruk32/단단상회/네이버EP/p014_ep_1000.jpg",
  "tags": "하우스감귤|하우스귤|특대감귤|하우스감귤특대|하우스감귤2kg|하우스감귤3kg|하우스감귤5kg|특대하우스귤|제철감귤|로얄과감귤",
  "origin": "국산"
 },
 "p015": {
  "image": "https://gi.esmplus.com/hunteruk32/%EB%8B%A8%EB%8B%A8%EC%83%81%ED%9A%8C/%EA%B3%BC%EC%9D%BC%EB%A5%98/01.jpg",
  "tags": "레드자몽|남아공자몽|남아공레드자몽|자몽10과|자몽중과|제철자몽|자몽280g|수입자몽|자몽선물|자몽에이드"
 },
 "p016": {
  "image": "https://gi.esmplus.com/hunteruk32/%EB%8B%A8%EB%8B%A8%EC%83%81%ED%9A%8C/%EA%B3%BC%EC%9D%BC%EB%A5%98/01.jpg",
  "tags": "레드자몽|남아공자몽|남아공레드자몽|자몽5과|자몽중대과|제철자몽|자몽310g|수입자몽|자몽선물|자몽에이드"
 },
 "p017": {
  "image": "https://gi.esmplus.com/hunteruk32/%EB%8B%A8%EB%8B%A8%EC%83%81%ED%9A%8C/%EA%B3%BC%EC%9D%BC%EB%A5%98/01.jpg",
  "tags": "레드자몽|남아공자몽|남아공레드자몽|자몽5과|자몽특대과|제철자몽|자몽440g|수입자몽|자몽선물|자몽에이드"
 },
 "p023": {
  "image": "https://gi.esmplus.com/hunteruk32/단단상회/네이버EP/p023_ep_1000.jpg",
  "tags": "소갈비살|미국산소갈비살|소갈비살구이|갈비살|수입소고기|구이용갈비|미국산갈비살|캠핑고기|구이소갈비살|소포장소갈비살"
 },
 "p024": {
  "image": "https://gi.esmplus.com/hunteruk32/%EB%8B%A8%EB%8B%A8%EC%83%81%ED%9A%8C/%EA%B0%80%EA%B3%B5%EC%8B%9D%ED%92%88%EB%A5%98/4.jpg",
  "tags": "소곱창전골|곱창전골|시래기곱창전골|시래기전골|밀키트곱창전골|전골밀키트|곱창전골1kg|캠핑요리|집들이음식|겨울전골"
 },
 "p026": {
  "image": "https://gi.esmplus.com/hunteruk32/%EB%8B%A8%EB%8B%A8%EC%83%81%ED%9A%8C/%EA%B3%BC%EC%9D%BC%EB%A5%98/%EC%B2%AD%EC%96%91%EC%A7%9C%EB%B0%95%EC%9D%B4%205%EC%A2%85_%EC%8D%B8%EB%84%A4%EC%9D%BC.jpg",
  "tags": "청양짜박이|짜박이|명란짜박이|밑반찬|반찬세트|멸치볶음|한우짜박이|새우짜박이|안심짜박이|밥반찬",
  "origin": "국산"
 },
 "p027": {
  "image": "https://gi.esmplus.com/hunteruk32/단단상회/네이버EP/p027_ep_1000.jpg",
  "tags": "배추김치|국산김치|김장김치|포기김치10kg|국산고춧가루김치|포기김치5kg|포기김치2kg|국산포기김치|배추포기김치|김치2kg",
  "origin": "국산"
 },
 "p028": {
  "image": "https://gi.esmplus.com/hunteruk32/단단상회/네이버EP/p028_ep_1000.jpg",
  "tags": "맛김치|맛김치2kg|국산맛김치|맛김치10kg|맛김치5kg|국산고춧가루맛김치|김치2kg|가정용맛김치|국산김치|김장맛김치",
  "origin": "국산"
 },
 "p029": {
  "image": "https://gi.esmplus.com/hunteruk32/단단상회/네이버EP/p029_ep_1000.jpg",
  "tags": "백김치|백김치2kg|백김치10kg|맵지않은백김치|맵지않은김치|순한백김치|가정용백김치|국산백김치|김장백김치|김치2kg",
  "origin": "국산"
 },
 "p030": {
  "image": "https://gi.esmplus.com/hunteruk32/단단상회/네이버EP/p030_ep_1000.jpg",
  "tags": "석박지|무석박지|석박지1kg|석박지3kg|섞박지|국밥석박지|설렁탕김치|김치반찬|석박지5kg|가정용석박지",
  "origin": "국산"
 },
 "p031": {
  "image": "https://gi.esmplus.com/hunteruk32/단단상회/네이버EP/p031_ep_1000.jpg",
  "tags": "나박김치|나박물김치|시원한나박김치|나박김치1kg|물김치|나박김치2kg|나박김치3kg|가정용나박김치|시원한물김치|김치1kg",
  "origin": "국산"
 },
 "p032": {
  "image": "https://gi.esmplus.com/hunteruk32/%EB%8B%A8%EB%8B%A8%EC%83%81%ED%9A%8C/%EA%B9%80%EC%B9%98/Gemini_Generated_Image_egkrdiegkrdiegkr.png",
  "tags": "돌산갓김치|저염갓김치|갓김치|갓김치1kg|돌산저염갓김치|여수갓김치|갓김치3kg|국산갓김치|김치1kg|밥반찬"
 },
 "p033": {
  "image": "https://gi.esmplus.com/hunteruk32/단단상회/네이버EP/p033_ep_1000.jpg",
  "tags": "배추김치|포기김치|포기김치2kg|포기김치10kg|포기김치5kg|가정용포기김치|김장김치|배추포기김치|김치2kg|포기김치3kg"
 },
 "p034": {
  "image": "https://gi.esmplus.com/hunteruk32/단단상회/네이버EP/p034_ep_1000.jpg",
  "tags": "깍두기|무깍두기|깍두기1kg|깍두기2kg|깍두기3kg|국밥깍두기|설렁탕깍두기|가정용깍두기|김치깍두기|김치반찬",
  "origin": "국산"
 },
 "p035": {
  "image": "https://gi.esmplus.com/hunteruk32/단단상회/네이버EP/p035_ep_1000.jpg",
  "tags": "보쌈무|보쌈무1kg|보쌈무김치|쌈무|보쌈김치|수육반찬|보쌈반찬|무절임|보쌈용무|족발반찬",
  "origin": "국산"
 },
 "p036": {
  "image": "https://gi.esmplus.com/hunteruk32/단단상회/네이버EP/p036_ep_1000.jpg",
  "tags": "매운포기김치|매운배추김치|매운김치|매운김치2kg|매운김치5kg|매운김치10kg|김장매운김치|김장용매운김치|매운포기김치5kg|배추김치",
  "origin": "국산"
 },
 "p037": {
  "tags": "젓갈|강경젓갈|명란젓|창란젓|오징어젓|꼴뚜기젓|낙지젓|어리굴젓|갈치속젓|젓갈모음"
 },
 "p078": {
  "image": "https://gi.esmplus.com/hunteruk32/단단상회/네이버EP/p078_ep_1000.jpg",
  "tags": "데친문어|문어숙회|문어다리|데친문어다리|통문어|데친통문어|문어요리|술안주|문어1kg|돌문어",
  "origin": "국산"
 },
 "p079": {
  "tags": "마카다미아|통마카다미아|껍질마카다미아|마카다미아250g|마카다미아오프너|견과류|견과류간식|견과류선물|영양간식|술안주"
 },
 "p081": {
  "image": "https://gi.esmplus.com/hunteruk32/단단상회/네이버EP/p081_ep_1000.jpg",
  "tags": "부사사과|가정용부사|부사사과1kg|부사|가정용사과|부사사과2kg|부사사과4kg|가정용부사사과|햇부사|제철부사",
  "origin": "국산(경상북도)"
 },
 "p083": {
  "image": "https://gi.esmplus.com/hunteruk32/%EB%8B%A8%EB%8B%A8%EC%83%81%ED%9A%8C/%EC%88%98%EC%82%B0%EB%AC%BC%EB%A5%98/%ED%92%8D%EC%B2%9C%EC%9E%A5%EC%96%B4%EB%8C%80%ED%91%9C5.jpg",
  "tags": "민물장어|손질장어|장어구이|장어1kg|손질장어1kg|민물장어구이|손질민물장어|국산민물장어|자포니카장어|장어750g",
  "origin": "국산"
 },
 "p084": {
  "image": "https://gi.esmplus.com/hunteruk32/단단상회/네이버EP/p084_ep_1000.jpg",
  "tags": "홍어회|국산홍어회|목포홍어|홍어회250g|홍어삼합|홍어요리|홍어무침|약한맛홍어|홍어250g|전남홍어",
  "origin": "국산(전라남도 목포)"
 },
 "p085": {
  "image": "https://gi.esmplus.com/hunteruk32/단단상회/네이버EP/p085_ep_1000.jpg",
  "tags": "흑산도홍어|홍어회|흑산도홍어회|홍어삼합|홍어요리|신안홍어|신안홍어회|흑산도홍어회250g|전남신안홍어|약한맛홍어",
  "origin": "국산(전라남도 신안군)"
 },
 "p087": {
  "image": "https://gi.esmplus.com/hunteruk32/단단상회/네이버EP/p087_ep_1000.jpg",
  "tags": "히카마|멕시코감자|히카마1kg|멕시코히카마|수입히카마|히카마샐러드|히카마5kg|멕시코산히카마"
 },
 "p088": {
  "image": "https://gi.esmplus.com/hunteruk32/%EB%8B%A8%EB%8B%A8%EC%83%81%ED%9A%8C/%EB%86%8D%EC%82%B0%EB%AC%BC%EB%A5%98/KakaoTalk_20260910_102301916_02.jpg",
  "tags": "하동햇밤|하동생밤|하동알밤|하동햇밤1kg|경남하동햇밤|경남하동밤|하동밤700g|제철하동밤|생밤|햇밤",
  "origin": "국산(경상남도 하동군)"
 },
 "p091": {
  "image": "https://gi.esmplus.com/hunteruk32/단단상회/네이버EP/p091_ep_1000.jpg",
  "tags": "급냉흰다리새우|냉동흰다리새우|흰다리새우800g|급냉새우|손질흰다리새우|급냉새우800g|냉동새우|새우800g|흰다리새우|국산급냉새우",
  "origin": "국산"
 },
 "p092": {
  "image": "https://gi.esmplus.com/hunteruk32/%EB%8B%A8%EB%8B%A8%EC%83%81%ED%9A%8C/%EA%B3%BC%EC%9D%BC%EB%A5%98/%EB%82%98%EC%A3%BC-%EB%B0%B0-_-%EC%8D%B8%EB%84%AC.jpg",
  "tags": "신고배|신고배3kg|가정용신고배|가정용배|햇배|제철신고배|신고배5kg|신고배15kg|특상품신고배|배선물",
  "origin": "국산"
 },
 "p094": {
  "image": "https://gi.esmplus.com/hunteruk32/단단상회/네이버EP/p094_ep_1000.jpg",
  "tags": "방울토마토|대추방울토마토|대추방울토마토1kg|대추토마토|방울토마토1kg|제철방울토마토|가정용방울토마토|대추토마토1kg|토마토1kg|과일토마토",
  "origin": "국산"
 },
 "p096": {
  "image": "https://gi.esmplus.com/hunteruk32/단단상회/네이버EP/p096_ep_1000.jpg",
  "tags": "시나노골드사과|노란사과|시나노골드대과|햇사과|황금사과|제철사과|시나노골드|시나노골드1kg|대과사과|노란대과사과",
  "origin": "국산"
 },
 "p098": {
  "image": "https://gi.esmplus.com/hunteruk32/%EB%8B%A8%EB%8B%A8%EC%83%81%ED%9A%8C/%EC%88%98%EC%82%B0%EB%AC%BC%EB%A5%98/KakaoTalk_20211107_153816732.jpg",
  "tags": "구룡포과메기|과메기세트|햇과메기|해풍과메기|구룡포햇과메기|손질과메기|제철과메기|구룡포과메기세트|과메기5미|과메기10쪽"
 },
 "p099": {
  "image": "https://gi.esmplus.com/hunteruk32/단단상회/네이버EP/p099_ep_1000.jpg",
  "tags": "하우스감귤|하우스귤|제주하우스감귤|하우스감귤10kg|귤10kg|감귤10kg|대과감귤|박스감귤|가정용귤10kg|제주감귤",
  "origin": "국산"
 },
 "p100": {
  "image": "https://gi.esmplus.com/hunteruk32/단단상회/네이버EP/p100_ep_1000.jpg",
  "tags": "구운계란|구운란|구운계란30구|군계란|간식계란|캠핑계란|도시락계란|구운달걀|계란30구"
 },
 "p101": {
  "image": "https://gi.esmplus.com/hunteruk32/단단상회/네이버EP/p101_ep_1000.jpg",
  "tags": "아구찜|아귀찜|아귀탕|손질아귀|생물아귀|생아귀|생아구|손질아귀찜|아귀꼬리|겨울아구찜",
  "origin": "국산"
 },
 "p102": {
  "image": "https://gi.esmplus.com/hunteruk32/단단상회/네이버EP/p102_ep_1000.jpg",
  "tags": "세척당근|수입당근|중국산당근|당근3kg|당근|당근2L|주스용당근|세척당근3kg|당근5kg|가정용당근"
 },
 "p103": {
  "image": "https://gi.esmplus.com/hunteruk32/단단상회/네이버EP/p103_ep_1000.jpg",
  "tags": "전어구이|전어|전어세꼬시|전어필렛|손질전어|남해안전어|자연산전어|전어구이용|전어회|구이전어"
 },
 "p104": {
  "image": "https://gi.esmplus.com/hunteruk32/%EB%8B%A8%EB%8B%A8%EC%83%81%ED%9A%8C/%EC%88%98%EC%82%B0%EB%AC%BC%EB%A5%98/p104_thumb_v2_A_1000.jpg",
  "tags": "방어|방어필렛|손질방어|방어300g|제철방어|겨울방어|방어회필렛|필렛방어|생선필렛|방어500g",
  "origin": "국산"
 },
 "p105": {
  "image": "https://gi.esmplus.com/hunteruk32/단단상회/네이버EP/p105_ep_1000.jpg",
  "tags": "구룡포홍게|포항홍게|홍게2kg|제철홍게|홍게대|라면용홍게|홍게찜|겨울별미|포항구룡포홍게|홍게5kg",
  "origin": "국산(경상북도 포항시)"
 },
 "p106": {
  "image": "https://gi.esmplus.com/hunteruk32/단단상회/네이버EP/p106_ep_1000.jpg",
  "tags": "반건조오징어|피데기|원양산오징어|피데기오징어|반건조오징어5미|오징어350g|술안주|구이오징어|마른안주|건어물"
 },
 "p107": {
  "image": "https://gi.esmplus.com/hunteruk32/단단상회/네이버EP/p107_ep_1000.jpg",
  "tags": "과메기야채세트|꽁치과메기|구룡포과메기|포항과메기|과메기세트|과메기5미|과메기10쪽|포항구룡포과메기|과메기홍게|국물용홍게"
 },
 "p108": {
  "image": "https://gi.esmplus.com/hunteruk32/단단상회/네이버EP/p108_ep_1000.jpg",
  "tags": "생무청|정선생무청|생무청3kg|국산생무청|김치용생무청|시래기용무청|무청시래기|무청|김장생무청|무청나물",
  "origin": "국산"
 },
 "p109": {
  "image": "https://gi.esmplus.com/hunteruk32/%EB%8B%A8%EB%8B%A8%EC%83%81%ED%9A%8C/%EC%B6%95%EC%82%B0%EB%AC%BC%EB%A5%98/01_%EC%8D%B8%EB%84%A4%EC%9D%BC.png",
  "tags": "수입삼겹살|삼겹살|삼겹살500g|수입돼지고기|돼지고기삼겹살|구이용삼겹살|삼겹살구이|캠핑삼겹살|돼지삼겹살|삼겹살500g수입"
 },
 "p110": {
  "image": "https://gi.esmplus.com/hunteruk32/%EB%8B%A8%EB%8B%A8%EC%83%81%ED%9A%8C/%EC%B6%95%EC%82%B0%EB%AC%BC%EB%A5%98/01_%EC%8D%B8%EB%84%A4%EC%9D%BC.jpg"
 },
 "p112": {
  "image": "https://gi.esmplus.com/hunteruk32/단단상회/네이버EP/p112_ep_1000.jpg",
  "tags": "한입삼겹살|수입삼겹살|삼겹살300g|수입돼지고기|돼지삼겹살|삼겹살구이|캠핑삼겹살|구이용삼겹살|한입고기|돼지고기삼겹살"
 },
 "p114": {
  "image": "https://gi.esmplus.com/hunteruk32/단단상회/네이버EP/p114_ep_1000.jpg",
  "tags": "생굴|통영굴|생굴무침|통영생굴|생굴제철|생굴횟감|굴무침|생굴회|제철통영굴|통영굴회"
 },
 "p115": {
  "image": "https://gi.esmplus.com/hunteruk32/단단상회/네이버EP/p115_ep_1000.jpg",
  "tags": "벌교새꼬막|새꼬막무침|제철새꼬막|벌교꼬막|새꼬막무침용|제철꼬막|꼬막무침|새꼬막1kg|벌교제철꼬막|새꼬막"
 },
 "p116": {
  "image": "https://gi.esmplus.com/hunteruk32/단단상회/네이버EP/p116_ep_1000.jpg",
  "tags": "하프쉘석화|석화하프쉘|남해안석화|횟감생굴|석화굴회|하프쉘생굴|제철석화|생굴횟감|하프쉘굴회|석화25미"
 },
 "p118": {
  "image": "https://gi.esmplus.com/hunteruk32/단단상회/네이버EP/p118_ep_1000.jpg",
  "tags": "절임배추10kg|강원도절임배추|고랭지절임배추|김장절임배추|강원도고랭지절임배추|김장배추|김장준비|김장재료|고랭지배추|김장예약"
 },
 "p119": {
  "image": "https://gi.esmplus.com/hunteruk32/단단상회/네이버EP/p119_ep_1000.jpg",
  "tags": "절임배추20kg|강원도절임배추|고랭지절임배추|김장절임배추|강원도절임배추20kg|김장배추|고랭지절임배추20kg|배추절임|고랭지배추|김장예약"
 },
 "p120": {
  "image": "https://gi.esmplus.com/hunteruk32/%EB%8B%A8%EB%8B%A8%EC%83%81%ED%9A%8C/%EB%86%8D%EC%82%B0%EB%AC%BC%EB%A5%98/p120_thumb.jpg",
  "tags": "국산고춧가루|태양초고춧가루|매운고춧가루|햇고춧가루|제천고춧가루|김장고춧가루|국산태양초고춧가루|고춧가루500g|보통맛고춧가루|고춧가루",
  "origin": "국산(충북 제천)"
 },
 "p121": {
  "image": "https://gi.esmplus.com/hunteruk32/단단상회/네이버EP/p121_ep_1000.jpg",
  "tags": "설향딸기|딸기|딸기350g|특품딸기|딸기선물|생딸기|제철딸기|겨울딸기|딸기1팩|과일딸기"
 },
 "p122": {
  "image": "https://gi.esmplus.com/hunteruk32/단단상회/네이버EP/p122_ep_1000.jpg",
  "tags": "부사사과|경북사과|가정용부사|가정용사과|경북부사|햇사과|부사사과1kg|중소과사과|제철사과|사과1kg"
 },
 "p123": {
  "image": "https://gi.esmplus.com/hunteruk32/단단상회/네이버EP/p123_ep_1000.jpg",
  "tags": "청송사과|부사사과|청송부사|청송부사사과|청송사과3kg|가정용부사|경북사과|청송가정용사과|햇사과|사과3kg"
 },
 "p124": {
  "image": "https://gi.esmplus.com/hunteruk32/단단상회/네이버EP/p124_ep_1000.jpg",
  "tags": "동해도루묵|생물도루묵|급냉도루묵|제철도루묵|겨울도루묵|도루묵구이|도루묵조림|동해생선|겨울생선|알도루묵"
 },
 "p125": {
  "image": "https://gi.esmplus.com/hunteruk32/단단상회/네이버EP/p125_ep_1000.jpg",
  "tags": "동해백고동|생물백고동|백고동1kg|제철백고동|동해안고동|바다고동|백고동중|동해생물고동|생물고동|제철고동"
 },
 "p127": {
  "image": "https://gi.esmplus.com/hunteruk32/단단상회/네이버EP/p127_ep_1000.jpg",
  "tags": "간편탕|즉석탕|추어탕|닭개장|육개장|소내장탕|삼계탕|우거지갈비탕|즉석국|간편식"
 },
 "p128": {
  "image": "https://www.dandan-shop.co.kr/product-images/p128_thumb_20261112.jpg",
  "tags": "유정란|초란|대특란|난각번호1번유정란|난각1번유정란|유정초란|유정란초란|유정란20구|계란20구|달걀20구"
 },
 "p129": {
  "image": "https://gi.esmplus.com/hunteruk32/단단상회/네이버EP/p129_ep_1000.jpg",
  "tags": "새우젓|새우젓추젓|신안새우젓|추젓|새우젓갈|새우젓500g|김장새우젓|젓갈류|새우젓1kg|젓갈"
 },
 "p130": {
  "image": "https://www.dandan-shop.co.kr/product-images/p130_thumb.jpg",
  "tags": "활쭈꾸미|생물쭈꾸미|쭈꾸미볶음|활주꾸미|생물주꾸미|주꾸미볶음|쭈꾸미손질|쭈꾸미제철|주꾸미샤브샤브|쭈꾸미1kg"
 },
 "p131": {
  "image": "https://gi.esmplus.com/hunteruk32/단단상회/네이버EP/p131_ep_1000.jpg",
  "tags": "새조개|새조개살|새조개샤브샤브|여수새조개|자연산새조개|급냉새조개|손질새조개|새조개150g|새조개샤브|제철새조개"
 },
 "p132": {
  "image": "https://www.dandan-shop.co.kr/product-images/p132_thumb_20261112.jpg",
  "tags": "한돈|수육|김장수육|앞다리살수육|수육용삼겹살|수육용돼지고기|오겹살수육|목살|앞다리살|오겹살"
 },
 "p133": {
  "image": "https://www.dandan-shop.co.kr/product-images/p133_thumb_20261112.jpg",
  "tags": "한돈|삼겹살|한돈삼겹살|벌집삼겹살|오겹살|목살|돈마호크|앞다리살|돼지목살|찌개용돼지고기"
 },
 "p134": {
  "image": "https://gi.esmplus.com/hunteruk32/%EB%8B%A8%EB%8B%A8%EC%83%81%ED%9A%8C/%EA%B3%BC%EC%9D%BC%EB%A5%98/hwanggeumhyang_main_1000_notext.jpg",
  "tags": "제주황금향|황금향|황금향1kg|황금향대과|특품황금향|황금향3kg|겨울과일|제철황금향|제주과일|황금향2kg"
 },
 "p135": {
  "image": "https://gi.esmplus.com/hunteruk32/단단상회/네이버EP/p135_ep_1000.jpg",
  "tags": "제주황금향선물세트|황금향선물세트|황금향선물|과일선물세트|제주황금향|황금향3kg|명절선물|겨울과일선물|제주과일선물|황금향"
 }
};
