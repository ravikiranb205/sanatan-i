// Optional. Install with: npm install -D playwright && npx playwright install chromium
// Then run while `npm run preview` is serving http://127.0.0.1:4173
import { mkdir } from "node:fs/promises";
import { chromium, devices } from "playwright";

const out = "docs/screenshots";
await mkdir(out, { recursive: true });
const browser = await chromium.launch();
const context = await browser.newContext({ ...devices["iPhone 14"] });
const page = await context.newPage();
const errors = [];
page.on("pageerror", (error) => errors.push(String(error)));
page.on("console", (msg) => {
  if (msg.type() === "error") errors.push(msg.text());
});

await page.goto("http://127.0.0.1:4173/", { waitUntil: "networkidle" });
await page.waitForSelector("text=Today's tithi");
await page.waitForSelector("text=Sanatan-I");
await page.screenshot({ path: `${out}/home.png` });

await page.getByRole("button", { name: "తెలుగు" }).click();
await page.waitForSelector("text=ఈ రోజు తిథి");
await page.screenshot({ path: `${out}/home-telugu.png` });
await page.getByRole("button", { name: "English" }).click();
await page.waitForSelector("text=Today's tithi");

await page.getByRole("link", { name: "Calendar", exact: true }).click();
await page.waitForSelector("text=December 2026");
await page.locator("[data-day='2026-12-20']").click();
await page.waitForSelector("text=Vaikuntha Ekadashi");
await page.screenshot({ path: `${out}/calendar.png` });

await page.getByRole("link", { name: "Vaikuntha Ekadashi" }).click();
await page.waitForSelector("text=What it is");
await page.screenshot({ path: `${out}/festival.png` });

const downloadPromise = page.waitForEvent("download");
await page.getByRole("button", { name: "Add to Calendar" }).click();
const download = await downloadPromise;
if (!download.suggestedFilename().endsWith(".ics")) {
  errors.push(`unexpected download ${download.suggestedFilename()}`);
}

await page.getByRole("link", { name: "Japa", exact: true }).click();
await page.waitForSelector("text=Om Namah Shivaya");
await page.getByRole("button", { name: "Om Namah Shivaya" }).click();
for (let i = 0; i < 5; i += 1) {
  await page.locator("[data-tap]").click();
}
await page.locator(".count-btn b").waitFor();
await page.waitForFunction(() => document.querySelector(".count-btn b")?.textContent === "5");
await page.screenshot({ path: `${out}/chant.png` });

await page.getByRole("button", { name: "Play" }).click();
await page.waitForTimeout(400);
const voice = await page.locator("[data-voice]").innerText();
console.log("voice banner:", voice);

await page.evaluate(async () => {
  const ready = await navigator.serviceWorker.ready;
  return ready.active?.scriptURL || "";
});
await context.setOffline(true);
await page.reload({ waitUntil: "domcontentloaded" });
await page.waitForSelector("text=Sanatan-I", { timeout: 8000 });
const offlineTitle = await page.locator("h1").first().innerText();
console.log("offline title:", offlineTitle);
await context.setOffline(false);

console.log("errors:", errors.length ? errors.join("\n") : "none");
await browser.close();
if (errors.length || offlineTitle !== "Sanatan-I") process.exit(1);
