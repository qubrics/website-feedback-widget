import { expect, test } from "@playwright/test";

test("a legacy script embed opens the existing widget and emits both event names", async ({ page }) => {
  let shouldAccept = false;
  await page.route("**/embed-feedback", (route) =>
    route.fulfill({ status: shouldAccept ? 200 : 503, json: { ok: shouldAccept } })
  );
  await page.route("**/embed-proof", (route) =>
    route.fulfill({
      contentType: "text/html; charset=utf-8",
      body: `
        <!doctype html>
        <button data-sendmux-feedback-button>Open feedback</button>
        <sendmux-feedback endpoint="/embed-feedback"></sendmux-feedback>
        <output></output>
        <script>
          window.sendmuxFeedback = { config: { title: "Tell us what happened" } };
          for (const prefix of ["qubrics-feedback", "sendmux-feedback"]) {
            for (const action of ["open", "close", "category", "submit", "success", "error"]) {
              const name = prefix + ":" + action;
              document.addEventListener(name, () => {
                document.querySelector("output").textContent += name + " ";
              });
            }
          }
        </script>
        <script src="/dist/sendmux-feedback.iife.js"></script>
      `
    })
  );

  await page.goto("/embed-proof");
  await page.getByRole("button", { name: "Open feedback" }).click();
  await expect(page.getByRole("dialog", { name: "Tell us what happened" })).toBeVisible();
  await expect(page.locator("sendmux-feedback")).toHaveCount(1);
  await expect(page.getByRole("link", { name: "Powered by Qubrics" })).toHaveAttribute("href", "https://qubrics.com");
  expect(await page.evaluate(() => "SendmuxFeedback" in window)).toBe(true);

  await page.getByRole("radio", { name: /Something broke/ }).click();
  await page.getByLabel("Your issue").fill("The CSV export stopped.");
  await page.getByRole("button", { name: "Send issue" }).click();
  const retry = page.getByRole("button", { name: "Try again" });
  await expect(retry).toBeVisible();
  shouldAccept = true;
  await retry.click();
  await expect(page.getByText("Thanks — we got it")).toBeVisible();

  await page.evaluate(() => window.sendmuxFeedback?.close?.());
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(page.locator("output")).toHaveText(
    ["open", "category", "submit", "error", "submit", "success", "close"]
      .map((action) => `qubrics-feedback:${action} sendmux-feedback:${action}`)
      .join(" ")
  );

  await page.evaluate(() => window.sendmuxFeedback?.open?.());
  await expect(page.getByRole("dialog")).toBeVisible();
});

test("the legacy ESM filename exports the working widget API", async ({ page }) => {
  await page.route("**/dist/qubrics-feedback.js", (route) => route.abort());
  await page.route("**/embed-proof", (route) =>
    route.fulfill({ contentType: "text/html", body: "<!doctype html><sendmux-feedback></sendmux-feedback>" })
  );
  await page.goto("/embed-proof");
  await page.evaluate(async () => {
    const bundle = "/dist/sendmux-feedback.js";
    const { openSendmuxFeedback } = await import(bundle);
    openSendmuxFeedback({ title: "Feedback from the legacy module" });
  });
  await expect(page.getByRole("dialog", { name: "Feedback from the legacy module" })).toBeVisible();
});

test("the Qubrics script uses the Qubrics element, trigger, and configuration", async ({ page }) => {
  await page.route("**/embed-proof", (route) =>
    route.fulfill({
      contentType: "text/html; charset=utf-8",
      body: `
        <!doctype html>
        <button data-qubrics-feedback-button>Open feedback</button>
        <qubrics-feedback></qubrics-feedback>
        <script>
          window.sendmuxFeedback = { config: { title: "Tell us what happened" } };
          window.qubricsFeedback = { config: { buttonLabel: "Share feedback" } };
        </script>
        <script src="/dist/qubrics-feedback.iife.js"></script>
      `
    })
  );

  await page.goto("/embed-proof");
  await expect(page.getByRole("button", { name: "Share feedback" })).toBeVisible();
  await page.getByRole("button", { name: "Open feedback" }).click();
  await expect(page.getByRole("dialog", { name: "Tell us what happened" })).toBeVisible();
  await expect(page.locator("qubrics-feedback")).toHaveCount(1);
  await expect(page.getByRole("link", { name: "Powered by Qubrics" })).toBeVisible();

  await page.evaluate(() => window.qubricsFeedback?.close?.());
  await expect(page.getByRole("dialog")).toBeHidden();
});

test("opens, submits, and shows success", async ({ page }) => {
  await page.route("**/demo-feedback", async (route) => {
    const body = route.request().postDataJSON();
    expect(body.feedback_type).toBe("issue");
    expect(body.message).toBe(
      "The export button failed after I selected CSV, expected a download, and stayed stuck on the logs page with no error message."
    );
    await route.fulfill({ json: { ok: true } });
  });

  await page.goto("/");
  await page.getByRole("button", { name: "Open feedback" }).click();
  await page.getByRole("radio", { name: /Something broke/ }).click();
  await page.getByLabel("Your issue").fill(
    "The export button failed after I selected CSV, expected a download, and stayed stuck on the logs page with no error message."
  );
  await page.getByRole("button", { name: "Send issue" }).click();

  await expect(page.getByText("Thanks — we got it")).toBeVisible();
  await expect(page.getByText("Your issue is on its way to the team.")).toBeVisible();
});

test("requires enough message detail before submitting", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Open feedback" }).click();
  await page.getByRole("radio", { name: /Something broke/ }).click();
  await page.getByLabel("Your issue").fill("Too short.");
  await page.getByRole("button", { name: "Send issue" }).click();

  await expect(page.getByText("Add a little more detail (100+ characters).")).toBeVisible();
});

test("updates message copy and supports going back to choose a category", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Open feedback" }).click();

  await page.getByRole("radio", { name: /feature request or improvement/ }).click();
  await expect(page.getByLabel("Your idea")).toHaveAttribute("placeholder", /feature you would like to see/);
  await expect(page.getByRole("button", { name: "Send idea" })).toBeVisible();
  await expect(page.getByText("Thanks — we got it")).toBeHidden();

  await page.getByRole("button", { name: "Back to categories" }).click();
  await page.getByRole("radio", { name: /general note/ }).click();
  await expect(page.getByLabel("Your feedback")).toHaveAttribute("placeholder", /context that helps the team/);
  await expect(page.getByRole("button", { name: "Send feedback" })).toBeVisible();
});

test("supports keyboard opening from the launcher", async ({ page }) => {
  await page.goto("/");
  await page.locator("qubrics-feedback").evaluate((element) => {
    const launcher = element.shadowRoot?.querySelector("button");
    (launcher as HTMLButtonElement | null)?.focus();
  });

  await page.keyboard.press("Enter");
  await expect(page.getByRole("radio", { name: /Something broke/ })).toBeVisible();
});
