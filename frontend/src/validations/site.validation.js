import * as yup from "yup";

export const siteSchema = yup.object({
  nom: yup
    .string()
    .trim()
    .min(2, "Le nom doit contenir au moins 2 caractères")
    .required("Le nom du site est obligatoire"),
  adresse: yup
    .string()
    .trim()
    .min(3, "L'adresse doit contenir au moins 3 caractères")
    .required("L'adresse est obligatoire"),
  secteur: yup.string().required("Veuillez choisir un secteur actif"),
});
