
import api from "./api";

export async function getMySites() {
  const response = await api.get("/sites");

  return response.data;
}
