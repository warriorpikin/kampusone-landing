// Local browser test. Account, identity and application requests never leave the fixture.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { randomUUID } from "node:crypto";
const { chromium } = createRequire(import.meta.url)(
  process.env.ACCOUNT_PLAYWRIGHT_MODULE || "playwright",
);
const origin = "http://127.0.0.1:" + Number(process.env.ACCOUNT_PORT || 3315);
const browser = await chromium.launch({
  executablePath: process.env.ACCOUNT_CHROMIUM,
  args: [
    "--no-sandbox",
    "--use-fake-ui-for-media-stream",
    "--use-fake-device-for-media-stream",
  ],
});
try {
  const page = await browser.newPage({
    viewport: { width: 390, height: 850 },
    reducedMotion: "reduce",
  });
  page.setDefaultTimeout(9000);
  const errors = [];
  page.on("pageerror", (e) => errors.push(e.message));
  let signed = false,
    draft = null,
    submitted = null,
    approved = false;
  const school = randomUUID();
  await page.route("**/*", (route) => {
    const req = route.request(),
      url = new URL(req.url()),
      path = url.pathname;
    if (!path.includes("/v1/"))
      return url.origin === origin ? route.continue() : route.abort();
    const send = (json, status = 200) =>
      route.fulfill({
        status,
        json,
        headers: {
          "Access-Control-Allow-Origin": origin,
          "Access-Control-Allow-Credentials": "true",
          "Access-Control-Allow-Headers":
            "Authorization,Content-Type,X-Device-Label",
          "Access-Control-Allow-Methods": "GET,POST,PUT,OPTIONS",
        },
      });
    if (req.method() === "OPTIONS") return send({});
    if (path.endsWith("/refresh"))
      return signed
        ? send({
            accessToken: "example",
            refreshToken: "example",
            expiresIn: 3600,
            user: {
              id: "fixture",
              email: "sample@example.com",
              roles: ["STUDENT"],
              operatorRoles: [],
              universityId: null,
            },
          })
        : send({ error: { code: "UNAUTHENTICATED" } }, 401);
    if (path.endsWith("/payout-setup"))
      return send({
        profiles: [{ id: randomUUID(), agent_type: "VENDOR", display_name: "Campus Example", account: null }],
        providerAvailable: true,
      });
    if (path.endsWith("/payout-setup/banks")) return send({ banks: [] });
    if (path.endsWith("/draft")) {
      if (req.method() === "PUT")
        draft = { ...req.postDataJSON(), updated_at: new Date().toISOString() };
      return send({ draft });
    }
    if (path.endsWith("/applications")) {
      if (req.method() === "POST") {
        submitted = req.postDataJSON();
        return send({ id: randomUUID(), status: "SUBMITTED" });
      }
      return send({
        applications: approved
          ? [
              {
                id: randomUUID(),
                agent_type: "VENDOR",
                display_name: "Campus Example",
                status: "APPROVED",
                bank_status: "VERIFIED",
              },
            ]
          : [],
      });
    }
    if (path.endsWith("/requirements"))
      return send({ privateIdentityReady: true });
    if (path.endsWith("/media")) return send({ id: randomUUID() });
    if (path.endsWith("/student/me")) return send({ profile: {} });
    if (path.endsWith("/student/catalog"))
      return send({
        universities: [{ id: school, name: "University of Benin" }],
      });
    return send({});
  });
  const button = (name) => page.getByRole("button", { name, exact: true });
  const form = page.getByRole("form", { name: "Agent application form" });
  const input = (key, value) => form.locator("#agent-" + key).fill(value);
  const check = (name) => form.getByRole("checkbox", { name }).check();
  const expectTitle = (name) =>
    page.getByRole("heading", { level: 1, name }).waitFor();
  const advance = async (name) => {
    await button("Continue").click();
    await expectTitle(name);
    assert.ok(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= innerWidth + 1,
      ),
    );
  };
  await page.goto(origin + "/agents", { timeout: 50000 });
  await button("Sell").waitFor();
  await page.waitForLoadState("networkidle");
  const art = page.getByRole("group", { name: "Swipe to explore agent roles" });
  const bounds = await art.boundingBox();
  await page.mouse.move(bounds.x + bounds.width - 40, bounds.y + 80);
  await page.mouse.down();
  await page.mouse.move(bounds.x + 40, bounds.y + 90);
  await page.mouse.up();
  await expectTitle(/Share what/);
  await button("Deliver").click();
  await expectTitle(/Deliver on/);
  signed = true;
  for (const role of ["VENDOR", "TUTOR", "RIDER"]) {
    draft = null;
    submitted = null;
    await page.reload();
    await expectTitle(/Choose your role/);
    assert.equal(await page.locator("header").count(), 1);
    await form.locator('[value="' + role + '"]').check();
    await advance(/Let’s meet/);
    await button("Continue").click();
    await form.getByText("Enter your full legal name.").waitFor();
    await input("legalName", "Example Person");
    await input(
      role === "VENDOR" ? "businessName" : "displayName",
      "Campus Example",
    );
    await advance(/A little/);
    await form
      .getByLabel("Birth Year")
      .selectOption(
        String(new Date().getFullYear() - (role === "RIDER" ? 17 : 20)),
      );
    await form.getByLabel("Birth Month").selectOption("01");
    await form.getByLabel("Birth Day").selectOption("03");
    await input("address", "Sample campus street");
    await advance(/Stay in touch/);
    await input("phoneE164", "08000000000");
    if (role === "TUTOR") {
      await form.getByRole("checkbox").uncheck();
      await advance(/Your WhatsApp/);
      await button("Save for later").click();
      await form.getByText(/Application saved/).waitFor();
      await page.reload();
      await expectTitle(/Your WhatsApp/);
      await input("whatsappPhone", "08000000002");
    }
    await advance(/Choose your campus/);
    await form.locator("select").selectOption(school);
    await input("campus", "Ugbowo");
    await advance(/Where you work/);
    await input("serviceLocation", "Main gate");
    if (role !== "VENDOR") await form.getByRole("checkbox").uncheck();
    await button("Save for later").click();
    await form.getByText(/Application saved/).waitFor();
    assert.equal(draft.step, 1);
    await page.reload();
    await expectTitle(/Where you work/);
    assert.equal(
      await form.locator("#agent-serviceLocation").inputValue(),
      "Main gate",
    );
    if (role === "VENDOR") {
      await advance(/Your studies/);
      await input("matricNumber", "ENG2200123");
      await input("department", "Engineering");
      await advance(/Where to find/);
      await input("businessAddress", "Sample business location");
      await advance(/Inside your shop/);
      await check("Restaurant");
    } else if (role === "TUTOR") {
      await advance(/What you teach/);
      await form.locator("textarea").first().fill("MTH 102");
      await form
        .locator("textarea")
        .last()
        .fill("Experience tutoring first years");
      await advance(/Who you teach/);
      await check("100");
    }
    await advance(/Your services/);
    await form.locator("input").fill("Example services");
    await form.locator("select").selectOption({ index: 1 });
    await advance(/How you work/);
    await check("Monday");
    await check("Campus delivery");
    await advance(/Your hours/);
    await form.locator("input").first().fill("10:00");
    await form.locator("input").last().fill("14:00");
    await advance(/Customer support/);
    await form.locator("select").first().selectOption({ index: 1 });
    await form.locator("select").last().selectOption({ index: 1 });
    await advance(/Emergency contact/);
    await input("emergencyContactName", "Sample Contact");
    await input("emergencyContactPhone", "08000000001");
    if (role === "RIDER") {
      await advance(/Your guardian/);
      await input("guardianName", "Example Guardian");
      await form.locator("select").selectOption({ index: 1 });
      await advance(/Guardian contact/);
      await input("guardianPhone", "08000000003");
      await input("guardianEmail", "guardian@example.com");
    }
    await advance(/Confirm your identity/);
    const file = {
      name: "sample.pdf",
      mimeType: "application/pdf",
      buffer: Buffer.from("fixture"),
    };
    await form.locator("input[type=file]").setInputFiles(file);
    await form.getByText(/Uploaded privately/).waitFor();
    await input("nin", "00000000000");
    await advance(/A photo of you/);
    if (role === "VENDOR") {
      await page.evaluate(() => {
        const media = navigator.mediaDevices;
        const open = media.getUserMedia.bind(media);
        media.getUserMedia = async () => {
          media.getUserMedia = open;
          throw new DOMException("Denied by fixture", "NotAllowedError");
        };
      });
    }
    await button("Open camera").click();
    if (role === "VENDOR") {
      await page.getByText("No permission prompt?").click();
      await page.getByText(/If the camera is still blocked/).waitFor();
      await button("Allow camera access").click();
    }
    await button("Take photo").click();
    await button("Use this photo").click();
    await form.getByText("Portrait uploaded").waitFor();
    if (role === "VENDOR") {
      await advance(/Student verification/);
      await form.locator("input[type=file]").setInputFiles(file);
      await form.getByText(/Uploaded privately/).waitFor();
      await advance(/Shop verification/);
      await check(/Use my student/);
    } else if (role === "RIDER") {
      await advance(/verification/);
      await form.locator("input[type=file]").setInputFiles(file);
      await form.getByText(/Uploaded privately/).waitFor();
    }
    await advance(/How we met/);
    await advance(/One last look/);
    assert.equal(await button("Submit application").isDisabled(), true);
    await check(/I have reviewed/);
    await button("Submit application").click();
    await expectTitle(/Application received/);
    assert.equal(submitted.agentType, role);
    assert.equal(submitted.displayName, "Campus Example");
    assert.equal(submitted.portraitSource, "CAMERA");
    assert.equal(submitted.termsAccepted, true);
    if (role === "VENDOR")
      assert.equal(
        submitted.businessDocumentIds[0],
        submitted.studentDocumentId,
      );
    if (role === "RIDER")
      assert.equal(submitted.guardianEmail, "guardian@example.com");
    if (role === "TUTOR")
      assert.equal(submitted.whatsappPhone, "+2348000000002");
    assert.equal(draft.step, 4);
    console.log(
      role + " flow passed, including draft restore, evidence and review",
    );
  }
  draft = null;
  approved = true;
  await page.reload();
  await page.getByText("Your applications", { exact: true }).waitFor();
  await button("Open menu").click();
  const menu = page.getByRole("dialog", { name: "Site menu" });
  for (const name of ["Applications", "Dashboard", "Payouts"])
    await menu.getByRole("link", { name, exact: true }).waitFor();
  await menu.getByRole("button", { name: "Sign out" }).waitFor();
  await button("Close menu").click();
  assert.equal(await page.locator("header").count(), 1);
  await page.goto(origin + "/agents/payouts");
  const permission = page.getByRole("checkbox", { name: /I own or am authorized/ });
  await permission.check();
  for (const width of [320, 390, 1280]) {
    await page.setViewportSize({ width, height: 850 });
    const bounds = await permission.boundingBox();
    assert.equal(bounds.width, 20);
    assert.equal(bounds.height, 20);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
  }
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
