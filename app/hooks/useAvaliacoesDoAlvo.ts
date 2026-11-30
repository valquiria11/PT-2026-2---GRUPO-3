"use client";

import { useCallback, useEffect, useState } from "react";
import type { ResultadoAvaliacoes } from "../lib/avaliacoes";

export type TipoAvaliacao = "produto" | "loja";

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
 * carrega as avaliações de um produto ou de uma loja, o id do dono da loja
 * (para marcar as respostas dele) e o usuário logado.
 */
export function useAvaliacoesDoAlvo(tipo: TipoAvaliacao, alvoId: number) {
  const [avaliacoes, setAvaliacoes] = useState<ResultadoAvaliacoes | null>(null);
  const [donoLojaId, setDonoLojaId] = useState<number | undefined>(undefined);
  const [nomeAlvo, setNomeAlvo] = useState("");
  const [usuarioLogado, setUsuarioLogado] = useState<UsuarioLogado | null>(null);
  const [carregando, setCarregando] = useState(true);

  const urlAvaliacoes = `/api/avaliacao/${tipo}?alvoId=${alvoId}`;

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;

    (async () => {
      const urlDono = tipo === "produto" ? `/api/products/${alvoId}` : `/api/lojas/${alvoId}`;
      const [resAvaliacoes, resDono, resUsuario] = await Promise.allSettled([
        buscarJson<ResultadoAvaliacoes>(urlAvaliacoes, signal),
        buscarJson<{ nome?: string; usuario_id?: number; loja?: { usuario_id?: number } }>(urlDono, signal),
        buscarJson<UsuarioLogado>("/api/session", signal),
      ]);
      if (signal.aborted) return;

      setAvaliacoes(resAvaliacoes.status === "fulfilled" ? resAvaliacoes.value : null);
      setDonoLojaId(
        resDono.status === "fulfilled"
          ? (tipo === "produto" ? resDono.value.loja?.usuario_id : resDono.value.usuario_id)
          : undefined,
      );
      setNomeAlvo(resDono.status === "fulfilled" ? (resDono.value.nome ?? "") : "");
      setUsuarioLogado(resUsuario.status === "fulfilled" ? resUsuario.value : null);
      setCarregando(false);
    })();

    return () => controller.abort();
  }, [tipo, alvoId, urlAvaliacoes]);

  // busca as avaliações de novo (depois de editar ou comentar)
  const recarregarAvaliacoes = useCallback(async () => {
    try {
      setAvaliacoes(await buscarJson<ResultadoAvaliacoes>(urlAvaliacoes));
    } catch (error) {
      console.error("Erro ao recarregar avaliações:", error);
    }
  }, [urlAvaliacoes]);

  return { avaliacoes, donoLojaId, nomeAlvo, usuarioLogado, carregando, recarregarAvaliacoes };
}
