import { expect, type Locator, type Page } from '@playwright/test';

const accountMenuContentSelector = '[data-slot="dropdown-menu-content"]';

/** Avatar trigger for the signed-in account menu in the shared shell header. */
export function accountMenuTrigger(page: Page, userDisplayName: string): Locator {
  return page.getByRole('banner').getByRole('button', { name: userDisplayName });
}

/** Opens the account menu and waits until dropdown content is visible (client hydration). */
export async function openAccountMenu(page: Page, userDisplayName: string): Promise<Locator> {
  const trigger = accountMenuTrigger(page, userDisplayName);
  await expect(trigger).toBeVisible();
  await trigger.click();
  const menu = page.locator(accountMenuContentSelector);
  await expect(menu).toBeVisible();
  return menu;
}

/** Opens the account menu and activates an item by its accessible name. */
export async function clickAccountMenuItem(
  page: Page,
  userDisplayName: string,
  itemName: string,
): Promise<void> {
  const menu = await openAccountMenu(page, userDisplayName);
  await menu.getByRole('menuitem', { name: itemName }).click();
}
