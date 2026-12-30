# happynian_leader

이나모리 가즈오를 통해 깨달은 것 시리즈의 쇼츠 제작 프로젝트입니다. 세로 1080x1920, 30fps, [Remotion](https://www.remotion.dev/)으로 만듭니다.

## 폴더

| 위치 | 내용 |
|---|---|
| `ep4/` | 4편 「재난은 기꺼이, 행운은 겸허하게」 첫 구성 |
| `ep4-v2/` | 4편 조회수 구성판. 제목이 끝까지 떠 있고, 가장 아픈 장면으로 열고, 제목의 답은 끝에 둔다 |
| `ep4-v3/` | 4편 앞선 판. 책 구절 두 장으로 앞(재난)과 뒤(성공과 칭찬)를 나누고, 자만한 뒤 망한 이야기를 넣음 |
| `ep4-v4/` | 최신판(이름표 "시리즈 2"). 제목의 답을 망한 이야기 뒤로 늦추고, 답이 나오면 바로 새 질문 "그 악플이 선물이 된 이유"를 연다. 두 구절은 오르내리는 그래프로 짝을 맞추고, 검은 돌 그림은 뺐다. 썸네일은 영상 첫 장면의 얼굴 |
| `dk-kkoljji/` | 「대경대 강의 스토리」: 꼴찌 미용사가 고객님께 한 한마디. 공감 → 계기 → 메시지 → 응원 네 단계, 하루씩 뜯는 달력 그림 |
| `dk-bit3/` | 「대경대 강의 스토리」: 빚 3억, 지하 2층에 문 열자 생긴 일. 승강기 그림(`src/lift.jsx`)이 지하 2층으로 내려갔다가 올라온다 |
| `ep4/edl.json` | 컷과 자막(시각은 녹취록 기준 초). `prep/gen.py`가 만든다 |
| `ep4/src/index.jsx`, `deco.jsx` | 화면 틀, 자막, 이름표, 마무리 |
| `ep4/src/art.jsx` | 4편의 그림(댓글, 검은 돌, 기사, 책 구절, 빛) |
| `ep4/src/thumb.jsx`, `thumb.json` | 썸네일 |
| `ep4/prep/` | 컷표, 얼굴 위치, 그림 자료, 받아쓰기 확인용 파이썬 |

## 만들기

`ep4-v4/`(또는 앞선 판의 폴더)에서 실행합니다. 컷을 고칠 때는 `prep/gen.py`를 고친 뒤 `python3 prep/gen.py`를 돌립니다.

```
npm install
npx remotion bundle src/index.jsx --out-dir build
npx remotion render build Leader out/hq.mp4 --codec=h264 --crf=17
npx remotion bundle src/thumb.jsx --out-dir build-thumb
npx remotion still build-thumb T out/thumb.png --props=thumb.json
```

## 저장소에 없는 자료

공개 저장소라서 아래 자료는 넣지 않았습니다. 이 자료가 각 폴더의 `public/`에 있어야 영상이 만들어집니다.

- 강의 원본, 잘라 낸 컷(`clips/`), 목소리(`voice.wav`), 썸네일 장면(`scene.png`)
- 기사와 방송 사진(`a/*.jpg`), 책 표지(`cover.jpg`)
- 제작 메모와 완성 영상

이나모리 가즈오 사진 출처: [Kazuo Inamori 2011 Heritage Day](https://commons.wikimedia.org/wiki/File:Kazuo_Inamori_2011_Heritage_Day_HD2011-71.JPG), Science History Institute, Conrad Erb, CC BY-SA 3.0

글꼴: [Pretendard](https://github.com/orioncactus/pretendard), SIL Open Font License 1.1
