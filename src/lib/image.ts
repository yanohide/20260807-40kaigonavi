/** 記事の画像。src は public/ 配下（/images/...）か外部 URL */
export type LocalImage = {
  src?: string;
  alt?: string;
};

export function imageSrc(image?: LocalImage | null): string | null {
  const src = image?.src;
  return typeof src === "string" && /^(\/|https?:\/\/)/i.test(src) ? src : null;
}
