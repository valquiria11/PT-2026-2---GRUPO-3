"use client";

import { Suspense, useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import { ChevronLeft, Pencil, Send, Star, User } from "lucide-react";
import { ModalEditarAvaliacao } from "@/app/components/ModalAvaliacao";
import { urlFotoPerfil } from "@/app/lib/avaliacoes";

type Comentario = {
  id: number;
  conteudo: string | null;
  createdAt: string;
  usuario: { id: number; nome: string; profile_picture_url?: string | null };
};
type Avaliacao = {
  id: number;
  nota: number;
  comentario: string | null;
  createdAt: string;
  usuario: { id: number; nome: string; profile_picture_url?: string | null };
  comentarios: Comentario[];
};

function dataLegivel(data: string) {
  return new Date(data).toLocaleDateString("pt-BR");
}

function ConteudoAvaliacao() {
  const { id, avaliacaoId } = useParams<{ id: string; avaliacaoId: string }>();
  const router = useRouter();
  const [avaliacao, setAvaliacao] = useState<Avaliacao | null>(null);
  const [usuarioId, setUsuarioId] = useState<number | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [modalEditarAberto, setModalEditarAberto] = useState(false);
  const [nomeProduto, setNomeProduto] = useState("");
  const [resposta, setResposta] = useState("");
  const [salvando, setSalvando] = useState(false);

  const carregar = useCallback(async (signal?: AbortSignal) => {
    const respostaHttp = await fetch(`/api/products/${id}/reviews`, { signal });
    const dados = await respostaHttp.json();
    if (!respostaHttp.ok || !Array.isArray(dados?.avaliacoes)) {
      throw new Error(dados?.message || "Não foi possível carregar a avaliação.");
    }
    const encontrada = (dados.avaliacoes as Avaliacao[]).find((item) => item.id === Number(avaliacaoId));
    if (!encontrada) throw new Error("Avaliação não encontrada.");
    if (!signal?.aborted) {
      setAvaliacao(encontrada);
    }
  }, [id, avaliacaoId]);

  useEffect(() => {
    const controller = new AbortController();
    async function iniciar() {
      try {
        if (!/^[1-9]\d*$/.test(id) || !/^[1-9]\d*$/.test(avaliacaoId)) {
          throw new Error("Avaliação inválida.");
        }
        await carregar(controller.signal);
        // nome do produto para o título do modal de edição
        const produto = await fetch(`/api/products/${id}`, { signal: controller.signal });
        if (produto.ok) {
          const dadosProduto = await produto.json();
          if (!controller.signal.aborted) setNomeProduto(dadosProduto.nome ?? "");
        }
        const sessao = await fetch("/api/session", { signal: controller.signal });
        if (sessao.ok) {
          const usuario = await sessao.json();
          if (!controller.signal.aborted) setUsuarioId(usuario.id);
        }
      } catch (falha) {
        if (!controller.signal.aborted) setErro(falha instanceof Error ? falha.message : "Erro ao carregar.");
      } finally {
        if (!controller.signal.aborted) setCarregando(false);
      }
    }
    void iniciar();
    return () => controller.abort();
  }, [id, avaliacaoId, carregar]);

  async function salvarEdicao({ estrelas, comentario }: { estrelas: number; comentario: string }) {
    if (salvando) return;
    setSalvando(true);
    setErro("");
    try {
      const http = await fetch(`/api/avaliacao/produto/${avaliacaoId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nota: estrelas, texto: comentario }),
      });
      const dados = await http.json();
      if (!http.ok) throw new Error(dados?.message || "Não foi possível salvar a avaliação.");
      await carregar();
    } catch (falha) {
      setErro(falha instanceof Error ? falha.message : "Não foi possível salvar.");
    } finally {
      setSalvando(false);
    }
  }

  async function deletarAvaliacao() {
    if (salvando || !window.confirm("Tem certeza que deseja deletar esta avaliação?")) return;
    setSalvando(true);
    setErro("");
    try {
      const http = await fetch(`/api/avaliacao/produto/${avaliacaoId}`, { method: "DELETE" });
      const dados = await http.json().catch(() => null);
      if (!http.ok) throw new Error(dados?.message || "Não foi possível deletar a avaliação.");
      // a avaliação não existe mais: volta para o produto
      router.push(`/produto/${id}`);
    } catch (falha) {
      setErro(falha instanceof Error ? falha.message : "Não foi possível deletar.");
      setSalvando(false);
    }
  }

  async function enviarResposta(evento: React.FormEvent) {
    evento.preventDefault();
    if (!resposta.trim() || salvando) return;
    setSalvando(true);
    setErro("");
    try {
      const http = await fetch(`/api/products/${id}/reviews/${avaliacaoId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ conteudo: resposta.trim() }),
      });
      const dados = await http.json();
      if (!http.ok) throw new Error(dados?.message || "Não foi possível enviar o comentário.");
      setResposta("");
      await carregar();
    } catch (falha) {
      setErro(falha instanceof Error ? falha.message : "Não foi possível enviar.");
    } finally {
      setSalvando(false);
    }
  }

  if (carregando) return <main className="min-h-screen bg-[#F7F4E8] p-8">Carregando avaliação...</main>;
  if (!avaliacao) return (
    <main className="min-h-screen bg-[#F7F4E8] flex flex-col items-center justify-center gap-4 p-6">
      <p role="alert" className="text-xl font-bold">{erro}</p>
      <Link href={`/produto/${id}`} className="bg-[#6735E8] text-white px-6 py-3 rounded-full font-bold">Voltar para o produto</Link>
    </main>
  );

  return (
    <main className="min-h-screen bg-[#F7F4E8] flex flex-col justify-between">
      <div>
        <section className="bg-black text-[#F7F4E8] px-6 md:px-14 pt-8 pb-14">
          <div className="max-w-6xl mx-auto relative">
            {usuarioId === avaliacao.usuario.id && (
              <button onClick={() => setModalEditarAberto(true)} aria-label="Editar avaliação" className="absolute right-0 top-0 text-gray-300 hover:text-white cursor-pointer">
                <Pencil className="w-5 h-5" />
              </button>
            )}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-6">
              <div className="flex items-center gap-4">
                <Link href={`/produto/${id}`} aria-label="Voltar para o produto" className="hover:text-[#9CD62D] cursor-pointer"><ChevronLeft className="w-7 h-7" /></Link>
                <div className="relative w-14 h-14 rounded-full bg-gray-800 overflow-hidden flex items-center justify-center border border-gray-700">
                  {urlFotoPerfil(avaliacao.usuario.profile_picture_url) ? (
                    <Image src={urlFotoPerfil(avaliacao.usuario.profile_picture_url)!} alt={`Foto de ${avaliacao.usuario.nome}`} fill unoptimized className="object-cover" />
                  ) : (
                    <User className="w-7 h-7 text-gray-400" />
                  )}
                </div>
                <div className="flex items-baseline gap-2.5">
                  <h1 className="text-xl md:text-2xl font-bold text-white">{avaliacao.usuario.nome}</h1>
                  <span className="text-xs text-gray-400">{dataLegivel(avaliacao.createdAt)}</span>
                </div>
              </div>
              <div className="flex items-center gap-1.5 pl-11 sm:pl-0" aria-label={`${avaliacao.nota} de 5 estrelas`}>
                {Array.from({ length: 5 }, (_, indice) => <Star key={indice} className={`w-5 h-5 ${indice < avaliacao.nota ? "fill-[#FFE600] text-[#FFE600]" : "fill-gray-700 text-gray-700"}`} />)}
              </div>
            </div>
            <div className="mt-5 pl-11 max-w-4xl">
              <p className="text-base md:text-lg text-gray-200 leading-relaxed">{avaliacao.comentario || "Sem comentário."}</p>
            </div>
          </div>
        </section>
        <section className="max-w-6xl mx-auto px-6 md:px-14 py-8">
          <h2 className="text-xl font-bold mb-5">Comentários</h2>
          {avaliacao.comentarios.length === 0 ? <p>Ainda não há comentários nesta avaliação.</p> : (
            <div className="pl-6 md:pl-12 border-l border-gray-400 space-y-6">
              {avaliacao.comentarios.map((item) => (
                <div key={item.id} className="flex items-start gap-4">
                  <div className="relative w-12 h-12 rounded-full bg-white overflow-hidden border border-gray-200 flex items-center justify-center shrink-0">
                    {urlFotoPerfil(item.usuario.profile_picture_url) ? (
                      <Image src={urlFotoPerfil(item.usuario.profile_picture_url)!} alt={`Foto de ${item.usuario.nome}`} fill unoptimized className="object-cover" />
                    ) : (
                      <User className="w-6 h-6 text-gray-400" />
                    )}
                  </div>
                  <div>
                    <div className="flex items-baseline gap-2"><h3 className="text-base md:text-lg font-bold">{item.usuario.nome}</h3><span className="text-xs text-gray-500">{dataLegivel(item.createdAt)}</span></div>
                    <p className="text-sm md:text-base text-gray-700 mt-1">{item.conteudo}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
      <div className="max-w-5xl w-full mx-auto px-6 pb-10 pt-4">
        {erro && <p role="alert" className="text-red-600 mb-2">{erro}</p>}
        {usuarioId === null ? <Link href="/login" className="text-[#6735E8] font-semibold">Entre na sua conta para comentar.</Link> : (
          <form onSubmit={enviarResposta} className="relative">
            <input value={resposta} onChange={(e) => setResposta(e.target.value)} placeholder="Adicionar comentário" className="w-full bg-white text-[#171918] rounded-full py-4 pl-7 pr-14 text-sm shadow-sm border" />
            <button type="submit" disabled={salvando || !resposta.trim()} aria-label="Enviar comentário" className="absolute right-5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#6735E8] cursor-pointer disabled:opacity-50"><Send className="w-5 h-5" /></button>
          </form>
        )}
      </div>

      {/* modal de editar: já vem com as estrelas e o texto da avaliação */}
      <ModalEditarAvaliacao
        aberto={modalEditarAberto}
        onFechar={() => setModalEditarAberto(false)}
        nomeLoja={nomeProduto}
        estrelasIniciais={avaliacao.nota}
        comentarioInicial={avaliacao.comentario ?? ""}
        onSalvar={salvarEdicao}
        onDeletar={deletarAvaliacao}
      />
    </main>
  );
}

export default function AvaliacaoDetalhePage() {
  return (
    <Suspense fallback={<main className="min-h-screen bg-[#F7F4E8] p-8">Carregando avaliação...</main>}>
      <ConteudoAvaliacao />
    </Suspense>
  );
}
