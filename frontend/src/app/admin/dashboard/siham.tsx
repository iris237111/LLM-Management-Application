"use client";

import { useEffect, useState, KeyboardEvent } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useRouter } from "next/navigation";

// ---------- Types ----------
type Folder = {
  id: string;
  name: string;
};

type Project = {
  id: string;
  name: string;
  folder_id: string | null;
};

// ---------- Component ----------
export default function ProjectsPage() {
  const router = useRouter();

  // State management
  const [folders, setFolders] = useState<Folder[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [folderSearch, setFolderSearch] = useState("");
  const [projectSearch, setProjectSearch] = useState(""
  );
  const [activeFolderId, setActiveFolderId] = useState<string | null>(null);

  // Modals & inputs
  const [showFolderModal, setShowFolderModal] = useState(false);
  const [newFolderName, setNewFolderName] = useState("");
  const [showProjectModal, setShowProjectModal] = useState(false);
  const [newProjectName, setNewProjectName] = useState("");
  const [selectedFolderId, setSelectedFolderId] = useState("");

  // Delete modals
  const [showDeleteFolderModal, setShowDeleteFolderModal] = useState(false);
  const [folderToDelete, setFolderToDelete] = useState<Folder | null>(null);
  const [showDeleteProjectModal, setShowDeleteProjectModal] = useState(false);
  const [projectToDelete, setProjectToDelete] = useState<Project | null>(null);

  // ---------- Data fetch ----------
  useEffect(() => {
    (async () => {
      const [fRes, pRes] = await Promise.all([
        axios.get<Folder[]>("/api/folders"),
        axios.get<Project[]>("/api/projects"),
      ]);
      setFolders(fRes.data);
      setProjects(pRes.data);
    })();
  }, []);

  // ---------- Derived lists ----------
  const filteredFolders = folders.filter((f) =>
    f.name.toLowerCase().includes(folderSearch.toLowerCase())
  );

  const filteredProjects = projects.filter((p) => {
    const matchesName = p.name.toLowerCase().includes(projectSearch.toLowerCase());
    const matchesFolder = activeFolderId ? p.folder_id === activeFolderId : true;
    return matchesName && matchesFolder;
  });

  // ---------- Folder CRUD ----------
  const createFolder = async () => {
    if (!newFolderName.trim()) return;
    await axios.post("/api/folders", { name: newFolderName.trim() });
    const { data } = await axios.get<Folder[]>("/api/folders");
    setFolders(data);
    setShowFolderModal(false);
    setNewFolderName("");
  };

  const askDeleteFolder = (folder: Folder) => {
    setFolderToDelete(folder);
    setShowDeleteFolderModal(true);
  };

  const deleteFolder = async () => {
    if (!folderToDelete) return;
    await axios.delete(`/api/folders/${folderToDelete.id}`);
    const [fRes, pRes] = await Promise.all([
      axios.get<Folder[]>("/api/folders"),
      axios.get<Project[]>("/api/projects"),
    ]);
    setFolders(fRes.data);
    setProjects(pRes.data);
    if (activeFolderId === folderToDelete.id) setActiveFolderId(null);
    setFolderToDelete(null);
    setShowDeleteFolderModal(false);
  };

  // ---------- Project CRUD ----------
  const createProject = async () => {
    if (!newProjectName.trim()) return;
    await axios.post("/api/projects", {
      name: newProjectName.trim(),
      folder_id: selectedFolderId || null,
    });
    const { data } = await axios.get<Project[]>("/api/projects");
    setProjects(data);
    setShowProjectModal(false);
    setNewProjectName("");
    setSelectedFolderId("");
  };

  const askDeleteProject = (proj: Project) => {
    setProjectToDelete(proj);
    setShowDeleteProjectModal(true);
  };

  const deleteProject = async () => {
    if (!projectToDelete) return;
    await axios.delete(`/api/projects/${projectToDelete.id}`);
    const { data } = await axios.get<Project[]>("/api/projects");
    setProjects(data);
    setProjectToDelete(null);
    setShowDeleteProjectModal(false);
  };

  // ---------- Navigation ----------
  const openProject = (id: string) => router.push(`/models/${id}`);

  // ---------- Utils ----------
  const onKeyEnter = (cb: () => void) =>
    (e: KeyboardEvent<HTMLDivElement>) => e.key === "Enter" && cb();

  // ========== JSX ==========
  return (
    <div className="flex min-h-screen text-white bg-[#0B0C10]">
      {/* -------- Sidebar -------- */}
      <aside className="w-64 bg-[#0B0C10] border-r border-zinc-800 px-4 py-6">
        {/* Search folders */}
        <Input
          placeholder="Search folders..."
          value={folderSearch}
          onChange={(e) => setFolderSearch(e.target.value)}
          className="mb-4 bg-[#1B1C22] border-none focus:ring-2 focus:ring-[#E100FF]"
        />
        {/* New folder button */}
        <Button
          className="w-full bg-gradient-to-r from-[#7F00FF] to-[#E100FF]"
          onClick={() => setShowFolderModal(true)}
        >
          + New Folder
        </Button>
        {/* Folder list */}
        <div className="mt-6 space-y-3">
          <Button
            variant="ghost"
            className={`w-full text-left ${activeFolderId === null ? "ring-2 ring-[#E100FF]" : ""}`}
            onClick={() => setActiveFolderId(null)}
          >
            All Projects
          </Button>
          {filteredFolders.map((f) => (
            <motion.div
              key={f.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={`bg-[#1B1C22] px-4 py-2 rounded-lg flex justify-between items-center cursor-pointer ${
                activeFolderId === f.id ? "ring-2 ring-[#E100FF]" : "hover:shadow"}`}
            >
              <div
                className="flex-1"
                tabIndex={0}
                role="button"
                onClick={() => setActiveFolderId(f.id)}
                onKeyDown={onKeyEnter(() => setActiveFolderId(f.id))}
              >
                {f.name}
              </div>
              <button onClick={(e) => { e.stopPropagation(); askDeleteFolder(f); }}>×</button>
            </motion.div>
          ))}
        </div>
      </aside>

      {/* -------- Main -------- */}
      <main className="flex-1 px-10 py-12 relative" style={{ backgroundImage: "radial-gradient(circle at 50% 0%, rgba(92,78,252,.3), transparent 60%)" }}>
        <div className="relative z-10">
          {/* Header */}
          <div className="flex justify-between mb-8">
            <div>
              <h1 className="text-4xl font-bold">
                {activeFolderId ? folders.find((f) => f.id === activeFolderId)?.name : "My Projects"}
              </h1>
              <p className="text-zinc-400">{activeFolderId ? "Projects in this folder" : "Manage and explore your AI experiences"}</p>
            </div>
            <Button className="bg-gradient-to-r from-[#7F00FF] to-[#E100FF]" onClick={() => setShowProjectModal(true)}>+ New Project</Button>
          </div>

          {/* Search projects */}
          <Input
            placeholder="Search projects..."
            value={projectSearch}
            onChange={(e) => setProjectSearch(e.target.value)}
            className="mb-6 max-w-md bg-[#1B1C22] border-none focus:ring-2 focus:ring-[#E100FF]"
          />

          {/* Project cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {filteredProjects.map((p) => (
              <motion.div
                key={p.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-[#1B1C22] p-6 rounded-lg shadow hover:shadow-xl cursor-pointer"
                onClick={() => openProject(p.id)}
              >
                <div className="flex justify-between items-start mb-4">
                  <h2 className="text-xl font-semibold">{p.name}</h2>
                  <button onClick={(e) => { e.stopPropagation(); askDeleteProject(p); }}>×</button>
                </div>
                <p className="text-zinc-400 text-sm">Folder: {folders.find((f) => f.id === p.folder_id)?.name || "No folder"}</p>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Modals (Folder, Project, Delete) - implement UI library or your own here */}
        {/* ... omitted for brevity; replicate your modal JSX here ... */}
      </main>
    </div>
  );
}



