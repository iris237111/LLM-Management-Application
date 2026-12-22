"use client";

import { useState } from "react";
import {
  ChevronDown,
  ChevronRight,
  FileText,
  Upload,
  Globe,
  Image,
  FileOutput,
  BarChart2,
} from "lucide-react";
import { JSX } from "react";

// Icônes personnalisées
const ChatGPTIcon = () => (
  <svg
    width="16"
    height="16"
    fill="none"
    viewBox="0 0 24 24"
    stroke="purple"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="text-purple-300"
  >
    <circle cx="12" cy="12" r="10" />
    <path d="M8 15l4-4 4 4" />
  </svg>
);

const GPT4Icon = () => (
  <svg
    width="16"
    height="16"
    fill="purple"
    viewBox="0 0 24 24"
    className="text-purple-300"
  >
    <rect x="4" y="4" width="16" height="16" rx="2" />
  </svg>
);

const CustomModelIcon = () => (
  <svg
    width="16"
    height="16"
    fill="none"
    stroke="purple"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
    className="text-purple-300"
  >
    <circle cx="12" cy="12" r="6" />
    <path d="M12 8v8M8 12h8" />
  </svg>
);

interface SidebarSectionProps {
  title: string;
  items: string[];
  onItemClick?: (item: string) => void;
}

const iconMap: Record<string, JSX.Element> = {
  Input: <FileText size={16} className="text-purple-300" />,
  Files: <Upload size={16} className="text-purple-300" />,
  URL: <Globe size={16} className="text-purple-300" />,
  Images: <Image size={16} className="text-purple-300" />,
  Output: <FileOutput size={16} className="text-purple-300" />,
  Image: <Image size={16} className="text-purple-300" />,
  Graph: <BarChart2 size={16} className="text-purple-300" />,
  ChatGPT: <ChatGPTIcon />,
  GPT4: <GPT4Icon />,
  CustomModel: <CustomModelIcon />,
};

export function SidebarSection({ title, items, onItemClick }: SidebarSectionProps) {
  const [open, setOpen] = useState(true);

  return (
    <div className="mb-4">
      <div
        onClick={() => setOpen(!open)}
        className="flex items-center justify-between cursor-pointer px-2 py-1 font-semibold text-purple-400 hover:text-purple-300"
      >
        <span>{title}</span>
        {open ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
      </div>

      {open && (
        <div className="mt-2 space-y-2 pl-4">
          {items.map((item, index) => (
            <div
              key={index}
              data-id={item}
              onClick={() => onItemClick?.(item)}
              draggable={true}
              onDragStart={(e) => {
                e.dataTransfer.setData("text/plain", item);
              }}
              className="flex items-center gap-2 bg-[#2b1a58] border border-purple-700 text-white px-3 py-2 rounded-lg hover:bg-purple-800 cursor-pointer"
            >
              {iconMap[item] || <FileText size={16} className="text-purple-300" />}
              <span>{item}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}