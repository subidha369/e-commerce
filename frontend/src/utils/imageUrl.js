
const BACKEND_URL = (import.meta.env.VITE_BACKEND_URL || "")
  .replace(/\/api\/?$/i, "")
  .replace(/\/+$/, "");

const FALLBACK_IMAGE =
  "https://placehold.co/600x500/f7f7f7/999999?text=No+Image";

export function getProductImageUrl(image) {
  if (!image) return FALLBACK_IMAGE;

  // Keep external image URLs unchanged.
  if (/^(https?:\/\/|data:|blob:)/i.test(image)) {
    return image;
  }

  // Uploaded images are served from the backend's /uploads folder.
  const imagePath = image.startsWith("/") ? image : `/${image}`;

  return `${BACKEND_URL}${imagePath}`;
}
