import { z } from "zod";

export const optionalHttpUrlSchema = z
  .string()
  .trim()
  .nullable()
  .transform((value) => (value ? value : null))
  .pipe(z.url({ protocol: /^https?$/, message: "O link precisa começar com http:// ou https://" }).nullable());
