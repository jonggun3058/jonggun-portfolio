# CLAUDE.md — 01 포트폴리오 대시보드 전용 규칙

공통 규칙은 맨 위 `../CLAUDE.md`를 따릅니다. 여기에는 이 프로젝트에만 해당하는 규칙을 적습니다.

## 이 폴더의 역할
- 포트폴리오 사이트 원본(`index.html`)이자, 모든 프로젝트를 Firebase로 올리는 **배포 기지**입니다.
- 실제로 인터넷에 올라가는 건 `public/` 안의 파일뿐입니다.

## 배포 순서 (사용자가 요청할 때만)
1. 고친 원본을 `public/`에 복사한다.
   - 포트폴리오: `index.html` → `public/index.html`
   - 옷장 앱: `../02_온라인_옷장/`의 `index.html app.js closet3d.js cutout.js guides.js style.css config.js` → `public/closet-app/`
   - 만화: `../03_별의_기묘한_모험/`의 `index.html panel1.jpg panel2.jpg panel3.jpg panel4.jpg` → `public/star-comic/`
   - 숨은그림 찾기: `../04_복셀_숨은그림찾기/`의 `index.html`과 `*.js` 전부 → `public/voxel-room/`
2. 이 폴더에서 배포한다.
   ```bash
   cd 01_포트폴리오_대시보드
   firebase deploy --only hosting --project jonggun-portfolio-1218
   ```
3. 실제 주소에서 바뀐 내용이 보이는지 확인한다. (`curl` 또는 브라우저)
4. GitHub에 커밋·푸시한다.

## 디자인 규칙
- 명함 스타일: 크림색 종이 + 코튼지 결(엠보싱), 이름·JGY는 세리프(Cormorant Garamond), 메뉴·본문은 고딕(Figtree + Pretendard)
- 색감은 사용자가 좋다고 한 현재 값을 유지한다.
- 프로젝트 카드에는 줄거리·결말 같은 스포일러를 쓰지 않는다.

## 백업
- 예전 버전 파일은 `_백업/`에 있다. (GitHub에는 안 올림)
