import { test as base } from '@playwright/test'
import { createOwner, createPet, addOneVisitToPet, deleteOwner } from './helpers/api-action-helpers'


type MyFixtures = {
    owner: Record<string, any>
    pet: Record<string, any>
    visit: Record<string, any>
}

export const test = base.extend<MyFixtures>({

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

    visit: async ({ request, pet }, use) => {
        const vistAdded = await addOneVisitToPet(request, pet.name, pet.birthDate, pet.type.name,
            pet.type.id, pet.id, pet.ownerId)
        await use(vistAdded)
    },

})