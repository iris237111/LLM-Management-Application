export default function Sidebar() {
    return (
      <div className="w-64 h-full bg-gray-100 p-4 border-r">
        <h2 className="text-xl font-bold mb-4">Folders</h2>
        <button className="bg-blue-500 text-white px-3 py-1 rounded mb-2">+ New Folder</button>
        <div className="mt-4">
          <p className="mb-2 font-semibold">My Projects</p>
          <p className="text-gray-500">All General</p>
        </div>
      </div>
    );
  }
  