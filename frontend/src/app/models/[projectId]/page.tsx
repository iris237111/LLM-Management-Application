"use client";
import { useParams } from "next/navigation"; // Importation de useParams depuis 'next/navigation'
import React, { useCallback, useEffect, useState, useRef } from "react";
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
  addEdge,
  type Node,
  type Edge,
  type Connection,
  type ReactFlowInstance,
  Handle,
  Position,
  type NodeTypes,
  type NodeProps,
} from "reactflow";
import "reactflow/dist/style.css";

import { Button } from "@/components/ui/button1";
import {
  Dialog,
  DialogContent,
  DialogTrigger,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input1";
import { useReactFlow } from 'reactflow';

import {
  ChevronDown,
  ChevronRight,
  File,
  Link,
  Image,
  Type,
  Terminal,
  Activity,
} from "lucide-react";

//import {
 // TooltipProvider,
 // Tooltip,
 // TooltipTrigger,
 // TooltipContent,
 // TooltipArrow,
//} from "@/components/ui/tooltip";
type CustomNodeData = {
  type?: string; // ou 'model' | 'input' | 'output' | string
  label: string;
  description: string;
  input?: boolean;
  inputPlaceholder?: string;
  modelType?: string;
  value?: string; // ← Ajout de cette ligne
  file?: string;
  fileName?: string;
  additionalText?: string;
};



type CustomNode = Node<CustomNodeData>;

const CustomNode = ({ data, selected, id }: NodeProps<CustomNodeData>) => {
   

  const { getNodes, setNodes } = useReactFlow();
  const inputRef = useRef<HTMLTextAreaElement>(null);
  const [output, setOutput] = useState("");
  const [isRunning, setIsRunning] = useState(false);
  const [config, setConfig] = useState({
    temperature: 0.7,
    maxTokens: 1000,
    topP: 0.9,
  });
const runModel = async () => {
    setIsRunning(true);
    setOutput("");
    let responseText = "";

    try {
      const allNodes = getNodes();
      const inputNode = allNodes.find((n) => n.data.type === "input");
      const outputNodeId = allNodes.find((n) => n.data.type === "output")?.id;
      
      let prompt = inputNode?.data?.value || "";
      
      if (inputNode?.data?.file) {
        prompt += `\n\n[File: ${inputNode.data.fileName || "uploaded file"}]\n`;
        if (inputNode.data.additionalText) {
          prompt += `\nAdditional context: ${inputNode.data.additionalText}`;
        }
      } else if (inputNode?.data?.additionalText) {
        prompt += `\n\n${inputNode.data.additionalText}`;
      }

      if (!prompt || !outputNodeId) {
        setOutput("Missing input or output node.");
        setIsRunning(false);
        return;
      }

      const model = (data.modelType || data.label.toLowerCase().replace(/\s+/g, '-')) as keyof typeof openRouterModels;

    const openRouterModels = {
      "llama-3.1-8b-instruct": "meta-llama/llama-3.1-8b-instruct:free",
      "mistral-7b-instruct": "mistralai/mistral-7b-instruct:free",
      "mistral-small-24b-instruct": "mistralai/mistral-small-3.1-24b-instruct:free",
      "llama-4-maverick": "meta-llama/llama-4-maverick:free",
      "llama-4-scout": "meta-llama/llama-4-scout:free",
      "deepseek-r1": "deepseek/deepseek-r1:free",
      "qwen2.5-vl-3b-instruct": "qwen/qwen2.5-vl-3b-instruct:free",
    };


    if (openRouterModels[model]) {
      const apiModel = openRouterModels[model]!;


      const response = await fetch("/api/openrouter", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: apiModel,
          messages: [
            { role: "system", content: "You are a helpful assistant." },
            { role: "user", content: prompt },
          ],
          temperature: config.temperature,
          max_tokens: config.maxTokens,
          top_p: config.topP,
        }),
      });

      const result = await response.json();
      responseText = result.choices?.[0]?.message?.content || "No response";
    } else {
      const response = await fetch("http://localhost:11434/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model,
          prompt,
          stream: false,
          options: {
            temperature: config.temperature,
            top_p: config.topP,
            num_predict: config.maxTokens,
          },
        }),
      });

      const result = await response.json();
      responseText = result.response || "No response";
    }

      setOutput(responseText);
    setNodes((nds) =>
      nds.map((node) =>
        node.data.type === "output"
          ? { ...node, data: { ...node.data, value: responseText } }
          : node
      )
    );
  } catch (error) {
    setOutput("Error occurred");
  } finally {
    setIsRunning(false);
  }
};

  return (
     <div className={`relative p-4 bg-purple-800 text-white rounded-md shadow-md w-[280px] border-2 ${selected ? 'border-purple-500' : 'border-transparent'}`}>
       {selected && (
  <button
    onClick={() =>
      setNodes((nds) => nds.filter((node) => node.id !== id))
    }
    className="absolute top-1 right-1 text-white bg-purple-700 rounded-full px-2 py-1 text-xs hover:bg-purple-900 z-10"
  >
    ✕
  </button>
)}


      <Handle type="target" position={Position.Top} />
      <div className="font-bold text-lg mb-2">{data.label}</div>
      
      {data.type === 'input' && (
        <div className="mb-3">
          {data.label === 'Text' ? (
            <textarea
              ref={inputRef}
              placeholder={data.inputPlaceholder || "Enter your prompt..."}
              className="w-full px-3 py-2 text-black rounded-md mb-2 h-24"
              onChange={(e) => {
                const value = e.target.value;
                setNodes((nds) =>
                  nds.map((node) =>
                    node.id === id
                      ? { ...node, data: { ...node.data, value } }
                      : node
                  )
                );
              }}
            />
          ) : (
            <>
              <input
                type="file"
                accept={data.label === "Image" ? "image/*" : "*"}
                className="w-full px-3 py-2 text-black rounded-md mb-2"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;

                  const reader = new FileReader();
                  reader.onloadend = () => {
                    const fileData = reader.result;
                    setNodes((nds) =>
                      nds.map((node) =>
                        node.id === id
                          ? {
                              ...node,
                              data: {
                                ...node.data,
                                file: fileData,
                                fileName: file.name,
                              },
                            }
                          : node
                      )
                    );
                  };
                  reader.readAsDataURL(file);
                }}
              />
              <textarea
                placeholder="Additional text for the model..."
                className="w-full px-3 py-2 text-black rounded-md mt-2 h-24"
                value={data.additionalText || ''}
                onChange={(e) => {
                  const additionalText = e.target.value;
                  setNodes((nds) =>
                    nds.map((node) =>
                      node.id === id
                        ? { ...node, data: { ...node.data, additionalText } }
                        : node
                    )
                  );
                }}
              />
            </>
          )}
        </div>
      )}

      {data.type === 'model' && (
        <div className="space-y-3">
          <div className="text-sm mb-2">{data.description}</div>
          
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs block mb-1">Temperature</label>
              <input
                type="range"
                min="0"
                max="2"
                step="0.1"
                value={config.temperature}
                onChange={(e) => setConfig({...config, temperature: parseFloat(e.target.value)})}
                className="w-full"
              />
              <span className="text-xs">{config.temperature.toFixed(1)}</span>
            </div>
            
            <div>
              <label className="text-xs block mb-1">Max Tokens</label>
              <input
                type="number"
                min="100"
                max="4000"
                value={config.maxTokens}
                onChange={(e) => setConfig({...config, maxTokens: parseInt(e.target.value)})}
                className="w-full px-2 py-1 text-black rounded"
              />
            </div>

            <div>
              <label className="text-xs block mb-1">Top P</label>
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={config.topP}
                onChange={(e) => setConfig({...config, topP: parseFloat(e.target.value)})}
                className="w-full"
              />
              <span className="text-xs">{config.topP.toFixed(2)}</span>
            </div>
          </div>
          
          <button
            onClick={runModel}
            disabled={isRunning}
            className={`w-full py-2 rounded ${isRunning ? 'bg-purple-800 cursor-not-allowed' : 'bg-purple-600 hover:bg-purple-700'}`}
          >
            {isRunning ? 'Running...' : 'Run Model'}
          </button>
        </div>
      )}

      {data.type === 'output' && (
  <div className="mt-3">
    <div className="font-semibold text-purple-300 mb-1">Output:</div>
    <div className="p-2 bg-purple-900/50 rounded text-sm border border-purple-700 min-h-24 whitespace-pre-wrap">
      {data.value || "Results will appear here"}
    </div>
  </div>
)}

      
      <Handle type="source" position={Position.Bottom} />
    </div>
  );
};

const nodeTypes: NodeTypes = {
  custom: CustomNode,
};

const initialNodes: CustomNode[] = [];
const initialEdges: Edge[] = [];


function SidebarSection({
  title,
  items,
  onClick,
  defaultOpen = false,
  children,
}: {
  title: string;
  items: { label: string; icon: React.ReactNode }[];
  onClick?: () => void;
  defaultOpen?: boolean;
  children?: React.ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="mb-2">
      <div
        onClick={() => {
          setOpen(!open);
          if (onClick) onClick();
        }}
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
              draggable
              onDragStart={(event) => {
                event.dataTransfer.setData(
                  "application/reactflow",
                  JSON.stringify({ label: item.label, section: title })
                );
                event.dataTransfer.effectAllowed = "move";
              }}
              className="flex items-center gap-2 bg-[#2b1a58] border border-purple-700 text-white px-3 py-2 rounded-lg hover:bg-purple-800 cursor-grab"
            >
              {item.icon}
              <span>{item.label}</span>
            </div>
          ))}
          {children}
        </div>
      )}
    </div>
  );
}


export default function InnerModels({ projectId }: { projectId: string }) {
  const llmCategories:Record<
  string,
  Record<string, Record<string, string[]>>
> = {
  Agriculture: {
    "Text Generation": {
      Medium: ["LLaMA 2"],
      Large: ["mistral-small-24b-instruct"],
    },
    "Instruction Following": {
      Medium: ["llama-3.1-8b-instruct"],
      MediumPlus: ["FLAN-T5"],
    },
    "Dialogue / Q&A": {
      Medium: ["mistral-7b-instruct"],
    },
    "Synthèse & Vulgarisation": {
      Small: ["BERT"],
      Medium: ["mistral-7b-instruct"],
    },
    "Classification de données agricoles": {
      Small: ["BERT"],
      Medium: ["LLaMA 2"],
    },
    "Prévision & Analyse climatique": {
      Medium: ["LLaMA 2"],
      MediumPlus: ["FLAN-T5"],
    },
    "Traduction technique agricole": {
      Medium: ["mistral-7b-instruct"],
      MediumPlus: ["FLAN-T5"],
    },
  },

  Mathématique: {
    "Text Generation": {
      Medium: ["llama-3.1-8b-instruct"],
    },
    "Instruction Following": {
      Large: ["mistral-small-24b-instruct"],
    },
    "Synthèse & Vulgarisation": {
      Small: ["Qwen2.5-Math-1.5B"],
      SmallPlus: ["qwen2.5-vl-3b-instruct"],
    },
    "Résolution symbolique": {
      Small: ["Qwen2.5-Math-1.5B"],
      Large: ["mistral-small-24b-instruct"],
    },
    "Génération de quiz": {
      Medium: ["llama-3.1-8b-instruct"],
      SmallPlus: ["qwen2.5-vl-3b-instruct"],
    },
    "Correction automatisée": {
      Large: ["mistral-small-24b-instruct"],
      XL: ["llama-4-maverick"],
    },
  },

  Éducation: {
    "Text Generation": {
      Large: ["llama-4-scout"],
    },
    "Instruction Following": {
      XL: ["deepseek-r1"],
    },
    "Dialogue / Q&A": {
      Medium: ["mistral-7b-instruct"],
    },
    "Synthèse & Vulgarisation": {
      Large: ["llama-4-scout"],
    },
    "Tuteur intelligent": {
      XL: ["deepseek-r1"],
      Large: ["llama-4-scout"],
    },
    "Rédaction assistée": {
      Large: ["llama-4-scout"],
      Medium: ["mistral-7b-instruct"],
    },
    "Explication de concepts complexes": {
      Medium: ["mistral-7b-instruct"],
      Large: ["llama-4-scout"],
    },
  },

  Science: {
    "Text Generation": {
      XL: ["llama-4-maverick"],
    },
    "Instruction Following": {
      XL: ["llama-4-maverick"],
    },
    "Analyse de publications": {
      Large: ["mistral-small-24b-instruct"],
    },
    "Simulation/prédiction": {
      XL: ["llama-4-maverick"],
    },
    "Traduction scientifique": {
      Medium: ["mistral-7b-instruct"],
      MediumPlus: ["FLAN-T5"],
    },
  },

  Programmation: {
    "Instruction Following": {
      XL: ["deepseek-r1"],
    },
    "Synthèse & Vulgarisation": {
      SmallPlus: ["qwen2.5-vl-3b-instruct"],
    },
    "Génération de documentation": {
      XL: ["deepseek-r1"],
      SmallPlus: ["qwen2.5-vl-3b-instruct"],
    },
    "Débogage assisté": {
      XL: ["deepseek-r1"],
      SmallPlus: ["qwen2.5-vl-3b-instruct"],
    },
    "Traduction inter-langages": {
      SmallPlus: ["qwen2.5-vl-3b-instruct"],
    },
  },
};

  const [models, setModels] = useState<string[]>(() =>
  Object.values(llmCategories)
    .flatMap((domains) =>
      Object.values(domains).flatMap((sizes) =>
        Object.values(sizes).flat()
      )
    )
);
  const [llmOpen, setLlmOpen] = useState(false);

  const [showSaved, setShowSaved] = useState(false);
  //cette cont pour la botton save message
  const [showSavedMessage, setShowSavedMessage] = useState(false);

  const [newModelName, setNewModelName] = useState("");
  const [openDialog, setOpenDialog] = useState(false);
  const [selectedModelConfig, setSelectedModelConfig] = useState("");

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const [reactFlowInstance, setReactFlowInstance] = useState<ReactFlowInstance | null>(null);

  const onConnect = useCallback(
    (params: Connection) => setEdges((eds) => addEdge(params, eds)),
    [setEdges]
  );

  //changit hna 
//fonction de autosave modification de siham
  //  Fonction Save — entrepose flow dans localStorage
const onSave = useCallback(async () => {
  if (!reactFlowInstance) return;

  console.log("ReactFlow instance dans onSave", reactFlowInstance); // 👈 Ajoute-la ici

  const flow = reactFlowInstance.toObject();
  try {
    const res = await fetch(`/api/projects/${projectId}/flow`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(flow),
    });
    if (res.ok) {
      setShowSavedMessage(true);
      setTimeout(() => setShowSavedMessage(false), 3000);
    }
  } catch (err) {
    console.error('Erreur sauvegarde', err);
  }
}, [reactFlowInstance, projectId]);



//changit 7ta hna
  //  Restaure flow sauvegardé au load
  useEffect(() => {
  (async () => {
    try {
      const res = await fetch(`/api/projects/${projectId}`);
      if (res.ok) {
        const flow = await res.json();
        if (flow) {
          setNodes(flow.nodes || []);
          setEdges(flow.edges || []);
          reactFlowInstance?.setViewport(flow.viewport);
        }
      }
    } catch (err) {
      console.error('Erreur chargement flow', err);
    }
  })();
}, [projectId, reactFlowInstance]);


const addModel = useCallback(() => {
  if (newModelName.trim()) {
    const newModel = newModelName.trim();
    const id = `model-${Date.now()}`;
    const newNode = {
      id,
      type: "custom",
      data: {
        type: 'model',
        label: newModel,
        description: "Custom added model",
        modelType: newModel.toLowerCase().replace(/\s+/g, '-'),
      },
      position: { x: 100 + nodes.length * 50, y: 100 + nodes.length * 50 },
    };
    setNodes((nds) => [...nds, newNode]);
    setModels([...models, newModel]);
    setNewModelName("");
    setOpenDialog(false);
    setSelectedModelConfig("");
//=================================================
    // Envoi de la requête POST au backend
    fetch('/api/models', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ name: newModel }),
    })
      .then((response) => response.json())
      .then((data) => {
        console.log(data.message);
        setShowSaved(true);
        setTimeout(() => setShowSaved(false), 3000);
      })
      .catch((error) => {
        console.error('Erreur:', error);
      });
  }
}, [newModelName, nodes.length, models]);

  const openModelConfig = useCallback((modelName: string) => {
    setSelectedModelConfig(modelName);
    setOpenDialog(true);
  }, []);

  const onDragOver = useCallback((event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
  }, []);

 const onDrop = useCallback(
  (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();

    if (!reactFlowWrapper.current || !reactFlowInstance) return;

    const raw = event.dataTransfer.getData("application/reactflow");
    if (!raw) return;

    const { label, section } = JSON.parse(raw);

    const bounds = reactFlowWrapper.current.getBoundingClientRect();
    const position = reactFlowInstance.project({
      x: event.clientX - bounds.left,
      y: event.clientY - bounds.top,
    });

    
    let id = `node-${Date.now()}`;
    let type: 'input' | 'output' | 'model' = 'model';

    if (section === "Inputs") {
      if (nodes.some((n) => n.data.type === "input")) return;
      id = "input-1";
      type = "input";
    } else if (section === "Outputs") {
      if (nodes.some((n) => n.data.type === "output")) return;
      id = "output-1";
      type = "output";
    } else {
      // ✅ Correction ici : déclaration correcte de allModels
const allModels = Object.values(llmCategories)
  .flatMap((category) =>
    Object.values(category).flatMap((task) =>
      Object.values(task).flat()
    )
  );
      if (allModels.includes(label)) {
        type = "model";
      }
    }

    const newNode: CustomNode = {
      id,
      type: "custom",
      position,
      data: {
        type,
        label,
        description: `${label} node`,
        inputPlaceholder: type === 'input' ? "Enter text..." : undefined,
        modelType: type === 'model' ? label.toLowerCase().replace(/\s+/g, '-') : undefined,
      },
    };

    setNodes((nds) => [...nds, newNode]);
  },
  [reactFlowInstance, setNodes, nodes]
);



  return (
      <main className="min-h-screen bg-[#0e0a1b] text-white font-sans p-6 flex flex-col">
        <header className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold text-purple-500">Models</h1>
          <div className="flex gap-4">
            <Button className="bg-purple-700 hover:bg-purple-800">Save</Button>
            

            <Dialog open={openDialog} onOpenChange={setOpenDialog}>
              <DialogTrigger asChild>
                <Button className="bg-purple-600 hover:bg-purple-700">+ Add Model</Button>
              </DialogTrigger>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle>
                    {selectedModelConfig
                      ? `Configure ${selectedModelConfig}`
                      : "Add a new model"}
                  </DialogTitle>
                </DialogHeader>

                {!selectedModelConfig ? (
                  <>
                    <Input
                      autoFocus
                      placeholder="Model name"
                      value={newModelName}
                      onChange={(e) => setNewModelName(e.target.value)}
                      className="mb-4"
                    />
                   <Button className="bg-purple-700 hover:bg-purple-800" onClick={onSave}>Save</Button>

               {showSavedMessage && (
              <span className="ml-4 text-green-400">Contenu sauvegardé 👍</span>
               )}
                  </>
                ) : (
                  <div className="space-y-3">
                    <Input placeholder="Temperature (e.g. 0.7)" />
                    <Input placeholder="Top-K (e.g. 50)" />
                    <Input placeholder="Top-P (e.g. 0.9)" />
                    <Input placeholder="Max Tokens (e.g. 2048)" />
                    <Input placeholder="Stop Sequences (comma separated)" />
                    <Button className="bg-purple-600 hover:bg-purple-700 w-full">
                      Save Configuration
                    </Button>
                  </div>
                )}
              </DialogContent>
            </Dialog>
          </div>
        </header>
         



        <div className="flex gap-6 flex-1">
          <aside className="w-[250px] p-4 bg-[#1a103e] border border-purple-800 rounded-xl overflow-y-auto max-h-[80vh]">
            <SidebarSection
              title="Inputs"
              items={[
                { label: "Text", icon: <Type size={16} /> },
                { label: "Files", icon: <File size={16} /> },
                { label: "URL", icon: <Link size={16} /> },
                { label: "Image", icon: <Image size={16} /> },
              ]}
            />
            <SidebarSection
              title="Outputs"
              items={[
                { label: "Text", icon: <Type size={16} /> },
                { label: "Image", icon: <Image size={16} /> },
                { label: "Action", icon: <Activity size={16} /> },
              ]}
            />
            {/* LLMs expandable section */}

           <div className="mb-4">
  <div
    onClick={() => setLlmOpen(!llmOpen)}
    className="flex items-center justify-between cursor-pointer px-2 py-1 font-semibold text-purple-400 hover:text-purple-300"
  >
    <span>LLMs</span>
    {llmOpen ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
  </div>
</div>

{llmOpen && (
  Object.entries(llmCategories).map(([sector, domains]) => (
    <SidebarSection key={sector} title={sector} items={[]}>
      {Object.entries(domains).map(([domain, sizes]) => (
        <SidebarSection key={domain} title={domain} items={[]}>
          {Object.entries(sizes).map(([size, models]) => (
            <SidebarSection
              key={size}
              title={size}
              items={models.map((model) => ({
                label: model,
                icon: <Terminal size={16} />,
              }))}
            />
          ))}
        </SidebarSection>
      ))}
    </SidebarSection>
  ))
)}

          </aside>

           <section
            className="flex-1 h-[80vh] bg-[#2c1e5a] rounded-md p-2"
            ref={reactFlowWrapper}
            onDragOver={onDragOver}
            onDrop={onDrop}
          >
            <ReactFlow
              nodes={nodes}
              edges={edges}
              onNodesChange={onNodesChange}
              onEdgesChange={onEdgesChange}
              onConnect={onConnect}
              nodeTypes={nodeTypes}
              fitView
              fitViewOptions={{ padding: 0.2 }}
              proOptions={{ hideAttribution: true }}
              style={{ background: "transparent" }}
              onInit={setReactFlowInstance}
            >
              <Background color="#4c3589" gap={16} />
              <Controls />
              <MiniMap />
            </ReactFlow>
          </section>
        </div>
      </main>
    
  );
}
