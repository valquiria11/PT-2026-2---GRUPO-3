import { cookies } from "next/headers";
import { NextResponse } from "next/server";

const BACKEND = process.env.BACKEND_URL ?? "http://localhost:3001";

// POST /api/avaliacao/loja { alvoId, nota, texto } -> cria a avaliação em nome do usuário logado
export async function POST(request: Request, { params }: { params: Promise<{ tipo: string }> }) {
  const token = (await cookies()).get("stockio_session")?.value;
  if (!token) {
    return NextResponse.json({ message: "Entre na sua conta para avaliar." }, { status: 401 });
  }

  const { tipo } = await params;
  if (tipo !== "produto" && tipo !== "loja") {
    return NextResponse.json({ message: "Tipo de avaliação inválido." }, { status: 400 });
  }

  let dados: { alvoId?: unknown; nota?: unknown; texto?: unknown };
  try {
    dados = await request.json();
  } catch {
    return NextResponse.json({ message: "Dados inválidos." }, { status: 400 });
  }

  const alvoId = Number(dados.alvoId);
  const nota = Number(dados.nota);
  if (!Number.isInteger(alvoId) || alvoId <= 0 || !Number.isInteger(nota) || nota < 1 || nota > 5) {
    return NextResponse.json({ message: "Escolha uma nota de 1 a 5." }, { status: 400 });
  }
  const texto = typeof dados.texto === "string" && dados.texto.trim() ? dados.texto.trim() : undefined;

  try {
    // o id do autor vem do token, não do navegador
    const sessao = await fetch(`${BACKEND}/me`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    if (!sessao.ok) {
      return NextResponse.json({ message: "Sessão expirada. Entre novamente." }, { status: 401 });
    }
    const usuario = await sessao.json();

    const resposta = await fetch(`${BACKEND}/avaliacao/${tipo}`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ usuarioId: usuario.sub, alvoId, nota, texto }),
      cache: "no-store",
    });
    const resultado = await resposta.json().catch(() => null);
    return NextResponse.json(resultado ?? { message: "Resposta inválida do servidor." }, { status: resposta.status });
  } catch {
    return NextResponse.json({ message: "Não foi possível conectar ao servidor." }, { status: 503 });
  }
}

// GET /api/avaliacao/produto?alvoId=1 -> GET /avaliacao/produto?alvoId=1 (lista + média)
export async function GET(request: Request, { params }: { params: Promise<{ tipo: string }> }) {
  const { tipo } = await params;
  if (tipo !== "produto" && tipo !== "loja") {
    return NextResponse.json({ message: "Tipo de avaliação inválido." }, { status: 400 });
  }

  const alvoId = new URL(request.url).searchParams.get("alvoId");
  if (alvoId !== null && !/^[1-9]\d*$/.test(alvoId)) {
    return NextResponse.json({ message: "Id inválido." }, { status: 400 });
  }

  try {
    const query = alvoId ? `?${new URLSearchParams({ alvoId })}` : "";
    const resposta = await fetch(`${BACKEND}/avaliacao/${tipo}${query}`, { cache: "no-store" });
    const resultado = await resposta.json().catch(() => null);
    return NextResponse.json(resultado ?? { message: "Resposta inválida do servidor." }, { status: resposta.status });
  } catch {
    return NextResponse.json({ message: "Não foi possível conectar ao servidor." }, { status: 503 });
  }
}
