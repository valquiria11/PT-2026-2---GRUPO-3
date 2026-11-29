"use client";

import { useState, Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ChevronLeft, Pencil, Star, Send, User } from "lucide-react";
import { formatarTempoRelativo } from "@/app/utils/avaliacoesStorage";
import { paraAvaliacao } from "@/app/lib/avaliacoes";
import { useAvaliacoesDoAlvo, type TipoAvaliacao } from "@/app/hooks/useAvaliacoesDoAlvo";
import { ModalEditarAvaliacao } from "@/app/components/ModalAvaliacao";
import ModalEditarComentario from "@/app/components/ModalEditarComentario";

/**
 * tela de uma avaliação (de produto ou de loja) com as respostas abaixo.
 * usada em /produto/[id]/avaliacao/[avaliacaoId] e /lojas/[id]/avaliacao/[avaliacaoId].
 */
function ConteudoAvaliacao({ tipo }: { tipo: TipoAvaliacao }) {
  const params = useParams();
  const router = useRouter();
  const idAlvo = Number(params.id);
  const idAvaliacao = Number(params.avaliacaoId);

  const { avaliacoes, donoLojaId, nomeAlvo, usuarioLogado, carregando, recarregarAvaliacoes } =
    useAvaliacoesDoAlvo(tipo, idAlvo);
  const paginaDoAlvo = tipo === "produto" ? `/produto/${idAlvo}` : `/lojas/${idAlvo}`;

  const avaliacaoApi = avaliacoes?.avaliacoes.find((a) => a.id === idAvaliacao) ?? null;
  const avaliacao = avaliacaoApi ? paraAvaliacao(avaliacaoApi, donoLojaId) : null;
  // só o autor da avaliação pode editá-la
  const podeEditar = usuarioLogado !== null && usuarioLogado.id === avaliacaoApi?.usuario_id;

  const [novoComentario, setNovoComentario] = useState("");
  const [modalEditarAberto, setModalEditarAberto] = useState(false);
  const [comentarioEditando, setComentarioEditando] = useState<{
    id: number;
    texto: string;
  } | null>(null);

  if (carregando) {
    return <div className="min-h-screen bg-[#F7F4E8]" />;
  }

  if (!avaliacao) {
    return (
      <main className="min-h-screen bg-[#F7F4E8] flex flex-col items-center justify-center p-6">
        <p className="text-xl font-bold text-[#171918] mb-4">
          Avaliação não encontrada.
        </p>
        <Link
          href={paginaDoAlvo}
          className="bg-[#6735E8] text-white px-6 py-3 rounded-full font-bold text-sm"
        >
          {tipo === "produto" ? "Voltar para o Produto" : "Voltar para a Loja"}
        </Link>
      </main>
    );
  }

  const handleSalvarEdicao = async ({ estrelas, comentario }: { estrelas: number; comentario: string }) => {
    const resposta = await fetch(`/api/avaliacao/${tipo}/${avaliacao.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ nota: estrelas, texto: comentario }),
    });
    if (!resposta.ok) {
      const erro = await resposta.json().catch(() => null);
      alert(erro?.message ?? "Não foi possível salvar a avaliação.");
      return;
    }

    await recarregarAvaliacoes();
  };

  const handleDeletar = async () => {
    if (!window.confirm("Tem certeza que deseja deletar esta avaliação?")) return;

    const resposta = await fetch(`/api/avaliacao/${tipo}/${avaliacao.id}`, { method: "DELETE" });
    if (!resposta.ok) {
      const erro = await resposta.json().catch(() => null);
      alert(erro?.message ?? "Não foi possível deletar a avaliação.");
      return;
    }

    // a avaliação não existe mais: volta para a loja/produto
    router.push(paginaDoAlvo);
  };

  
  const handleEnviarComentario = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!novoComentario.trim()) return;

    if (!usuarioLogado) {
      router.push("/login");
      return;
    }

    const resposta = await fetch("/api/comentarios", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        usuario_id: usuarioLogado.id,
        ...(tipo === "produto"
          ? { avaliacao_prod_id: avaliacao.id }
          : { avaliacao_loja_id: avaliacao.id }),
        conteudo: novoComentario.trim(),
      }),
    });

    if (!resposta.ok) {
      const erro = await resposta.json().catch(() => null);
      alert(erro?.message ?? "Não foi possível enviar o comentário.");
      return;
    }

    await recarregarAvaliacoes();
    setNovoComentario("");
  };

  const handleSalvarEdicaoComentario = async (texto: string) => {
    if (!comentarioEditando) return;

    const resposta = await fetch(`/api/comentarios/${comentarioEditando.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ conteudo: texto }),
    });

    if (!resposta.ok) {
      const erro = await resposta.json().catch(() => null);
      alert(erro?.message ?? "Não foi possível editar o comentário.");
      return;
    }

    await recarregarAvaliacoes();
    setComentarioEditando(null);
  };

  const respostas = avaliacao.respostas || [];


  return (
    <main className="min-h-screen bg-[#F7F4E8] flex flex-col justify-between">
      <div>
        {/* parte de cima- avaliação que abriu */}
        <section className="bg-black text-[#F7F4E8] px-6 md:px-14 pt-8 pb-14">
          <div className="max-w-6xl mx-auto relative">
            {/* botao de editar */}
            {podeEditar && (
              <button
                onClick={() => setModalEditarAberto(true)}
                aria-label="Editar avaliação"
                className="absolute right-0 top-0 text-gray-300 hover:text-white transition-colors cursor-pointer"
              >
                <Pencil className="w-5 h-5" />
              </button>
            )}

            {/* autor e estrelas */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-6">
              <div className="flex items-center gap-4">
                <button
                  onClick={() => router.back()}
                  aria-label="Voltar para o produto"
                  className="text-white hover:text-[#9CD62D] transition-colors cursor-pointer pr-1"
                >
                  <ChevronLeft className="w-7 h-7 stroke-[2.2]" />
                </button>

               
                <div className="relative w-14 h-14 rounded-full overflow-hidden bg-gray-800 shrink-0 flex items-center justify-center border border-gray-700">
                  {avaliacao.fotoUsuario ? (
                    <Image
                      src={avaliacao.fotoUsuario}
                      alt={avaliacao.usuario}
                      fill
                      unoptimized
                      className="object-cover"
                    />
                  ) : (
                    <User className="w-7 h-7 text-gray-400" />
                  )}
                </div>

                {/* nome usuario e o tempo q publicaram a avaliação */}
                <div className="flex items-baseline gap-2.5">
                  <h1 className="text-xl md:text-2xl font-bold tracking-tight text-white">
                    {avaliacao.usuario}
                  </h1>
                  <span className="text-xs text-gray-400">
                    {formatarTempoRelativo(
                      avaliacao.dataCriacao || avaliacao.tempo
                    )}
                  </span>
                </div>
              </div>

              {/* estrelas */}
              <div className="flex items-center gap-1.5 pl-11 sm:pl-0">
                {[...Array(5)].map((_, i) => (
                  <Star
                    key={i}
                    className={`w-5 h-5 ${
                      i < avaliacao.estrelas
                        ? "fill-[#FFE600] text-[#FFE600]"
                        : "fill-gray-700 text-gray-700"
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* texto */}
            <div className="mt-5 pl-11 max-w-4xl">
              <p className="text-base md:text-lg text-gray-200 leading-relaxed">
                {avaliacao.comentario}
              </p>
            </div>
          </div>
        </section>

        {/* respostas a avaliação */}
        <section className="max-w-6xl mx-auto px-6 md:px-14 py-8">
          {respostas.length > 0 && (
            <div className="pl-6 md:pl-12">
              <div className="border-l border-gray-400 pl-6 md:pl-8 space-y-6">
                
{respostas.map((resp) => (
  <div key={resp.id} className="flex items-start gap-4">
    <div className="relative w-12 h-12 rounded-full overflow-hidden bg-white shadow-sm shrink-0 flex items-center justify-center border border-gray-200">
      {resp.fotoUsuario ? (
        <Image
          src={resp.fotoUsuario}
          alt={resp.usuario}
          fill
          unoptimized
          className="object-cover"
        />
      ) : (
        <User className="w-6 h-6 text-gray-400" />
      )}
    </div>

    <div className="flex-1 min-w-0">
      <div className="flex items-baseline gap-2">
        <h2 className="text-base md:text-lg font-bold text-[#171918]">
          {resp.usuario}
        </h2>
        <span className="text-xs text-gray-500">
          {formatarTempoRelativo(resp.dataCriacao || resp.tempo)}
        </span>
      </div>

      {resp.cargo && (
        <span className="block text-[11px] font-semibold text-[#6735E8] -mt-0.5 mb-1">
          {resp.cargo}
        </span>
      )}

      <p className="text-sm md:text-base text-gray-700 mt-1">
        {resp.texto}
      </p>
    </div>

    {usuarioLogado && resp.usuarioId === usuarioLogado.id && (
      <button
        type="button"
        onClick={() =>
          setComentarioEditando({
            id: resp.id,
            texto: resp.texto,
          })
        }
        aria-label="Editar comentário"
        className="text-gray-400 hover:text-[#6735E8] transition-colors cursor-pointer shrink-0"
      >
        <Pencil className="w-4 h-4" />
      </button>
    )}
  </div>
))}

              </div>
            </div>
          )}
        </section>
      </div>

      {/* bara de adc comentario */}
      <div className="max-w-5xl w-full mx-auto px-6 pb-10 pt-4">
        <form onSubmit={handleEnviarComentario} className="relative">
          <input
            type="text"
            value={novoComentario}
            onChange={(e) => setNovoComentario(e.target.value)}
            placeholder="Adicionar comentário"
            className="w-full bg-white text-[#171918] placeholder-gray-400 rounded-full py-4 pl-7 pr-14 text-sm shadow-sm outline-none border border-transparent focus:border-[#6735E8]"
          />
          <button
            type="submit"
            aria-label="Enviar comentário"
            className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#6735E8] transition-colors cursor-pointer"
          >
            <Send className="w-5 h-5" />
          </button>
        </form>
      </div>

      {/* modal para editar a avaliação */}
      <ModalEditarAvaliacao
        aberto={modalEditarAberto}
        onFechar={() => setModalEditarAberto(false)}
        nomeLoja={nomeAlvo}
        estrelasIniciais={avaliacao.estrelas}
        comentarioInicial={avaliacao.comentario}
        onSalvar={handleSalvarEdicao}
        onDeletar={handleDeletar}
      />

      {/* modal para editar uma resposta/comentário */}
      <ModalEditarComentario
        aberto={comentarioEditando !== null}
        comentarioInicial={comentarioEditando?.texto ?? ""}
        onFechar={() => setComentarioEditando(null)}
        onSalvar={handleSalvarEdicaoComentario}
      />
    </main>
  );
}

export default function DetalheAvaliacao({ tipo }: { tipo: TipoAvaliacao }) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F7F4E8]" />}>
      <ConteudoAvaliacao tipo={tipo} />
    </Suspense>
  );
}