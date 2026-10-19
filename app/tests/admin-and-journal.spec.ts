import { test, expect, type Page } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";
import { existsSync, readFileSync } from "node:fs";

const fixturePath = "qa-artifacts/qa.local.json";
const fixture = existsSync(fixturePath)
  ? (JSON.parse(readFileSync(fixturePath, "utf8")) as {
      prefix: string;
      admin: { email: string; password: string };
      customer: { email: string; password: string };
    })
  : null;
const env = Object.fromEntries(
  readFileSync(".env.local", "utf8")
    .split(/\r?\n/)
    .filter((line) => line.startsWith("VITE_"))
    .map((line) => {
      const index = line.indexOf("=");
      return [
        line.slice(0, index),
        line.slice(index + 1).replace(/^"|"$/g, ""),
      ];
    }),
);
const publicClient = createClient(
  env.VITE_SUPABASE_URL,
  env.VITE_SUPABASE_PUBLISHABLE_KEY,
  { auth: { persistSession: false } },
);

test.afterEach(async () => {
  if (!fixture) return;
  const client = createClient(
    env.VITE_SUPABASE_URL,
    env.VITE_SUPABASE_PUBLISHABLE_KEY,
    { auth: { persistSession: false } },
  );
  const { error } = await client.auth.signInWithPassword(fixture.admin);
  if (error) return;
  await client
    .from("products")
    .delete()
    .eq("slug", `${fixture.prefix}-producto`);
  await client
    .from("blog_posts")
    .delete()
    .eq("slug", `${fixture.prefix}-historia`);
  await client
    .from("promotions")
    .delete()
    .eq("title", `${fixture.prefix} promoción`);
  await client.auth.signOut();
});

let existingPromotionKeys: string[] = [];
test.beforeAll(async () => {
  const { data, error } = await publicClient
    .from("promotions")
    .select("id,updated_at");
  if (error) throw error;
  existingPromotionKeys = data.map(
    (promotion) => `ocheto-promotion:${promotion.id}:${promotion.updated_at}`,
  );
});

async function preparePage(page: Page) {
  await page.addInitScript((keys) => {
    try {
      sessionStorage.setItem("ocheto-visited", "1");
      for (const key of keys) {
        sessionStorage.setItem(key, "seen");
        localStorage.setItem(
          key,
          new Date().toLocaleDateString("en-CA", {
            timeZone: "America/La_Paz",
          }),
        );
      }
    } catch {
      /* Opaque third-party documents do not expose storage. */
    }
  }, existingPromotionKeys);
}

test.beforeEach(async ({ page }) => {
  await preparePage(page);
});

test.describe("database and image permissions", () => {
  test.skip(!fixture, "Requires temporary QA accounts.");

  test("future stories and paused, scheduled or expired campaigns stay private", async () => {
    const client = createClient(
      env.VITE_SUPABASE_URL,
      env.VITE_SUPABASE_PUBLISHABLE_KEY,
      { auth: { persistSession: false } },
    );
    const auth = await client.auth.signInWithPassword(fixture!.admin);
    expect(auth.error).toBeNull();
    const future = new Date(Date.now() + 86400000).toISOString();
    const past = new Date(Date.now() - 86400000).toISOString();
    const slug = `${fixture!.prefix}-programada`;
    const ids: string[] = [];
    try {
      const post = await client
        .from("blog_posts")
        .insert({
          slug,
          title: "Historia programada de verificación",
          excerpt: "Solo debe aparecer a partir de su fecha.",
          content: "Una historia todavía por llegar.",
          status: "published",
          published_at: future,
        })
        .select("id")
        .single();
      expect(post.error).toBeNull();
      expect(
        (await publicClient.from("blog_posts").select("id").eq("slug", slug))
          .data,
      ).toEqual([]);
      for (const values of [
        { active: false },
        { active: true, starts_at: future },
        { active: true, ends_at: past },
      ]) {
        const campaign = await client
          .from("promotions")
          .insert({ title: `${fixture!.prefix} vigencia`, ...values })
          .select("id")
          .single();
        expect(campaign.error).toBeNull();
        ids.push(campaign.data!.id);
      }
      expect(
        (await publicClient.from("promotions").select("id").in("id", ids)).data,
      ).toEqual([]);
      const invalid = await client.from("promotions").insert({
        title: `${fixture!.prefix} fechas inválidas`,
        starts_at: future,
        ends_at: past,
      });
      expect(invalid.error?.code).toBe("23514");
    } finally {
      await client.from("blog_posts").delete().eq("slug", slug);
      if (ids.length) await client.from("promotions").delete().in("id", ids);
      await client.auth.signOut();
    }
  });

  test("only administrators can upload public site images", async () => {
    const client = createClient(
      env.VITE_SUPABASE_URL,
      env.VITE_SUPABASE_PUBLISHABLE_KEY,
      { auth: { persistSession: false } },
    );
    expect(
      (await client.auth.signInWithPassword(fixture!.admin)).error,
    ).toBeNull();
    const path = `editor/${fixture!.prefix}-upload.png`;
    const bytes = readFileSync("public/assets/logo-ocheto.png");
    try {
      const uploaded = await client.storage
        .from("site-images")
        .upload(path, bytes, { contentType: "image/png" });
      expect(uploaded.error).toBeNull();
      const url = client.storage.from("site-images").getPublicUrl(path)
        .data.publicUrl;
      expect((await fetch(url, { method: "HEAD" })).ok).toBe(true);
      const forbidden = await publicClient.storage
        .from("site-images")
        .upload(`editor/${fixture!.prefix}-unauthorized.png`, bytes, {
          contentType: "image/png",
        });
      expect(forbidden.error).not.toBeNull();
      const invalidType = await client.storage
        .from("site-images")
        .upload(
          `editor/${fixture!.prefix}-unsafe.svg`,
          '<svg xmlns="http://www.w3.org/2000/svg"/>',
          { contentType: "image/svg+xml" },
        );
      expect(invalidType.error).not.toBeNull();
    } finally {
      await client.storage.from("site-images").remove([path]);
      await client.auth.signOut();
    }
  });
});

async function login(page: Page, kind: "admin" | "customer" = "admin") {
  if (!fixture)
    throw new Error(
      "Supply qa-artifacts/qa.local.json with temporary test accounts.",
    );
  await page.goto("/admin");
  await page
    .getByRole("textbox", { name: "Correo electrónico" })
    .fill(fixture[kind].email);
  await page
    .getByLabel("Contraseña", { exact: true })
    .fill(fixture[kind].password);
  await page.getByRole("button", { name: "Entrar al estudio" }).click();
}

test("the public journal filters, searches and opens a real article", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/blog");
  await expect(
    page.getByRole("heading", { name: "Historias que se sirven con cariño." }),
  ).toBeVisible();
  await expect(page.locator(".journal-card")).toHaveCount(3);
  await page.getByRole("button", { name: "Comunidad", exact: true }).click();
  await expect(page.locator(".journal-card")).toHaveCount(1);
  await page.getByRole("button", { name: "Todas", exact: true }).click();
  await page
    .getByRole("textbox", { name: "Buscar historias" })
    .fill("zz-no-existe");
  await expect(
    page.getByRole("heading", {
      name: "Esta historia aún está por escribirse.",
    }),
  ).toBeVisible();
  await page.getByRole("textbox", { name: "Buscar historias" }).fill("");
  await page.evaluate(() => document.fonts.ready);
  await page.screenshot({ path: "qa-artifacts/blog-desktop.png" });
  await page
    .getByRole("link", {
      name: "Los pequeños detalles que nos hacen Ocheto",
      exact: true,
    })
    .click();
  await expect(
    page.getByRole("heading", {
      level: 1,
      name: "Los pequeños detalles que nos hacen Ocheto",
    }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Todo empieza por lo que preparamos" }),
  ).toBeVisible();
  expect(errors).toEqual([]);
});

test("a direct article link works on mobile without horizontal overflow", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/blog/de-los-alfajores-a-nuestros-rincones-en-la-paz");
  await expect(
    page.getByRole("heading", {
      level: 1,
      name: "De los alfajores a nuestros rincones en La Paz",
    }),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
  await page.screenshot({ path: "qa-artifacts/article-mobile.png" });
  await page.goto("/blog");
  await expect(page.locator(".journal-card")).toHaveCount(3);
  await page.screenshot({ path: "qa-artifacts/blog-mobile.png" });
});

test("admin routes require an administrator session", async ({ page }) => {
  await page.goto("/admin/promociones");
  await expect(
    page.getByRole("heading", { name: "Qué bueno tenerte aquí." }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Pequeñas grandes sorpresas" }),
  ).toHaveCount(0);
  await page.setViewportSize({ width: 390, height: 844 });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBe(true);
});

test.describe("real authenticated administration", () => {
  test.skip(
    !fixture,
    "Requires temporary QA accounts; no existing account password is needed.",
  );

  test("customers cannot access the panel or grant themselves admin access", async ({
    page,
  }) => {
    await login(page, "customer");
    await expect(page.getByRole("alert")).toContainText(
      "no tiene acceso de administrador",
    );
    const client = createClient(
      env.VITE_SUPABASE_URL,
      env.VITE_SUPABASE_PUBLISHABLE_KEY,
      { auth: { persistSession: false } },
    );
    const auth = await client.auth.signInWithPassword(fixture!.customer);
    expect(auth.error).toBeNull();
    const escalation = await client
      .from("profiles")
      .update({ role: "admin" })
      .eq("id", auth.data.user!.id);
    expect(escalation.error).not.toBeNull();
    const draft = await client.from("blog_posts").insert({
      slug: `${fixture!.prefix}-unauthorized`,
      title: "Unauthorized",
      status: "draft",
    });
    expect(draft.error).not.toBeNull();
    const promotion = await client
      .from("promotions")
      .insert({ title: "Unauthorized" });
    expect(promotion.error).not.toBeNull();
    await client.auth.signOut();
  });

  test("the dashboard renders real data and works on a phone", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));
    await login(page);
    await expect(
      page.getByRole("heading", { name: "Tu rincón, bien cuidado." }),
    ).toBeVisible();
    await expect(page.locator(".admin-metric").first()).toContainText("58");
    await page.evaluate(() => document.fonts.ready);
    await page.screenshot({
      path: "qa-artifacts/admin-dashboard.png",
      fullPage: true,
    });
    await page.setViewportSize({ width: 390, height: 844 });
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await page.screenshot({
      path: "qa-artifacts/admin-dashboard-mobile.png",
      fullPage: true,
    });
    expect(errors).toEqual([]);
  });

  test("a story saves privately, previews safely, publishes and deletes through the panel", async ({
    page,
    browser,
  }) => {
    const title = `${fixture!.prefix} historia`;
    await login(page);
    await page.getByRole("link", { name: "Diario & blog" }).click();
    await page.getByRole("button", { name: "Escribir una historia" }).click();
    const dialog = page.getByRole("dialog");
    await dialog
      .getByLabel("Título de la historia", { exact: true })
      .fill(title);
    await dialog
      .getByLabel("Una pequeña introducción")
      .fill(
        "Una historia temporal para verificar todo el recorrido de publicación.",
      );
    await dialog
      .getByLabel("Tu historia", { exact: true })
      .fill(
        "## Una pausa de prueba\n\nTexto **con cariño**.\n\n<script>window.XSS = true</script>\n\n[enlace peligroso](javascript:alert(1))",
      );
    await dialog
      .getByRole("button", { name: "Vista previa", exact: true })
      .click();
    await expect(
      dialog.getByRole("heading", { name: "Una pausa de prueba" }),
    ).toBeVisible();
    expect(await page.evaluate(() => "XSS" in window)).toBe(false);
    await dialog.getByRole("button", { name: "Guardar borrador" }).click();
    await expect(
      page.getByText("Borrador guardado. Solo el equipo puede verlo."),
    ).toBeVisible();
    await expect(dialog).toHaveCount(0);
    const hidden = await publicClient
      .from("blog_posts")
      .select("id")
      .eq("slug", title.replaceAll(" ", "-"));
    expect(hidden.data).toEqual([]);
    const card = page
      .locator(".admin-post-card")
      .filter({ has: page.getByRole("heading", { name: title, exact: true }) });
    await card.getByRole("button", { name: "Editar historia" }).click();
    await page
      .getByRole("dialog")
      .getByRole("button", { name: "Publicar historia" })
      .click();
    await expect(
      page.getByText("Tu historia ya está en el diario."),
    ).toBeVisible();
    const anonymousContext = await browser.newContext();
    const reader = await anonymousContext.newPage();
    await preparePage(reader);
    await reader.goto(
      `http://127.0.0.1:3000/blog/${title.replaceAll(" ", "-")}`,
    );
    await expect(
      reader.getByRole("heading", { level: 1, name: title }),
    ).toBeVisible();
    await expect(reader.locator(".journal-prose script")).toHaveCount(0);
    expect(await reader.evaluate(() => "XSS" in window)).toBe(false);
    await anonymousContext.close();
    await card.getByRole("button", { name: `Eliminar ${title}` }).click();
    await page
      .getByRole("alertdialog")
      .getByRole("button", { name: "Eliminar historia" })
      .click();
    await expect(page.getByText("Historia eliminada.")).toBeVisible();
    await expect(card).toHaveCount(0);
  });

  test("a promotion saves, appears centrally, closes with Escape and stays dismissed for its session", async ({
    page,
    browser,
  }) => {
    const title = `${fixture!.prefix} promoción`;
    await login(page);
    await page.getByRole("link", { name: "Promociones", exact: true }).click();
    await page.getByRole("button", { name: "Crear promoción" }).click();
    let dialog = page.getByRole("dialog");
    await dialog.getByLabel("Título", { exact: true }).fill(title);
    await dialog
      .getByLabel("Mensaje", { exact: true })
      .fill(
        "Una pausa bonita sabe mejor cuando la compartimos. Descubre los pequeños detalles de Ocheto.",
      );
    await dialog
      .getByLabel("Hasta", { exact: true })
      .fill(
        new Date(Date.now() - 4 * 3600000 + 3600000).toISOString().slice(0, 16),
      );
    await dialog.getByLabel("Espera antes de aparecer").fill("0");
    await dialog.getByLabel("Prioridad", { exact: true }).fill("100");
    await dialog.getByRole("switch", { name: "Activar promoción" }).check();
    await dialog.getByRole("button", { name: "Guardar promoción" }).click();
    await expect(
      page.getByText("Promoción guardada. Su vigencia decide cuándo aparece."),
    ).toBeVisible();
    const anonymousContext = await browser.newContext({
      viewport: { width: 1440, height: 1000 },
    });
    const visitor = await anonymousContext.newPage();
    await preparePage(visitor);
    await visitor.goto("http://127.0.0.1:3000/blog");
    await expect(visitor.getByRole("dialog")).toBeVisible();
    await expect(
      visitor
        .getByRole("dialog")
        .getByRole("heading", { level: 2, name: title }),
    ).toBeVisible();
    await expect(
      visitor.getByRole("button", { name: "Cerrar promoción" }),
    ).toBeFocused();
    await expect(visitor.locator(".promotion-card__footnote")).toHaveCSS(
      "opacity",
      "1",
    );
    await visitor.screenshot({ path: "qa-artifacts/promotion-desktop.png" });
    await visitor.keyboard.press("Escape");
    await expect(visitor.getByRole("dialog")).toHaveCount(0);
    await visitor.reload();
    await expect(visitor.locator(".journal-card")).toHaveCount(3);
    await expect(visitor.getByRole("dialog")).toHaveCount(0);
    await anonymousContext.close();
    const mobileContext = await browser.newContext({
      viewport: { width: 390, height: 844 },
    });
    const mobile = await mobileContext.newPage();
    await preparePage(mobile);
    await mobile.goto("http://127.0.0.1:3000/blog");
    await expect(mobile.getByRole("dialog")).toBeVisible();
    expect(
      await mobile.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth,
      ),
    ).toBe(true);
    await expect(mobile.locator(".promotion-card__footnote")).toHaveCSS(
      "opacity",
      "1",
    );
    await mobile.screenshot({ path: "qa-artifacts/promotion-mobile.png" });
    await mobile.getByRole("button", { name: "Cerrar promoción" }).click();
    await expect(mobile.getByRole("dialog")).toHaveCount(0);
    await mobileContext.close();
    const item = page
      .locator(".admin-promotion-item")
      .filter({ has: page.getByRole("heading", { name: title, exact: true }) });
    await item.getByRole("button", { name: "Editar", exact: true }).click();
    dialog = page.getByRole("dialog");
    await dialog.getByRole("switch", { name: "Activar promoción" }).uncheck();
    await dialog.getByRole("button", { name: "Guardar promoción" }).click();
    await expect(item.getByText("Pausada", { exact: true })).toBeVisible();
    const hidden = await publicClient
      .from("promotions")
      .select("id")
      .eq("title", title);
    expect(hidden.data).toEqual([]);
    await item.getByRole("button", { name: `Eliminar ${title}` }).click();
    await page
      .getByRole("alertdialog")
      .getByRole("button", { name: "Eliminar promoción" })
      .click();
    await expect(item).toHaveCount(0);
  });

  test("product prices and visibility flow to the public shop", async ({
    page,
    browser,
  }) => {
    const title = `${fixture!.prefix} producto`;
    await login(page);
    await page.getByRole("link", { name: "Productos", exact: true }).click();
    await page.getByRole("button", { name: "Agregar producto" }).click();
    const dialog = page.getByRole("dialog");
    await dialog.getByLabel("Nombre del producto", { exact: true }).fill(title);
    await dialog.getByLabel("Categoría", { exact: true }).selectOption("beans");
    await dialog.getByLabel("Precio en Bs").fill("12.50");
    await dialog
      .getByLabel("Descripción breve")
      .fill("Producto temporal de verificación.");
    await dialog.getByRole("button", { name: "Guardar producto" }).click();
    await expect(
      page.getByText("Producto actualizado en el catálogo."),
    ).toBeVisible();
    const anonymousContext = await browser.newContext();
    const visitor = await anonymousContext.newPage();
    await preparePage(visitor);
    await visitor.goto("http://127.0.0.1:3000/tienda");
    await expect(
      visitor.getByRole("heading", { name: title, exact: true }),
    ).toBeVisible();
    await expect(visitor.getByText("Bs 12.5", { exact: true })).toBeVisible();
    const row = page
      .getByRole("row")
      .filter({ has: page.getByText(title, { exact: true }) });
    await row.getByRole("button", { name: `Editar ${title}` }).click();
    await page
      .getByRole("dialog")
      .getByRole("switch", { name: "Visible en la web" })
      .uncheck();
    await page
      .getByRole("dialog")
      .getByRole("button", { name: "Guardar producto" })
      .click();
    await expect(row.getByText("Oculto", { exact: true })).toBeVisible();
    await visitor.reload();
    await expect(
      visitor.getByRole("heading", { name: title, exact: true }),
    ).toHaveCount(0);
    await anonymousContext.close();
  });
});
