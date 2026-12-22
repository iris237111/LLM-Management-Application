
// frontend/app/api/projects/route.ts

import { NextResponse } from 'next/server';

const BACKEND_URL = 'http://localhost:5000'; // Assure-toi que Flask tourne ici

// GET : Récupérer tous les projets depuis le backend Flask
export async function GET() {
  const res = await fetch(`${BACKEND_URL}/projects`);
  const data = await res.json();
  return NextResponse.json(data);
}

// POST : Créer un projet dans le backend Flask
export async function POST(req: Request) {
  const body = await req.json();

  const res = await fetch(`${BACKEND_URL}/projects`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  const data = await res.json();
  return NextResponse.json(data, { status: res.status });
}           