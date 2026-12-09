import { getAllSecteursRepository } from "../repository/secteurs.repository.js";


export async function getAllSecteursService(actif) {
    return await getAllSecteursRepository(actif)
}