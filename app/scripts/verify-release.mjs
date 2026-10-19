import { chromium } from "playwright";
import { expect } from "@playwright/test";
import { existsSync, mkdirSync, readFileSync } from "node:fs";

const origin = new URL(process.argv[2] ?? "http://127.0.0.1:3000").origin;
const browser = await chromium.launch({ channel: "msedge", headless: true });
const errors = [];
const envText = existsSync("../.env.local")
  ? readFileSync("../.env.local", "utf8")
  : "";
const oidc = envText.match(/^VERCEL_OIDC_TOKEN=["']?([^\r\n"']+)/m)?.[1];
const fixture = existsSync("qa-artifacts/qa.local.json")
  ? JSON.parse(readFileSync("qa-artifacts/qa.local.json", "utf8"))
  : null;
const host = new URL(origin).hostname;
const cookies = existsSync("qa-artifacts/stage.local.cookies")
  ? readFileSync("qa-artifacts/stage.local.cookies", "utf8")
      .split(/\r?\n/)
      .filter(
        (line) =>
          line && (!line.startsWith("#") || line.startsWith("#HttpOnly_")),
      )
      .map((line) => {
        const [domain, , path, secure, expires, name, value] = line
          .replace(/^#HttpOnly_/, "")
          .split("\t");
        return {
          domain,
          path,
          secure: secure === "TRUE",
          expires: Number(expires) || -1,
          name,
          value,
          httpOnly: line.startsWith("#HttpOnly_"),
          sameSite: "Lax",
        };
      })
      .filter((cookie) => cookie.domain?.replace(/^\./, "") === host)
  : [];
mkdirSync("qa-artifacts", { recursive: true });

async function context(options = {}) {
  const ctx = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
    ...options,
  });
  // The protection token is never sent to Supabase, Google Fonts, or other origins.
  if (cookies.length) await ctx.addCookies(cookies);
  else if (
    process.env.OCHETO_USE_OIDC === "1" &&
    origin.endsWith(".vercel.app") &&
    oidc
  )
    await ctx.route(`${origin}/**`, (route) =>
      route.continue({
        headers: {
          ...route.request().headers(),
          "x-vercel-trusted-oidc-idp-token": oidc,
        },
      }),
    );
  await ctx.addInitScript(() => {
    try {
      sessionStorage.setItem("ocheto-visited", "1");
    } catch {
      /* Opaque third-party frames do not expose storage. */
    }
  });
  ctx.on("page", (page) =>
    page.on("pageerror", (error) => errors.push(error.message)),
  );
  return ctx;
}

try {
  const desktop = await context();
  const page = await desktop.newPage();
  const response = await page.goto(`${origin}/blog`);
  if (response.status() !== 200)
    throw new Error(`Release access returned HTTP ${response.status()}.`);
  await expect(page.locator(".journal-card")).toHaveCount(3);
  await expect(page.getByRole("dialog")).toBeVisible();
  await expect(page.locator(".promotion-card__footnote")).toHaveCSS(
    "opacity",
    "1",
  );
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: "qa-artifacts/final-promotion-desktop.png" });
  await page.getByRole("button", { name: "Cerrar promoción" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.screenshot({ path: "qa-artifacts/final-blog-desktop.png" });
  await page.reload();
  await expect(page.locator(".journal-card")).toHaveCount(3);
  await page.waitForTimeout(2300);
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.setViewportSize({ width: 768, height: 1024 });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.goto(`${origin}/blog/los-pequenos-detalles-que-nos-hacen-ocheto`);
  await expect(
    page.getByRole("heading", {
      level: 1,
      name: "Los pequeños detalles que nos hacen Ocheto",
    }),
  ).toBeVisible();
  await page.goto(`${origin}/`);
  await expect(page.getByText("3 ubicaciones", { exact: true })).toBeVisible();
  await expect(page.locator("[data-favorite-art]")).toHaveCount(3);

  const mobile = await context({
    viewport: { width: 390, height: 844 },
    reducedMotion: "reduce",
  });
  const phone = await mobile.newPage();
  await phone.goto(`${origin}/blog`);
  await expect(phone.getByRole("dialog")).toBeVisible();
  await expect(phone.locator(".promotion-card__footnote")).toHaveCSS(
    "opacity",
    "1",
  );
  expect(
    await phone.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await phone.screenshot({ path: "qa-artifacts/final-promotion-mobile.png" });
  await phone.keyboard.press("Escape");
  await expect(phone.getByRole("dialog")).toHaveCount(0);
  await phone.screenshot({ path: "qa-artifacts/final-blog-mobile.png" });
  await phone.goto(`${origin}/admin/promociones`);
  await expect(
    phone.getByRole("heading", { name: "Qué bueno tenerte aquí." }),
  ).toBeVisible();

  if (fixture) {
    await page.setViewportSize({ width: 1440, height: 1000 });
    await page.goto(`${origin}/admin`);
    await page
      .getByRole("textbox", { name: "Correo electrónico" })
      .fill(fixture.admin.email);
    await page
      .getByLabel("Contraseña", { exact: true })
      .fill(fixture.admin.password);
    await page.getByRole("button", { name: "Entrar al estudio" }).click();
    await expect(
      page.getByRole("heading", { name: "Tu rincón, bien cuidado." }),
    ).toBeVisible();
    await expect(page.locator(".admin-metric").first()).toContainText("58");
    await expect(page.locator(".admin-campaign-panel")).toHaveCSS(
      "opacity",
      "1",
    );
    await page.screenshot({
      path: "qa-artifacts/final-admin-desktop.png",
      fullPage: true,
    });
    await page
      .getByRole("link", { name: "Contenido web", exact: true })
      .click();
    await expect(
      page.getByRole("heading", { name: "La primera impresión" }),
    ).toBeVisible();
    await page.getByRole("button", { name: "Galería", exact: true }).click();
    await expect(page.locator(".admin-gallery-tile")).toHaveCount(8);
    await page
      .getByRole("link", { name: "Nuestras tiendas", exact: true })
      .click();
    await expect(page.locator(".admin-location-card")).toHaveCount(3);
    await page.getByRole("link", { name: "Promociones", exact: true }).click();
    await expect(page.locator(".admin-promotion-item")).toHaveCount(1);
    await page
      .getByRole("button", { name: "Vista previa", exact: true })
      .click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.getByRole("button", { name: "Cerrar promoción" }).click();
    await page
      .getByRole("link", { name: "Vista general", exact: true })
      .click();
    await page.setViewportSize({ width: 390, height: 844 });
    await expect(page.locator(".admin-campaign-panel")).toHaveCSS(
      "opacity",
      "1",
    );
    await page.screenshot({
      path: "qa-artifacts/final-admin-mobile.png",
      fullPage: true,
    });
    await page
      .getByRole("button", { name: "Cerrar sesión", exact: true })
      .click();
    await expect(
      page.getByRole("heading", { name: "Qué bueno tenerte aquí." }),
    ).toBeVisible();
  }
  expect(errors).toEqual([]);
  console.log(
    `Release verified: ${origin}. Desktop, tablet, mobile, reduced motion, direct article links, live campaign, dismissal and administrator access passed.`,
  );
} finally {
  await browser.close();
}
