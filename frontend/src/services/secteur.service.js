
import api from "./api";

export async function getActiveSecteurs() {
  const response = await api.get("/secteurs", {
    params: {
      actif: true,
    },
  });

  return response.data;
}


export async function getAllSecteurs() {
  const response = await api.get("/secteurs");
  return response.data;
}
