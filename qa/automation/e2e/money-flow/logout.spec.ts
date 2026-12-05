/**
 * Logout flow — headed mode so failures are visible in the browser.
 *
 * Tests:
 *  1. Login via UI → confirm on dashboard
 *  2. Click logout icon → modal appears
 *  3. Confirm → logout API called with 200 → land on /login
 *  4. Navigate to / → redirected to /login (refresh cookie revoked)
 *  5. Cancel logout → stays on dashboard
 */
import { test, expect } from './support/fixtures';

test.use({ headless: false });

test('logout destroys session — cannot return to dashboard without logging in', async ({ page, user }) => {

  // ── Step 1: Login through the UI so the refresh cookie is set ──────────
  await page.goto('/login');
  await page.waitForURL('**/login');
  await page.fill('input[type="email"]', user.email);
  await page.fill('input[type="password"]', user.password);
  await page.click('button[type="submit"]');
  await page.waitForURL('http://localhost:3000/', { timeout: 10_000 });
  console.log('✅ Logged in — on dashboard');

  // ── Step 2: Click the logout icon in the sidebar ───────────────────────
  const logoutBtn = page.locator('button[aria-label="Sign out"]');
  await expect(logoutBtn).toBeVisible({ timeout: 5_000 });
  await logoutBtn.click();
  console.log('✅ Clicked logout button');

  // ── Step 3: Confirmation modal must appear ─────────────────────────────
  const modal = page.locator('[role="dialog"]');
  await expect(modal).toBeVisible({ timeout: 3_000 });
  await expect(modal.locator('h2')).toHaveText('Sign Out?');
  console.log('✅ Modal visible');

  // ── Step 4: Intercept logout API, click confirm ────────────────────────
  const logoutPromise = page.waitForRequest(
    req => req.url().includes('/api/v1/auth/logout') && req.method() === 'POST',
    { timeout: 5_000 }
  );
  await modal.locator('button', { hasText: 'Sign Out' }).click();

  const logoutReq = await logoutPromise;
  const logoutResp = await logoutReq.response();
  const status = logoutResp?.status();
  console.log(`Logout API → HTTP ${status}`);
  expect(status, `Logout endpoint returned ${status} — must be 200. Cookie not cleared.`).toBe(200);

  // ── Step 5: Must land on /login ────────────────────────────────────────
  await page.waitForURL('**/login', { timeout: 10_000 });
  await expect(page).toHaveURL(/\/login/);
  console.log('✅ On /login after logout');

  // ── Step 6: Navigate to / — middleware must redirect back to /login ─────
  await page.goto('/');
  await page.waitForURL('**/login', { timeout: 5_000 });
  await expect(page).toHaveURL(/\/login/, {
    message: 'Session was NOT destroyed — user can still access dashboard after logout'
  });
  console.log('✅ / → /login redirect confirmed — session fully destroyed');
});

test('logout cancel keeps user logged in', async ({ page, user }) => {
  await page.goto('/login');
  await page.fill('input[type="email"]', user.email);
  await page.fill('input[type="password"]', user.password);
  await page.click('button[type="submit"]');
  await page.waitForURL('http://localhost:3000/', { timeout: 10_000 });

  const logoutBtn = page.locator('button[aria-label="Sign out"]');
  await expect(logoutBtn).toBeVisible({ timeout: 5_000 });
  await logoutBtn.click();

  const modal = page.locator('[role="dialog"]');
  await expect(modal).toBeVisible({ timeout: 3_000 });
  await modal.locator('button', { hasText: 'Cancel' }).click();
  await expect(modal).not.toBeVisible({ timeout: 2_000 });
  await expect(page).toHaveURL('http://localhost:3000/');
  console.log('✅ Cancel keeps user on dashboard');
});
