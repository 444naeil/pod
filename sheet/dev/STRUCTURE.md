# 꼬투리 자료판 — 코드 구조 안내

앱은 `sheet/index.html` **한 파일**입니다(약 2,900줄, CSS·HTML·JS 포함). 빌드 과정은 없고, 고친 파일을 그대로 올리면 GitHub Pages에 반영됩니다.

줄 번호는 자주 바뀌므로, 아래 **찾을 말**(코드 안 주석 첫머리)로 검색해서 찾으세요.

## 1. 큰 덩어리

| 부분 | 찾을 말 | 내용 |
|---|---|---|
| CSS | `<style>` | 전체 스타일. 자료판 본체는 `.sh …` 아래. 이미지 저장(html2canvas) 때문에 자료판 안에서는 `color-mix`, CSS `zoom` 금지 |
| HTML 뼈대 | `<div id="app">` | 툴바·메뉴·탭(`#tabs`)·오른쪽 패널(`#pbody`)·가운데 무대(`#stage`)·각종 창(`.modal`) |
| 데이터 모델 | `/* model */` | `newChar()`, `newDoc()` — 새 자료/인물의 기본 모양 |
| 그림 | `/* images */` | 그림은 `IM[id] = {src(dataURL), w, h, alpha}` 에 따로 두고 자료에는 id만 씀. 올릴 때 최대 3200px |
| 불러온 자료 정리 | `keep every field to the shape` | `sanitize(D)` — 어떤 데이터가 와도 그릴 수 있는 모양으로 맞춤. **같은 데이터를 두 번 넣어도 결과가 같아야 함** |
| 저장·되돌리기 | `/* history & storage */` | `snap()`, `commit()`(되돌리기 기록+저장 예약), `undo/redo`, `saveNow()` |
| 여러 자료 | `several sheets` | IndexedDB 키 구성(아래 3장) |
| 내 자료 카드 | `/* slots: every sheet` | 썸네일 `makeThumb`, 이전 기록 `verSnap`, 인물 보관함 `chr*`, 전체 백업 `bkOut/bkIn` |
| 자료판 그리기 | `/* sheet */` 부터 | `buildSheet()` 가 HTML 문자열을 만들고 `renderPreview()` 가 무대에 넣음. 그 뒤 `layoutFix` 단계들이 크기를 맞춤 |
| 패널 | `/* panel */` | `renderPanel()`, `charPanel(i)` 등 오른쪽 입력 화면 |
| 동작 | `/* actions */` | `act(a, el)` 한 곳에서 모든 버튼 처리. `case` 끝이 `break` 면 다시 그리고 `commit()` |
| 자료 위 직접 입력 | `/* in-place editing */` | `.ce[data-p]` 글자를 클릭해 바로 고침 |
| 파일 입출력 | `/* files in / out */` | 이미지 편집 창, 이미지 저장 `capture()`(html2canvas), 파일 저장/불러오기 |
| 단축키 | `/* drag & drop, keys, resize */` | |
| 함께 편집 | `/* co-editing:` | 아래 4장 |
| 시작 | `async function start()` | 파일 맨 끝. 어느 자료를 열지 정하고 `coBoot()` 로 방 재참여 |

## 2. 데이터(S)

- `S` 하나가 지금 자료 전체입니다. 모든 값은 **경로 문자열**로 읽고 씀: `getP('chars.0.name')`, `setP(path, v)`. 입력칸은 `data-p="경로"` 를 달면 자동으로 연결됩니다.
- 주요 필드: `title`, `kw`, `style`, `layout`, `story`, `note`, `credit`, `rels`(관계 화살표), `lineup`, `stickers`, `hide`(숨긴 부분), `rz`(사용자가 끌어 바꾼 크기), `ex`(저장 설정 — 함께 편집에서도 각자 따로), `chars[]`.
- 인물: `name`, `label`, `theme`, `stats[{k,v}]`, `tags`, `colors[]`, `images[]`(칸: `{id,img,role,fit,…}`), `blocks[]`, `acc`(귀·손 장신구), `body`, `faces`, `outfits`.
- **그리기 함수는 S를 바꾸면 안 됩니다.** 기본값이 필요하면 `sanitize` 에서 채우세요. (그리다가 S가 바뀌면 함께 편집이 그걸 "내가 고친 것"으로 보고 상대 수정을 덮어씁니다 — `tests/render-pure.js` 가 검사)

## 3. 브라우저 저장소 (IndexedDB `commission-sheet` / `kv`)

| 키 | 내용 |
|---|---|
| `doc:<id>` | `{S, IM, FONTS}` 자료 본문 |
| `meta:<id>` | `{id,t(제목),n,u(수정시각),pin,th(썸네일),memo}` 카드용 |
| `ver:<id>` | 이전 기록 최대 10개(20분 간격) · 그림은 `vim:<id>` |
| `chr:<id>` | 인물 보관함 |
| `tpl` | 내 양식 |
| `pre-room` | 함께 편집 들어가기 직전 자료(되돌리기용) |

localStorage: `cs-room`(`{c:방코드, d:자료id}` — 그 자료에서만 새로고침 때 재참여), `cs-sent-<방>`·`cs-nv-<방>`(보낸 상태), `cs-theme`, `cs-bk`(마지막 백업 시각). 탭끼리는 BroadcastChannel `cs-docs` 로 알림.

## 4. 함께 편집

- **연결**: GitHub Pages에서는 서버 없이 PeerJS로 브라우저끼리 직접 연결(`p2Adapt`). 먼저 들어온 사람이 중계(host)를 맡고, 나가면 남은 사람이 이어받습니다. Claude 안에서 열면 Claude 저장소(`claude.use('db')`), `FB_CFG` 를 채우면 Firebase를 씁니다. 세 경우 모두 같은 `CO.db` 모양(문서 set/delete, onSnapshot)으로 감쌉니다.
- **나누는 단위**: 자료를 `base`(인물 빼고 전부) + 인물마다 `c0, c1 …` 조각으로 나눠 바뀐 조각만 보냅니다(`coParts`, `coPush`).
- **받을 때**(`coOnSnap`):
  1. 방금 입력한 것을 먼저 `commit()` (안 하면 받은 내용에 묻혀 영영 안 보내짐)
  2. 인물 수는 버전(`nv`, 같으면 `nb`)이 더 새로운 쪽을 따름 — 추가·삭제가 늦게 온 옛 메시지에 되돌려지지 않게
  3. 내가 안 고친 조각은 그대로 받고, 나도 고친 조각은 **칸(필드) 단위로 합침**(`coMerge`): 마지막으로 맞췄던 상태(`CO.ag`)와 비교해 내가 안 건드린 칸은 상대 것으로
  4. `sanitize` 가 채운 기본값은 "고친 것"으로 치지 않음
- **화면**: 입력칸에 커서가 있어도 자료판과 다른 칸은 바로 갱신, 치고 있는 칸만 그대로(`coLive`). 화면 복귀·인터넷 재연결 때 바로 최신 상태 요청(`wake`).
- **참여하면** 지금 열린 자료를 덮지 않고 내 자료에 새 자료로 들어감(`coNewSlot`).
- 같은 칸을 동시에 고치면 나중 것이 남습니다(의도된 동작).

## 5. 고칠 때 지키면 좋은 것

- 새 동작은 `act()` 에 `case` 로 추가하고 버튼에 `data-act` 를 답니다.
- 새 필드는 `newChar/newDoc` 기본값 + `sanitize` 정리를 같이 추가합니다. 예전 자료를 위한 변환도 `sanitize` 에서(예: `hide.eh` → `ear`+`hand`).
- 자료판 모양을 바꾸면 이미지 저장 결과도 확인하세요(`tests/regression/artx.js`, `exs.js`).
- 고친 뒤 `node tests/run.js` 로 전체 테스트. 고친 내용과 실패했던 것은 `progress.md` 에 한 줄씩.
