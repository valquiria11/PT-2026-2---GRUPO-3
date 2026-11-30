import { cookies } from "next/headers";
import { NextResponse } from "next/server";

const BACKEND = process.env.BACKEND_URL ?? "http://localhost:3001";

type Params = { params: Promise<{ tipo: string; id: string }> };

/**
 * confere o login e se o usuário logado é o autor da avaliação.
 * devolve o token para repassar ao backend, ou a resposta de erro.
 */
async function conferirAutor(
  tipo: string,
  id: string,
): Promise<{ token: string } | { erro: NextResponse }> {
  const token = (await cookies()).get("stockio_session")?.value;
  if (!token) {
    return { erro: NextResponse.json({ message: "Entre na sua conta." }, { status: 401 }) };
  }
  if ((tipo !== "produto" && tipo !== "loja") || !/^[1-9]\d*$/.test(id)) {
    return { erro: NextResponse.json({ message: "Avaliação inválida." }, { status: 400 }) };
  }

  const [sessao, lista] = await Promise.all([
    fetch(`${BACKEND}/me`, { headers: { Authorization: `Bearer ${token}` }, cache: "no-store" }),
    fetch(`${BACKEND}/avaliacao/${tipo}`, { cache: "no-store" }),
  ]);
  if (!sessao.ok) {
    return { erro: NextResponse.json({ message: "Sessão expirada. Entre novamente." }, { status: 401 }) };
  }
  if (!lista.ok) {
    return { erro: NextResponse.json({ message: "Não foi possível conferir a avaliação." }, { status: lista.status }) };
  }

  const usuario = await sessao.json();
  const dados = await lista.json();
  const avaliacao = dados.avaliacoes?.find((item: { id: number }) => item.id === Number(id));
  if (!avaliacao) {
    return { erro: NextResponse.json({ message: "Avaliação não encontrada." }, { status: 404 }) };
  }
  if (avaliacao.usuario_id !== usuario.sub) {
    return { erro: NextResponse.json({ message: "Só o autor pode alterar esta avaliação." }, { status: 403 }) };
  }
  return { token };
}

// PATCH /api/avaliacao/loja/5 { nota?, texto? } -> PATCH /avaliacao/loja/5
export async function PATCH(request: Request, { params }: Params) {
  const { tipo, id } = await params;

  let dados: { nota?: unknown; texto?: unknown };
  try {
    dados = await request.json();
  } catch {
    return NextResponse.json({ message: "Dados inválidos." }, { status: 400 });
  }

  const corpo: { nota?: number; texto?: string } = {};
  if (dados.nota !== undefined) {
    const nota = Number(dados.nota);
    if (!Number.isInteger(nota) || nota < 1 || nota > 5) {
      return NextResponse.json({ message: "Escolha uma nota de 1 a 5." }, { status: 400 });
    }
    corpo.nota = nota;
  }
  if (typeof dados.texto === "string") corpo.texto = dados.texto.trim();

  try {
    const conferido = await conferirAutor(tipo, id);
    if ("erro" in conferido) return conferido.erro;

    const resposta = await fetch(`${BACKEND}/avaliacao/${tipo}/${id}`, {
      method: "PATCH",
      headers: { Authorization: `Bearer ${conferido.token}`, "Content-Type": "application/json" },
      body: JSON.stringify(corpo),
      cache: "no-store",
    });
    const resultado = await resposta.json().catch(() => null);
    return NextResponse.json(resultado ?? { message: "Resposta inválida do servidor." }, { status: resposta.status });
  } catch {
    return NextResponse.json({ message: "Não foi possível conectar ao servidor." }, { status: 503 });
  }
}

// DELETE /api/avaliacao/loja/5 -> DELETE /avaliacao/loja/5 (apaga também as respostas)
export async function DELETE(_request: Request, { params }: Params) {
  const { tipo, id } = await params;

  try {
    const conferido = await conferirAutor(tipo, id);
    if ("erro" in conferido) return conferido.erro;

    const resposta = await fetch(`${BACKEND}/avaliacao/${tipo}/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${conferido.token}` },
      cache: "no-store",
    });
    const resultado = await resposta.json().catch(() => null);
    return NextResponse.json(resultado ?? { ok: resposta.ok }, { status: resposta.status });
  } catch {
    return NextResponse.json({ message: "Não foi possível conectar ao servidor." }, { status: 503 });
  }
}
