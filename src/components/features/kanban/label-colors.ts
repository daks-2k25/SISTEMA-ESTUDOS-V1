import type { LabelColor } from "@/domain/kanban";

export const LABEL_COLOR_STYLES: Record<LabelColor, { name: string; swatch: string }> = {
  laranja: { name: "Laranja", swatch: "bg-[#ff5a1f]" },
  amarelo: { name: "Amarelo", swatch: "bg-[#fde047]" },
  lilas: { name: "Lilás", swatch: "bg-[#a78bfa]" },
  verde: { name: "Verde", swatch: "bg-[#4ade80]" },
  azul: { name: "Azul", swatch: "bg-[#60a5fa]" },
  rosa: { name: "Rosa", swatch: "bg-[#f472b6]" },
};
