import { test, expect } from "@playwright/test";

const requestId = "01a221bc-146d-72fd-80c3-ec3ee23cbb65";

test("registration exposes safe real-error diagnostics without retrying or leaking inputs", async ({ page }) => {
  const logs: string[] = [];
  const sent: { path: string; body: Record<string, unknown> }[] = [];
  page.on("console", message => {
    if (message.type() === "warning") logs.push(message.text());
  });
  await page.route("https://auth.qazaqtrip.test/**", async route => {
    const req = route.request();
    if (req.method() === "OPTIONS") {
      await route.fulfill({ status: 204, headers: { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "*" } });
      return;
    }
    const path = new URL(req.url()).pathname;
    sent.push({ path, body: req.postDataJSON() });
    await route.fulfill({
      status: 429, contentType: "application/json",
      headers: {
        "access-control-allow-origin": "*", "x-supabase-api-version": "2024-01-01",
        "sb-request-id": requestId, "access-control-expose-headers": "x-supabase-api-version,sb-request-id",
      },
      body: JSON.stringify({ code: "over_email_send_rate_limit", message: "email rate limit exceeded" }),
    });
  });
  await page.goto("/signup");
  await page.getByTestId("auth-name").fill("Diagnostic private name");
  await page.getByTestId("auth-email").fill("private-diagnostic@example.com");
  await page.getByTestId("auth-password").fill("private-password-123!");
  await page.getByTestId("auth-confirm").fill("private-password-123!");
  await page.getByTestId("auth-submit").click();
  await expect(page.getByRole("alert")).toContainText("серверный лимит отправки писем");
  await page.getByTestId("auth-diagnostic").locator("summary").click();
  const emailDetails = page.getByTestId("auth-diagnostic");
  await expect(emailDetails).toContainText("over_email_send_rate_limit");
  await expect(emailDetails).toContainText(requestId);
  expect(sent.filter(call => call.path.endsWith("/signup"))).toHaveLength(1);
  await expect(page.getByRole("alert")).not.toContainText(/подожд/i);

  const visibleDiagnostics = await page.getByTestId("auth-diagnostic").innerText();
  const allLogs = logs.join("\n");
  expect(allLogs).toContain("[QazaqTrip Auth]");
  for (const value of ["private-diagnostic@example.com", "private-password-123!", "Diagnostic private name"]) {
    expect(visibleDiagnostics).not.toContain(value);
    expect(allLogs).not.toContain(value);
  }
});
