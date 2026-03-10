import type { InstantRules } from "@instantdb/react";

/**
 * - poems: anyone can view (public feed)
 * - create/update/delete: only when the poem's author profile id equals auth.id
 *   (profiles are created with id = user id on first sign-in)
 */
const rules = {
  poems: {
    allow: {
      view: "true",
      create:
        "auth.id != null && auth.id == data.ref('author.id')",
      update:
        "auth.id != null && auth.id == data.ref('author.id')",
      delete:
        "auth.id != null && auth.id == data.ref('author.id')",
    },
  },
  profiles: {
    allow: {
      view: "true",
      create: "auth.id != null && auth.id == data.id",
      update: "auth.id != null && auth.id == data.id",
      delete: "false",
    },
  },
} satisfies InstantRules;

export default rules;
