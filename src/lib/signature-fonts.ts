// The scripts a typed signature can be drawn in. The signer picks one of
// signatureFonts; the first is chosen until they do. A signature typed before
// there was a choice has none stored, and stays in Great Vibes.
export const signatureFonts = ["allura", "la-belle-aurore", "caveat"] as const;

export type SignatureFont = (typeof signatureFonts)[number];

export const signatureFontLabels: Record<SignatureFont, string> = {
  allura: "Elegante",
  caveat: "Informal",
  "la-belle-aurore": "Manuscrita",
};
