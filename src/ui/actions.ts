import { h } from './dom';

// One live region for toasts and quiz feedback.
let region: HTMLElement;
let timer: number | undefined;

export function initToast(): HTMLElement {
  region = h('div', { class: 'toast', role: 'status', 'aria-live': 'polite' });
  document.body.append(region);
  return region;
}

export function toast(message: string): void {
  region.textContent = message;
  region.classList.add('show');
  window.clearTimeout(timer);
  timer = window.setTimeout(() => region.classList.remove('show'), 1600);
}

export async function copyText(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* fall through to the textarea fallback */
  }
  const ta = h('textarea', { 'aria-hidden': 'true', class: 'sr-only' });
  ta.value = text;
  document.body.append(ta);
  ta.select();
  let ok = false;
  try {
    ok = document.execCommand('copy');
  } catch {
    ok = false;
  }
  ta.remove();
  return ok;
}

// When a typed quiz question is open, symbol clicks type into its answer field instead of copying.
let insertTarget: HTMLInputElement | null = null;
export function setInsertTarget(input: HTMLInputElement | null): void {
  insertTarget = input;
}

export function insertInto(input: HTMLInputElement, text: string): void {
  const start = input.selectionStart ?? input.value.length;
  const end = input.selectionEnd ?? input.value.length;
  input.setRangeText(text, start, end, 'end');
  input.dispatchEvent(new Event('input'));
  input.focus({ preventScroll: true });
}

/** What every symbol button does: type into the quiz answer if one is open, otherwise copy. */
export async function useSymbol(sym: string, extra = ''): Promise<void> {
  if (insertTarget && insertTarget.isConnected && !insertTarget.disabled) {
    insertInto(insertTarget, sym);
    toast(`Typed ${sym} into your answer`);
    return;
  }
  const ok = await copyText(sym);
  toast(ok ? `Copied ${sym}${extra}` : `Couldn’t copy ${sym}; select it and copy by hand`);
}
