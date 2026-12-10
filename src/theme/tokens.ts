// Colours for places that cannot read CSS variables: WebGL materials, the Open Graph image and
// the browser theme colour. Keep in step with the @theme block in src/app/globals.css.
export const colors = {
  obsidian: "#090b0d",
  ink: "#f4f4ef",
  muted: "#a0a49c",
  lime: "#c7ff4d",
  /** Hero sculpture only; not part of the UI palette. */
  metal: "#9aa0a6",
} as const;
