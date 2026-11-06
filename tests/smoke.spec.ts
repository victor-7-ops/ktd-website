import { test, expect } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.route("**/_vercel/insights/script.js", (route) =>
    route.fulfill({ contentType: "application/javascript", body: "" })
  );
  await page.route("https://open.spotify.com/**", (route) =>
    route.fulfill({ json: {}, headers: { "access-control-allow-origin": "*" } })
  );
});

test.describe("smoke", () => {
  test("page renders with title", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveTitle(/KIDZ THESE DAYS/);
  });

  test("Open Graph image responds with a PNG", async ({ request }) => {
    const image = await request.get("/opengraph-image");
    expect(image.ok()).toBe(true);
    expect(image.headers()["content-type"]).toContain("image/png");
  });

  test("all sections present", async ({ page }) => {
    await page.goto("/");
    for (const id of ["about", "members", "music", "achievements", "media", "shows", "merch", "social", "contact", "story"]) {
      await expect(page.locator(`#${id}`)).toBeAttached();
    }
  });

  test("hero heading visible", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("h1[aria-label='KIDZ THESE DAYS']")).toBeAttached();
  });

  test("no console errors on load", async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(`${msg.text()} ${msg.location().url}`.trim());
    });
    await page.goto("/");
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await page.waitForTimeout(1000);
    expect(errors).toEqual([]);
  });

  test("contact and newsletter match the configured integrations", async ({ page }) => {
    await page.goto("/");
    const contact = page.locator("#contact");
    await expect(contact.getByRole("link", { name: "Email us at kidzthesedaysofficial.ph@gmail.com" })).toBeAttached();
    await expect(contact.locator("form")).toHaveCount(process.env.NEXT_PUBLIC_FORMSPREE_ID?.trim() ? 1 : 0);

    const newsletter = page.locator("#social form");
    const newsletterUrl = process.env.NEXT_PUBLIC_MAILCHIMP_URL?.trim();
    if (newsletterUrl) {
      await expect(newsletter).toHaveAttribute("action", newsletterUrl);
      await expect(newsletter.getByLabel("Email address")).toBeAttached();
    } else {
      await expect(newsletter).toHaveCount(0);
    }
  });

  test("no dead hash links", async ({ page }) => {
    await page.goto("/");
    const deadLinks = await page.locator('a[href="#"]').count();
    expect(deadLinks).toBe(0);
  });

  test("desktop video plays and can pause without activating the 3D fallback", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    const hero = page.locator("#top");
    const video = hero.locator("video");
    const pause = hero.getByRole("button", { name: "Pause background video" });
    await expect(pause).toBeVisible();
    await pause.click();
    await expect(video).toHaveJSProperty("paused", true);
    await expect(hero.locator("canvas")).toHaveCount(0);
    await hero.getByRole("button", { name: "Resume background video" }).click();
    await expect(video).toHaveJSProperty("paused", false);
    await expect(hero.locator("canvas")).toHaveCount(0);
  });

  test("failed desktop video activates the 3D fallback", async ({ page }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.route("**/video/hero.mp4", (route) => route.abort());
    await page.goto("/");
    await expect(page.locator("#top canvas")).toBeAttached();
    await expect(page.locator("#top video")).toHaveCount(0);
  });

  for (const transition of ["mobile", "reduced motion"]) {
    test(`desktop video retries after failure and a ${transition} transition`, async ({ page }) => {
      await page.setViewportSize({ width: 1440, height: 900 });
      await page.route("**/video/hero.mp4", (route) => route.abort());
      await page.goto("/");
      await expect(page.locator("#top canvas")).toBeAttached();
      await page.unroute("**/video/hero.mp4");
      if (transition === "mobile") {
        await page.setViewportSize({ width: 390, height: 844 });
        await expect(page.locator("#top video")).toHaveCount(0);
        await page.setViewportSize({ width: 1440, height: 900 });
      } else {
        await page.emulateMedia({ reducedMotion: "reduce" });
        await expect(page.locator("#top canvas")).toHaveCount(0);
        await page.emulateMedia({ reducedMotion: "no-preference" });
      }
      await expect(page.getByRole("button", { name: "Pause background video" })).toBeVisible();
      await expect(page.locator("#top canvas")).toHaveCount(0);
    });
  }

  test("reduced motion keeps the hero still", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    const hero = page.locator("#top");
    await expect(hero.locator("h1")).toBeVisible();
    await expect(hero.locator("video, canvas")).toHaveCount(0);
  });

  test("featured media links to the official lyric visualizer", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("#media").getByRole("link", { name: "Watch on YouTube" }))
      .toHaveAttribute("href", "https://www.youtube.com/watch?v=twPEYmPocOU");
  });

  test("music stays usable at a narrow viewport", async ({ page }) => {
    await page.route("https://open.spotify.com/embed/**", (route) => route.abort());
    await page.setViewportSize({ width: 390, height: 844 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    const music = page.locator("#music");
    await music.getByRole("button", { name: "Go to album 3" }).click();
    await expect(music.getByRole("link", { name: "Open in Spotify" })).toHaveAttribute("href", /^https:\/\/open\.spotify\.com\/track\//);
  });

  test("Spotify artwork retries after a failed lookup", async ({ page }) => {
    const trackUrl = "https://open.spotify.com/track/1fTBUhfsev679jNoMEXkuf";
    const coverUrl = "https://open.spotify.com/test-cover.svg";
    let attempts = 0;
    await page.route((url) => url.pathname === "/oembed" && url.searchParams.get("url") === trackUrl, (route) => {
      attempts += 1;
      return route.fulfill({
        status: attempts === 1 ? 503 : 200,
        json: { thumbnail_url: coverUrl },
        headers: { "access-control-allow-origin": "*" },
      });
    });
    await page.route(coverUrl, (route) =>
      route.fulfill({
        contentType: "image/svg+xml",
        body: '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24"/>',
        headers: { "access-control-allow-origin": "*" },
      })
    );
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    const release = page.getByRole("button", { name: "Select Huli Na Ba" });
    await expect.poll(() => attempts).toBe(1);
    await expect(release.locator("img")).toHaveCount(0);
    await page.getByRole("button", { name: "Go to album 1" }).click();
    await expect(release.locator("img")).toHaveAttribute("src", coverUrl);
  });
});
