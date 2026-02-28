import { Hono } from "hono"
import { describeRoute, resolver, validator } from "hono-openapi"
import z from "zod"
import { Preferences } from "@/preferences"
import { errors } from "../error"

export function PreferencesRoutes() {
  return new Hono()
    .get(
      "/",
      describeRoute({
        summary: "Get all preferences",
        description: "Retrieve all user preferences from the OpenCode server.",
        operationId: "preferences.getAll",
        responses: {
          200: {
            description: "All preferences",
            content: {
              "application/json": {
                schema: resolver(z.record(z.string(), z.unknown())),
              },
            },
          },
        },
      }),
      async (c) => {
        const prefs = Preferences.getAll()
        return c.json(prefs)
      },
    )
    .get(
      "/:key",
      describeRoute({
        summary: "Get preference",
        description: "Retrieve a specific user preference by key.",
        operationId: "preferences.get",
        responses: {
          200: {
            description: "Preference value",
            content: {
              "application/json": {
                schema: resolver(z.unknown()),
              },
            },
          },
          404: {
            description: "Preference not found",
            content: {
              "application/json": {
                schema: resolver(z.object({ error: z.string() })),
              },
            },
          },
        },
      }),
      validator("param", z.object({ key: z.string() })),
      async (c) => {
        const { key } = c.req.valid("param")
        const value = Preferences.get(key)
        if (value === null) {
          return c.json({ error: "Preference not found" }, 404)
        }
        return c.json({ [key]: value })
      },
    )
    .put(
      "/:key",
      describeRoute({
        summary: "Set preference",
        description: "Set a user preference by key. Replaces existing value.",
        operationId: "preferences.set",
        responses: {
          200: {
            description: "Preference set successfully",
            content: {
              "application/json": {
                schema: resolver(z.object({ success: z.literal(true), key: z.string() })),
              },
            },
          },
          ...errors(400),
        },
      }),
      validator("param", z.object({ key: z.string() })),
      validator("json", z.unknown()),
      async (c) => {
        const { key } = c.req.valid("param")
        const value = c.req.valid("json")
        Preferences.set(key, value)
        return c.json({ success: true, key })
      },
    )
    .patch(
      "/:key",
      describeRoute({
        summary: "Merge preference",
        description: "Merge a value into an existing preference (for object values).",
        operationId: "preferences.merge",
        responses: {
          200: {
            description: "Preference merged successfully",
            content: {
              "application/json": {
                schema: resolver(z.object({ success: z.literal(true), key: z.string(), value: z.unknown() })),
              },
            },
          },
          ...errors(400),
        },
      }),
      validator("param", z.object({ key: z.string() })),
      validator("json", z.record(z.string(), z.unknown())),
      async (c) => {
        const { key } = c.req.valid("param")
        const value = c.req.valid("json")
        const merged = Preferences.merge(key, value)
        return c.json({ success: true, key, value: merged })
      },
    )
    .delete(
      "/:key",
      describeRoute({
        summary: "Delete preference",
        description: "Delete a user preference by key.",
        operationId: "preferences.delete",
        responses: {
          200: {
            description: "Preference deleted successfully",
            content: {
              "application/json": {
                schema: resolver(z.object({ success: z.literal(true), key: z.string() })),
              },
            },
          },
        },
      }),
      validator("param", z.object({ key: z.string() })),
      async (c) => {
        const { key } = c.req.valid("param")
        Preferences.remove(key)
        return c.json({ success: true, key })
      },
    )
}
