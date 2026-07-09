import { expect, test } from '@playwright/test';

test('renders the board and plays one action', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('grid', { name: 'Mech Salvage tactical board' })).toBeVisible();
  await expect(page.getByRole('button', { name: /Rail Shot/i })).toBeVisible();
  await page.getByLabel('Cell 2, 1').click();
  await page.getByRole('button', { name: /Rail Shot/i }).click();
  await page.getByLabel('Cell 5, 1').click();
  await expect(page.getByText('Enemy phase resolves.')).toBeVisible();
  await expect(page.getByText('Striker hits e1 with Rail Shot.')).toBeVisible();
});
