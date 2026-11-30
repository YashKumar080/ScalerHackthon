import { test, expect } from '@playwright/test';

test('happy path: demo scenario locks tomato via Seller Flip and checks Bill Guard', async ({
  page,
}) => {
  await page.goto('/?demo=1');

  await expect(page.getByText('Demo Mode (?demo=1)')).toBeVisible();
  await page.getByRole('button', { name: /1\. Happy path/i }).click();

  // ReadbackSheet opens with ₹40 and ConfusableChip
  await expect(page.getByRole('dialog', { name: 'Verify price readback' })).toBeVisible();
  await expect(page.getByText('not 14')).toBeVisible();

  // Flip to seller and confirm
  await page.getByRole('button', { name: /Flip to seller/i }).click();
  await expect(page.getByRole('dialog', { name: 'Seller confirmation screen' })).toBeVisible();
  await page.getByRole('button', { name: /YES/i }).click();

  // Tomato appears in basket with ₹40 total
  await expect(page.getByText('Total locked')).toBeVisible();
  await expect(page.getByText('₹40').first()).toBeVisible();

  // Navigate to Bill Guard
  await page.getByRole('button', { name: 'Bill' }).click();
  await expect(page.getByRole('heading', { name: 'Bill Guard' })).toBeVisible();
  await expect(page.getByText('Matches locked price')).toBeVisible();
});
