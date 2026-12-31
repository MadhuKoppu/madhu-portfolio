import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test("home page renders and meets the automated accessibility baseline", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page).toHaveTitle(/^Madhu Koppu — /);
  await expect(page.getByRole("heading", { name: /hi, i’m madhu/i })).toBeVisible();
  await expect(page.getByRole("link", { name: /chat with medhai/i })).toBeVisible();
  await expect(page.getByRole("link", { name: /view work/i })).toBeVisible();

  const accessibility = await new AxeBuilder({ page }).analyze();
  expect(accessibility.violations).toEqual([]);
});

test("command palette opens from the keyboard and searches live index items", async ({
  page,
}) => {
  await page.route("**/api/search-index", async (route) => {
    await route.fulfill({
      contentType: "application/json",
      body: JSON.stringify([
        { label: "MedhAI", href: "/projects/medhai", category: "Projects" },
      ]),
    });
  });
  await page.goto("/");
  await page.keyboard.press("Control+k");
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByRole("textbox", { name: /search pages/i }).fill("medhai");
  await expect(page.getByRole("option", { name: "MedhAI Projects" })).toHaveAttribute(
    "href",
    "/projects/medhai",
  );
});

test("chat streams a grounded reply and source chip", async ({ page }) => {
  await page.route("**/api/chat", async (route) => {
    await route.fulfill({
      contentType: "text/event-stream",
      body: [
        'data: {"token":"Madhu migrated React 15 components to React 18."}\n\n',
        'data: {"done":true,"sources":["Experience - Macy\'s"]}\n\n',
      ].join(""),
    });
  });
  await page.goto("/chat");
  await page.getByLabel(/ask medhai a question/i).fill("What did Madhu do at Macy's?");
  await page.getByRole("button", { name: "Send" }).click();
  await expect(page.getByText(/migrated react 15 components/i)).toBeVisible();
  await expect(page.getByText("from: Experience - Macy's")).toBeVisible();
});

test("contact form validates required fields before making a request", async ({
  page,
}) => {
  await page.goto("/contact");
  await page.getByLabel("Name").fill("Alex");
  await page.getByLabel("Email").fill("alex@example.com");
  await page.getByLabel("Message").fill("Short");
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByText("Message must be at least 10 characters.")).toBeVisible();
});

test("recruiter mode, light theme and the experience timeline stay accessible", async ({
  page,
}) => {
  await page.addInitScript(() => localStorage.setItem("theme", "light"));
  await page.goto("/about");
  const toggle = page.getByRole("button", { name: /details for macy/i });
  await toggle.click();
  await expect(toggle).toHaveAttribute("aria-expanded", "true");
  await expect(page.getByText(/migrated react 15 components/i)).toBeVisible();

  await page.getByRole("switch", { name: "Recruiter mode" }).click();
  await expect(
    page.getByRole("complementary", { name: "Recruiter summary" }),
  ).toBeVisible();

  const accessibility = await new AxeBuilder({ page }).analyze();
  expect(accessibility.violations).toEqual([]);

  await page.getByRole("button", { name: "Exit recruiter mode" }).click();
  await expect(
    page.getByRole("complementary", { name: "Recruiter summary" }),
  ).toBeHidden();
});

for (const path of [
  "/projects",
  "/projects/gatekeeper-mcp",
  "/work",
  "/work/medhai",
  "/work/netrai",
  "/notes",
  "/notes/idempotent-llm-calls",
  "/notes/agents-quote-text-nobody-can-see",
  "/architecture",
  "/recruiter",
]) {
  test(`${path} is accessible and fits a phone screen`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    const pageErrors: string[] = [];
    page.on("pageerror", (error) => pageErrors.push(error.message));
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(path);

    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      new RegExp(`${path}$`),
    );
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
    // Heading order inside live READMEs is decided by those repositories.
    const accessibility = await new AxeBuilder({ page })
      .disableRules("heading-order")
      .analyze();
    expect(accessibility.violations).toEqual([]);
    expect(pageErrors).toEqual([]);
  });
}

test("chat declines a question it has no verified fact for", async ({ request }) => {
  const response = await request.post("/api/chat", {
    data: { question: "What is the capital of France?" },
  });
  const tokens = [...(await response.text()).matchAll(/"token":"([^"]*)"/g)];
  expect(tokens.map((match) => match[1]).join("")).toContain(
    "don’t have verified information",
  );
});
