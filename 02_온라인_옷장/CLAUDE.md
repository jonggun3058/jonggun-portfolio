# CLAUDE.md — 02 온라인 옷장 전용 규칙

공통 규칙은 맨 위 `../CLAUDE.md`를 따릅니다.

## 이 앱만의 규칙
- 화면 글자는 영어(UI "My Wardrobe"), 설명·기록은 한국어.
- 저장은 구글 시트 + Apps Script. `gas/Code.gs`를 고치면 Apps Script 편집기에 붙여넣고 **배포 관리 → 수정 → 새 버전**으로 다시 배포해야 반영된다. 웹 앱 주소(`config.js`)는 그대로 유지된다.
- 배경 제거 모델은 RMBG-1.4 (브라우저에서 실행, 첫 실행 때 모델 다운로드).
- 카메라는 `localhost` 또는 https 주소에서만 열린다.

## 미리보기
```bash
cd 02_온라인_옷장 && python3 -m http.server 8765   # → http://localhost:8765
```
- `.js`·`.css`가 캐시돼 예전 버전이 보이면 강력 새로고침(⌘+Shift+R).

## 배포
- 이 폴더에서 직접 배포하지 않는다. `../01_포트폴리오_대시보드/CLAUDE.md`의 배포 순서대로 `public/closet-app/`에 복사한 뒤 배포한다.
- `compare.html`, `PLAN.md`, `gas/`는 배포하지 않는다.
