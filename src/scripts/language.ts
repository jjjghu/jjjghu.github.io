// 平台切換（力扣中國／國際版）的腳本端介面。storage key 沿用舊名 isEnglish：true 代表國際版。
// 靜態標記寫 data-cn / data-en，由 LanguageToggle 統一切換。
import { storage } from "./storage";
import { STORAGE_KEYS, EVENTS } from "../constants";

export const isEnglish = (): boolean => storage.getItem(STORAGE_KEYS.isEnglish) === "true";

export function onLanguageChange(listener: (isEnglish: boolean) => void): void {
  document.addEventListener(EVENTS.languageChange, (e) =>
    listener((e as CustomEvent<{ isEnglish: boolean }>).detail.isEnglish),
  );
}

/** 換掉元素的雙語文字並立即以目前語言顯示。 */
export function setLocalized(el: HTMLElement | null | undefined, cn = "", en = cn): void {
  if (!el) return;
  el.dataset.cn = cn;
  el.dataset.en = en;
  el.textContent = isEnglish() ? en : cn;
}
