import { z } from "zod";

/** Les messages sont des clés de traduction (`lib/i8n/lang/products`). */
export const productFormSchema = z.object({
  id: z.uuid(),
  name: z.string().trim().min(1, "products.form.name.required"),
  description: z.string().trim(),
  price: z.number("products.form.price.positive").positive("products.form.price.positive"),
  currency: z.string().regex(/^[A-Z]{3}$/, "products.form.currency.invalid"),
});

export type ProductFormValues = z.infer<typeof productFormSchema>;
