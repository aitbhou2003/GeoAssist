
import * as yup from "yup";

export const loginSchema = yup.object({
  email: yup
    .string()
    .required("L'adresse email est obligatoire")
    .email("Veuillez saisir une adresse email valide"),

  password: yup
    .string()
    .required("Le mot de passe est obligatoire"),
});
