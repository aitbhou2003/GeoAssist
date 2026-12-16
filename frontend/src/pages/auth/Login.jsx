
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
    <div className="relative min-h-screen overflow-hidden px-4 py-8 sm:px-6">
      <div className="pointer-events-none absolute -left-32 top-12 h-80 w-80 rounded-full bg-brand-100/70 blur-3xl" />
      <div className="pointer-events-none absolute -right-24 bottom-0 h-96 w-96 rounded-full bg-lime-500/10 blur-3xl" />

      <div className="relative mx-auto grid min-h-[calc(100vh-4rem)] max-w-6xl items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
        <section className="hidden max-w-xl px-4 lg:block">
          <div className="mb-8 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-brand-600 text-white shadow-lg shadow-brand-600/20">
            <svg viewBox="0 0 24 24" fill="none" className="h-7 w-7" aria-hidden="true">
              <path d="M12 21s7-6.1 7-12a7 7 0 1 0-14 0c0 5.9 7 12 7 12Z" stroke="currentColor" strokeWidth="1.8" />
              <circle cx="12" cy="9" r="2.4" stroke="currentColor" strokeWidth="1.8" />
              <path d="m8.4 16.2 2.1-2.1 2.5 1.5 3.1-3.1" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
          <p className="eyebrow">Géo-assistance technique</p>
          <h1 className="text-5xl font-bold leading-[1.08] tracking-tight text-ink-950 xl:text-6xl">
            Les interventions, au bon endroit et au bon moment.
          </h1>
          <p className="mt-6 max-w-lg text-lg leading-8 text-slate-500">
            GeoAssist rassemble les équipes, les sites et les demandes sur une
            carte claire pour suivre chaque intervention de bout en bout.
          </p>
          <div className="mt-10 flex items-center gap-3 text-sm font-semibold text-slate-600">
            <span className="flex -space-x-2">
              <span className="grid h-9 w-9 place-items-center rounded-full border-2 border-[#f2f6fa] bg-brand-100 text-xs font-bold text-brand-700">G</span>
              <span className="grid h-9 w-9 place-items-center rounded-full border-2 border-[#f2f6fa] bg-lime-100 text-xs font-bold text-lime-700">A</span>
              <span className="grid h-9 w-9 place-items-center rounded-full border-2 border-[#f2f6fa] bg-sky-100 text-xs font-bold text-sky-700">+</span>
            </span>
            <span>Une vue partagée pour votre équipe</span>
          </div>
        </section>

        <div className="ui-card mx-auto w-full max-w-md p-6 sm:p-9">
          <div className="mb-8 flex items-center gap-3 lg:hidden">
            <span className="grid h-12 w-12 place-items-center rounded-2xl bg-brand-600 text-white shadow-lg shadow-brand-600/20">
              <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6" aria-hidden="true">
                <path d="M12 21s7-6.1 7-12a7 7 0 1 0-14 0c0 5.9 7 12 7 12Z" stroke="currentColor" strokeWidth="1.8" />
                <circle cx="12" cy="9" r="2.4" stroke="currentColor" strokeWidth="1.8" />
              </svg>
            </span>
            <div>
              <p className="text-lg font-bold tracking-tight text-ink-950">GeoAssist</p>
              <p className="text-xs text-slate-500">Interventions techniques</p>
            </div>
          </div>

          <p className="eyebrow">Espace sécurisé</p>
          <h2 className="text-3xl font-bold tracking-tight text-ink-950">Content de vous revoir</h2>
          <p className="mb-7 mt-2 text-sm leading-6 text-slate-500">
            Connectez-vous pour retrouver vos sites et vos interventions.
          </p>

          {serverError && (
            <div className="ui-alert ui-alert-danger" role="alert">
              {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div>
              <label htmlFor="email" className="ui-label">
                Adresse email
              </label>
              <input
                id="email"
                type="email"
                className={`ui-input ${errors.email ? "ui-input-error" : ""}`}
                placeholder="exemple@email.com"
                autoComplete="email"
                {...register("email")}
              />
              {errors.email && (
                <span className="ui-field-error">{errors.email.message}</span>
              )}
            </div>

            <div>
              <label htmlFor="password" className="ui-label">
                Mot de passe
              </label>
              <input
                id="password"
                type="password"
                className={`ui-input ${errors.password ? "ui-input-error" : ""}`}
                placeholder="Votre mot de passe"
                autoComplete="current-password"
                {...register("password")}
              />
              {errors.password && (
                <span className="ui-field-error">{errors.password.message}</span>
              )}
            </div>

            <button
              type="submit"
              className="ui-button ui-button-primary w-full"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Connexion…" : "Se connecter"}
              {!isSubmitting && <span aria-hidden="true">→</span>}
            </button>
          </form>
          <p className="mt-6 text-center text-xs leading-5 text-slate-400">
            Votre compte détermine automatiquement votre espace de travail.
          </p>
        </div>
      </div>
    </div>
  );
}
