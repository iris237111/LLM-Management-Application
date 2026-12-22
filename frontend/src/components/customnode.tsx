import React, { useRef, useState } from 'react';
import { Handle, Position } from 'reactflow';

interface CustomNodeProps {
  data: {
    label: string;
    value: string;
    onChange: (value: string) => void;
  };
}

const CustomNode = ({ data }: CustomNodeProps) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [output, setOutput] = useState('');

  const handleRun = async () => {
    setIsLoading(true);
    setOutput('');

    const label = data.label.toLowerCase().trim();
    let model: string;

    try {
      let responseText = '';

      if (label === 'llama3') {
        const res = await fetch('/api/openrouter', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            model: 'meta-llama/llama-3-8b-instruct:nitro',
            messages: [
              { role: 'user', content: data.value }
              
            ],
            stream: true

          }),
        });

        const json = await res.json();
        responseText = json.choices?.[0]?.message?.content || 'Pas de réponse';
      } else if (label === 'llama2') {
        // ✅ Appel au backend Flask avec support streaming
        const res = await fetch('http://127.0.0.1:5000/api/ask', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ prompt: data.value, model: 'llama2' }),
        });

        const reader = res.body?.getReader();
        const decoder = new TextDecoder('utf-8');

        if (reader) {
          let result = '';
          while (true) {
            const { done, value } = await reader.read();
            if (done) break;
            const chunk = decoder.decode(value, { stream: true });
            result += chunk;
            setOutput(result);
          }
        } else {
          setOutput("Erreur : réponse vide ou illisible.");
        }
      } else {
        // ✅ Appel à Ollama local
        model = label.replace(/\s+/g, '');
        const res = await fetch('http://127.0.0.1:11434/api/generate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            model: model,
            prompt: data.value,
            stream: false,
          }),
        });

        const json = await res.json();
        responseText = json.response || 'Pas de réponse.';
        setOutput(responseText);
      }

      if (label !== 'llama2') {
        setOutput(responseText);
      }
    } catch (error) {
      console.error(error);
      setOutput("Erreur lors de l’appel API.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="bg-white border border-gray-300 rounded p-4 shadow w-64">
      <Handle type="target" position={Position.Top} />
      <div className="font-bold text-center mb-2">{data.label}</div>
      <textarea
        ref={textareaRef}
        value={data.value}
        onChange={(e) => data.onChange(e.target.value)}
        rows={4}
        className="w-full border border-gray-300 rounded p-2 mb-2"
        placeholder="Entrée"
      />
      <button
        onClick={handleRun}
        disabled={isLoading}
        className="bg-blue-500 hover:bg-blue-600 text-white py-1 px-3 rounded w-full"
      >
        {isLoading ? 'Chargement...' : 'Run'}
      </button>
      <div className="mt-2 whitespace-pre-wrap text-sm text-gray-800">{output}</div>
      <Handle type="source" position={Position.Bottom} />
    </div>
  );
};

export default CustomNode;
