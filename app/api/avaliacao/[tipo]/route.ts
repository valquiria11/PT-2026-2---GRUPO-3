import { NextResponse } from "next/server";

const BACKEND = process.env.BACKEND_URL ?? "http://localhost:3001";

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
