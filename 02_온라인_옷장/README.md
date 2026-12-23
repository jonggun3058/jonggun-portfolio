# 02 온라인 옷장 (My Wardrobe)

옷은 쌓이는데 뭐가 있는지 몰라 새 옷만 사게 되는 불편함을 해결하는 실습 앱입니다.
윤곽선 가이드에 맞춰 옷을 찍으면 배경을 지워 저장하고, 3D 옷걸이 레일에서 내 옷장을 넘겨 봅니다.

- 주소: https://jonggun-portfolio-1218.web.app/closet-app/
- 기술: Three.js(3D), RMBG-1.4(배경 제거, Transformers.js로 브라우저에서 실행), 구글 시트 + Apps Script(저장)
- 기획서: `PLAN.md`

## 파일 구성
| 파일 | 설명 |
|---|---|
| `index.html`, `style.css` | 화면 구조와 디자인 (폰·PC 유동형) |
| `app.js` | 화면 흐름 (옷장 보기, 분류 탭·검색, 등록, 저장·삭제) |
| `closet3d.js` | 3D 옷걸이 레일 |
| `cutout.js` | 배경 제거(RMBG-1.4) + 다듬기 |
| `guides.js` | 옷 종류별 촬영 윤곽선 |
| `config.js` | Apps Script 웹 앱 주소 (아는 사람은 저장·삭제 가능) |
| `gas/Code.gs` | 구글 시트 저장용 Apps Script 코드 (Apps Script에 붙여넣는 용도, 배포 안 됨) |
| `compare.html` | 배경 제거 모델 비교 페이지 (개발용, 배포 안 됨) |
| `PLAN.md` | 기획서 |

## 남은 빈칸
- Outfit 탭 ("Coming soon")
- 폰 카메라 실제 촬영 테스트
- 소매와 몸통 사이 닫힌 틈에 남는 배경
