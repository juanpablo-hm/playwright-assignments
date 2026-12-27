import { APIRequestContext, expect } from '@playwright/test'
import { faker, fakerES_MX } from '@faker-js/faker';


export async function createOwner(request: APIRequestContext): Promise<any> {
    const ownerFirstName = faker.person.firstName()
    const ownerLastName = faker.person.lastName()
    const ownerAddress = fakerES_MX.location.streetAddress()
    const ownerCity = fakerES_MX.location.city()
    const ownerTelephone = faker.phone.number({ style: 'mobile' })
    const newOwnerResponse = await request.post('https://petclinic-api.bondaracademy.com/petclinic/api/owners', {
        data: {
            "id": null,
            "firstName": ownerFirstName,
            "lastName": ownerLastName,
            "address": ownerAddress,
            "city": ownerCity,
            "telephone": ownerTelephone
        }
    })
    expect(newOwnerResponse.status()).toEqual(201)
    const ownerResponseJSON = await newOwnerResponse.json()
    return ownerResponseJSON
}

export async function createPet(request: APIRequestContext, ownerFirstName: string, ownerLastName: string,
    ownerAddress: string, ownerCity: string, ownerTelephone: string, ownerId: number): Promise<any> {
    const petTypesList = await request.get('https://petclinic-api.bondaracademy.com/petclinic/api/pettypes')
    expect(petTypesList.status()).toEqual(200)
    const petTypesResponseJSON: any[] = await petTypesList.json()
    const selectedPetType = faker.helpers.arrayElement(petTypesResponseJSON)

    const petName = faker.animal.petName()
    const newPetResponse = await request.post(`https://petclinic-api.bondaracademy.com/petclinic/api/owners/${ownerId}/pets`, {
        data: {
            "id": null,
            "owner": {
                "firstName": ownerFirstName,
                "lastName": ownerLastName,
                "address": ownerAddress,
                "city": ownerCity,
                "telephone": ownerTelephone,
                "id": ownerId,
                "pets": []
            },
            "name": petName,
            "birthDate": faker.date.birthdate({ min: 2000, max: new Date().getFullYear(), mode: 'year' }),
            "pettype": selectedPetType.name,
            "type": {
                "name": selectedPetType.name,
                "id": selectedPetType.id
            }
        }
    })
    expect(newPetResponse.status()).toEqual(201)
    const newPetResponseJSON = await newPetResponse.json()
    return newPetResponseJSON
}

export async function addOneVisitToPet(request: APIRequestContext, petName: string, petBirthDate: String, petType: string,
    petTypeId: number, petId: number, ownerId: number): Promise<any> {
    const newVisitRespone = await request.post(`https://petclinic-api.bondaracademy.com/petclinic/api/owners/${ownerId}/pets/${petId}/visits`, {
        data: {
            "date": faker.date.recent({ days: 30 }).toISOString().split('T')[0],
            "description": "Impfung",
            "id": null,
            "pet": {
                "name": petName,
                "birthDate": petBirthDate,
                "type": {
                    "name": petType,
                    "id": petTypeId
                },
                "id": petId,
                "ownerId": ownerId,
                "visits": []
            }
        }
    })

    expect(newVisitRespone.status()).toEqual(201)
    const newVisitResponeJSON = await newVisitRespone.json()
    return newVisitResponeJSON
}

export async function deleteOwner(request: APIRequestContext, ownerId: number): Promise<any> {
    const deletedOwnerResponse = await request.delete(`https://petclinic-api.bondaracademy.com/petclinic/api/owners/${ownerId}`)
    expect(deletedOwnerResponse.status()).toBe(204)
}