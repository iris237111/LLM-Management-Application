// frontend/app/api/folders/route.ts

import { NextResponse } from 'next/server';

const BACKEND_URL = 'http://localhost:5000'; // URL de ton backend Flask

export async function GET() {
  const res = await fetch(`${BACKEND_URL}/folders`);
  const data = await res.json();
  return NextResponse.json(data);
}

export async function POST(req: Request) {
  const body = await req.json();

  const res = await fetch(`${BACKEND_URL}/folders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  const data = await res.json();
  return NextResponse.json(data, { status: res.status });
}    