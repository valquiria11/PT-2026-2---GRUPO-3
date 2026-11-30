"use client";

import { useEffect, useState, Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ChevronLeft, Star, User } from "lucide-react";
import { imagemLoja, type Produto } from "@/app/lib/products";
import { urlFotoPerfil } from "@/app/lib/avaliacoes";
import RolagemHorizontal from "@/app/components/setaRolarProdutos";
import { ModalCriarAvaliacao } from "@/app/components/ModalAvaliacao";

type AvaliacaoProduto = {
  id: number;
  nota: number;
  comentario: string | null;
  usuario: { id: number; nome: string; username: string; profile_picture_url?: string | null };
};

type ResultadoAvaliacoes = { avaliacoes: AvaliacaoProduto[] };

type ProdutoDetalhe = Produto & { descricao: string | null };

function imagemDaGaleria(url: string) {
  if (!url.startsWith("/uploads/products/")) return url;
  const arquivo = url.slice("/uploads/products/".length);
  return `/api/product-image/${encodeURIComponent(arquivo)}`;
}

async function buscarAvaliacoesProduto(idProduto: number, signal?: AbortSignal) {
  const resposta = await fetch(`/api/products/${idProduto}/reviews`, { signal });
  const dados: unknown = await resposta.json().catch(() => null);
  if (!resposta.ok) {
    const mensagem = dados && typeof dados === "object" && "message" in dados
      ? String(dados.message)
      : "Não foi possível carregar as avaliações.";
    throw new Error(mensagem);
  }
  if (!dados || typeof dados !== "object" || !("avaliacoes" in dados) || !Array.isArray(dados.avaliacoes)) {
    throw new Error("Resposta inválida das avaliações.");
  }
  return (dados as ResultadoAvaliacoes).avaliacoes;
}

function ConteudoProduto() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const idProduto = Number(params.id);
  const [produto, setProduto] = useState<ProdutoDetalhe | null>(null);
  const [fotoSelecionada, setFotoSelecionada] = useState<{ produtoId: number; url: string } | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [avaliacoes, setAvaliacoes] = useState<{
    produtoId: number;
    itens: AvaliacaoProduto[];
    erro: string;
  } | null>(null);
  const [usuarioLogado, setUsuarioLogado] = useState(false);
  const [modalAvaliarAberto, setModalAvaliarAberto] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    fetch("/api/session", { signal: controller.signal })
      .then((resposta) => {
        if (!controller.signal.aborted) setUsuarioLogado(resposta.ok);
      })
      .catch(() => {});
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const controller = new AbortController();

    async function carregarProduto() {
      try {
        const resposta = await fetch(`/api/products/${idProduto}`, {
          signal: controller.signal,
        });
        const dados = await resposta.json().catch(() => null);

        if (!resposta.ok) {
          throw new Error(dados?.message || "Produto não encontrado.");
        }
        if (!dados || typeof dados.id !== "number") {
          throw new Error("Resposta inválida do servidor.");
        }

        if (!controller.signal.aborted) setProduto(dados as ProdutoDetalhe);
      } catch (falha) {
        if (!controller.signal.aborted) {
          setErro(falha instanceof Error ? falha.message : "Erro ao carregar produto.");
        }
      } finally {
        if (!controller.signal.aborted) setCarregando(false);
      }
    }

    if (Number.isSafeInteger(idProduto) && idProduto > 0) {
      void carregarProduto();
    }

    return () => controller.abort();
  }, [idProduto]);

  useEffect(() => {
    if (!Number.isSafeInteger(idProduto) || idProduto <= 0) return;
    const controller = new AbortController();
    async function carregarAvaliacoes() {
      try {
        const itens = await buscarAvaliacoesProduto(idProduto, controller.signal);
        if (!controller.signal.aborted) {
          setAvaliacoes({ produtoId: idProduto, itens, erro: "" });
        }
      } catch (falha) {
        if (!controller.signal.aborted) {
          setAvaliacoes({
            produtoId: idProduto,
            itens: [],
            erro: falha instanceof Error ? falha.message : "Não foi possível carregar as avaliações.",
          });
        }
      }
    }
    void carregarAvaliacoes();
    return () => controller.abort();
  }, [idProduto]);

  async function publicarAvaliacao({ estrelas, comentario }: { estrelas: number; comentario: string }) {
    const resposta = await fetch("/api/avaliacao/produto", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ alvoId: idProduto, nota: estrelas, texto: comentario }),
    });
    if (!resposta.ok) {
      const dados = await resposta.json().catch(() => null);
      throw new Error(dados?.message ?? "Não foi possível publicar a avaliação.");
    }
    const itens = await buscarAvaliacoesProduto(idProduto);
    setAvaliacoes({ produtoId: idProduto, itens, erro: "" });
  }

  const idValido = Number.isSafeInteger(idProduto) && idProduto > 0;

  if (carregando && idValido) {
    return <main className="min-h-screen bg-[#F7F4E8] p-6">Carregando produto...</main>;
  }

  if (!produto || produto.id !== idProduto) {
    return (
      <main className="min-h-screen bg-[#F7F4E8] flex flex-col items-center justify-center p-6">
        <p className="text-xl font-bold text-[#171918] mb-4">
          {idValido ? erro || "Produto não encontrado." : "Produto inválido."}
        </p>
        <Link
          href="/feed"
          className="bg-[#6735E8] text-white px-6 py-3 rounded-full font-bold text-sm"
        >
          Voltar para o Feed
        </Link>
      </main>
    );
  }

  const fotosGaleria = [...produto.imagens]
    .sort((a, b) => a.pedido - b.pedido)
    .map((imagem) => imagemDaGaleria(imagem.image_url));
  const imagemAtiva = fotoSelecionada?.produtoId === produto.id
    ? fotoSelecionada.url
    : fotosGaleria[0] || "";
  const logoLoja = imagemLoja(produto.loja.logo_url);
  const avaliacoesAtuais = avaliacoes?.produtoId === idProduto ? avaliacoes : null;
  const listaAvaliacoes = avaliacoesAtuais?.itens ?? [];

  return (
    <main className="min-h-screen bg-[#F7F4E8] overflow-x-hidden">

      {/* meiao */}
      <div className="max-w-7xl mx-auto px-6 py-12">
        <div className="flex flex-col lg:flex-row items-start gap-8">
          {/* mini fotos esquerda */}
          <div className="flex flex-row lg:flex-col items-center gap-4">
            <button
              onClick={() => router.back()}
              aria-label="Voltar"
              className="p-2 text-[#171918] hover:text-[#6735E8] transition-colors cursor-pointer mb-1"
            >
              <ChevronLeft className="w-8 h-8 stroke-[2.5]" />
            </button>

            <div className="flex flex-row lg:flex-col gap-3.5">
              {fotosGaleria.map((foto, index) => (
                <button
                  key={index}
                  onClick={() => setFotoSelecionada({ produtoId: produto.id, url: foto })}
                  className={`relative w-24 h-24 md:w-28 md:h-28 rounded-3xl bg-white p-2 overflow-hidden shadow-sm border-2 transition-all cursor-pointer ${
                    imagemAtiva === foto
                      ? "border-[#6735E8] scale-105"
                      : "border-transparent opacity-80 hover:opacity-100"
                  }`}
                >
                  <Image
                    src={foto}
                    alt={`${produto.nome} miniatura ${index + 1}`}
                    fill
                    className="object-contain p-1"
                  />
                </button>
              ))}
            </div>
          </div>

          {/* foto grande e loja em cima */}
          <div className="bg-white rounded-[35px] p-6 shadow-sm relative w-full lg:w-[560px] h-[540px] flex items-center justify-center shrink-0">
            {/* Selo circular da loja */}
            {logoLoja && (
              <Link
                href={`/lojas/${produto.loja.id}`}
                title={`Loja: ${produto.loja.nome}`}
                className="absolute top-6 right-6 z-20 w-16 h-16 rounded-full overflow-hidden border border-gray-100 shadow-md bg-white hover:scale-105 transition-transform"
              >
                <Image
                  src={logoLoja}
                  alt={produto.loja.nome}
                  fill
                  className="object-cover"
                />
              </Link>
            )}

            {/* Foto Principal do Produto */}
            <div className="relative w-full h-full">
              {imagemAtiva ? (
                <Image
                  src={imagemAtiva}
                  alt={produto.nome}
                  fill
                  className="object-contain p-2"
                  priority
                />
              ) : (
                <span className="flex h-full items-center justify-center text-gray-500">
                  Sem imagem
                </span>
              )}
            </div>
          </div>

          {/* info do prod */}
          <div className="flex-1 text-[#171918] pt-1 max-w-md">
            <h1 className="text-3xl font-extrabold tracking-tight">
              {produto.nome}
            </h1>

            <div className="flex flex-wrap items-center gap-4 mt-1.5 text-xs">
              <span className="text-[#6735E8] font-medium capitalize">
                {produto.categoria.nome}
              </span>

              <span
                className={`font-semibold ${
                  produto.stock > 0 ? "text-[#6735E8]" : "text-[#E63956]"
                }`}
              >
                {produto.stock > 0
                  ? `${produto.stock} disponíveis`
                  : "Indisponível"}
              </span>
            </div>

            <div className="mt-3 flex items-baseline gap-1">
              <span className="text-3xl font-extrabold">
                {produto.preco.toLocaleString("pt-BR", {
                  style: "currency",
                  currency: "BRL",
                })}
              </span>
            </div>

            <div className="mt-5 space-y-2.5 text-xs text-gray-800 leading-snug">
              <h2 className="text-base font-bold text-[#171918]">Descrição</h2>

              {produto.descricao && (
                <p className="whitespace-pre-line">{produto.descricao}</p>
              )}

            </div>
          </div>
        </div>

        {/* Avaliações cadastradas para este produto */}
        <section className="mt-16 pt-4">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <h2 className="text-2xl md:text-3xl font-bold text-[#171918]">Avaliações</h2>
            {usuarioLogado ? (
              <button
                type="button"
                onClick={() => setModalAvaliarAberto(true)}
                className="cursor-pointer rounded-full bg-[#6735E8] px-6 py-2 font-semibold text-white hover:bg-[#5626D4]"
              >
                Avaliar produto
              </button>
            ) : (
              <Link href="/login" className="font-semibold text-[#6735E8] hover:underline">
                Entre para avaliar
              </Link>
            )}
          </div>

          {!avaliacoesAtuais ? (
            <p>Carregando avaliações...</p>
          ) : avaliacoesAtuais.erro ? (
            <p role="alert">{avaliacoesAtuais.erro}</p>
          ) : listaAvaliacoes.length === 0 ? (
            <p>Este produto ainda não tem avaliações.</p>
          ) : (
            <RolagemHorizontal className="gap-6 pb-4">
            {listaAvaliacoes.map((av) => (
              <Link
                key={av.id}
                href={`/produto/${idProduto}/avaliacao/${av.id}`}
                className="bg-white rounded-[32px] p-6 shadow-sm flex items-start justify-between gap-6 min-w-[680px] md:min-w-[780px] max-w-[820px] shrink-0"
              >
                {/* Lado Esquerdo: Foto + Nome e Comentário */}
                <div className="flex items-start gap-5">
                  <div className="relative w-24 h-24 rounded-2xl overflow-hidden bg-gray-100 shrink-0 flex items-center justify-center">
                    {urlFotoPerfil(av.usuario.profile_picture_url) ? (
                      <Image
                        src={urlFotoPerfil(av.usuario.profile_picture_url)!}
                        alt={`Foto de ${av.usuario.nome}`}
                        fill
                        unoptimized
                        className="object-cover"
                      />
                    ) : (
                      <User className="w-10 h-10 text-gray-400" />
                    )}
                  </div>

                  <div className="pt-1">
                    <h3 className="text-xl font-bold text-[#171918]">
                      {av.usuario.nome}
                    </h3>
                    <p className="text-base text-gray-700 mt-2 leading-relaxed">
                      {av.comentario || "Sem comentário."}
                    </p>
                  </div>
                </div>

                {/* estrelas */}
                <div className="flex items-center gap-1.5 pt-2 shrink-0">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-6 h-6 ${
                        i < av.nota
                          ? "fill-[#FFE600] text-[#FFE600]"
                          : "fill-gray-200 text-gray-200"
                      }`}
                    />
                  ))}
                </div>
              </Link>
            ))}
            </RolagemHorizontal>
          )}
        </section>
      </div>
      <ModalCriarAvaliacao
        aberto={modalAvaliarAberto}
        onFechar={() => setModalAvaliarAberto(false)}
        nomeLoja={produto.nome}
        onAvaliar={publicarAvaliacao}
      />
    </main>
  );
}

export default function ProdutoDetalhePage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#F7F4E8]" />}>
      <ConteudoProduto />
    </Suspense>
  );
}
