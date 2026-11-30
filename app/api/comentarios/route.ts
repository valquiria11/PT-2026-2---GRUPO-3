import { cookies } from "next/headers";
import { NextResponse } from "next/server";

const BACKEND = process.env.BACKEND_URL ?? "http://localhost:3001";

// POST /api/comentarios -> POST /comentarios (resposta a uma avaliação)
export async function POST(request: Request) {
  const token = (await cookies()).get("stockio_session")?.value;
  if (!token) {
    return NextResponse.json({ message: "Entre na sua conta para comentar." }, { status: 401 });
  }

  let dados: unknown;
  try {
    dados = await request.json();
  } catch {
    return NextResponse.json({ message: "Dados inválidos." }, { status: 400 });
  }

  if (typeof dados !== "object" || dados === null || !("conteudo" in dados) ||
      typeof dados.conteudo !== "string" || !dados.conteudo.trim()) {
    return NextResponse.json({ message: "Digite um comentário." }, { status: 400 });
  }
  const avaliacao_prod_id = "avaliacao_prod_id" in dados ? Number(dados.avaliacao_prod_id) : undefined;
  const avaliacao_loja_id = "avaliacao_loja_id" in dados ? Number(dados.avaliacao_loja_id) : undefined;
  if ((avaliacao_prod_id !== undefined && !Number.isSafeInteger(avaliacao_prod_id)) ||
      (avaliacao_loja_id !== undefined && !Number.isSafeInteger(avaliacao_loja_id))) {
    return NextResponse.json({ message: "Avaliação inválida." }, { status: 400 });
  }

  try {
    const resposta = await fetch(`${BACKEND}/comentarios`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        conteudo: dados.conteudo.trim(),
        avaliacao_prod_id,
        avaliacao_loja_id,
      }),
      cache: "no-store",
    });
    const resultado = await resposta.json().catch(() => null);

    if (!resposta.ok) {
      return NextResponse.json(resultado ?? { message: "Não foi possível comentar." }, { status: resposta.status });
    }

    // o backend devolve o usuário completo; repassa só o necessário
    return NextResponse.json({ id: resultado?.id }, { status: resposta.status });
  } catch {
    return NextResponse.json({ message: "Não foi possível conectar ao servidor." }, { status: 503 });
  }
}
