'use client';

import { useState } from 'react';
import Sidebar from '@/app/admin/components/sidebar';
import Header from '@/app/admin/components/header';

export default function ModelsPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [form, setForm] = useState({ name: '', provider: '', apiKey: '' });

  const handleAdd = () => {
    if (!form.name || !form.provider || !form.apiKey) return;
    alert(`Modèle ajouté : ${form.name}`);
    setForm({ name: '', provider: '', apiKey: '' });
  };

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden">
      <Sidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

      <div className="flex-1 flex flex-col overflow-hidden">
        <Header sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

        <main className="flex-1 overflow-y-auto p-6">
          <div className="max-w-4xl mx-auto space-y-10">
            {/* Formulaire d'ajout */}
            <div className="bg-white p-6 rounded shadow space-y-4">
              <h2 className="text-lg font-medium mb-4 text-gray-600">
                Ajouter un nouveau modèle
              </h2>
              <input
                type="text"
                placeholder="Nom du modèle (ex: GPT-4)"
                className="w-full border px-4 py-2 rounded text-gray-700"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
              <input
                type="text"
                placeholder="Fournisseur (ex: OpenAI)"
                className="w-full border px-4 py-2 rounded text-gray-700"
                value={form.provider}
                onChange={(e) => setForm({ ...form, provider: e.target.value })}
              />
              <input
                type="text"
                placeholder="Clé API"
                className="w-full border px-4 py-2 rounded text-gray-700"
                value={form.apiKey}
                onChange={(e) => setForm({ ...form, apiKey: e.target.value })}
              />
              <button
  className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700"
  onClick={handleAdd}
>
  + Ajouter le modèle
</button>

            </div>

            {/* Liste des modèles */}
            <div className="bg-white p-6 rounded shadow">
              <h2 className="text-lg font-medium mb-4 text-gray-800">
                Modèles disponibles
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full table-auto">
                  <thead>
                    <tr className="text-left border-b">
                      <th className="py-2 text-gray-600">Nom</th>
                      <th className="py-2 text-gray-600">Fournisseur</th>
                      <th className="py-2 text-gray-600">Statut</th>
                      <th className="py-2 text-gray-600">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      { name: 'BERT', provider: 'e', status: 'Actif' },
                      { name: 'mistral_7b_instruct', provider: 'Mistral AI', status: 'Actif' },
                      { name: 'mistral_small_24b_instruct', provider: 'Mistral AI', status: 'Actif' },
                      { name: 'Llama 2', provider: 'Meta', status: 'Inactif' },
                      { name: 'deepseek', provider: 'G', status: 'Actif' },
                    ].map((model, idx) => (
                      <tr key={idx} className="border-b hover:bg-gray-50">
                        <td className="py-2 text-gray-500">{model.name}</td>
                        <td className="py-2 text-gray-500">{model.provider}</td>
                        <td className="py-2">
                          <span
                            className={`px-2 py-1 text-xs rounded font-medium ${
                              model.status === 'Actif'
                                ? 'bg-green-100 text-green-700'
                                : 'bg-red-100 text-red-700'
                            }`}
                          >
                            {model.status}
                          </span>
                        </td>
                        <td className="py-2 space-x-2">
                          <button className="text-blue-400 hover:underline text-sm">
                            Modifier
                          </button>
                          <button className="text-red-500 hover:underline text-sm">
                            Supprimer
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
