import { cookies } from "next/headers";
import { NextResponse } from "next/server";

const backend = process.env.BACKEND_URL ?? "http://localhost:3001";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string; reviewId: string }> },
) {
  const { id, reviewId } = await params;
  if (!/^[1-9]\d*$/.test(id) || !/^[1-9]\d*$/.test(reviewId)) {
    return NextResponse.json({ message: "Identificador inválido." }, { status: 400 });
  }
  const token = (await cookies()).get("stockio_session")?.value;
  if (!token) return NextResponse.json({ message: "Entre na sua conta." }, { status: 401 });
  const body = await request.json().catch(() => null);
  if (typeof body?.conteudo !== "string" || !body.conteudo.trim()) {
    return NextResponse.json({ message: "Digite um comentário." }, { status: 400 });
  }
  try {
    const [sessao, lista] = await Promise.all([
      fetch(`${backend}/me`, { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" }),
      fetch(`${backend}/avaliacao/produto?alvoId=${id}`, { cache: "no-store" }),
    ]);
    if (!sessao.ok) return NextResponse.json({ message: "Sessão inválida." }, { status: 401 });
    if (!lista.ok) return NextResponse.json({ message: "Não foi possível conferir a avaliação." }, { status: lista.status });
    const usuario = await sessao.json();
    const dados = await lista.json();
    if (!dados.avaliacoes?.some((item: { id: number }) => item.id === Number(reviewId))) {
      return NextResponse.json({ message: "Avaliação não encontrada." }, { status: 404 });
    }
    const resposta = await fetch(`${backend}/comentarios`, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ usuario_id: usuario.sub, avaliacao_prod_id: Number(reviewId), conteudo: body.conteudo.trim() }),
      cache: "no-store",
    });
    const resultado = await resposta.json().catch(() => null);
    return NextResponse.json(resultado ?? { message: "Resposta inválida." }, { status: resposta.status });
  } catch {
    return NextResponse.json({ message: "Não foi possível conectar ao servidor." }, { status: 503 });
  }
}
