import { useEffect, useState } from "react";
import { type Manifest, loadManifest, readSetting, writeSetting } from "./data";
import { DEFAULT_NEW_PER_DAY, type Deck, type Level, type Mode, ReviewDb } from "./db";
import About from "./screens/About";
import Home from "./screens/Home";
import Quiz from "./screens/Quiz";
import Stats from "./screens/Stats";
import { type StorageEnv, detectStorage } from "./storage-guard";

/** 화면에서 고르는 모드. 듣기는 문장 전용 연습이라 카드(상자)가 없다 — db 의 Mode 에는 넣지 않는다. */
export type ViewMode = Mode | "listen";

export type Screen =
  | { name: "home" }
  | { name: "quiz"; level: Level; deck: Deck; mode: ViewMode; only?: string[] }
  | { name: "stats" }
  | { name: "about" };

export interface Settings {
  deck: Deck;
  mode: ViewMode;
  newPerDay: number;
}

export default function App() {
  const [screen, setScreen] = useState<Screen>({ name: "home" });
  const [manifest, setManifest] = useState<Manifest | null>(null);
  const [db, setDb] = useState<ReviewDb | null>(null);
  const [error, setError] = useState("");
  const [settings, setSettingsState] = useState<Settings>(() => ({
    deck: readSetting<Deck>("deck", "word"),
    mode: readSetting<ViewMode>("mode", "kana"),
    newPerDay: readSetting("newPerDay", DEFAULT_NEW_PER_DAY),
  }));

  const [storage, setStorage] = useState<StorageEnv | null>(null);

  useEffect(() => {
    loadManifest().then(setManifest, (e) => setError(`단어 목록을 불러오지 못했어요: ${e.message}`));
    ReviewDb.open().then(setDb, (e) => setError(`기록 저장소를 열지 못했어요: ${e.message}`));
    if (readSetting<string | null>("firstSeen", null) === null) writeSetting("firstSeen", new Date().toISOString());
    // 안내만 늦게 뜰 뿐 공부는 막지 않는다
    detectStorage().then(setStorage, () => setStorage({ persist: "unsupported", ios: false, standalone: false }));
  }, []);

  const setSettings = (s: Settings) => {
    setSettingsState(s);
    writeSetting("deck", s.deck);
    writeSetting("mode", s.mode);
    writeSetting("newPerDay", s.newPerDay);
  };

  if (error) return <main className="page"><p className="error">{error}</p></main>;
  if (!manifest || !db) return <main className="page"><p className="muted">불러오는 중…</p></main>;

  const go = (s: Screen) => {
    setScreen(s);
    window.scrollTo(0, 0);
  };

  return (
    <main className="page">
      {screen.name === "home" && (
        <Home manifest={manifest} db={db} storage={storage} settings={settings} onSettings={setSettings} go={go} />
      )}
      {screen.name === "quiz" && (
        <Quiz key={`${screen.level}:${screen.deck}:${screen.mode}:${screen.only?.join(",") ?? ""}`} db={db} level={screen.level}
          deck={screen.deck} mode={screen.mode} only={screen.only} newPerDay={settings.newPerDay} go={go} />
      )}
      {screen.name === "stats" && <Stats manifest={manifest} db={db} storage={storage} go={go} />}
      {screen.name === "about" && <About go={go} />}
    </main>
  );
}
