# 01 포트폴리오 대시보드

종건(Jonggun Yoon)의 **명함 스타일 포트폴리오**이자, 작업실의 모든 프로젝트를 Firebase Hosting으로 올리는 **배포 기지**입니다.

- 주소: https://jonggun-portfolio-1218.web.app
- 구성: 명함(About / Projects / Contact) → 01 About → 02 Strengths → 03 Projects → 04 Contact
- 디자인: 크림색 코튼지 질감, 이름은 세리프(Cormorant Garamond), 메뉴·본문은 고딕(Figtree + Pretendard), 한글 제목은 Noto Serif KR
- Projects 카드: 온라인 옷장(02), 카메라 시뮬레이터(외부 Vercel), 천체 이벤트 알리미 Look Up(외부 Vercel), 별의 기묘한 모험(03)

## 파일 구성
| 파일 | 설명 |
|---|---|
| `index.html` | 포트폴리오 원본 (작업용) |
| `public/` | Firebase에 실제로 배포되는 폴더 |
| `public/index.html` | 포트폴리오 (원본을 복사) |
| `public/closet-app/` | 02 온라인 옷장을 복사해 넣는 곳 |
| `public/star-comic/` | 03 별의 기묘한 모험을 복사해 넣는 곳 |
| `firebase.json` | Firebase 설정 (배포 폴더 = `public`, HTML/JS/CSS 캐시 안 함) |
| `1218_윤종건.txt` | 제출용 사이트 주소 메모 |
| `_백업/` | 예전 버전 포트폴리오 (GitHub에는 안 올림) |
| `CLAUDE.md` · `WORKLOG.md` | 이 프로젝트 규칙(배포 순서) · 작업 기록 |

> ⚠️ 배포되는 건 `public/` 안의 파일입니다. 고친 뒤에는 복사해야 반영됩니다. 복사·배포 순서는 `CLAUDE.md`에 있습니다.

## 실행 방법
```bash
cd 01_포트폴리오_대시보드

# 배포된 모습 그대로 미리보기
firebase serve --only hosting

# 인터넷에 배포
firebase deploy --only hosting --project jonggun-portfolio-1218
```

## 남은 빈칸
- 카메라 시뮬레이터 카드 기간
- Contact의 GitHub 주소, 블로그·기타 주소
