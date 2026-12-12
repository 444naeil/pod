# 꼬투리 자료판 — 관리용 폴더

사이트에 쓰이는 파일은 `sheet/index.html` 하나뿐이고, 이 `dev/` 폴더는 고치는 사람을 위한 자료입니다.

| 파일 | 내용 |
|---|---|
| `STRUCTURE.md` | 코드 구조 · 데이터 모양 · 저장소 · 함께 편집 동작 원리 |
| `progress.md` | 고친 내역과 실패했던 원인 기록(날짜 · 무엇이 · 왜 · 어떻게) |
| `tests/` | 실제 브라우저로 돌리는 자동 테스트 |

## 테스트 돌리기

필요한 것: Node.js 18 이상, Playwright(`npm i -D playwright` 후 `npx playwright install chromium`).

```bash
cd sheet/dev/tests
node run.js              # 전체 (함께 편집 실연결 테스트는 인터넷 필요, 약 15분)
node run.js --offline    # 인터넷 필요한 것 빼고
node run.js scenario     # 이름에 scenario 가 들어간 것만
```

- 각 테스트는 `index.html` 에 테스트용 훅(`window.__T`)을 넣은 사본을 `tests/.out/test.html` 로 만들어 엽니다(원본은 안 건드림). 스크린샷·다운로드도 `.out/` 에 생기고 git에는 안 올라갑니다.
- 다른 위치의 index.html 을 시험하려면 `CS_SRC=/경로/index.html node run.js`.
- 실패하면 전체 출력이 `tests/.out/last-fail.log` 에 남습니다.

### 주요 테스트

| 파일 | 확인하는 것 |
|---|---|
| `scenario-coedit.js` | **세 사람(PC 2 + 휴대폰 1)이 처음부터 끝까지 자료 하나를 같이 만듦** — 방 만들기, 링크/코드 참여, 동시 입력, 그림 올리기, 관계·배치, 같은 칸·같은 인물 동시 수정, 되돌리기, 방장 나갔다 오기, 휴대폰 화면 꺼짐, 인물 추가·삭제, 텍스트 복사·이미지 저장·파일 저장, 콘솔 에러 0 |
| `render-pure.js` | 화면을 그리기만 해서는 데이터가 바뀌지 않는지(바뀌면 함께 편집이 상대 수정을 덮어씀) |
| `regression/selfcheck.js` | 내 자료 · 인물 보관함 · 이전 기록 · 백업 · 귀/손 · 키 비교 · 라인업 · 인물 수 · 휴대폰 폭 (23항목) |
| `regression/p2*.js`, `cotest.js` | 함께 편집 세부(연결 끊김·재연결·입력 중 갱신·이미지 전달) |
| `regression/rpane.js` | 자료 구성 패널 접기(화면 폭별 기본값·기억·배율 이득), 다크 배경 제목 테두리 |
| `regression/gallery.js` | 시작 양식 갤러리: 미리보기가 지금 자료를 안 바꾸는지, 양식별 인원·칸·숨김, 휴대폰에서 시작 버튼 보임 |
| `regression/nyan.js` | 타임라인·대사 블록, 기울임, 숫자 ↑/↓, 새로 바뀐 점, 파일 자동 저장 메뉴 |
| `regression/` 나머지 | 기능별 회귀 테스트(이름은 작업 당시 약칭). 출력에 FAIL·에러가 없으면 통과 |

## 고치고 올리는 순서

1. `sheet/index.html` 수정
2. `node sheet/dev/tests/run.js` 로 확인 (최소 `--offline`)
3. `progress.md` 에 한 줄 기록
4. 커밋 후 `git pull --rebase` → `git push` (같은 저장소의 다른 폴더는 건드리지 않기)
