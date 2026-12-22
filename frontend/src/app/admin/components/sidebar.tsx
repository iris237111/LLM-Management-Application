'use client';

import { LayoutDashboard, Mail, BarChart2, ListTree,BrainCircuit, User } from 'lucide-react';
import { useState } from 'react';
import { LogOut } from 'lucide-react';
import { useRouter } from 'next/navigation';
const navItems = [
  { label: 'Tableau de bord', href: '/admin/dashboard', icon: <LayoutDashboard className="w-5 h-5" /> },
  { label: 'Messages', href: '/admin/messages', icon: <Mail className="w-5 h-5" />, badge: 3 },
  { label: 'Statistiques', href: '/admin/statistiques', icon: <BarChart2 className="w-5 h-5" /> },
  { label: 'Logs', href: '/admin/logs', icon: <ListTree className="w-5 h-5" /> },
  { label: 'Modèles', href: '/admin/models', icon: <BrainCircuit className="w-5 h-5" /> },
  { label: 'Gestion dutilisateur', href: '/admin/gestion_user', icon: <User className="w-5 h-5" /> },

];

interface SidebarProps {
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
}

export default function Sidebar({ sidebarOpen, setSidebarOpen }: SidebarProps) {
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);
  const router = useRouter();

  const handleLogout = () => {
    // 👉 Tu peux ici ajouter un appel API pour la déconnexion si besoin
    // Exemple :
    // await axios.post('/api/logout', {}, { withCredentials: true });
    router.push('/');
  };

  
  return (
    <>
      <div
        className={`fixed z-30 inset-y-0 left-0 w-64 transform bg-indigo-900 text-white transition-transform duration-200 ease-in-out
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        md:relative md:translate-x-0`}
      >
        <div className="p-4 text-xl font-bold">LLM Admin</div>
        <nav className="mt-4 space-y-1">
          {navItems.map((item, idx) => (
            <a
              key={idx}
              href={item.href}
              className="flex items-center justify-between px-4 py-2 hover:bg-indigo-800"
              onClick={() => setSidebarOpen(false)}
            >
              <span className="flex items-center gap-2">
                {item.icon}
                {item.label}
              </span>
              {item.badge && (
                <span className="bg-blue-500 text-xs px-2 py-0.5 rounded-full">
                  {item.badge}
                </span>
              )}
            </a>
          ))}
        </nav>
      
        {/* Admin info et bouton déconnexion */}
        <div className="absolute bottom-0 w-full p-4 border-t border-indigo-900 flex items-center justify-between">
          <div>
            <div className="text-sm">Admin</div>
            <div className="text-xs">admin@llm-app.com</div>
          </div>
          <button
            onClick={() => setShowLogoutConfirm(true)}
            className="p-1 rounded hover:bg-indigo-800 transition-colors"
            aria-label="Se déconnecter"
          >
            <LogOut className="w-4 h-4 text-white" />
          </button>
        </div>
      </div>

      {/* Overlay pour mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-20 bg-black bg-opacity-50 md:hidden"
          onClick={() => setSidebarOpen(false)}
        ></div>
      )}

      {/* Boîte de dialogue de confirmation */}
      {showLogoutConfirm && (
        <div className="fixed inset-0 z-50 bg-black bg-opacity-50 flex items-center justify-center">
          <div className="bg-white rounded shadow p-4 w-80">
            <h2 className="text-lg font-semibold mb-2 text-gray-600">Confirmation</h2>
            <p className="text-sm mb-4 text-gray-600">Voulez-vous vraiment vous déconnecter ?</p>
            <div className="flex justify-end space-x-2">
              <button
                onClick={() => setShowLogoutConfirm(false)}
                className="px-3 py-1 text-sm text-gray-600 hover:text-gray-800"
              >
                Annuler
              </button>
              <button
                onClick={handleLogout}
                className="px-3 py-1 text-sm bg-red-500 text-white rounded hover:bg-red-600"
              >
                Se déconnecter
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

