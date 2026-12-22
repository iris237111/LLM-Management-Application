"use client";

import { useState } from "react";
import axios from "axios";
import Link from "next/link";



export default function ResetPassword() {
  const [successMessage, setSuccessMessage] = useState("");

  // ✅ Correction ici : typer l'événement
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const email = (form.elements.namedItem("email") as HTMLInputElement).value;

    try {
      const response = await axios.post<{ success: boolean }>("/api/reset-password", { email });

      if (response.data.success) {
        setSuccessMessage("✅ Password reset instructions sent to the email.");
      } else {
        setSuccessMessage("❌ Unable to send reset instructions.");
      }
    } catch (error) {
      setSuccessMessage("❌ Something went wrong. Please try again.");
    }
  };

  return (
    <section>
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="py-12 md:py-20">
          {successMessage && (
            <div className="mb-6 text-center text-sm font-medium text-green-400">
              {successMessage}
            </div>
          )}

          <div className="pb-12 text-center">
            <h1 className="animate-[gradient_6s_linear_infinite] bg-[linear-gradient(to_right,var(--color-gray-200),var(--color-indigo-200),var(--color-gray-50),var(--color-indigo-300),var(--color-gray-200))] bg-[length:200%_auto] bg-clip-text font-nacelle text-3xl font-semibold text-transparent md:text-4xl">
              Reset your password
            </h1>
          </div>

          <form className="mx-auto max-w-[400px]" onSubmit={handleSubmit}>
            <div>
              <label
                className="mb-1 block text-sm font-medium text-indigo-200/65"
                htmlFor="email"
              >
                Email
              </label>
              <input
                id="email"
                name="email"
                type="email"
                className="form-input w-full"
                placeholder="Your email"
                required
              />
            </div>
            <div className="mt-6">
              <button
                type="submit"
                className="btn w-full bg-linear-to-t from-indigo-600 to-indigo-500 bg-[length:100%_100%] bg-[bottom] text-white hover:bg-[length:100%_150%]"
              >
                Reset Password
              </button>
            </div>
          </form>

          <div className="mt-6 text-center">
            <p className="text-sm text-indigo-200/80">
              Have a reset password code?{" "}
              <Link
                href="/reset-password/form"
                className="text-indigo-400 underline hover:text-indigo-300"
              >
                Change your password here
              </Link>
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
