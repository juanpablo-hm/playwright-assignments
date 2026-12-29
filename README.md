# Playwright UI Testing Mastery: Assignments

My assignments from Bondar Academy's *Playwright UI Testing Mastery* course: UI and API tests in TypeScript against the [PetClinic app](https://petclinic.bondaracademy.com). I wrote the test code by hand, without coding agents. Each assignment goes through a pull request reviewed by Artem Bondar, and I apply his corrections.

## What it covers

25 tests across 10 spec files, in course order:

| Topic | Spec | Tests | Worth looking at |
| --- | --- | :-: | --- |
| Input fields | [`inputFields.spec.ts`](tests/inputFields.spec.ts) | 3 | Edit, cancel and required-field validation; the edited pet type is restored at the end |
| Checkboxes | [`checkBoxes.spec.ts`](tests/checkBoxes.spec.ts) | 3 | Looping over every checkbox and checking the summary field stays in sync |
| Lists and dropdowns | [`listsAndDropDown.spec.ts`](tests/listsAndDropDown.spec.ts) | 2 | `selectOption()` in a loop, with an assertion for each value |
| Dialog boxes | [`dialogBoxes.spec.ts`](tests/dialogBoxes.spec.ts) | 1 | Checking the message of a native dialog before accepting it |
| Web tables | [`webTables.spec.ts`](tests/webTables.spec.ts) | 7 | Finding rows by their content and comparing lists collected from two different pages |
| Date pickers | [`datepicker.spec.ts`](tests/datepicker.spec.ts) | 2 | Dates relative to today, paging back through the calendar until the right month appears |
| API mocking and interception | [`working-with-api.spec.ts`](tests/working-with-api.spec.ts) | 2 | A fully mocked response next to a modified real one |
| API requests | [`api-requests.spec.ts`](tests/api-requests.spec.ts) | 3 | Test data created through the API and checked in the UI |
| Fixtures | [`test-fixtures.spec.ts`](tests/test-fixtures.spec.ts) | 1 | Chained fixtures with API setup and cleanup |
| Visual testing | [`visual-testing.spec.ts`](tests/visual-testing.spec.ts) | 1 | Element screenshots of a button, disabled and then enabled |

The course template also includes one sample test, [`homework.spec.ts`](tests/homework.spec.ts), which checks that the home page loads. It is not counted above.

## Worth a look

### 1. Chained fixtures: owner > pet > visit

Each fixture depends on the previous one, so a test that asks for `visit` gets an owner and a pet too. All three are created through the API, and the owner is deleted after the test. From [`fixture.ts`](fixture.ts):

```ts
owner: async ({ request }, use) => {
    const owner = await createOwner(request)
    await use(owner)
    await deleteOwner(request, owner.id)
},

pet: async ({ request, owner }, use) => {
    const pet = await createPet(request, owner.firstName, owner.lastName,
        owner.address, owner.city, owner.telephone, owner.id)
    await use(pet)
},
```

The API calls live in [`helpers/api-action-helpers.ts`](helpers/api-action-helpers.ts), which generates the data with Faker.

### 2. Mocking a response vs. modifying the real one

Both approaches are in [`working-with-api.spec.ts`](tests/working-with-api.spec.ts). The owners list never reaches the server; the response comes from a JSON file:

```ts
await page.route("*/**/api/owners", async (route) => {
  await route.fulfill({ json: owners });
});
```

The vets list does reach the server. `route.fetch()` gets the real response, and the test changes only one vet's specialties:

```ts
await page.route("*/**/api/vets", async (route) => {
  const response = await route.fetch()
  const responseJSON = await response.json()
  responseJSON.find((vet: any) => vet.lastName === 'Jenkins').specialties = expectedSpecialties
  await route.fulfill({
    json: responseJSON
  })
});
```

### 3. Create by API, check in the UI, delete by API

TC2 and TC3 in [`api-requests.spec.ts`](tests/api-requests.spec.ts) use the UI only for the behavior under test. Excerpt from TC2:

```ts
const newVeterinarianResponse = await request.post('https://petclinic-api.bondaracademy.com/petclinic/api/vets', {
    data: {
        "firstName": veterinarianFirstName,
        "lastName": veterinarianLastName,
        "id": null,
        "specialties": []
    }
})

// ...the test assigns "dentistry" on the Edit Vet page, then checks the list:
await expect(newVeterinarianRow.locator('td').nth(1)).toHaveText('dentistry')

const deletedVeterinarianResponse = await request.delete(`https://petclinic-api.bondaracademy.com/petclinic/api/vets/${veterinarianId}`)
expect(deletedVeterinarianResponse.status()).toBe(204)
```

## Running the tests

You need a Bondar Academy account and a Node.js version supported by Faker 10 (20.19+, 22.13+ or 24+).

1. Install the dependencies and the browser:

   ```bash
   npm install
   npx playwright install chromium
   ```

2. Create a `.env` file in the project root with your credentials, following `.env-SAMPLE`. Git ignores this file.

   ```
   EMAIL='test@test.com'
   PASSWORD='Welcome1'
   ```

3. Run the tests:

   ```bash
   npx playwright test                              # everything
   npx playwright test tests/webTables.spec.ts      # one spec
   npx playwright test --ui                         # UI mode
   npx playwright show-report                       # last HTML report
   ```

Before the tests start, the global setup in `.auth/auth-setup.ts` signs in, saves the session and stores the access token used by the API requests.

The visual testing baselines were captured in Chromium on macOS. On another operating system, run `npx playwright test tests/visual-testing.spec.ts --update-snapshots` first to create your own.

## Project structure

```
├── .auth/            # global setup: sign-in and access token
├── helpers/          # API helpers used by the fixtures
├── test-data/        # JSON used for mocked and modified responses
├── tests/            # specs and visual baselines
├── fixture.ts        # owner, pet and visit fixtures
└── playwright.config.ts
```
