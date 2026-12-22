"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import axios from "axios";

// Définir le type de la réponse attendue de l'API
interface SignInResponse {
  success: boolean;
  message: string;
  user_id: number;
  role: string;
}

export default function SignIn() {
  const router = useRouter();
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const [error, setError] = useState<string>("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    try {
      // Spécifier le type de la réponse attendue
      const response = await axios.post<SignInResponse>("http://localhost:5000/signin", { email, password });

      if (response.status === 200) {
        const role = response.data.role;

        if (role === "admin") {
          router.push("/admin/dashboard");  // 👉 redirection vers la page admin
        } else {
          router.push("/projects");       // 👉 redirection vers la page normale
        }
      }
    } catch (err: any) {
      setError(
        err?.response?.data?.message || "An error occurred. Please try again."
      );
    }
  };

  return (
    <section>
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="py-12 md:py-20">
          <div className="pb-12 text-center">
            <h1 className="text-3xl font-semibold text-transparent md:text-4xl">
              Welcome back
            </h1>
          </div>

          <form className="mx-auto max-w-[400px]" onSubmit={handleSubmit}>
            <div className="space-y-5">
              <div>
                <label className="mb-1 block text-sm font-medium" htmlFor="email">
                  Email
                </label>
                <input
                  id="email"
                  type="email"
                  className="form-input w-full"
                  placeholder="Your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
              <div>
                <div className="mb-1 flex items-center justify-between">
                  <label className="block text-sm font-medium" htmlFor="password">
                    Password
                  </label>
                  <Link className="text-sm text-gray-600 hover:underline" href="/reset-password">
                    Forgot?
                  </Link>
                </div>
                <input
                  id="password"
                  type="password"
                  className="form-input w-full"
                  placeholder="Your password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>
            </div>

            {error && (
              <p className="mt-4 text-sm text-red-500 font-medium">{error}</p>
            )}

            <div className="mt-6 space-y-5">
              <button
                type="submit"
                className="btn w-full bg-indigo-600 text-white"
              >
                Sign in
              </button>
              <div className="text-center text-sm text-gray-600">or</div>
              <button
                type="button"
                className="btn w-full bg-gray-800 text-white"
              >
                Sign In with Google
              </button>
            </div>
          </form>

          <div className="mt-6 text-center text-sm">
            Don't have an account?{" "}
            <Link className="font-medium text-indigo-500" href="/signup">
              Sign Up
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
