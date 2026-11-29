"use client";

import { useCallback, useEffect, useState } from "react";
import type { Produto } from "../lib/products";
import type { ResultadoAvaliacoes } from "../lib/avaliacoes";

type UsuarioLogado = { id: number; nome: string };

async function buscarJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  const resposta = await fetch(url, { signal, cache: "no-store" });
  const dados = await resposta.json().catch(() => null);
  if (!resposta.ok) {
    throw new Error(dados?.message ?? "Erro ao buscar dados.");
  }
  return dados as T;
}

/**
 * carrega do backend o produto, as avaliações dele e o usuário logado (se houver).
 */
export function useProdutoDetalhe(idProduto: number) {
  const [produto, setProduto] = useState<Produto | null>(null);
  const [avaliacoes, setAvaliacoes] = useState<ResultadoAvaliacoes | null>(null);
  const [usuarioLogado, setUsuarioLogado] = useState<UsuarioLogado | null>(null);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    (async () => {
      const [resProduto, resAvaliacoes, resUsuario] = await Promise.allSettled([
        buscarJson<Produto>(`/api/products/${idProduto}`, signal),
        buscarJson<ResultadoAvaliacoes>(`/api/avaliacao/produto?alvoId=${idProduto}`, signal),
        buscarJson<UsuarioLogado>("/api/session", signal),
      ]);
      if (signal.aborted) return;

      setProduto(resProduto.status === "fulfilled" ? resProduto.value : null);
      setAvaliacoes(resAvaliacoes.status === "fulfilled" ? resAvaliacoes.value : null);
      setUsuarioLogado(resUsuario.status === "fulfilled" ? resUsuario.value : null);
      setCarregando(false);
    })();

    return () => controller.abort();
  }, [idProduto]);

  // busca as avaliações de novo (depois de editar ou comentar)
  const recarregarAvaliacoes = useCallback(async () => {
    try {
      setAvaliacoes(await buscarJson<ResultadoAvaliacoes>(`/api/avaliacao/produto?alvoId=${idProduto}`));
    } catch (error) {
      console.error("Erro ao recarregar avaliações:", error);
    }
  }, [idProduto]);

  return { produto, avaliacoes, usuarioLogado, carregando, recarregarAvaliacoes };
}
