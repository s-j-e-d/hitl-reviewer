import * as htmlToImage from "html-to-image";

export async function toPngDataUrl(el: HTMLElement | null): Promise<string | undefined> {
  if (!el) return undefined;
  try {
    return await htmlToImage.toPng(el, { pixelRatio: 2 });
  } catch {
    return undefined;
  }
}
