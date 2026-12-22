"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import App from "next/app";
import { useRouter } from "next/navigation";
import Link from "next/link";


// Folder and Project Types
type Folder = {
  id: string;
  name: string;
};

type Project = {
  id: string;
  name: string;
  folder_id: string | null;
};

export default function ProjectsPage() {
//lien entre page issrae et janat modification de siham
const router = useRouter();

  const gotoModels = (pid: string) => {
    router.push(`/models/${pid}`);
  };


  const [folders, setFolders] = useState<Folder[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [folderSearch, setFolderSearch] = useState("");
  const [projectSearch, setProjectSearch] = useState("");

  const [showModal, setShowModal] = useState(false);
  const [newProjectName, setNewProjectName] = useState("");
  const [selectedFolderId, setSelectedFolderId] = useState("");

  const [showFolderModal, setShowFolderModal] = useState(false);
  const [newFolderName, setNewFolderName] = useState("");

  const [activeFolderId, setActiveFolderId] = useState<string | null>(null);

  // Nouveaux états pour modales suppression
  const [showDeleteProjectModal, setShowDeleteProjectModal] = useState(false);
  const [projectToDelete, setProjectToDelete] = useState<Project | null>(null);

  const [showDeleteFolderModal, setShowDeleteFolderModal] = useState(false);
  const [folderToDelete, setFolderToDelete] = useState<Folder | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      const folderRes = await axios.get<Folder[]>("/api/folders");
      setFolders(folderRes.data);

      const projectRes = await axios.get<Project[]>("/api/projects");
      setProjects(projectRes.data);
    };
    fetchData();
  }, []);

  const filteredFolders = folders.filter((folder) =>
    folder.name.toLowerCase().includes(folderSearch.toLowerCase())
  );

  const filteredProjects = projects.filter((project) => {
    const matchesSearch = project.name
      .toLowerCase()
      .includes(projectSearch.toLowerCase());
    const matchesFolder = activeFolderId ? project.folder_id === activeFolderId : true;
    return matchesSearch && matchesFolder;
  });

  const handleCreateFolder = () => {
    setShowFolderModal(true);
  };

  const handleSubmitFolder = async () => {
    if (!newFolderName.trim()) return;

    await axios.post("/api/folders", { name: newFolderName });
    const res = await axios.get<Folder[]>("/api/folders");
    setFolders(res.data);
    setShowFolderModal(false);
    setNewFolderName("");
  };

  const handleSubmitProject = async () => {
    if (!newProjectName.trim()) return;
    await axios.post("/api/projects", {
      name: newProjectName,
      folder_id: selectedFolderId || null,
    });
    const res = await axios.get<Project[]>("/api/projects");
    setProjects(res.data);
    setShowModal(false);
    setNewProjectName("");
    setSelectedFolderId("");
  };

  // --- Suppression dossier : ouverture modale ---
  const confirmDeleteFolder = (folder: Folder) => {
    setFolderToDelete(folder);
    setShowDeleteFolderModal(true);
  };

  // --- Suppression dossier : validation ---
  const handleDeleteFolder = async () => {
    if (!folderToDelete) return;

    await axios.delete(`/api/folders/${folderToDelete.id}`);

    // Recharger dossiers et projets
    const [foldersRes, projectsRes] = await Promise.all([
      axios.get<Folder[]>("/api/folders"),
      axios.get<Project[]>("/api/projects"),
    ]);

    setFolders(foldersRes.data);
    setProjects(projectsRes.data);

    if (activeFolderId === folderToDelete.id) {
      setActiveFolderId(null);
    }

    setFolderToDelete(null);
    setShowDeleteFolderModal(false);
  };

  // --- Suppression projet : ouverture modale ---
  const confirmDeleteProject = (project: Project) => {
    setProjectToDelete(project);
    setShowDeleteProjectModal(true);
  };

  // --- Suppression projet : validation ---
  const handleDeleteProject = async () => {
    if (!projectToDelete) return;

    await axios.delete(`/api/projects/${projectToDelete.id}`);

    const res = await axios.get<Project[]>("/api/projects");
    setProjects(res.data);

    setProjectToDelete(null);
    setShowDeleteProjectModal(false);
  };




  return (
    <div className="flex min-h-screen bg-[#0B0C10] text-white">
      {/* Sidebar */}
      <aside className="w-64 border-r border-zinc-800 px-4 py-6 bg-[#0B0C10]">
        <div className="mb-4">
          <Input
            type="text"
            placeholder="Search folders..."
            value={folderSearch}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
              setFolderSearch(e.target.value)
            }
            className="bg-[#1B1C22] border-none focus:ring-2 focus:ring-[#E100FF] text-white placeholder-zinc-400"
          />
        </div>

        <Button
          onClick={handleCreateFolder}
          className="w-full bg-gradient-to-r from-[#7F00FF] to-[#E100FF] hover:from-[#6A00E0] hover:to-[#C800E0] text-white font-semibold"
        >
          + New Folder
        </Button>

        <div className="mt-6 space-y-3">
          <Button
            variant="ghost"
            onClick={() => setActiveFolderId(null)}
            className={`w-full text-left px-4 py-2 rounded-lg bg-[#1B1C22] transition cursor-pointer ${
              activeFolderId === null ? "ring-2 ring-[#E100FF]" : "hover:bg-[#1B1C22]"
            }`}
          >
            All Projects
          </Button>

          {filteredFolders.map((folder) => (
            <motion.div
              key={folder.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
              className={`bg-[#1B1C22] px-4 py-2 rounded-lg shadow hover:shadow-lg transition cursor-pointer flex justify-between items-center ${
                activeFolderId === folder.id ? "ring-2 ring-[#E100FF]" : ""
              }`}
            >
              <div
                onClick={() => setActiveFolderId(folder.id)}
                className="flex-1"
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter") setActiveFolderId(folder.id);
                }}
              >
                {folder.name}
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  confirmDeleteFolder(folder);
                }}
                className="ml-2 text-white hover:text-zinc-300 font-bold"
                aria-label={`Delete folder ${folder.name}`}
              >

                &times;
              </button>
              
            </motion.div>
          ))}
        </div>
      </aside>

      {/* Main Content */}
      <main
        className="flex-1 relative px-10 py-12"
        style={{
          backgroundImage:
            "radial-gradient(circle at 50% 0%, rgba(92, 78, 252, 0.3), transparent 60%)",
        }}
      >
        <div className="relative z-10">
          <div className="flex justify-between items-center mb-8">
            <div>
              <h1 className="text-4xl font-bold">
                {activeFolderId
                  ? folders.find((f) => f.id === activeFolderId)?.name
                  : "My Projects"}
              </h1>
              <p className="text-zinc-400 mt-1">
                {activeFolderId
                  ? "Projects in this folder"
                  : "Manage and explore your AI experiences"}
              </p>
            </div>
            <Button
              onClick={() => setShowModal(true)}
              className="bg-gradient-to-r from-[#7F00FF] to-[#E100FF] hover:from-[#6A00E0] hover:to-[#C800E0] text-white font-semibold"
            >
              + New Project
            </Button>
          </div>

          <div className="mb-6 max-w-md">
            <Input
              type="text"
              placeholder="Search projects..."
              value={projectSearch}
              onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                setProjectSearch(e.target.value)
              }
              className="bg-[#1B1C22] border-none focus:ring-2 focus:ring-[#E100FF] text-white placeholder-zinc-400"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
  {filteredProjects.map((project) => (
    <motion.div
      key={project.id}
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="bg-[#1B1C22] rounded-lg p-6 shadow-md hover:shadow-xl cursor-pointer relative flex flex-col"
          onClick={() => gotoModels(project.id)} // Ici  Appel de gotoModels avec l'ID du projet
        >
      <div className="flex justify-between items-start mb-4">
        <h2 className="text-xl font-semibold text-white">{project.name}</h2>
        <button
          onClick={(e) => {
            e.stopPropagation();
            confirmDeleteProject(project);
          }}
          className="text-white hover:text-zinc-300 font-bold text-2xl leading-none"
          aria-label={`Delete project ${project.name}`}
        >
          &times;
        </button>
      </div>
      {/* Ajoute ici d'autres infos du projet si besoin */}
      <p className="text-zinc-400 text-sm">
        {/* Exemple de texte d'accompagnement, tu peux retirer ou remplacer */}
        Folder: {folders.find((f) => f.id === project.folder_id)?.name || "No folder"}
      </p>
    </motion.div>
  ))}
</div>

        </div>

        {/* Modale Création Projet */}
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-[#0B0C10] rounded-lg p-6 max-w-md w-full"
            >
              <h3 className="text-lg font-semibold mb-4">Create New Project</h3>
              <Input
                placeholder="Project name"
                value={newProjectName}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewProjectName(e.target.value)}

                className="mb-4 bg-[#1B1C22] text-white placeholder-zinc-400"
              />
              <select
                value={selectedFolderId}
                onChange={(e) => setSelectedFolderId(e.target.value)}
                className="mb-6 w-full bg-[#1B1C22] text-white p-2 rounded"
              >
                <option value="">No folder</option>
                {folders.map((folder) => (
                  <option key={folder.id} value={folder.id}>
                    {folder.name}
                  </option>
                ))}
              </select>
              <div className="flex justify-end space-x-3">
                <Button variant="outline" onClick={() => setShowModal(false)}>
                  Cancel
                </Button>
                <Button
                  onClick={handleSubmitProject}
                  className="bg-gradient-to-r from-[#7F00FF] to-[#E100FF] text-white"
                >
                  Create
                </Button>
              </div>
            </motion.div>
          </div>
        )}

        {/* Modale Création Dossier */}
        {showFolderModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-[#0B0C10] rounded-lg p-6 max-w-md w-full"
            >
              <h3 className="text-lg font-semibold mb-4">Create New Folder</h3>
              <Input
                placeholder="Folder name"
                value={newFolderName}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNewFolderName(e.target.value)}

                className="mb-6 bg-[#1B1C22] text-white placeholder-zinc-400"
              />
              <div className="flex justify-end space-x-3">
                <Button variant="outline" onClick={() => setShowFolderModal(false)}>
                  Cancel
                </Button>
                <Button
                  onClick={handleSubmitFolder}
                  className="bg-gradient-to-r from-[#7F00FF] to-[#E100FF] text-white"
                >
                  Create
                </Button>
              </div>
            </motion.div>
          </div>
        )}

        {/* Modale Suppression Projet */}
        {showDeleteProjectModal && projectToDelete && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-[#0B0C10] rounded-lg p-6 max-w-md w-full"
            >
              <h3 className="text-lg font-semibold mb-4">
                Delete project &quot;{projectToDelete.name}&quot;?
              </h3>
              <p className="mb-6 text-zinc-400">
                This action cannot be undone.
              </p>
              <div className="flex justify-end space-x-3">
                <Button variant="outline" onClick={() => setShowDeleteProjectModal(false)}>
                  Cancel
                </Button>
                <Button
                  variant="outline" // <-- Suppression button en outline pour correspondre à Cancel
                  onClick={handleDeleteProject}
                >
                  Delete
                </Button>
              </div>
            </motion.div>
          </div>
        )}

        {/* Modale Suppression Dossier */}
        {showDeleteFolderModal && folderToDelete && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60">
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-[#0B0C10] rounded-lg p-6 max-w-md w-full"
            >
              <h3 className="text-lg font-semibold mb-4">
                Delete folder &quot;{folderToDelete.name}&quot;?
              </h3>
              <p className="mb-6 text-zinc-400">
                This will also delete all projects inside this folder. This action
                cannot be undone.
              </p>
              <div className="flex justify-end space-x-3">
                <Button variant="outline" onClick={() => setShowDeleteFolderModal(false)}>
                  Cancel
                </Button>
                <Button
                  variant="outline" // <-- Suppression button en outline pour correspondre à Cancel
                  onClick={handleDeleteFolder}
                >
                  Delete
                </Button>
              </div>
            </motion.div>
          </div>
        )}
      </main>
    </div>
  );
}
