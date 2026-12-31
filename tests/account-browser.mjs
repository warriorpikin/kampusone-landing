// Run against a local Next server. All account and application requests use fixtures.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
const { chromium } = createRequire(import.meta.url)(process.env.ACCOUNT_PLAYWRIGHT_MODULE || "playwright");
const origin = "http://127.0.0.1:" + Number(process.env.ACCOUNT_PORT || 3315);
const browser = await chromium.launch({ executablePath: process.env.ACCOUNT_CHROMIUM, args: ["--no-sandbox"] });
const session = { accessToken:"example", refreshToken:"example", expiresIn:1200,
  user:{id:"fixture",email:"student@example.com",roles:["STUDENT"],operatorRoles:[],universityId:null} };
let authenticated = false;
try {
  const page = await browser.newPage({ reducedMotion:"reduce" });
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.route("**/*", route => {
    const request = route.request(), url = new URL(request.url()), path = url.pathname;
    if (!path.includes("/v1/")) return url.origin === origin ? route.continue() : route.abort();
    const send = (body, status = 200) => route.fulfill({ status, json: body, headers: {
      "Access-Control-Allow-Origin":origin, "Access-Control-Allow-Credentials":"true",
      "Access-Control-Allow-Headers":"Authorization,Content-Type,X-Device-Label", "Access-Control-Allow-Methods":"GET,POST,OPTIONS",
    } });
    if (request.method() === "OPTIONS") return send({});
    if (path.endsWith("/refresh")) return authenticated ? send(session) : send({error:{code:"UNAUTHENTICATED"}},401);
    if (path.endsWith("/register")) return send({status:"verification_required"});
    if (["/login","/verify-email","/email-code/verify"].some(end => path.endsWith(end))) {
      authenticated = true;
      return send(session);
    }
    if (path.endsWith("/logout")) { authenticated=false; return send({status:"signed_out"}); }
    if (path.endsWith("/applications")) return send({applications:[]});
    if (path.endsWith("/applications/requirements")) return send({privateIdentityReady:true});
    if (path.endsWith("/applications/draft")) return send({draft:null});
    if (path.endsWith("/student/me")) return send({profile:{}});
    if (path.endsWith("/student/catalog")) return send({universities:[{id:"uniben",name:"University of Benin"}]});
    return send({status:"accepted"});
  });
  const button = name => page.getByRole("button", { name, exact:true });
  const wideEnough = async () => {
    for (const width of [320,390,834,1280,3440]) {
      await page.setViewportSize({ width, height:850 });
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true);
    }
    await page.setViewportSize({ width:390, height:850 });
  };
  for (const route of ["/signin","/signup","/agents"]) {
    await page.goto(origin + route);
    await page.evaluate(() => document.fonts.ready);
    await wideEnough();
  }
  await button("Teach").click();
  await page.getByText(/Turn a hard topic/).waitFor();
  await button("Deliver").click();
  await page.getByText(/Pick up an order/).waitFor();
  await page.goto(origin + "/signup");
  assert.equal(await page.getByRole("button", { name:/Continue with Apple/ }).count(),0);
  assert.ok(await page.getByRole("button", { name:/Continue with Google/ }).isEnabled());
  assert.equal(await page.getByRole("form", { name:"Other ways to sign in" }).getAttribute("action"),"/auth-callback?next=%2Faccount");
  await page.getByLabel("First name").fill("Test");
  await page.getByLabel("Last name").fill("Student");
  await page.getByLabel("Email address").fill(session.user.email);
  await page.getByPlaceholder("At least 10 characters").fill("Example only 2026");
  await page.getByRole("checkbox").check();
  await button("Create account").click();
  await page.getByLabel("Verification code").fill("123456");
  await button("Verify email").click();
  await page.waitForURL("**/account");
  await page.getByText(session.user.email).waitFor();
  await page.goto(origin + "/agents");
  await page.getByRole("heading", { name:/Choose your role/i }).waitFor();
  await page.locator(".application-layout").waitFor();
  await wideEnough();
  await page.goto(origin+"/account");
  await page.getByRole("main").getByRole("button",{name:"Sign out",exact:true}).click();
  await page.getByRole("main").getByRole("link",{name:"Sign in",exact:true}).waitFor();
  await page.goto(origin + "/signin?next=%2Fagents");
  await button("Forgot password?").click();
  await page.getByLabel("Email address").fill(session.user.email);
  await button("Send reset code").click();
  await page.getByLabel("Verification code").fill("123456");
  await page.getByPlaceholder("At least 10 characters").fill("Example only 2026");
  await button("Save new password").click();
  await page.getByText(/Password updated/).waitFor();
  await button("Sign in with an email code").click();
  await button("Send code").click();
  await page.getByLabel("Verification code").fill("123456");
  await button("Verify and sign in").click();
  await page.waitForURL("**/agents");
  assert.deepEqual(errors, []);
  console.log("Account and agent flow checks passed.");
} finally { await browser.close(); }
