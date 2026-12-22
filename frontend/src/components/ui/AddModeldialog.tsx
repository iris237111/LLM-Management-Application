"use client";

import React, { useState } from "react";
import { Button } from "./button";
import {
  Dialog,
  DialogContent,
  DialogTrigger,
  DialogHeader,
  DialogTitle,
} from "./dialog";
import { Input } from "./input";

interface AddModelDialogProps {
  onAdd: (modelName: string) => void;
}

export function AddModelDialog({ onAdd }: AddModelDialogProps) {
  const [open, setOpen] = useState(false);
  const [newModelName, setNewModelName] = useState("");

  // ✅ Typage explicite
  function handleSave() {
    if (newModelName.trim()) {
      onAdd(newModelName.trim());
      setNewModelName("");
      setOpen(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="bg-purple-600 hover:bg-purple-700">+ Add Model</Button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          {/* ✅ Tu peux ajouter une className ici si besoin */}
          <DialogTitle className="text-purple-400">Add a new model</DialogTitle>
        </DialogHeader>
        <Input
          autoFocus
          placeholder="Model name"
          value={newModelName}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
            setNewModelName(e.target.value)
          }
          className="mb-4"
        />
        <Button
          onClick={handleSave}
          className="bg-purple-600 hover:bg-purple-700 w-full"
        >
          Save
        </Button>
      </DialogContent>
    </Dialog>
  );
}