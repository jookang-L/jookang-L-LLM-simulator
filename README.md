# 자연어처리 시뮬레이터

뉴스 제목 1,400개(example.csv)로 자연어처리 8단계를 체험하는 정적 웹페이지입니다. 서버 없이 브라우저에서 모든 계산을 합니다.

## 여는 방법

- **PC에서 바로**: `index.html`을 더블클릭합니다(인터넷 없이도 동작).
- **GitHub Pages**: 이 `simulator` 폴더의 내용을 저장소에 올리고, 저장소 Settings → Pages에서 배포할 브랜치와 폴더를 고릅니다.
  - 무료 계정은 저장소를 공개해야 Pages를 쓸 수 있습니다.
  - 올리기 전에 확인할 것: 에이투지체 폰트의 웹 게시 허용 여부, 뉴스 제목 데이터의 이용 조건.

단계는 0단계(자연어처리란?)부터 8단계(정리)까지 9개이고, 주소 끝의 `#3`처럼 번호로 바로 갈 수 있습니다. 파일을 고친 뒤에는 `index.html`의 `?v=2` 숫자를 올려 브라우저가 새 파일을 읽게 합니다.

## 폴더 구성

- `index.html`, `css/`, `js/` : 화면 (단계별 `js/s1.js` ~ `js/s8.js`)
- `data/` : 미리 계산한 데이터와 분류 모델 (`tools/build_data.py`로 생성)
- `vendor/kiwi/` : 브라우저판 Kiwi(kiwi-nlp 0.24.1)와 모델 파일(약 115MB). 2단계에서 미리 분석하지 않은 문장을 자를 때만 불러옴. 자세한 내용은 그 폴더의 README.md
- `js/kiwi-worker.js` : 브라우저판 Kiwi를 화면과 따로 돌리는 작업자. 파일로 직접 열면(file://) 동작하지 않음
- `fonts/` : 에이투지체 4·5·7·9 굵기

## 데이터 다시 만들기

pandas, scikit-learn, kiwipiepy가 설치된 Python에서:

```
python -I -X utf8 tools/build_data.py ../example.csv data
```

수업 노트북(example_NLP_공동실습.ipynb)과 같은 전처리·분할(test_size=0.2, random_state=42, 층화)·모델(TF-IDF + LogisticRegression(max_iter=1000, random_state=42))을 씁니다. 만든 환경: scikit-learn 1.9.1, kiwipiepy 0.24.1. 화면의 모델 예측은 scikit-learn 예측과 평가 제목 280개 모두 일치하도록 확인했습니다(정확도 171/280).

6단계 교사용 펼침의 "20번 반복(5묶음 × 4회) 61.3% → 69.2%"는 `tools/cv_check.py`로 다시 계산할 수 있습니다(`python -I -X utf8 tools/cv_check.py ../example.csv`).

## 설명용 값

7단계(트랜스포머)의 작은 조각 사전 맞추기, 임베딩 지도, 어텐션 비율은 실제 모델을 돌린 값이 아니라 설명용으로 정한 값이며 화면에 그렇게 표시합니다.
