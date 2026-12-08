import { test } from '../fixture'
import { expect } from '@playwright/test'

test.beforeEach(async ({ page }) => {
    await page.goto('/')
})

test('Validate Visit and Pet Deletion', async ({ page, owner, pet, visit }) => {

    // 1. Navigate to Owners Page
    await page.getByRole('button', { name: " Owners" }).click()
    await page.getByRole('link', { name: " Search" }).click()

    // 2. From the owners lists, select the expected owner
    await page.getByRole('link', { name: `${owner.firstName} ${owner.lastName}` }).click()

    // 3. Validate the owner's name in the Owner Information Page. 
    await expect(page.locator('.ownerFullName')).toHaveText(`${owner.firstName} ${owner.lastName}`)

    // 4. Delete the registered visit of the pet
    await page.getByRole('button', { name: 'Delete Visit' }).click()

    //5 . Validate that the visit is no longer displayed
    await expect(page.locator('app-pet-list', { hasText: pet.name }).getByRole('cell', { name: visit.description, exact: true })).not.toBeVisible()

    // 6. Delete the owner's pet
    await page.getByRole('button', { name: 'Delete Pet' }).click()

    // 7 . Validate that the pet was deleted
    await expect(page.locator('app-pet-list', { hasText: pet.name })).not.toBeVisible()
})
