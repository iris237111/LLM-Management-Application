import { NextRequest, NextResponse } from 'next/server';
const BACKEND_URL = 'http://localhost:5000';

export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const id = params.id;

  const res = await fetch(`${BACKEND_URL}/folders/${id}`, {
    method: 'DELETE',
  });

  if (!res.ok) {
    return NextResponse.json({ error: 'Failed to delete folder' }, { status: res.status });
  }

  // Si tu veux renvoyer un message, utilise un statut 200
  return NextResponse.json({ message: 'Folder deleted' }, { status: 200 });
  
  // OU si tu veux renvoyer un 204 No Content, alors ne renvoie rien dans le corps
  // return new NextResponse(null, { status: 204 });
}
