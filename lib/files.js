// What an application may carry. Used by the form and checked again on the
// server. Vercel accepts 4.5 MB per request, so 4 MB leaves room for the rest.
export const MOST = 3;
export const LIMIT = 4 * 1024 * 1024;
export const KINDS = ["pdf", "doc", "docx", "jpg", "jpeg", "png"];
export const ending = (name) => name.toLowerCase().split(".").pop();
export const size = (n) => (n < 1024 * 1024 ? `${Math.max(1, Math.round(n / 1024))} KB` : `${(n / 1024 / 1024).toFixed(1)} MB`);

// The reason a set of files cannot be sent, or an empty string.
export function trouble(files) {
  if (files.length > MOST) return `You can add up to ${MOST} files.`;
  const odd = files.find((f) => !KINDS.includes(ending(f.name)));
  if (odd) return `${odd.name} cannot be sent. Use a PDF, Word file, JPG or PNG.`;
  const empty = files.find((f) => !f.size);
  if (empty) return `${empty.name} is empty.`;
  const total = files.reduce((n, f) => n + f.size, 0);
  if (total > LIMIT) return `That comes to ${size(total)}. The limit is 4 MB in all.`;
  return "";
}
