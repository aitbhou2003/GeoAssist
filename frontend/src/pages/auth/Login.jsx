
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { useNavigate } from "react-router-dom";

import { loginSchema } from "../../validations/auth.validation";
import { useAuth } from "../../context/useAuth";

export default function Login() {
  const { login, user } = useAuth();
  const navigate = useNavigate();

  const [serverError, setServerError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: yupResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  useEffect(() => {
    if (user) {
      navigate(user.role === "client" ? "/client" : "/technicien");
    }
  }, [user, navigate]);

  async function onSubmit(data) {
    try {
      setServerError("");

      const authenticatedUser = await login(data);

      if (authenticatedUser.role === "client") {
        navigate("/client");
      } else if (authenticatedUser.role === "technicien") {
        navigate("/technicien");
      }
    } catch (error) {
      setServerError(
        error.response?.data?.message || "Une erreur est survenue."
      );
    }
  }

  return (
    <div className="container min-vh-100 d-flex justify-content-center align-items-center">
      <div className="card shadow-sm p-4" style={{ width: "100%", maxWidth: "420px" }}>
        <h2 className="text-center mb-4">GeoAssist</h2>

        <h5 className="mb-3">Connexion</h5>

        {serverError && (
          <div className="alert alert-danger">
            {serverError}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="mb-3">
            <label htmlFor="email" className="form-label">
              Adresse email
            </label>

            <input
              id="email"
              type="email"
              className={`form-control ${errors.email ? "is-invalid" : ""}`}
              placeholder="exemple@email.com"
              {...register("email")}
            />

            {errors.email && (
              <div className="invalid-feedback">
                {errors.email.message}
              </div>
            )}
          </div>

          <div className="mb-3">
            <label htmlFor="password" className="form-label">
              Mot de passe
            </label>

            <input
              id="password"
              type="password"
              className={`form-control ${errors.password ? "is-invalid" : ""}`}
              placeholder="Votre mot de passe"
              {...register("password")}
            />

            {errors.password && (
              <div className="invalid-feedback">
                {errors.password.message}
              </div>
            )}
          </div>

          <button
            type="submit"
            className="btn btn-primary w-100"
            disabled={isSubmitting}
          >
            {isSubmitting ? "Connexion..." : "Se connecter"}
          </button>
        </form>
      </div>
    </div>
  );
}
