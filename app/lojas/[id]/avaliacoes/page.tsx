"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams } from "next/navigation";
import CartaoAvaliacao from "@/app/components/CartaoAvaliacao";
import { ModalCriarAvaliacao } from "@/app/components/ModalAvaliacao";
import { imagemLoja } from "@/app/lib/products";
import { urlFotoPerfil, type ResultadoAvaliacoes } from "@/app/lib/avaliacoes";

type Loja = {
  id: number;
  nome: string;
  usuario_id: number;
  banner_url?: string | null;
  categoria?: { id: number; nome: string } | null;
  usuario?: { id: number; nome: string } | null;
};

async function buscarJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  const resposta = await fetch(url, { signal, cache: "no-store" });
  const dados = await resposta.json().catch(() => null);
  if (!resposta.ok) throw new Error(dados?.message ?? "Erro ao buscar dados.");
  return dados as T;
}

export default function AvaliacoesLojaPage() {
  return (
    <Suspense fallback={<h1 className="min-h-screen flex items-center justify-center">Carregando avaliações...</h1>}>
      <AvaliacoesLojaConteudo />
    </Suspense>
  );
}

function AvaliacoesLojaConteudo() {
  const params = useParams<{ id: string }>();
  const lojaId = Number(params.id);

  const [loja, setLoja] = useState<Loja | null>(null);
  const [avaliacoes, setAvaliacoes] = useState<ResultadoAvaliacoes | null>(null);
  const [usuarioLogadoId, setUsuarioLogadoId] = useState<number | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [modalAberto, setModalAberto] = useState(false);
  const [erro, setErro] = useState("");

  const urlAvaliacoes = `/api/avaliacao/loja?alvoId=${lojaId}`;

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    (async () => {
      const [resLoja, resAvaliacoes, resSessao] = await Promise.allSettled([
        buscarJson<Loja>(`/api/lojas/${lojaId}`, signal),
        buscarJson<ResultadoAvaliacoes>(urlAvaliacoes, signal),
        buscarJson<{ id: number }>("/api/session", signal),
      ]);
      if (signal.aborted) return;

      setLoja(resLoja.status === "fulfilled" ? resLoja.value : null);
      setAvaliacoes(resAvaliacoes.status === "fulfilled" ? resAvaliacoes.value : null);
      setUsuarioLogadoId(resSessao.status === "fulfilled" ? resSessao.value.id : null);
      setCarregando(false);
    })();

    return () => controller.abort();
  }, [lojaId, urlAvaliacoes]);

  const recarregarAvaliacoes = useCallback(async () => {
    try {
      setAvaliacoes(await buscarJson<ResultadoAvaliacoes>(urlAvaliacoes));
    } catch (error) {
      console.error("Erro ao recarregar avaliações:", error);
    }
  }, [urlAvaliacoes]);

  async function publicarAvaliacao({ estrelas, comentario }: { estrelas: number; comentario: string }) {
    setErro("");
    const resposta = await fetch("/api/avaliacao/loja", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ alvoId: lojaId, nota: estrelas, texto: comentario }),
    });
    if (!resposta.ok) {
      const dados = await resposta.json().catch(() => null);
      throw new Error(dados?.message ?? "Não foi possível publicar a avaliação.");
    }
    await recarregarAvaliacoes();
  }

  if (!Number.isInteger(lojaId) || lojaId <= 0) {
    return <p className="p-10 text-center">ID de loja inválido.</p>;
  }
  if (carregando) {
    return <h1 className="min-h-screen flex items-center justify-center">Carregando avaliações...</h1>;
  }
  if (!loja) {
    return <p className="p-10 text-center">Loja não encontrada.</p>;
  }

  const banner = imagemLoja(loja.banner_url);
  const media = avaliacoes?.media ?? 0;

  return (
    <main className="min-h-screen bg-black">

      {/*Header (igual ao da página da loja)*/}
      <header className="relative w-full h-[540px] bg-black flex justify-center">
        <div className="relative h-[540px] w-full flex justify-center">
          {banner && (
            <Image
              src={banner}
              alt={loja.nome}
              fill
              unoptimized
              className="object-cover object-center"
            />
          )}

          <div className="absolute inset-0 bg-linear-to-b from-black/100 to-black/40 flex justify-center">
            <div className="flex flex-col justify-center text-[#F6F3E4] capitalize z-10 mx-10">
              <Link href={`/lojas/${loja.id}`} className="hover:opacity-90">
                <h1 className="text-8xl font-medium">{loja.nome}</h1>
              </Link>
              {loja.categoria && (
                <Link
                  href={`/categoria/${loja.categoria.id}`}
                  className="cursor-pointer hover:underline">
                  <span className="text-2xl">{loja.categoria.nome}</span>
                </Link>
              )}
            </div>

            {/*Autor*/}
            <div className="absolute bottom-[35px] right-0 mx-25">
              {loja.usuario?.nome && (
                <Link
                  href={`/perfil/${loja.usuario.id}`}
                  className="text-xl text-[#F6F3E4] flex items-baseline-last gap-2"
                >
                  by<p className="cursor-pointer hover:underline capitalize">{loja.usuario.nome}</p>
                </Link>
              )}
            </div>
          </div>
        </div>
      </header>

      {/*Reviews e Comentários*/}
      <section className="w-full flex flex-col items-center px-6 pb-20">
        <h2 className="text-5xl text-white p-5">Reviews e Comentários</h2>

        {/*Média e estrelas*/}
        <div className="flex flex-col items-center gap-2 text-white">
          <p className="text-7xl">{media}</p>
          <div className="relative flex">
            <div className="text-7xl text-gray">★★★★★</div>
            <div
              className="absolute text-[#FFE44D] text-7xl overflow-hidden"
              style={{ width: `${(media / 5) * 100}%` }}
            >
              ★★★★★
            </div>
          </div>
        </div>

        {/*Adicionar review (só para quem está logado)*/}
        {usuarioLogadoId !== null && (
          <button
            type="button"
            onClick={() => setModalAberto(true)}
            className="mt-10 w-full max-w-[1162px] rounded-full bg-[#6A38F3] py-3 text-4xl text-white hover:bg-[#5229D4] cursor-pointer"
          >
            Adicionar Review
          </button>
        )}
        {erro && <p role="alert" className="mt-4 text-lg text-[#FF6B81]">{erro}</p>}

        {/*Avaliações, uma abaixo da outra*/}
        {avaliacoes?.avaliacoes.length ? (
          <div className="mt-14 flex w-full max-w-[1162px] flex-col gap-14">
            {avaliacoes.avaliacoes.map((avaliacao) => (
              <CartaoAvaliacao
                key={avaliacao.id}
                id={avaliacao.id}
                autorNome={avaliacao.usuario.nome}
                autorFotoUrl={urlFotoPerfil(avaliacao.usuario.profile_picture_url)}
                nota={avaliacao.nota}
                comentario={avaliacao.comentario ?? ""}
                href={`/lojas/${loja.id}/avaliacao/${avaliacao.id}`}
                className="max-w-none"
              />
            ))}
          </div>
        ) : (
          <p className="mt-14 text-gray-500 text-3xl">Esta loja ainda não possui avaliações.</p>
        )}
      </section>

      <ModalCriarAvaliacao
        aberto={modalAberto}
        onFechar={() => setModalAberto(false)}
        nomeLoja={loja.nome}
        onAvaliar={publicarAvaliacao}
      />
    </main>
  );
}
