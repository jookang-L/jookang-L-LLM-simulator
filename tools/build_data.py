"""시뮬레이터용 데이터 파일(data/*.js)을 만드는 스크립트.

사용법: python -I -X utf8 build_data.py <example.csv> <simulator/data 폴더>
필요 패키지: pandas, scikit-learn, kiwipiepy
노트북(example_NLP_공동실습.ipynb)과 같은 전처리·분할·모델 설정을 사용한다.
"""
import sys, re, json
from collections import Counter
import numpy as np
import pandas as pd
from kiwipiepy import Kiwi
import kiwipiepy, sklearn
from sklearn.model_selection import train_test_split
from sklearn.feature_extraction.text import TfidfVectorizer, CountVectorizer
from sklearn.linear_model import LogisticRegression

CSV, OUT = sys.argv[1], sys.argv[2]
SEED = 42
df = pd.read_csv(CSV, encoding='utf-8-sig')
kiwi = Kiwi()


def clean_text(text):
    text = str(text).lower()
    return re.sub(r'[^가-힣a-z0-9]+', ' ', text).strip()


def tokenize(text):
    return clean_text(text).split()


def base(tag):
    return tag.split('-')[0]


B_TAGS = {'NNG', 'NNP', 'VV', 'VA', 'XR', 'SL', 'SN', 'MAG', 'XPN'}
JAMO = re.compile('[ᄀ-ᇿ㄰-㆏]')

X_train, X_test, y_train, y_test = train_test_split(
    df['title'], df['topic'], test_size=0.2, random_state=SEED, stratify=df['topic'])
train_idx, test_idx = set(X_train.index), set(X_test.index)

# Kiwi 분석(정리한 글 기준)
kiwi_tok = {i: [(t.form, base(t.tag)) for t in kiwi.tokenize(clean_text(df.loc[i, 'title']))] for i in df.index}
tokenize_b = lambda i: [f for f, t in kiwi_tok[i] if t in B_TAGS]

# 방법 A 모델 (노트북 기본)
vec = TfidfVectorizer(analyzer=tokenize)
Xtr = vec.fit_transform(X_train)
Xte = vec.transform(X_test)
model = LogisticRegression(max_iter=1000, random_state=SEED).fit(Xtr, y_train)
classes = list(model.classes_)
predA = model.predict(Xte)
accA = float((predA == y_test.to_numpy()).mean())
train_acc = float((model.predict(Xtr) == y_train.to_numpy()).mean())
inv = [None] * len(vec.vocabulary_)
for w, j in vec.vocabulary_.items():
    inv[j] = w

# 반올림한 계수로도 예측이 같은지 확인 (시뮬레이터는 이 값으로 계산)
coef_r = np.round(model.coef_, 4)
icpt_r = np.round(model.intercept_, 4)
z = Xte @ coef_r.T + icpt_r
pred_r = np.array(classes)[np.asarray(z).argmax(axis=1)]
assert (pred_r == predA).all(), '반올림 계수로 예측이 달라짐'

bow = CountVectorizer(analyzer=tokenize)
Btr = bow.fit_transform(X_train)
bow_model = LogisticRegression(max_iter=1000, random_state=SEED).fit(Btr, y_train)
accBow = float((bow_model.predict(bow.transform(X_test)) == y_test.to_numpy()).mean())
baseline = float((y_test.to_numpy() == y_train.mode()[0]).mean())

# 칸별 든 학습 제목 수와 주제 분포 (4단계 조회기)
C = CountVectorizer(analyzer=tokenize, vocabulary=vec.vocabulary_).fit_transform(X_train)
dfreq = np.asarray((C > 0).sum(axis=0)).ravel()
topic_counts = np.zeros((len(inv), 7), dtype=int)
ytr = y_train.to_numpy()
for r, lab in enumerate(ytr):
    row = C.getrow(r)
    for j in row.indices:
        topic_counts[j, classes.index(lab)] += 1

# 방법 B 모델 (Kiwi 이름·동작상태·꾸밈부정 조각)
vecB = TfidfVectorizer(analyzer=lambda i: tokenize_b(i))
XtrB = vecB.fit_transform(list(X_train.index))
XteB = vecB.transform(list(X_test.index))
modelB = LogisticRegression(max_iter=1000, random_state=SEED).fit(XtrB, y_train)
predB = modelB.predict(XteB)
accB = float((predB == y_test.to_numpy()).mean())
nA = sum(len(tokenize(t)) for t in X_test)
kA = sum(1 for t in X_test for w in tokenize(t) if w in vec.vocabulary_)
nB = sum(len(tokenize_b(i)) for i in X_test.index)
kB = sum(1 for i in X_test.index for w in tokenize_b(i) if w in vecB.vocabulary_)
zeroB = sum(1 for i in X_test.index if not any(w in vecB.vocabulary_ for w in tokenize_b(i)))

# 7단계 작은 조각 사전 (학습 제목의 Kiwi 형태)
sub_vocab = sorted({f for i in train_idx for f, t in kiwi_tok[i] if not JAMO.search(f)})

# 2단계 추가 예문 (seoul풍·학습지 연결)
kiwi_groups = {
    '조사': ['대통령이 방문했다', '대통령은 방문했다', '대통령의 방문'],
    '급식': ['급식이 맛있어요', '급식은 맛있었다', '급식 맛있음'],
    '불친절': ['직원이 불친절해요', '직원은 불친절했다', '불친절한 직원'],
    '놀이기구': ['놀이기구는 재밌었어요', '놀이기구를 탔다', '놀이기구도 좋아요'],
}
extra_sentences = sorted({s for g in kiwi_groups.values() for s in g} | {
    '놀이기구를 타려고 줄이 너무 길었어요', '가격이 저렴하다', '저렴해요', '안 좋아요', '재미없어요',
    '급식 맛있다!! 치킨 최고ㅎㅎ', '매점 빵 맛있다~'})   # 2-1 정리하기 예문 중 뉴스 제목이 아닌 것
extra = {s: ' '.join(f'{t.form}/{base(t.tag)}' for t in kiwi.tokenize(clean_text(s))) for s in extra_sentences}

ci = {c: k for k, c in enumerate(classes)}
titles = [[df.loc[i, 'title'], ci[df.loc[i, 'topic']], 1 if i in test_idx else 0,
           ' '.join(f'{f}/{t}' for f, t in kiwi_tok[i])] for i in df.index]
test_order = [int(i) for i in X_test.index]

core = {
    'versions': {'sklearn': sklearn.__version__, 'kiwipiepy': kiwipiepy.__version__},
    'classes': classes,
    'titles': titles,
    'testOrder': test_order,
    'predB': [ci[p] for p in predB],
    'stats': {'accA': accA, 'accB': accB, 'accBow': accBow, 'baseline': baseline, 'trainAcc': train_acc,
              'unkA': [nA - kA, nA], 'unkB': [nB - kB, nB], 'zeroB': zeroB,
              'vocabA': len(inv), 'vocabB': len(vecB.vocabulary_)},
    'extraKiwi': extra,
    'kiwiGroups': kiwi_groups,
}
modeljs = {
    'vocab': inv,
    'idf': [round(float(x), 6) for x in vec.idf_],
    'coef': [[float(x) for x in row] for row in coef_r],
    'intercept': [float(x) for x in icpt_r],
    'df': [int(x) for x in dfreq],
    'topicCounts': topic_counts.tolist(),
}
for name, obj in [('core', core), ('model', modeljs), ('subvocab', sub_vocab)]:
    with open(f'{OUT}/{name}.js', 'w', encoding='utf-8') as f:
        f.write(f'window.SIM_{name.upper()} = ')
        json.dump(obj, f, ensure_ascii=False, separators=(',', ':'))
        f.write(';\n')

print('A', round(accA, 4), int((predA == y_test.to_numpy()).sum()), '| B', round(accB, 4), int((predB == y_test.to_numpy()).sum()),
      '| BoW', round(accBow, 4), '| base', round(baseline, 4), '| train', round(train_acc, 4))
print('unkA', nA - kA, nA, '| unkB', nB - kB, nB, 'zeroB', zeroB, '| sub_vocab', len(sub_vocab))
print('predA (검증용, 평가 순서):', ''.join(str(ci[p]) for p in predA))
