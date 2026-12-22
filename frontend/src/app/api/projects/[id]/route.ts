import { NextRequest, NextResponse } from 'next/server';

const BACKEND_URL = 'http://localhost:5000';

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const id = params.id;

  try {
    const res = await fetch(`${BACKEND_URL}/projects/${id}`, {
      method: 'DELETE',
    });

    if (!res.ok) {
      // Rejeter la requête si le backend renvoie une erreur
      return NextResponse.json(
        { error: 'Failed to delete project' },
        { status: res.status }
      );
    }

    // Suppression réussie
    return NextResponse.json({ message: 'Project deleted successfully' }, { status: 200 });
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}