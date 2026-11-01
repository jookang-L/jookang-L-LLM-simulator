# Kiwi (브라우저판)

- `*.js`, `build/`, `kiwi-wasm.wasm`: npm 패키지 **kiwi-nlp 0.24.1** (`dist/` 폴더 그대로)
- `model/`: **kiwipiepy_model 0.24.0** 모델 파일 (수업 노트북의 kiwipiepy 0.24.1과 짝)
- 라이선스: Apache-2.0 (LICENSE.txt, NOTICE). 출처: https://github.com/bab2min/Kiwi
- 2단계에서 미리 분석해 두지 않은 문장을 자를 때만, 버튼을 누르면 불러온다(합계 약 115MB).
- 브라우저판은 압축(양자화) 모델을 못 써서 뉴스 제목 1,400개 중 약 30%를 노트북과 조금 다르게 자른다.
  그래서 데이터에 있는 문장은 항상 미리 계산한 결과(data/core.js)를 먼저 쓴다.
