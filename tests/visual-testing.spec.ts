import { test, expect } from '@playwright/test'
import { faker } from '@faker-js/faker';

test.beforeEach(async ({ page }) => {
    await page.goto('/')
})

test('Visual Testing: Add Owner button visual states before and after filling form', async ({page}) => {
    //1. Navigate to the ONWERS menu and select the "ADD NEW" menu item
    await page.getByRole('button', { name: "OWNERS" }).click()
    await page.getByRole('link', { name: "ADD NEW" }).click()

    //2. On the New Owner page, add a visual assertion that the "Add Owner" button is grayed out and inactive
    await expect(page.getByRole('button', {name: "Add Owner"})).toHaveScreenshot({ maxDiffPixels: 0, animations: 'disabled', })

    //3. Fill out the owner information form
    await page.getByRole('textbox', {name: "First Name"}).fill(faker.person.firstName())
    await page.getByRole('textbox', {name: "Last Name"}).fill(faker.person.lastName())
    await page.getByRole('textbox', {name: "Address"}).fill(faker.location.streetAddress())
    await page.getByRole('textbox', {name: "City"}).fill(faker.location.city())
    await page.getByRole('textbox', {name: "Telephone"}).fill(faker.phone.number({ style: 'mobile' }))

    //4. Add a visual assertion that the "Add Owner" button became active
    await expect(page.getByRole('button', {name: "Add Owner"})).toHaveScreenshot({ maxDiffPixels: 200 })
})