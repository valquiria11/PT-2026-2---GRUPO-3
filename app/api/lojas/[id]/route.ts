
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

const BACKEND =
    process.env.BACKEND_URL ?? "http://localhost:3001";

export async function GET(
    request: Request,
    context: { params: Promise<{ id: string }> }
) {
    const { id } = await context.params;

    if (!/^\d+$/.test(id)) {
        return NextResponse.json(
            { message: "ID inválido." },
            { status: 400 }
        );
    }

    try {
        const resposta = await fetch(
            `${BACKEND}/lojas/${id}`,
            {
                method: "GET",
                cache: "no-store",
            }
        );

        const dados = await resposta.json().catch(() => null);

        return NextResponse.json(
            dados ?? { message: "Resposta inválida." },
            { status: resposta.status }
        );
    } catch {
        return NextResponse.json(
            { message: "Erro ao conectar ao backend." },
            { status: 503 }
        );
    }
}

export async function PUT(
    request: Request,
    context: { params: Promise<{ id: string }> },
) {
    const token = (await cookies()).get("stockio_session")?.value;
    if (!token) {
        return NextResponse.json({ message: "Entre na sua conta para editar a loja." }, { status: 401 });
    }

    const { id } = await context.params;
    if (!/^[1-9]\d*$/.test(id)) {
        return NextResponse.json({ message: "ID inválido." }, { status: 400 });
    }

    let dados: unknown;
    try {
        dados = await request.json();
    } catch {
        return NextResponse.json({ message: "Dados inválidos." }, { status: 400 });
    }

    try {
        const resposta = await fetch(`${BACKEND}/lojas/${id}`, {
            method: "PUT",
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

export async function DELETE(
    _request: Request,
    context: { params: Promise<{ id: string }> },
) {
    const token = (await cookies()).get("stockio_session")?.value;
    if (!token) {
        return NextResponse.json({ message: "Entre na sua conta para excluir a loja." }, { status: 401 });
    }

    const { id } = await context.params;
    if (!/^[1-9]\d*$/.test(id)) {
        return NextResponse.json({ message: "ID inválido." }, { status: 400 });
    }

    try {
        const resposta = await fetch(`${BACKEND}/lojas/${id}`, {
            method: "DELETE",
            headers: { Authorization: `Bearer ${token}` },
            cache: "no-store",
        });
        const resultado = await resposta.json().catch(() => null);
        return NextResponse.json(resultado ?? { message: "Loja excluída." }, { status: resposta.status });
    } catch {
        return NextResponse.json({ message: "Não foi possível conectar ao servidor." }, { status: 503 });
    }
}
