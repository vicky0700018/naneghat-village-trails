import { useCallback } from "react";
import { MR } from "./mr";
import { setLang, useLangValue } from "./store";
import type { Bi, Lang } from "./types";

/** UI text is written in English in the code; `MR` holds the Marathi for each English string. */
export function translate(lang: Lang, en: string): string {
  return lang === "mr" ? (MR[en] ?? en) : en;
}

export function pick(lang: Lang, v: Bi | undefined): string {
  if (!v) return "";
  return lang === "mr" ? v.mr || v.en : v.en || v.mr;
}

export function useT() {
  const lang = useLangValue();
  const t = useCallback((en: string) => translate(lang, en), [lang]);
  const tx = useCallback((v: Bi | undefined) => pick(lang, v), [lang]);
  return { t, tx, lang, setLang };
}

export const lines = (s: string) =>
  s
    .split("\n")
    .map((x) => x.trim())
    .filter(Boolean);
