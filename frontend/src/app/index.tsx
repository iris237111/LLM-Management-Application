import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import ProjectCard from "../components/ProjectCard";
import api from "../utils/api";

type Project = {
  id: number;
  name: string;
  type: string;
  nodes: number;
  updated: string;
};

export default function Home() {
  const [projects, setProjects] = useState<Project[]>([]);

  useEffect(() => {
    // Appel API avec typage explicite pour la réponse
    api.get<Project[]>("/projects")
      .then((res) => {
        setProjects(res.data); // Typage explicite de la réponse comme Project[]
      })
      .catch(err => {
        console.error("Failed to fetch projects:", err);
      });
  }, []);

  return (
    <div className="flex h-screen">
      <Sidebar />
      <main className="flex-1 p-6 bg-gray-50 overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold">My Projects</h1>
          <button className="bg-black text-white px-4 py-2 rounded">+ New Project</button>
        </div>
        {projects.map(project => (
          <ProjectCard key={project.id} {...project} />
        ))}
      </main>
    </div>
  );
}
 