export const LIGHT_DESIGN = "lavanda";
export const DARK_DESIGN = "noite";

const STORAGE_KEY = "devjr120-design";
const CHANGE_EVENT = "devjr120-design-change";

export const DESIGN_BOOT_SCRIPT =
  "try{var d=localStorage.getItem('" + STORAGE_KEY + "');" +
  "if(!d){d=matchMedia('(prefers-color-scheme: dark)').matches?'" + DARK_DESIGN + "':'" + LIGHT_DESIGN + "'}" +
  "document.documentElement.dataset.design=d}catch(e){}";

export function readDesign(): string {
  return document.documentElement.dataset.design ?? LIGHT_DESIGN;
}

function rememberDesign(designId: string): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, designId);
  } catch {
    return;
  }
}

export function saveDesign(designId: string): void {
  document.documentElement.dataset.design = designId;
  rememberDesign(designId);
  window.dispatchEvent(new Event(CHANGE_EVENT));
}

export function subscribeToDesign(onChange: () => void): () => void {
  window.addEventListener(CHANGE_EVENT, onChange);
  return () => window.removeEventListener(CHANGE_EVENT, onChange);
}
