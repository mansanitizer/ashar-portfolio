import { test, expect } from '@playwright/test';

test('phone game supports flags, safe start, larger board and new game', async ({page})=>{
 await page.setViewportSize({width:390,height:844});await page.goto('/#game');
 await expect(page.locator('#mine-board button')).toHaveCount(81);
 await page.locator('[data-mode="flag"]').click();
 await page.locator('[data-index="0"]').click();
 await expect(page.locator('#mine-count')).toHaveText('009');
 await page.locator('[data-index="0"]').click();
 await page.locator('[data-mode="reveal"]').click();
 await page.locator('[data-index="40"]').click();
 await expect(page.locator('#mine-board')).toHaveAttribute('data-state','playing');
 expect(await page.locator('#mine-board .opened').count()).toBeGreaterThan(0);
 await page.locator('#mine-level').selectOption('large');
 await expect(page.locator('#mine-board button')).toHaveCount(256);
 await page.locator('#mine-reset').click();
 await expect(page.locator('#mine-board')).toHaveAttribute('data-state','ready');
});
test('desktop settings persist and manual saver dismisses', async ({page})=>{
 await page.setViewportSize({width:1440,height:900});await page.goto('/#settings');
 await page.locator('#wallpaper').selectOption('plum');
 await page.locator('#crt-setting').check();
 await page.reload();
 await expect(page.locator('#wallpaper')).toHaveValue('plum');
 await expect(page.locator('#crt-setting')).toBeChecked();
 await page.locator('#saver-type').selectOption('stars');
 await page.locator('#saver-preview').click();
 await expect(page.locator('#screensaver')).toBeVisible();
 await page.locator('#saver-exit').press('Escape');await expect(page.locator('#screensaver')).not.toBeVisible();
 await page.locator('#reset-settings').click();await expect(page.locator('#saver-idle')).toHaveValue('0');
});
