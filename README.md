# 1218 — 프로젝트 설명서

## 이 폴더는 무엇인가요?
종건의 **개인 포트폴리오 웹페이지**와, 거기에 연결된 실습 프로젝트 **온라인 옷장 앱**이 들어 있습니다. 둘 다 Firebase Hosting으로 배포합니다.

- 포트폴리오: https://jonggun-portfolio-1218.web.app
  - HTML 한 장 + Tailwind CSS(CDN) + 구글 폰트/Pretendard
  - 구성: 히어로 → 01 소개 → 02 강점 → 03 프로젝트 → 04 연락처
- 온라인 옷장(My Wardrobe): https://jonggun-portfolio-1218.web.app/closet-app/
  - 옷을 윤곽선 가이드에 맞춰 찍으면 배경을 지워 저장하고, 3D 옷걸이 레일에서 넘겨 봄
  - Three.js(3D), RMBG-1.4(배경 제거, 브라우저에서 실행), 구글 시트 + Apps Script(저장)
  - 자세한 기획: `closet-app/PLAN.md`

## 파일 구성
| 파일 | 설명 |
|---|---|
| `index.html` | 포트폴리오 메인 페이지 (작업용 원본) |
| `index.old.html` | 이전 버전 백업 |
| `closet-app/` | 옷장 앱 작업용 원본 |
| `closet-app/index.html`, `style.css` | 화면 구조와 디자인 |
| `closet-app/app.js` | 화면 흐름 (옷장 보기, 등록, 저장·삭제) |
| `closet-app/closet3d.js` | 3D 옷걸이 레일 |
| `closet-app/cutout.js` | 배경 제거(RMBG-1.4) + 다듬기 |
| `closet-app/guides.js` | 옷 종류별 촬영 윤곽선 |
| `closet-app/config.js` | Apps Script 웹 앱 주소 (아는 사람은 저장·삭제 가능) |
| `closet-app/gas/Code.gs` | 구글 시트 저장용 Apps Script 코드 (배포 안 됨, Apps Script에 붙여넣는 용도) |
| `closet-app/compare.html` | 배경 제거 모델 비교 페이지 (개발용, 배포 안 됨) |
| `closet-app/PLAN.md` | 옷장 앱 기획서 |
| `public/` | Firebase에 실제로 배포되는 폴더 |
| `firebase.json` | Firebase 설정 (배포 폴더 = `public`, HTML/JS/CSS 캐시 안 함) |
| `CLAUDE.md` | AI(Claude) 작업 규칙서 |
| `README.md` | 프로젝트 설명서 (이 파일) |
| `WORKLOG.md` | 작업 일지 |

> ⚠️ 배포되는 건 `public/` 안의 파일입니다. 고친 뒤에는 복사해야 반영됩니다.
> - 포트폴리오: `index.html` → `public/index.html`
> - 옷장 앱: `closet-app/`의 `index.html app.js closet3d.js cutout.js guides.js style.css config.js` → `public/closet-app/`

## 실행 방법
```bash
# 옷장 앱 미리보기 (카메라는 localhost에서만 열림)
cd closet-app && python3 -m http.server 8765   # → http://localhost:8765

# 배포된 모습 그대로 미리보기
firebase serve --only hosting

# 인터넷에 배포
firebase deploy --only hosting --project jonggun-portfolio-1218
```

## 남은 빈칸
- 포트폴리오: 카메라 시뮬레이터 카드 기간, GitHub 주소, 블로그·기타 주소
- 옷장 앱: Outfit 탭("Coming soon"), 옷 이름 저장은 Apps Script 새 버전 배포 후 동작

## 처음 보는 분께
1. 이 파일로 개요를 파악한다.
2. `WORKLOG.md` 맨 위의 "현재 상태"를 읽는다.
3. AI와 작업한다면 `CLAUDE.md` 규칙을 확인한다.
