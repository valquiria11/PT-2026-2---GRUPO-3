import { NextResponse } from "next/server";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  if (!/^[1-9]\d*$/.test(id)) {
    return NextResponse.json({ message: "Produto inválido." }, { status: 400 });
  }

  try {
    const resposta = await fetch(
      `${process.env.BACKEND_URL ?? "http://localhost:3001"}/avaliacao/produto?alvoId=${id}`,
      { cache: "no-store" },
    );
    const resultado = await resposta.json().catch(() => null);
    return NextResponse.json(
      resultado ?? { message: "Resposta inválida do servidor." },
      { status: resposta.status },
    );
  } catch {
    return NextResponse.json(
      { message: "Não foi possível conectar ao servidor." },
      { status: 503 },
    );
  }
}
