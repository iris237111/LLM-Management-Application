"use client";
import { useState } from "react";
import axios from "axios";
import Image from "next/image";

// Définir le type pour la réponse de l'API
//Commentaire de page acceuil=====
interface CommentaireResponse {
  success: boolean;
}

export default function Cta() {
  const [nom, setNom] = useState("");
  const [email, setEmail] = useState("");
  const [commentaire, setCommentaire] = useState("");
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null); // Pour gérer les erreurs

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    try {
      // Faire la requête POST vers l'API
      const response = await axios.post<CommentaireResponse>(
        "http://localhost:5000/api/commentaire",
        {
          nom,
          email,
          contenu: commentaire,
        }
      );

      if (response.data.success) {
        setSuccess(true);
        setNom("");
        setEmail("");
        setCommentaire("");
        setError(null); // Réinitialiser l'erreur en cas de succès

        // Revenir automatiquement au formulaire après 6 secondes
        setTimeout(() => {
          setSuccess(false);
        }, 6000);
      } else {
        setError("Erreur lors de l'envoi du commentaire.");
      }
    } catch (error) {
      console.error("Erreur lors de l’envoi du commentaire :", error);
      setError("Erreur de connexion. Veuillez réessayer plus tard.");
    }
  };

  return (
    <section className="relative overflow-hidden">
      <div
        className="pointer-events-none absolute bottom-0 left-1/2 -z-10 -mb-24 ml-20 -translate-x-1/2"
        aria-hidden="true"
      >
        <Image
          className="max-w-none"
          src="/images/blurred-shape.svg"
          width={760}
          height={668}
          alt="Blurred shape"
        />
      </div>
      <div className="max-w6xl mx-auto px-4 sm:px-6">
        <div className="bg-linear-to-r from-transparent via-gray-800/50 py-12 md:py-20 rounded-2xl">
          <div className="mx-auto max-w-3xl text-center">
            <h2 className="text-3xl md:text-4xl font-semibold text-white pb-8">
              Laissez un commentaire
            </h2>

            {success ? (
              <div className="text-center text-green-400 text-xl">
                Merci pour votre commentaire ! 🙏
              </div>
            ) : (
              <form
                onSubmit={handleSubmit}
                className="space-y-4 text-left text-gray-200"
              >
                <input
                  type="text"
                  placeholder="Votre nom"
                  value={nom}
                  onChange={(e) => setNom(e.target.value)}
                  required
                  className="w-full rounded-xl px-4 py-3 bg-gray-800 border border-gray-600 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <input
                  type="email"
                  placeholder="Votre email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full rounded-xl px-4 py-3 bg-gray-800 border border-gray-600 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <textarea
                  placeholder="Votre commentaire"
                  value={commentaire}
                  onChange={(e) => setCommentaire(e.target.value)}
                  required
                  className="w-full h-32 rounded-xl px-4 py-3 bg-gray-800 border border-gray-600 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                />
                {error && (
                  <div className="text-center text-red-500 text-xl">{error}</div>
                )}
                <div className="text-center">
                  <button
                    type="submit"
                    className="btn bg-gradient-to-t from-indigo-600 to-indigo-500 text-white px-6 py-3 rounded-xl hover:opacity-90 transition-all"
                  >
                    Envoyer
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
