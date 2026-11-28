import { cn } from "@/lib/cn";

export type ButtonVariant = "primary" | "secondary" | "danger" | "ghost";
export type ButtonSize = "md" | "lg";

interface ButtonStyleOptions {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
}

const BASE =
  "inline-flex items-center justify-center gap-2 rounded-md font-semibold transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent disabled:cursor-not-allowed disabled:opacity-50";

const VARIANTS: Record<ButtonVariant, string> = {
  primary: "bg-accent text-on-accent hover:brightness-110 active:scale-[0.99]",
  secondary: "border border-line bg-surface-2 text-ink hover:border-ink/40 active:scale-[0.99]",
  danger: "border border-danger/40 bg-danger/10 text-danger hover:bg-danger/20 active:scale-[0.99]",
  ghost: "text-ink-soft hover:bg-surface-2 hover:text-ink",
};

const SIZES: Record<ButtonSize, string> = {
  md: "min-h-11 px-4 py-2 text-sm",
  lg: "min-h-14 px-6 py-3 text-base",
};

export function buttonStyles({
  variant = "primary",
  size = "lg",
  fullWidth = false,
}: ButtonStyleOptions = {}): string {
  return cn(BASE, VARIANTS[variant], SIZES[size], fullWidth && "w-full");
}
