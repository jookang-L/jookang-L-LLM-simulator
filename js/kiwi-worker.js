/* 브라우저 안에서 도는 Kiwi(kiwi-nlp 0.24.1 + 모델 0.24.0, 수업 노트북의 kiwipiepy와 같은 버전)
   화면이 멈추지 않도록 별도 작업자(worker)에서 사전을 읽고 문장을 자른다.
   브라우저판은 압축 모델을 못 써서 뉴스 제목의 약 30%는 노트북과 조금 다르게 자른다(주로 붙은 이름씨를 나누거나 합치는 정도). */
import { KiwiBuilder } from '../vendor/kiwi/index.js';

const MODEL = ['combiningRule.txt', 'cong.mdl', 'default.dict', 'dialect.dict', 'extract.mdl', 'multi.dict', 'nounchr.mdl', 'sj.morph', 'typo.dict'];
let kiwi = null;

onmessage = async e => {
  const { id, cmd, text } = e.data;
  try {
    if (cmd === 'load') {
      const base = new URL('../vendor/kiwi/', import.meta.url);
      const builder = await KiwiBuilder.create(new URL('kiwi-wasm.wasm', base).href);
      const modelFiles = Object.fromEntries(MODEL.map(f => [f, new URL('model/' + f, base).href]));
      kiwi = await builder.build({ modelFiles, modelType: 'cong' });
      postMessage({ id, ok: true });
    } else if (cmd === 'tokenize') {
      postMessage({ id, ok: true, tokens: kiwi.tokenize(text).map(t => [t.str, t.tag]) });
    }
  } catch (err) {
    postMessage({ id, ok: false, error: String(err && err.message || err) });
  }
};
