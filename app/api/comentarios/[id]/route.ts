import { cookies } from "next/headers";
import { NextResponse } from "next/server";

const BACKEND = process.env.BACKEND_URL ?? "http://localhost:3001";

// PUT /api/comentarios/:id -> PUT /comentarios/:id
export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  if (!/^[1-9]\d*$/.test(id)) {
    return NextResponse.json({ message: "Comentário inválido." }, { status: 400 });
  }

  const token = (await cookies()).get("stockio_session")?.value;

  if (!token) {
    return NextResponse.json(
      { message: "Entre na sua conta para editar o comentário." },
      { status: 401 }
    );
  }

  let dados: unknown;

  try {
    dados = await request.json();
  } catch {
    return NextResponse.json({ message: "Dados inválidos." }, { status: 400 });
  }

  if (
    typeof dados !== "object" ||
    dados === null ||
    !("conteudo" in dados) ||
    typeof dados.conteudo !== "string" ||
    !dados.conteudo.trim()
  ) {
    return NextResponse.json(
      { message: "O comentário não pode ficar vazio." },
      { status: 400 }
    );
  }

  try {
    const resposta = await fetch(`${BACKEND}/comentarios/${id}`, {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ conteudo: dados.conteudo.trim() }),
      cache: "no-store",
    });

    const resultado = await resposta.json().catch(() => null);

    return NextResponse.json(
      resultado ?? { message: "Não foi possível editar o comentário." },
      { status: resposta.status }
    );
  } catch {
    return NextResponse.json(
      { message: "Não foi possível conectar ao servidor." },
      { status: 503 }
    );
  }
}