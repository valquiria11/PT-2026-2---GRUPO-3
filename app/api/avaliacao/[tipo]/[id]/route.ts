import { cookies } from "next/headers";
import { NextResponse } from "next/server";

const BACKEND = process.env.BACKEND_URL ?? "http://localhost:3001";

// PATCH /api/avaliacao/produto/5 -> PATCH /avaliacao/produto/5 com { nota?, texto? }
export async function PATCH(request: Request, { params }: { params: Promise<{ tipo: string; id: string }> }) {
  const token = (await cookies()).get("stockio_session")?.value;
  if (!token) {
    return NextResponse.json({ message: "Entre na sua conta para editar a avaliação." }, { status: 401 });
  }

  const { tipo, id } = await params;
  if ((tipo !== "produto" && tipo !== "loja") || !/^[1-9]\d*$/.test(id)) {
    return NextResponse.json({ message: "Avaliação inválida." }, { status: 400 });
  }

  let dados: unknown;
  try {
    dados = await request.json();
  } catch {
    return NextResponse.json({ message: "Dados inválidos." }, { status: 400 });
  }

  try {
    const resposta = await fetch(`${BACKEND}/avaliacao/${tipo}/${id}`, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify(dados),
      cache: "no-store",
    });
    const resultado = await resposta.json().catch(() => null);
    return NextResponse.json(resultado ?? { message: "Resposta inválida do servidor." }, { status: resposta.status });
  } catch {
    return NextResponse.json({ message: "Não foi possível conectar ao servidor." }, { status: 503 });
  }
}
