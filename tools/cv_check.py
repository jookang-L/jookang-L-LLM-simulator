import sys, re
import numpy as np
import pandas as pd
from kiwipiepy import Kiwi
from sklearn.model_selection import RepeatedStratifiedKFold
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression

df = pd.read_csv(sys.argv[1], encoding='utf-8-sig')
kiwi = Kiwi()
titles = df['title'].tolist()
y = df['topic'].to_numpy()


def clean_text(text):
    return re.sub(r'[^가-힣a-z0-9]+', ' ', str(text).lower()).strip()


def clean_keep_hanja(text):
    return re.sub(r'[^가-힣a-z0-9一-鿿]+', ' ', str(text).lower()).strip()


def base(tag):
    return tag.split('-')[0]


CONTENT = {'NNG', 'NNP', 'VV', 'VA', 'XR', 'SL', 'SN'}
CONTENT_NEG = CONTENT | {'MAG', 'XPN'}
NOUNS = {'NNG', 'NNP'}

cleaned = [clean_text(t) for t in titles]
kiwi_clean = [kiwi.tokenize(c) for c in cleaned]
kiwi_raw = [kiwi.tokenize(t) for t in titles]

variants = {
    'V0 띄어쓰기(노트북)': [c.split() for c in cleaned],
    'V5 띄어쓰기+한자': [clean_keep_hanja(t).split() for t in titles],
    'V1 Kiwi 정리후 전부': [[t.form for t in ts] for ts in kiwi_clean],
    'V2 Kiwi 정리후 내용품사': [[t.form for t in ts if base(t.tag) in CONTENT] for ts in kiwi_clean],
    'V2b V2+부사·접두(MAG,XPN)': [[t.form for t in ts if base(t.tag) in CONTENT_NEG] for ts in kiwi_clean],
    'V3 Kiwi 정리후 명사만': [[t.form for t in ts if base(t.tag) in NOUNS] for ts in kiwi_clean],
    'V4 Kiwi 원문 내용품사+한자': [[t.form for t in ts if base(t.tag) in CONTENT | {'SH'}] for ts in kiwi_raw],
}

rskf = RepeatedStratifiedKFold(n_splits=5, n_repeats=4, random_state=42)
splits = list(rskf.split(titles, y))
print('folds', len(splits))
acc = {k: [] for k in variants}
for tr, te in splits:
    for name, toks in variants.items():
        vec = TfidfVectorizer(analyzer=lambda x: x)
        Xtr = vec.fit_transform([toks[i] for i in tr])
        Xte = vec.transform([toks[i] for i in te])
        m = LogisticRegression(max_iter=1000, random_state=42).fit(Xtr, y[tr])
        acc[name].append((m.predict(Xte) == y[te]).mean())

base_name = 'V0 띄어쓰기(노트북)'
print(f'\n{"변형":30s} 평균   표준편차  V0보다 높은 fold  V0과의 차이 평균(%p)  차이의 표준오차(%p)')
for name in variants:
    a = np.array(acc[name])
    d = a - np.array(acc[base_name])
    print(f'{name:30s} {a.mean():.3f}  {a.std(ddof=1):.3f}    {int((d > 0).sum()):2d}/20            {d.mean() * 100:+6.2f}             {d.std(ddof=1) / np.sqrt(len(d)) * 100:.2f}')

print('\nV2 대비 V1 (품사 선택 효과), fold별 차이 평균(%p):',
      round((np.array(acc['V2 Kiwi 정리후 내용품사']) - np.array(acc['V1 Kiwi 정리후 전부'])).mean() * 100, 2))
print('V1 대비 V0 (쪼개기 효과), fold별 차이 평균(%p):',
      round((np.array(acc['V1 Kiwi 정리후 전부']) - np.array(acc[base_name])).mean() * 100, 2))
