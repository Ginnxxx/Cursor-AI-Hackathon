import type { GuidedImageKey } from "@/lib/types";

export const GUIDED_UPLOADS: Array<{
  key: GuidedImageKey;
  label: string;
  instruction: string;
}> = [
  {
    key: "front",
    label: "Front",
    instruction: "Lay flat or hang straight in even light.",
  },
  {
    key: "back",
    label: "Back",
    instruction: "Capture the whole garment edge to edge.",
  },
  {
    key: "label",
    label: "Label",
    instruction: "Make brand, size and material text readable.",
  },
  {
    key: "detail",
    label: "Detail",
    instruction: "Show wear, texture, or the most notable feature.",
  },
];
