import { readFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { gradeReading } from "../src/grade/reading";
import { type SentenceEntry, sentenceTargets } from "../src/sentence";
import { stubPersist } from "./helpers";

const sentences: SentenceEntry[] = JSON.parse(
  readFileSync(new URL("../public/data/n5-sentences.json", import.meta.url), "utf8"),
);

test.beforeEach(({ page }) => stubPersist(page, true));

test("문장 — 발음과 뜻을 둘 다 적어야 제출되고, 뜻은 채점하지 않고 정답과 나란히 보인다", async ({ page }) => {
  await page.goto("./");
  await page.getByRole("radio", { name: "문장" }).click();
  await page.getByRole("button", { name: /^N5/ }).click();
  const shown = (await page.locator(".sentence").textContent())!;
  const entry = sentences.find((s) => s.kana === shown)!;
  const reading = gradeReading(sentenceTargets(entry), "", "kana").expected;
  const submit = page.getByRole("button", { name: /정답 제출하기/ });

  // 발음만 적으면 제출되지 않고, Enter 는 뜻 칸으로 넘어간다
  await page.getByLabel("한글 발음").fill(reading);
  await expect(submit).toBeDisabled();
  await page.getByLabel("한글 발음").press("Enter");
  await expect(page.getByLabel("한국어 뜻")).toBeFocused();
  await expect(page.locator(".headline")).toHaveCount(0);

  // 뜻이 정답 번역과 달라도 발음이 맞으면 정답
  await page.getByLabel("한국어 뜻").fill("전혀 다른 뜻");
  await page.getByLabel("한국어 뜻").press("Enter");
  await expect(page.locator(".headline")).toContainText("정답이야!");
  await expect(page.getByText("내 답: 전혀 다른 뜻")).toBeVisible();
  await expect(page.getByText(`정답: ${entry.ko}`)).toBeVisible();
});

/** 소리를 내지 않고 읽힌 문장만 모으는 가짜 음성. voices 가 비어 있으면 앱은 lang 만 지정해 읽는다. */
const fakeSpeech = (page: import("@playwright/test").Page, voices: { lang: string }[] = []) =>
  page.addInitScript((v) => {
    const spoken: string[] = [];
    Object.defineProperty(window, "__spoken", { value: spoken });
    Object.defineProperty(window, "speechSynthesis", {
      value: {
        getVoices: () => v,
        speak: (u: SpeechSynthesisUtterance) => spoken.push(u.text),
        cancel: () => {},
        addEventListener: () => {},
        removeEventListener: () => {},
      },
    });
  }, voices);
const spoken = (page: import("@playwright/test").Page) =>
  page.evaluate(() => (window as unknown as { __spoken: string[] }).__spoken);

test("문장 듣기 — 글자 없이 소리만 듣고 뜻을 적으면 같은 모양의 해설이 나오고, 기록은 남지 않는다", async ({ page }) => {
  await fakeSpeech(page);
  await page.goto("./");
  await page.getByRole("radio", { name: "문장" }).click();
  await page.getByRole("radio", { name: "듣기" }).click();
  await expect(page.getByRole("button", { name: /^N5/ })).toContainText(`문장 ${sentences.length}개`);
  await page.getByRole("button", { name: /^N5/ }).click();

  // 문제: 글자·발음 칸이 없고, 나오자마자 첫 문장을 읽는다
  const first = sentences[0];
  await expect(page.getByRole("button", { name: "▶ 듣기" })).toBeVisible();
  await expect(page.locator(".sentence")).toHaveCount(0);
  await expect(page.getByLabel("한글 발음")).toHaveCount(0);
  await expect.poll(() => spoken(page)).toEqual([first.ja]);
  await page.getByRole("button", { name: "천천히 듣기" }).click();
  await expect.poll(() => spoken(page)).toEqual([first.ja, first.ja]);

  // 뜻을 적어 제출 → 해설(문장·발음 표·듣기·내 답과 번역·문장 속 단어)
  await expect(page.getByRole("button", { name: /정답 제출하기/ })).toBeDisabled();
  await page.getByLabel("한국어 뜻").fill("들은 대로 적은 뜻");
  await page.getByLabel("한국어 뜻").press("Enter");
  await expect(page.locator(".sentence")).toHaveText(first.kanji ? first.ja : first.kana);
  await expect(page.locator(".ruby .ru").first()).toBeVisible();
  await expect(page.locator(".ruby .ru.ng")).toHaveCount(0);
  await expect(page.getByText("내 답: 들은 대로 적은 뜻")).toBeVisible();
  await expect(page.getByText(`정답: ${first.ko}`)).toBeVisible();
  await expect(page.getByRole("button", { name: "▶ 듣기" })).toBeVisible();

  // 다음 문제는 둘째 문장을 읽는다
  await page.getByRole("button", { name: /다음/ }).click();
  await expect.poll(async () => (await spoken(page)).at(-1)).toBe(sentences[1].ja);

  // 기록 없음: 카드가 쌓이지 않고, 다시 들어오면 이어서(둘째 문장부터)
  await page.getByRole("button", { name: "← 레벨" }).click();
  await page.getByRole("button", { name: "통계" }).click();
  await expect(page.getByRole("row", { name: /N5 문장/ })).toContainText("(시작 0)");
  await page.getByRole("button", { name: "← 레벨" }).click();
  await page.getByRole("button", { name: /^N5/ }).click();
  await expect.poll(async () => (await spoken(page)).at(-1)).toBe(sentences[1].ja);

  // 단어로 바꾸면 듣기는 없고 가나로 돌아간다
  await page.getByRole("button", { name: "← 레벨" }).click();
  await page.getByRole("radio", { name: "단어" }).click();
  await expect(page.getByRole("radio", { name: "듣기" })).toHaveCount(0);
  await expect(page.getByRole("radio", { name: "가나로 보기" })).toBeChecked();
});

test("문장 듣기 — 일본어 음성이 없는 기기는 안내만 보인다", async ({ page }) => {
  await fakeSpeech(page, [{ lang: "en-US" }]);
  await page.goto("./");
  await page.getByRole("radio", { name: "문장" }).click();
  await page.getByRole("radio", { name: "듣기" }).click();
  await page.getByRole("button", { name: /^N5/ }).click();
  await expect(page.getByText("일본어 음성이 없어서 듣기 문제를 풀 수 없어요")).toBeVisible();
  await expect(page.getByRole("button", { name: "▶ 듣기" })).toHaveCount(0);
});
