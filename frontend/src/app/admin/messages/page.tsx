"use client";

import { useState, useEffect } from "react";
import { Trash2, Search } from "lucide-react";
import axios from "axios";
import Sidebar from "@/app/admin/components/sidebar";
import Header from "@/app/admin/components/header";

interface Message {
  id: number;
  name: string;
  message: string;
  date: string;
}

interface MessagesResponse {
  success: boolean;
  messages: Message[];
}

export default function MessagesPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([]);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    const fetchMessages = async () => {
      try {
        const res = await axios.get<MessagesResponse>(
          "http://localhost:5000/api/messages"
        );
        if (res.data.success) {
          setMessages(res.data.messages);
        } else {
          console.error("Réponse inattendue :", res.data);
        }
      } catch (error) {
        console.error("Erreur lors de la récupération des messages :", error);
      }
    };
    fetchMessages();
  }, []);

  const deleteMessage = async (id: number) => {
    if (confirm("Voulez-vous vraiment supprimer ce message ?")) {
      try {
        await axios.delete(`http://localhost:5000/api/messages/${id}`);
        setMessages(messages.filter((msg) => msg.id !== id));
      } catch (error) {
        console.error("Erreur lors de la suppression :", error);
      }
    }
  };

  // Filtrer les messages en fonction du terme de recherche
  const filteredMessages = messages.filter(
    (msg) =>
      msg.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      msg.message.toLowerCase().includes(searchTerm.toLowerCase()) ||
      msg.date.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="flex h-screen bg-gray-100">
      <Sidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />
      <div className="flex-1 flex flex-col">
        <Header sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

        <div className="p-6 overflow-auto">
          <h1 className="text-2xl font-bold mb-6 hidden md:block text-gray-700">
            Messages
          </h1>

          <div className="bg-white p-6 rounded shadow">
            <h2 className="text-lg font-medium mb-2 text-gray-700">
              Messages des utilisateurs
            </h2>
            <p className="text-sm text-gray-500 mb-4">
              Gérez les commentaires et questions des utilisateurs
            </p>

          {/* Barre de recherche */}
      <div className="flex items-center mb-4 border border-gray-300 rounded px-3 py-2 shadow-sm w-full max-w-md bg-white">
         <Search size={18} className="text-gray-500 mr-3" />
           <input
              type="text"
              placeholder="Rechercher par utilisateur, message ou date..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="flex-1 outline-none text-gray-800 placeholder-gray-400 text-base"
             />
      </div>


            <table className="w-full table-auto text-sm">
              <thead>
                <tr className="text-left border-b">
                  <th className="py-2 text-gray-700">Utilisateur</th>
                  <th className="py-2 text-gray-700">Message</th>
                  <th className="py-2 text-gray-700">Date</th>
                  <th className="py-2 text-gray-700">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredMessages.map((msg) => (
                  <tr
                    key={msg.id}
                    className="border-b hover:bg-gray-50 text-gray-800"
                  >
                    <td className="py-2 flex items-center gap-2">
                      <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center text-gray-600">
                        👤
                      </div>
                      {msg.name}
                    </td>
                    <td className="py-2">{msg.message}</td>
                    <td className="py-2">{msg.date}</td>
                    <td className="py-2">
                      <button
                        onClick={() => deleteMessage(msg.id)}
                        className="text-red-600 hover:underline flex items-center gap-1"
                      >
                        <Trash2 size={16} />
                        Supprimer
                      </button>
                    </td>
                  </tr>
                ))}
                {filteredMessages.length === 0 && (
                  <tr>
                    <td
                      colSpan={4}
                      className="text-center py-4 text-gray-600"
                    >
                      Aucun message
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
