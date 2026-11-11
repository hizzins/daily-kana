import type { Screen } from "../App";

export default function About(props: { go: (s: Screen) => void }) {
  return (
    <>
      <header className="top">
        <button className="link" onClick={() => props.go({ name: "home" })}>← 레벨</button>
        <h1>정보</h1>
      </header>
      <section className="card">
        <h2>daily-kana</h2>
        <p>일본어 단어를 보고 한글로 발음, 한국어로 뜻을 입력하면 바로 채점하는 개인 학습 앱이에요. 문장도 발음과 뜻을 함께 적지만 채점은 발음만 하고, 결과에서 내 뜻과 번역, 문장 속 단어를 보여 주고 소리로 들려줘요. 문장 "듣기"는 글자 없이 소리만 듣고 뜻을 적어 보는 연습이고, 채점·기록은 하지 않아요. 채점은 기기 안에서 끝나고, 기록은 이 기기 브라우저에만 저장돼요.</p>
        <p className="muted">듣기는 기기에 들어 있는 일본어 음성을 써요. 기기마다 목소리가 다르고, 일본어 음성이 없는 기기에서는 듣기 버튼이 나오지 않아요.</p>
      </section>
      <section className="card">
        <h2>데이터 출처와 라이선스</h2>
        <ul className="plain">
          <li><a href="https://github.com/evanclan/OpenJLPT" target="_blank" rel="noreferrer">OpenJLPT</a> 0.3.0 — CC BY-SA 4.0</li>
          <li>JMdict, KANJIDIC2 — Electronic Dictionary Research and Development Group(EDRDG), CC BY-SA 4.0</li>
          <li>Jonathan Waller's JLPT Resources (tanos.co.uk) — CC BY</li>
          <li>Tatoeba — CC BY 2.0 FR</li>
          <li>한국어 뜻·인정 동의어, 교재 단어, 읽기 연습 문장 — 이 앱에서 작성, CC BY-SA 4.0</li>
        </ul>
        <p className="muted">단어 데이터는 <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noreferrer">CC BY-SA 4.0</a>으로 배포해요.</p>
      </section>
    </>
  );
}
