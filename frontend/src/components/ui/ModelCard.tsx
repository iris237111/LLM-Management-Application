import React from "react";

interface ModelCardProps {
  name: string;
  onClick?: () => void;
}

export function ModelCard({ name, onClick }: ModelCardProps) {
  return (
    <div
      onClick={onClick}
      className="border border-purple-700 rounded-md p-4 mb-4 bg-[#1a103e] cursor-pointer hover:bg-purple-900 transition"
    >
      <h3 className="text-purple-400 font-semibold">{name}</h3>
    </div>
  );
}