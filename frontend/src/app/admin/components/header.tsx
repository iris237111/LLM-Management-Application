'use client';

import { Menu, X, Bell, User } from 'lucide-react';
import { usePathname } from 'next/navigation';
import { useMemo, useEffect, useState } from 'react';
import axios from 'axios';

interface HeaderProps {
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
}

interface AdminInfoResponse {
  success: boolean;
  adminName?: string;
  message?: string;
}

export default function Header({ sidebarOpen, setSidebarOpen }: HeaderProps) {
  const pathname = usePathname();
  const [adminName, setAdminName] = useState<string>('Chargement...');

  // ✅ Déterminer dynamiquement le titre
  const pageTitle = useMemo(() => {
    if (pathname.includes('/admin/statistiques')) return 'Statistiques';
    if (pathname.includes('/admin/messages')) return 'Messages';
    if (pathname.includes('/admin/logs')) return 'Logs';
    if (pathname.includes('/admin/models')) return 'Modèles';
    return 'Tableau de bord';
  }, [pathname]);

  // ✅ Récupérer le nom de l’admin connecté
  useEffect(() => {
    const fetchAdminName = async () => {
      try {
  const response = await axios.get<AdminInfoResponse>('http://localhost:5000/api/admin/info', {
    withCredentials: true,
  });

  console.log('Réponse de /api/admin/info :', response.data);

  if (response.data.success && response.data.adminName) {
    setAdminName(response.data.adminName);
  } else if (!response.data.success && response.data.message) {
    setAdminName(response.data.message);
  } else {
    setAdminName('Erreur');
  }
} catch (error) {
  console.error('Erreur lors de la récupération du nom de l’admin :', error);
  setAdminName('Erreur');
}

    };

    fetchAdminName();
  }, []);

  return (
    <header className="flex items-center justify-between bg-white shadow px-4 py-3">
      <div className="flex items-center">
        <button
          className="md:hidden text-gray-700"
          onClick={() => setSidebarOpen(!sidebarOpen)}
          aria-label="Toggle sidebar"
        >
          {sidebarOpen ? <X /> : <Menu />}
        </button>
        <h1 className="ml-4 text-xl font-semibold text-gray-800">{pageTitle}</h1>
      </div>

      <div className="flex items-center space-x-4">
        <input
          type="text"
          placeholder="Rechercher..."
          className="px-3 py-2 border rounded-md text-sm"
        />

        <button
          className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center"
          aria-label="Notifications"
        >
          <Bell className="w-4 h-4 text-gray-700" />
        </button>

        <div className="flex flex-col items-center">
          <span className="text-xs text-gray-500">Admin</span>
          <span className="text-sm font-medium text-gray-800">
            {adminName}
          </span>
        </div>

        <button
          className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center"
          aria-label="Profil utilisateur"
        >
          <User className="w-4 h-4 text-gray-700" />
        </button>
      </div>
    </header>
  );
}
