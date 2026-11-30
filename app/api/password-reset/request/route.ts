import { NextResponse } from 'next/server';

const BACKEND = process.env.BACKEND_URL ?? 'http://localhost:3001';

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ message: 'Informe um e-mail válido.' }, { status: 400 });
  }

  try {
    const response = await fetch(`${BACKEND}/user/senha/recuperacao`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
      cache: 'no-store',
    });
    const result = await response.json().catch(() => null);
    return NextResponse.json(
      result ?? { message: 'Não foi possível solicitar a recuperação.' },
      { status: response.status },
    );
  } catch {
    return NextResponse.json(
      { message: 'Não foi possível conectar ao servidor.' },
      { status: 503 },
    );
  }
}
