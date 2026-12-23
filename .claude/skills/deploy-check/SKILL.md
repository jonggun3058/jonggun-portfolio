---
name: deploy-check
description: Firebase 배포 전 점검. "배포 전 확인", "deploy-check", "배포해도 돼?" 같은 요청에 사용. 01_포트폴리오_대시보드의 원본과 public/ 동기화(02 옷장·03 만화 포함), firebase.json 설정, 비어 있는 todo 항목, 깨진 링크를 확인하고 결과를 쉬운 한국어로 보고한다.
---

# deploy-check — 배포 전 점검

배포(`firebase deploy`)는 **절대 자동으로 실행하지 않는다.** 점검 결과만 보고하고, 배포는 사용자가 따로 요청할 때만 한다.

## 먼저
한 줄로 계획을 알린다: "배포 전 점검을 시작합니다 (파일 동기화 → 설정 → 빈칸 → 링크)."

## 점검 순서

1. **파일 동기화**
   - 배포 기지는 `01_포트폴리오_대시보드/`다. 아래 원본과 배포본을 `diff`로 비교한다.
     - `01_포트폴리오_대시보드/index.html` ↔ `01_포트폴리오_대시보드/public/index.html`
     - `02_온라인_옷장/`의 `index.html app.js closet3d.js cutout.js guides.js style.css config.js` ↔ `public/closet-app/`
     - `03_별의_기묘한_모험/`의 `index.html panel1~4.jpg` ↔ `public/star-comic/`
     - `04_복셀_숨은그림찾기/`의 `index.html *.js` ↔ `public/voxel-room/`
   - 다르면 어느 쪽이 더 최신인지(수정 시간) 알려주고, 복사 여부는 사용자에게 묻는다.
   - Google Drive 폴더라 읽기가 시간 초과되면 한 번 더 시도하고, 계속 실패하면 Drive 연결 문제라고 알린다.

2. **Firebase 설정**
   - `01_포트폴리오_대시보드/firebase.json`의 `hosting.public`이 `public`인지, `public/index.html`이 존재하는지 확인한다.

3. **비어 있는 항목**
   - `01_포트폴리오_대시보드/public/index.html`에서 `class="todo"`(점선 빈칸 표시)와 "미정" 글자를 찾아 개수와 위치(섹션)를 나열한다.

4. **링크 확인**
   - `href="#"` 로 비어 있는 링크를 찾는다.
   - `mailto:`, 외부 URL이 올바른 형식인지 본다.

5. **기본 확인**
   - `<title>`이 있는지, `lang="ko"`인지, 이미지·스크립트 경로가 깨지지 않았는지 본다.

## 보고 형식
```
배포 점검 결과
✅ 통과: ...
⚠️ 확인 필요: ...
❌ 문제: ...
→ 결론: 배포해도 됨 / 고친 뒤 배포 권장
```
- 문제가 있으면 무엇을 어떻게 고치면 되는지 한 줄씩 제안한다.
- 점검이 끝나면 `01_포트폴리오_대시보드/WORKLOG.md`의 "현재 상태"에 점검 결과를 한 줄 남길지 묻는다.
