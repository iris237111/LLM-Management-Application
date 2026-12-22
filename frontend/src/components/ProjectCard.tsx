type Props = {
    name: string;
    type: string;
    nodes: number;
    updated: string;
  };
  
  export default function ProjectCard({ name, type, nodes, updated }: Props) {
    return (
      <div className="bg-white shadow-md rounded p-4 mb-4 border">
        <h3 className="font-bold text-lg">{name}</h3>
        <p className="text-sm text-gray-600">{type}</p>
        <div className="text-xs text-gray-500 mt-2">
          <p>{nodes} Nodes</p>
          <p>{updated}</p>
        </div>
      </div>
    );
  }
  