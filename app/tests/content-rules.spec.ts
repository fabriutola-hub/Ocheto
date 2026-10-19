import { test, expect } from "@playwright/test";
import {
  safeHref,
  slugify,
  promotionStatus,
  toLaPazInput,
  fromLaPazInput,
} from "../src/lib/content";
import type { Promotion } from "../src/types/content";

test("links reject executable, cross-origin relative and backslash URLs", () => {
  for (const url of [
    "javascript:alert(1)",
    "data:text/html,<script>",
    "//external.example",
    "/\\evil.example",
    "https://example.com\n/path",
  ])
    expect(safeHref(url, "")).toBe("");
  expect(safeHref("/blog/una-historia")).toBe("/blog/una-historia");
  expect(safeHref("https://ocheto.com.bo/menu")).toBe(
    "https://ocheto.com.bo/menu",
  );
  expect(slugify("¡Una pausa con cariño!")).toBe("una-pausa-con-carino");
  expect(slugify(`${"a".repeat(99)} z`)).not.toMatch(/-$/);
});

test("campaign dates have explicit inclusive starts and exclusive ends", () => {
  const now = Date.parse("2026-10-18T20:00:00Z");
  const promotion = {
    active: true,
    starts_at: "2026-10-18T20:00:00Z",
    ends_at: "2026-10-18T21:00:00Z",
  } as Promotion;
  expect(promotionStatus(promotion, now)).toBe("Activa");
  expect(promotionStatus(promotion, now - 1)).toBe("Programada");
  expect(promotionStatus(promotion, now + 3600000)).toBe("Finalizada");
  expect(promotionStatus({ ...promotion, active: false }, now)).toBe("Pausada");
  expect(toLaPazInput("2026-10-19T02:30:00Z")).toBe("2026-10-18T22:30");
  expect(fromLaPazInput("2026-10-18T22:30")).toBe("2026-10-19T02:30:00.000Z");
});
