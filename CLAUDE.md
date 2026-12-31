# 상품 이미지·상세 관리

썸네일과 상세 이미지는 코드에 넣지 않는다. 마스터 구글 시트 `시트1`이 정하고, 파일은 ESM PLUS에 올린다.

## 기본 규칙

- 썸네일은 `H`열(`image`), 상세 이미지는 `J`열(`detail_image`)이다.
- 둘 다 `https://gi.esmplus.com/hunteruk32/...` 에 업로드한 뒤 시트에 URL을 적는다.
- `lib/productDetailExtras.js`에 `image` 또는 정지 이미지만 있는 `blocks`로 시트를 덮어쓰지 않는다.
- 새 상품 사진을 `public/product-images/`에 커밋하지 않는다.

`blocks`가 없는 상품은 상세페이지가 시트의 `detail_image`를 그대로 보여 준다. `productDetailExtras`에 `notice`, `steps`, `info`만 있어도 그 이미지·안내·조리순서·상품정보고시는 같이 나온다.

## 예외 — 영상이 끼는 상품

ESM PLUS는 `.mp4`를 호스팅하지 않는다. 아래 상품만 `lib/productDetailExtras.js`의 `blocks`에 영상과 이미지를 섞어 둔다. 영상 순서와 사이 이미지, 그리고 `intro`·`notice`·`multiSelect`·`infoGroups`·`info` 같은 메타데이터는 그대로 유지한다.

- `p114` 통영 생굴
- `p121` GAP 설향딸기
- `p127` 간편탕류 골라잡기
- `p145` 솥뚜껑 닭볶음탕

이 상품의 썸네일(`H`열)은 예외 없이 마스터 시트가 정한다. `image` 필드로 덮어쓰지 않는다.

`lib/sheet.js`는 `productDetailExtras`에 `image`가 있으면 시트 썸네일보다 그 값을 먼저 쓴다. 그 필드는 비워 둔다. `p169`·`p172`만, 시트 `H`열이 2026-12-22 썸네일로 바뀌기 전까지 예외다.

## 2026-12-18에 옮긴 이미지

썸네일 15개와 상세 이미지 6개를 ESM PLUS와 마스터 시트로 옮겼다.

- 썸네일 (`H`열): `p007`, `p036`, `p081`, `p100`, `p121`, `p122`, `p123`, `p127`, `p128`, `p129`, `p130`, `p131`, `p132`, `p133`, `p144`
- 상세 이미지 (`J`열): `p024`, `p037`, `p083`, `p104`, `p115`, `p149`
- `p024`는 상세 18장을 세로로 이은 `p024_detail_20261218.jpg`를 `J`열에 두고, `featured`·`notice`·`steps`·`info`는 `productDetailExtras`에 남겼다.
- `p121`, `p127`은 썸네일 override만 지우고, `.mp4`가 들어 있는 `blocks`는 남겼다.
- `p115`는 2026-12-20에 main이 상세를 `1KG 85미 내외` 안내로 고쳤다(`public/product-images/p115/detail_20261220b.jpg`). 시트 `J`열은 아직 `p115_detail_20261218.jpg`라서, 새 이미지를 ESM PLUS에 올리고 `J`열을 바꾸기 전까지 `blocks`를 유지한다. 시트가 새 이미지를 가리키면 그 `blocks`를 지운다.
- `p169`는 2026-12-22에 main이 상세 최종본을 적용했다(`public/product-images/p169/detail_20261222a.jpg`). 시트 `J`열은 아직 `dandan_galchi_detail_v4_20261217.jpg`라서, 새 이미지를 ESM PLUS에 올리고 `J`열을 바꾸기 전까지 `blocks`를 유지한다. 시트가 새 이미지를 가리키면 그 `blocks`를 지운다.
- `p172`는 2026-12-22에 main이 상세 최종 시안을 적용했다(`public/product-images/p172/detail_20261222b.jpg`). 시트 `J`열은 아직 `dandan_p172_mu_detail_20261221.jpg`라서, 새 이미지를 ESM PLUS에 올리고 `J`열을 바꾸기 전까지 `blocks`를 유지한다. 시트가 새 이미지를 가리키면 그 `blocks`를 지운다.
- `p149`는 2026-12-22에 main이 상세 v2를 적용했다(`public/product-images/p149/detail_20261222a.jpg`). 시트 `J`열은 아직 `p149_detail_20261218.jpg`라서, 새 이미지를 ESM PLUS에 올리고 `J`열을 바꾸기 전까지 `blocks`를 유지한다.
- `p169`·`p172` 썸네일도 2026-12-22에 main이 바꿨다(`thumb_20261222c.jpg`). 시트 `H`열은 아직 이전 ESM 썸네일이라서, 새 썸네일을 ESM PLUS에 올리고 `H`열을 바꾸기 전까지 `image`를 유지한다.
