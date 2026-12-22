"use client";

import { useEffect, useState } from "react";
import { Search } from "lucide-react";
import Sidebar from "@/app/admin/components/sidebar";
import Header from "@/app/admin/components/header";
import axios from "axios";

interface User {
  id: number;
  name: string;
  email: string;
  role: string;
}

interface UsersResponse {
  success: boolean;
  users: User[];
}

export default function GestionUser() {
  const [users, setUsers] = useState<User[]>([]);
  const [search, setSearch] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [editUserId, setEditUserId] = useState<number | null>(null);
  const [editRole, setEditRole] = useState("");

  useEffect(() => {
    const fetchUsers = async () => {
      try {
        const res = await axios.get<UsersResponse>("http://localhost:5000/api/users");
        const data = res.data as UsersResponse;
        if (data.success) {
          setUsers(data.users);
        } else {
          console.error("Réponse inattendue :", data);
        }
      } catch (error) {
        console.error("Erreur lors de la récupération des utilisateurs :", error);
      }
    };
    fetchUsers();
  }, []);

  const filteredUsers = users.filter(
    (user) =>
      user.name.toLowerCase().includes(search.toLowerCase()) ||
      user.email.toLowerCase().includes(search.toLowerCase())
  );

  const handleModifyClick = (id: number, currentRole: string) => {
    setEditUserId(id);
    setEditRole(currentRole);
  };

  const handleSaveRole = async (id: number) => {
    try {
      await axios.put(`http://localhost:5000/api/users/${id}`, { role: editRole });
      // Actualiser la liste après modification
      const res = await axios.get<UsersResponse>("http://localhost:5000/api/users");
      setUsers(res.data.users);
      setEditUserId(null);
    } catch (error) {
      console.error("Erreur lors de la mise à jour du rôle :", error);
    }
  };

  const handleDelete = async (id: number) => {
    if (confirm("Voulez-vous vraiment supprimer cet utilisateur ?")) {
      try {
        await axios.delete(`http://localhost:5000/api/users/${id}`);
        setUsers(users.filter((user) => user.id !== id));
      } catch (error) {
        console.error("Erreur lors de la suppression :", error);
      }
    }
  };

  return (
    <div className="flex h-screen flex-col md:flex-row">
      <Sidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />
      <div className="flex-1 flex flex-col">
        <Header sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />
        <main className="flex-1 p-4 md:p-8 bg-gray-100 overflow-y-auto">
          <div className="mb-4 md:mb-6">
            <h2 className="text-xl md:text-2xl font-bold text-gray-800">Gestion des utilisateurs</h2>
          </div>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
            <div className="flex items-center bg-white rounded-md shadow px-3 py-2 w-full md:w-80">
              <Search className="text-indigo-900 w-4 h-4 mr-2 flex-shrink-0" />
              <input
                type="text"
                placeholder="Rechercher un utilisateur..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="flex-1 bg-transparent outline-none text-sm text-gray-800 placeholder-gray-400"
              />
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="min-w-full bg-white rounded shadow text-sm">
              <thead>
                <tr className="bg-indigo-900 text-white">
                  <th className="p-2 text-left">NOM</th>
                  <th className="p-2 text-left">EMAIL</th>
                  <th className="p-2 text-left">RÔLE</th>
                  <th className="p-2 text-left">ACTION</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((user) => (
                  <tr key={user.id} className="border-b hover:bg-gray-50 text-gray-800">
                    <td className="p-2">{user.name}</td>
                    <td className="p-2">{user.email}</td>
                    <td className="p-2">
                      {editUserId === user.id ? (
                        <select
                          value={editRole}
                          onChange={(e) => setEditRole(e.target.value)}
                          className="border rounded px-2 py-1 text-sm"
                        >
                          <option value="user">User</option>
                          <option value="admin">Admin</option>
                        </select>
                      ) : (
                        user.role
                      )}
                    </td>
                    <td className="p-2 space-x-2 flex flex-wrap">
                      {editUserId === user.id ? (
                        <button
                          onClick={() => handleSaveRole(user.id)}
                          className="border border-indigo-900 text-indigo-900 px-2 py-1 rounded hover:bg-indigo-100 transition-colors"
                        >
                          Sauvegarder
                        </button>
                      ) : (
                        <button
                          onClick={() => handleModifyClick(user.id, user.role)}
                          className="border border-indigo-900 text-indigo-900 px-2 py-1 rounded hover:bg-indigo-100 transition-colors"
                        >
                          Modifier
                        </button>
                      )}
                      <button
                        onClick={() => handleDelete(user.id)}
                        className="border border-red-700 text-red-700 px-2 py-1 rounded hover:bg-red-100 transition-colors"
                      >
                        Supprimer
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </main>
      </div>
    </div>
  );
}
