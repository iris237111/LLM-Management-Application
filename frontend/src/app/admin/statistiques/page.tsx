'use client';

import { useState } from 'react';
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
} from 'recharts';

import Sidebar from '@/app/admin/components/sidebar';
import Header from '@/app/admin/components/header';

const pieData = [
  { name: 'BERT', value: 1048, color: '#3B82F6' },
  { name: 'deepseek-r1', value: 850, color: '#86EFAC' },
  { name: 'Llama 3', value: 750, color: '#FACC15' },
  { name: 'FLAN-T5', value: 600, color: '#F87171' },
  { name: 'MISTRAL-7B-instruct', value: 400, color: '#60A5FA' },
];

const lineData = [
  { name: 'Jan', BERT: 150, deepseek_r1: 100, Llama3: 80 },
  { name: 'Fév', BERT: 250, deepseek_r1: 130, Llama3: 120 },
  { name: 'Mar', BERT: 200, deepseek_r1: 110, Llama3: 140 },
  { name: 'Avr', BERT: 160, deepseek_r1: 140, Llama3: 130 },
  { name: 'Mai', BERT: 190, deepseek_r1: 180, Llama3: 120 },
  { name: 'Juin', BERT: 320,deepseek_r1: 240, Llama3: 130 },
];

export default function StatistiquePage() {
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="flex min-h-screen">
      <Sidebar sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

      <div className="flex-1 flex flex-col bg-gray-100">
       <Header sidebarOpen={sidebarOpen} setSidebarOpen={setSidebarOpen} />

        <main className="p-4 sm:p-6">
          {/* Stat Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
            <div className="bg-white rounded-xl shadow p-4">
              <p className="text-sm text-gray-500">Temps de réponse moyen</p>
              <p className="text-2xl font-semibold text-blue-600">1.2s</p>
            </div>
            <div className="bg-white rounded-xl shadow p-4">
              <p className="text-sm text-gray-500">Taux de satisfaction</p>
              <p className="text-2xl font-semibold text-green-600">94%</p>
            </div>
            <div className="bg-white rounded-xl shadow p-4">
              <p className="text-sm text-gray-500">Requêtes par jour</p>
              <p className="text-2xl font-semibold text-purple-600">1,245</p>
            </div>
          </div>

          {/* Graph Section */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Pie Chart with Legend */}
            <div className="bg-white rounded-xl shadow p-4 flex items-center justify-between flex-col sm:flex-row">
              <div className="space-y-2">
                {pieData.map((item, index) => (
                  <div key={item.name} className="flex items-center gap-2 group">
                    <span
                      className={`w-3 h-3 rounded-full inline-block transition-transform duration-300 group-hover:scale-125`}
                      style={{ backgroundColor: item.color }}
                    ></span>
                    <span className="text-sm text-gray-700">{item.name}</span>
                  </div>
                ))}
              </div>
              <ResponsiveContainer width={250} height={250}>
                <PieChart>
                  <Pie
                    data={pieData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={100}
                    label
                    onMouseEnter={(_, index) => setActiveIndex(index)}
                    onMouseLeave={() => setActiveIndex(null)}
                  >
                    {pieData.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={entry.color}
                        style={{
                          transform: activeIndex === index ? 'scale(1.05)' : 'scale(1)',
                          transition: 'transform 0.3s ease',
                        }}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Line Chart */}
            <div className="bg-white rounded-xl shadow p-4">
              <h2 className="text-lg font-semibold mb-2">Utilisation mensuelle</h2>
              <ResponsiveContainer width="100%" height={250}>
                <LineChart data={lineData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Line type="monotone" dataKey="BERT" stroke="#3B82F6" strokeWidth={2} />
                  <Line type="monotone" dataKey="deepseek_r1" stroke="#86EFAC" strokeWidth={2} />
                  <Line type="monotone" dataKey="Llama3" stroke="#FACC15" strokeWidth={2} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
