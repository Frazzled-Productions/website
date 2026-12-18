// Start Next with KOFI_URL=https://panel.invalid on 127.0.0.1:3460.
// Run with Playwright and its Chromium installed (see the change tasks).
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';

const { chromium } = createRequire(import.meta.url)('playwright');

async function check(browser) {
  const page = await browser.newPage();
  page.setDefaultTimeout(5000);
  await page.route('https://panel.invalid/**', route =>
    route.fulfill({ contentType: 'text/html', body: '<button>Panel control</button>' }));
  await page.goto('http://127.0.0.1:3460/');
  const trigger = page.locator('.kofi-button');
  const close = page.locator('.kofi-modal-close');
  const fallback = page.locator('.kofi-modal-fallback');
  const panel = page.frameLocator('.kofi-modal-iframe').getByRole('button');
  const press = key => page.keyboard.press(key);
  const focused = async (locator, step) => {
    assert.ok(await locator.evaluate(el => el.matches(':focus')), step);
  };

  await trigger.focus();
  await press('Enter');
  await panel.waitFor();
  await focused(close, 'initial focus');
  await trigger.evaluate(el => el.focus());
  await focused(close, 'background is inert');
  await press('Shift+Tab');
  await focused(fallback, 'reverse wrap from Close');
  await press('Tab');
  await focused(close, 'forward wrap to Close');
  await press('Tab');
  await focused(panel, 'enter cross-origin frame');
  await press('Escape');
  await focused(panel, 'frame Escape stays in frame');
  await press('Tab');
  await focused(fallback, 'leave frame');
  await press('Tab');
  await focused(close, 'reach Close after frame');
  await press('Enter');
  await close.waitFor({ state: 'detached' });
  await focused(trigger, 'return after Close');

  for (const action of ['Escape', 'backdrop']) {
    await press('Enter');
    await close.waitFor();
    if (action === 'Escape') await press('Escape');
    else await page.mouse.click(5, 5);
    await close.waitFor({ state: 'detached' });
    await focused(trigger, 'return after ' + action);
  }
}

chromium.launch().then(browser => check(browser).finally(() => browser.close()));
