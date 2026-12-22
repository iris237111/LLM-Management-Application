'use client';

import { useState } from 'react';
import { Menu, X, Mail, Bot, Activity,Bell, User } from 'lucide-react';

import Sidebar from '@/app/admin/components/sidebar';
import Header from '@/app/admin/components/header';

export default function AdminDashboard() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const stats = {
    messages: 3,
    models: 5,
    activeModels: 4,
    actionsToday: 5,
  };

  return (
    <div className="min-h-screen flex bg-gray-100">
      <Sidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

      {/* Overlay for mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-20 bg-black bg-opacity-50 md:hidden"
          onClick={() => setSidebarOpen(false)}
        ></div>
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col">
        <Header sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

        {/* Dashboard cards */}
        <main className="p-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="bg-white p-4 rounded-lg shadow">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold  text-gray-700">Messages</h2>
                <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                  {/* Icon for Mail */}
                   <Mail className="w-4 h-4 text-blue-600" />
                </div>
              </div>
              <p className="text-2xl font-bold mt-2 text-gray-900">{stats.messages}</p>
              <p className="text-sm text-gray-600">Total des messages</p>
            </div>

            <div className="bg-white p-4 rounded-lg shadow">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold  text-gray-700">Modèles</h2>
                <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                  {/* Icon for Bot */}
                   <Bot className="w-4 h-4 text-green-500" />
                </div>
              </div>
              <p className="text-2xl font-bold mt-2 text-gray-900">{stats.models}</p>
              <p className="text-sm text-gray-600">{stats.activeModels} actifs</p>
            </div>

            <div className="bg-white p-4 rounded-lg shadow">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-semibold text-gray-700">Activité</h2>
                <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center">
                  {/* Icon for Activity */}
                        <Activity className="w-4 h-4 text-purple-500" />
                </div>
              </div>
              <p className="text-2xl font-bold mt-2 text-gray-900">{stats.actionsToday}</p>
              <p className="text-sm text-gray-600">Actions enregistrées</p>
            </div>
          </div>

          {/* Section de statistiques supplémentaires */}
          <section className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white p-4 rounded-lg shadow">
              <h3 className="text-sm text-gray-600">Visiteurs</h3>
              <p className="text-xl font-bold text-purple-900 mt-1">1,245</p>
            </div>
            <div className="bg-white p-4 rounded-lg shadow">
              <h3 className="text-sm text-gray-600">Utilisateurs actifs</h3>
              <p className="text-xl font-bold text-purple-900 mt-1">532</p>
            </div>
            <div className="bg-white p-4 rounded-lg shadow">
              <h3 className="text-sm text-gray-600">Sessions</h3>
              <p className="text-xl font-bold text-purple-900 mt-1">3,876</p>
            </div>
            <div className="bg-white p-4 rounded-lg shadow">
              <h3 className="text-sm text-gray-600">Taux de rebond</h3>
              <p className="text-xl font-bold text-purple-900 mt-1">47%</p>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
}

