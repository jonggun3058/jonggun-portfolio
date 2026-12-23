# INDEX — 작업실 지도

## 맨 위 폴더
| 파일·폴더 | 내용 |
|---|---|
| `CLAUDE.md` | 공통 규칙 원본 (말투·작업 원칙·금지 사항) |
| `AGENTS.md` · `GEMINI.md` | Codex·Gemini용 — `CLAUDE.md`를 먼저 읽게 연결만 |
| `INDEX.md` | 이 파일 |
| `참고/` | 여러 프로젝트가 같이 쓰는 자료 — `나에대해.md`, `도구메뉴.md`, `환경.md` |
| `.claude/skills/` | 스킬 3개: `deploy-check`(배포 전 점검), `기획-인터뷰`, `마무리`(기록 정리) |

## 프로젝트
| 번호 | 폴더 | 내용 | 주소 |
|---|---|---|---|
| 01 | `01_포트폴리오_대시보드/` | 명함 스타일 포트폴리오. 모든 프로젝트를 모아 보여 주는 곳이자 **배포 기지** | https://jonggun-portfolio-1218.web.app |
| 02 | `02_온라인_옷장/` | 옷 사진을 찍어 배경을 지우고 3D 옷걸이 레일에서 보는 앱 | https://jonggun-portfolio-1218.web.app/closet-app/ |
| 03 | `03_별의_기묘한_모험/` | 4컷 만화 페이지 | https://jonggun-portfolio-1218.web.app/star-comic/ |
| 04 | `04_복셀_숨은그림찾기/` | 복셀 방 3개(온실·잡화점·다락방)를 돌려보며 물건을 찾는 숨은그림 찾기 (스테이지 추가 제작 중) | https://jonggun-portfolio-1218.web.app/voxel-room/ |
| — | (외부) 카메라 시뮬레이터 | 이 작업실 밖에 있음, 포트폴리오에 카드만 연결 | https://camera-simulator-one.vercel.app/ |
| — | (외부) 천체 이벤트 알리미 Look Up | 이 작업실 밖에 있음, 포트폴리오에 카드만 연결 | https://look-up-black.vercel.app/ |

## 배포 흐름 (Firebase 하나로 전부 배포)
```
02_온라인_옷장/        ─복사→  01_포트폴리오_대시보드/public/closet-app/
03_별의_기묘한_모험/   ─복사→  01_포트폴리오_대시보드/public/star-comic/
04_복셀_숨은그림찾기/  ─복사→  01_포트폴리오_대시보드/public/voxel-room/
01_포트폴리오_대시보드/index.html ─복사→ 01_포트폴리오_대시보드/public/index.html
→ 01_포트폴리오_대시보드 폴더에서 firebase deploy
```
자세한 명령은 `01_포트폴리오_대시보드/CLAUDE.md`에 있습니다.

## 기록
- 프로젝트별 작업 기록: 각 폴더의 `WORKLOG.md`
- 2026-12-22까지의 전체 기록(옷장 앱·만화 포함): `01_포트폴리오_대시보드/WORKLOG.md`
- GitHub: https://github.com/jonggun3058/jonggun-portfolio
