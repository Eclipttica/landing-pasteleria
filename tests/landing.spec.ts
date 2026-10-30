import { test, expect } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test.describe("landing de Dulce Inspiración", () => {
  test("estructura, orden de secciones y recursos", async ({ page }, testInfo) => {
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(error.message));

    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");

    const title = page.getByRole("heading", { level: 1 });
    await expect(title).toContainText("Hornea tortas");
    await expect(title).toContainText("recuerdan");
    await expect(
      page.getByRole("heading", {
        name: /De la primera receta a su primera torta/,
      }),
    ).toBeVisible();

    const hookBeforeReasons = await page.evaluate(() => {
      const hook = document.querySelector(".hook");
      const reasons = document.querySelector(".reasons");
      const program = document.querySelector(".program");
      if (!hook || !reasons || !program) return false;
      const hookBefore = Boolean(
        hook.compareDocumentPosition(reasons) & Node.DOCUMENT_POSITION_FOLLOWING,
      );
      const reasonsBefore = Boolean(
        reasons.compareDocumentPosition(program) & Node.DOCUMENT_POSITION_FOLLOWING,
      );
      return hookBefore && reasonsBefore;
    });
    expect(hookBeforeReasons).toBe(true);

    await expect(page.locator("header")).toHaveCount(0);
    await expect(page.locator("nav")).toHaveCount(0);
    await expect(page.locator("form, input, textarea, select")).toHaveCount(0);

    for (const image of await page.locator("img").all()) {
      await image.scrollIntoViewIfNeeded();
      await expect
        .poll(
          () =>
            image.evaluate((element) => {
              const img = element as HTMLImageElement;
              return img.complete && img.naturalWidth > 0;
            }),
          { timeout: 15_000 },
        )
        .toBe(true);
    }

    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
    ).toBe(true);

    await page.evaluate(() => window.scrollTo({ top: 0, behavior: "instant" }));
    await page.waitForTimeout(300);
    await page.screenshot({ path: `artifacts/${testInfo.project.name}-full.png`, fullPage: true });
    await page.screenshot({ path: `artifacts/${testInfo.project.name}-hero.png` });

    expect(errors).toEqual([]);
  });

  test("imagen del curso dentro de Acceso, sin duplicarse en la oferta y con orden responsive", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");

    const courseImg = page.locator(".access .access__course img");
    await expect(courseImg).toHaveCount(1);
    await expect(page.locator(".access .access__course-caption")).toContainText(
      "Incluye taller + 8 bonos",
    );
    await expect(page.locator(".enroll img")).toHaveCount(0);

    const viewport = page.viewportSize();
    expect(viewport).not.toBeNull();
    if (!viewport) return;

    const copyBox = await page.locator(".access__copy").boundingBox();
    const courseBox = await page.locator(".access__course").boundingBox();
    const certBox = await page.locator(".certificate").boundingBox();

    expect(copyBox).not.toBeNull();
    expect(courseBox).not.toBeNull();
    expect(certBox).not.toBeNull();
    if (!copyBox || !courseBox || !certBox) return;

    if (viewport.width > 1020) {
      expect(courseBox.x).toBeLessThan(certBox.x);
      expect(certBox.x).toBeLessThan(copyBox.x);
    } else {
      expect(copyBox.y).toBeLessThan(courseBox.y);
      expect(courseBox.y).toBeLessThan(certBox.y);
    }
  });

  test("el testimonio se reproduce inline en horizontal y sin sonido, y abre en modal con sonido", async ({
    page,
  }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.goto("/");

    const trigger = page.getByRole("button", {
      name: "Abrir testimonio con sonido: Su primera torta en casa",
    });
    await expect(trigger).toBeVisible();

    const triggerBox = await trigger.boundingBox();
    expect(triggerBox).not.toBeNull();
    if (triggerBox) {
      expect(triggerBox.width).toBeGreaterThan(triggerBox.height);
    }

    const inlineVideo = trigger.locator("video.reel__video");
    await expect(inlineVideo).toHaveCount(1);
    await expect(inlineVideo).toHaveAttribute("aria-hidden", "true");
    await expect(inlineVideo).toHaveJSProperty("autoplay", true);
    await expect(inlineVideo).toHaveJSProperty("muted", true);
    await expect(inlineVideo).toHaveJSProperty("loop", true);
    await expect(inlineVideo).toHaveJSProperty("playsInline", true);

    await trigger.click();

    const dialog = page.getByRole("dialog", {
      name: "Testimonio: Su primera torta en casa",
    });
    await expect(dialog).toBeVisible();
    const modalVideo = dialog.locator("video");
    await expect(modalVideo).toHaveAttribute(
      "src",
      "/videos/testimonio-horizontal.mp4",
    );
    await expect(modalVideo).toHaveJSProperty("controls", true);
    await expect(modalVideo).toHaveJSProperty("autoplay", true);
    await expect(modalVideo).toHaveJSProperty("muted", false);

    await page.keyboard.press("Escape");
    await expect(dialog).toHaveCount(0);
    await expect(trigger).toBeFocused();
  });

  test("el modal de testimonio se abre grande y carga el video horizontal", async ({ page }) => {
    await page.goto("/");

    await page
      .getByRole("button", {
        name: "Abrir testimonio con sonido: Su primera torta en casa",
      })
      .click();

    const dialog = page.getByRole("dialog", {
      name: "Testimonio: Su primera torta en casa",
    });
    const video = dialog.locator("video");
    const dialogBox = await dialog.boundingBox();
    const viewport = page.viewportSize();

    expect(dialogBox).not.toBeNull();
    expect(viewport).not.toBeNull();
    if (!dialogBox || !viewport) return;

    expect(dialogBox.width).toBeGreaterThan(viewport.width > 700 ? 500 : 360);
    expect(dialogBox.height).toBeGreaterThan(viewport.width > 700 ? 700 : 560);

    await expect
      .poll(() =>
        video.evaluate((element) => (element as HTMLVideoElement).videoWidth),
      )
      .toBe(960);
    await expect
      .poll(() =>
        video.evaluate((element) => (element as HTMLVideoElement).videoHeight),
      )
      .toBe(720);
    await expect
      .poll(() =>
        video.evaluate((element) => (element as HTMLVideoElement).readyState),
      )
      .toBeGreaterThanOrEqual(1);
  });

  test("el CTA flotante aparece al desplazarse y apunta a WhatsApp", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");

    const cta = page.locator(".floating-cta");
    await expect(cta).not.toHaveClass(/is-visible/);

    await page.evaluate(() => window.scrollTo({ top: 1200, behavior: "instant" }));
    await expect(cta).toHaveClass(/is-visible/);
    await expect(cta).toHaveAttribute("href", /wa\.me/);
    await expect(cta).toHaveAttribute("target", "_blank");
  });

  test("los acordeones de módulos y preguntas frecuentes funcionan", async ({ page }) => {
    await page.goto("/");

    const modules = page.locator("details.module");
    await expect(modules.nth(0)).toHaveJSProperty("open", true);
    await modules.nth(1).locator("summary").click();
    await expect(modules.nth(1)).toHaveJSProperty("open", true);
    await expect(modules.nth(0)).toHaveJSProperty("open", false);

    const faq = page
      .locator("details.faq__item")
      .filter({ hasText: "¿Cómo accederé al taller?" });
    await faq.locator("summary").click();
    await expect(faq).toHaveJSProperty("open", true);
    await expect(
      faq.getByText(/Después de confirmar la inscripción/),
    ).toBeVisible();
    await faq.locator("summary").click();
    await expect(faq).toHaveJSProperty("open", false);
  });

  test("los CTA de inscripción apuntan a WhatsApp y no hay formularios", async ({ page }) => {
    await page.goto("/");

    const ctas = page.locator(
      ".hero-actions .button--primary, .enroll__panel .button--primary, .final__content .button--light, .floating-cta",
    );
    const count = await ctas.count();
    expect(count).toBe(4);
    for (let index = 0; index < count; index += 1) {
      await expect(ctas.nth(index)).toHaveAttribute("href", /wa\.me/);
      await expect(ctas.nth(index)).toHaveAttribute("target", "_blank");
    }

    await expect(page.getByText("Inscripción asistida por WhatsApp")).toBeVisible();
    await expect(page.locator("form")).toHaveCount(0);
  });

  test("sin barreras automáticas de accesibilidad en página y modal", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");

    const pageAudit = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    expect(pageAudit.violations).toEqual([]);

    await page
      .getByRole("button", {
        name: "Abrir testimonio con sonido: Su primera torta en casa",
      })
      .click();
    await expect(page.locator(".modal-inner")).toHaveCSS("opacity", "1");

    const modalAudit = await new AxeBuilder({ page })
      .withTags(["wcag2a", "wcag2aa", "wcag21aa"])
      .analyze();
    expect(modalAudit.violations).toEqual([]);
  });

  test("sin desbordamiento horizontal en anchos comunes", async ({ page }, testInfo) => {
    test.skip(testInfo.project.name !== "desktop");
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");

    for (const width of [320, 360, 390, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page.waitForTimeout(120);
      expect(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= window.innerWidth,
        ),
      ).toBe(true);
    }
  });
});
