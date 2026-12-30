import { test, expect } from '@playwright/test';

test('desktop recruiter can download authentic CV without another click', async ({ page }) => {
  await page.setViewportSize({width:1440,height:900});
  await page.goto('/');
  await expect(page.getByRole('heading',{name:'Ashar Rai Mujeeb',exact:true})).toBeVisible();
  const link=page.locator('.action-row .download');
  await expect(link).toBeVisible();
  const downloading=page.waitForEvent('download');await link.click();
  const download=await downloading;
  expect(download.suggestedFilename()).toBe('Ashar-Rai-Mujeeb-CV.pdf');
  await page.locator('.window-tabs [data-app="work"]').click();
  await page.getByRole('link',{name:/KYC & authentication/}).click();
  await expect(page.getByRole('heading',{name:/KYC & authentication/})).toBeVisible();
});
test('phone has no horizontal overflow, lab projects and approved empty blog', async ({ page }) => {
  await page.setViewportSize({width:390,height:844});
  await page.goto('/');
  expect(await page.locator('html').evaluate(e=>e.scrollWidth<=e.clientWidth)).toBeTruthy();
  await expect(page.locator('.action-row .download')).toBeVisible();
  await page.locator('.shortcuts [data-app="lab"]').click();
  await expect(page.getByRole('heading',{name:'Grandpa Guru'})).toBeVisible();
  await page.locator('.shortcuts [data-app="blog"]').click();
  await expect(page.getByText('No published entries yet.')).toBeVisible();
});
