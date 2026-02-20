import { test, expect } from '@playwright/test';

test('homepage has title and menu items', async ({ page }) => {
  await page.goto('/');

  // Expect a title "to contain" a substring.
  await expect(page).toHaveTitle(/Gharcha Swad/);

  // Check if menu grid is visible
  const menuGrid = page.locator('.grid');
  await expect(menuGrid).toBeVisible();

  // Check if at least one menu card is visible
  const menuCards = page.getByTestId(/menu-card-/);
  await expect(menuCards.first()).toBeVisible();

  // Check Add to Cart button
  const addToCartBtn = page.getByRole('button', { name: /Add to Cart/i }).first();
  await expect(addToCartBtn).toBeVisible();
});
