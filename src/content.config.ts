/** Static document collection loaded from plain Markdown. */
import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

export const collections = {
  docs: defineCollection({
    loader: glob({ pattern: "**/*.md", base: "./src/content/docs" }),
    schema: z.object({
      title: z.string(),
      slug: z.string().optional(),
      description: z.string().optional(),
      original: z.string().url().optional(),
      sourceHash: z.string().optional(),
    }),
  }),
};
