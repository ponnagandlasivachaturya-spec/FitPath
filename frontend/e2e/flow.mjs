// End-to-end check: real browser + real backend + real database.
// Needs: backend running, `npm run seed` done, frontend running (npm run dev or preview).
// Run once: npx playwright-core install chromium     Then: npm run e2e
// Env: APP_URL (default http://localhost:5173), CHROMIUM_PATH (optional)
import { chromium } from 'playwright-core';

const APP = process.env.APP_URL || 'http://localhost:5173';
const browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH || undefined });
let failed = 0;
const check = (cond, msg) => { console.log((cond ? 'PASS ' : 'FAIL ') + msg); if (!cond) failed++; };
const PAGES = ['Home', 'Workouts', 'Nutrition', 'Water', 'Sleep', 'Profile'];

async function newPage(width = 1200, height = 900) {
  const page = await browser.newPage({ viewport: { width, height } });
  page.setDefaultTimeout(10000);
  return page;
}
const mainText = page => page.locator('main').innerText();
const nav = (page, name) => page.getByRole('button', { name: new RegExp(name) }).first().click();

try {
  // ---- 1. Demo account (read-only): figures + layout on phone/tablet/desktop widths
  for (const width of [1200, 768, 390]) {
    const page = await newPage(width, width === 390 ? 844 : 900);
    await page.goto(APP);
    await page.getByRole('button', { name: 'View demo account' }).click();
    await page.getByText('Hi, Demo user').waitFor();
    if (width === 1200) {
      const t = await mainText(page);
      check(t.includes('1000 of 2200 kcal'), 'demo: calories 1000 of 2200');
      check(t.includes('750 of 2500 ml'), 'demo: water 750 of 2500');
      check(t.includes('7.4 of 8 h'), 'demo: sleep 7.4 of 8');
      check(t.includes('115 of 240 min'), 'demo: active 115 of 240');
    }
    let overflow = [];
    for (const name of PAGES) {
      await nav(page, name);
      await page.waitForTimeout(250);
      const o = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      if (o > 1) overflow.push(`${name} (+${o}px)`);
    }
    check(overflow.length === 0, `layout at ${width}px: no horizontal scroll on any page${overflow.length ? ' -> ' + overflow.join(', ') : ''}`);
    if (width === 390) {
      const boxes = await page.locator('nav button').evaluateAll(els => els.map(e => e.getBoundingClientRect()));
      check(boxes.length === 6 && boxes.every(b => b.left >= 0 && b.right <= 390), 'phone: all 6 tabs fit inside the screen');
      await nav(page, 'Home');
      await page.screenshot({ path: 'e2e/phone-home.png' });
    }
    await page.close();
  }

  // ---- 2. Brand-new account: empty state, then every tracker saves to the database
  const page = await newPage();
  const email = `e2e${Date.now()}@test.com`;
  await page.goto(APP);
  await page.getByRole('button', { name: 'Sign up' }).click();
  await page.getByLabel('Name').fill('E2E Tester');
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill('secret1');
  await page.getByRole('button', { name: 'Sign up' }).first().click();
  await page.getByText('Hi, E2E Tester').waitFor();
  let t = await mainText(page);
  check(t.includes('Nothing logged yet') && t.includes('0 of 2200 kcal'), 'new account starts empty');

  await nav(page, 'Workouts');
  await page.getByLabel('Minutes').fill('20');
  await page.getByRole('button', { name: 'Add workout' }).click();
  await page.getByText('20 min, 250 kcal').waitFor();
  check(true, 'workout added');
  await page.getByRole('button', { name: 'Remove' }).first().click();
  await page.waitForFunction(() => !document.body.innerText.includes('20 min, 250 kcal'));
  check(true, 'workout removed');

  await nav(page, 'Nutrition');
  await page.getByLabel('Meal or food').fill('Apple');
  await page.getByLabel('Calories', { exact: true }).fill('95');
  await page.getByRole('button', { name: 'Add meal' }).click();
  await page.waitForFunction(() => document.body.innerText.includes('95 of 2200 kcal'));
  check(true, 'meal added, total 95 kcal');

  await nav(page, 'Water');
  await page.getByRole('button', { name: 'Add 250 ml' }).click();
  await page.waitForFunction(() => document.body.innerText.includes('250 of 2500'));
  check(true, 'water added');
  await page.getByRole('button', { name: 'Undo last entry' }).click();
  await page.waitForFunction(() => document.body.innerText.includes('0 of 2500'));
  check(true, 'water undo');

  await nav(page, 'Sleep');
  await page.getByLabel('Hours slept').fill('6.5');
  await page.getByRole('button', { name: 'Save sleep' }).click();
  await page.getByText('Saved.').waitFor();
  check(true, 'sleep saved');

  await nav(page, 'Profile');
  await page.getByRole('button', { name: 'Edit profile' }).click();
  await page.getByLabel('Bio').fill('Testing from the browser');
  await page.getByRole('button', { name: 'Save changes' }).click();
  await page.getByText('Testing from the browser').waitFor();
  check(true, 'profile saved');

  await page.reload();
  await page.getByText('E2E Tester').first().waitFor();
  await nav(page, 'Nutrition');
  await page.getByText('Apple').first().waitFor();
  check(true, 'data still there after a page refresh');

  await nav(page, 'Profile');
  await page.getByRole('button', { name: 'Log out' }).click();
  await page.getByLabel('Email').fill(email);
  await page.getByLabel('Password').fill('wrongpass');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.getByText('Invalid email or password').waitFor();
  check(true, 'wrong password shows an error');
  await page.getByLabel('Password').fill('secret1');
  await page.getByRole('button', { name: 'Sign in' }).click();
  await page.getByText('Hi, E2E Tester').waitFor();
  check(true, 'logging back in works');
  await page.close();
} catch (e) {
  console.log('FAIL unexpected error: ' + e.message.split('\n')[0]);
  failed++;
} finally {
  await browser.close();
}
console.log(failed ? `\n${failed} check(s) failed` : '\nAll checks passed');
process.exit(failed ? 1 : 0);
