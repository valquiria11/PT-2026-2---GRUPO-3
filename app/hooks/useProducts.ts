"use client";

import { useCallback, useEffect, useState } from "react";
import type { Produto } from "../lib/products";

type Resultado = {
  termo: string;
  versao: number;
  produtos: Produto[];
  erro: string;
};

export function useProducts(busca: string, enabled = true) {
  const [resultado, setResultado] = useState<Resultado | null>(null);
  const [versao, setVersao] = useState(0);
  const termo = busca.trim();
  const recarregar = useCallback(() => setVersao((atual) => atual + 1), []);

  useEffect(() => {
    if (!enabled) return;

    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        const resposta = await fetch(
          `/api/products?${new URLSearchParams({ busca: termo })}`,
          { signal: controller.signal },
        );
        const dados = await resposta.json();

        if (!resposta.ok || !Array.isArray(dados)) {
          throw new Error(dados?.message ?? "Não foi possível buscar os produtos.");
        }

        if (!controller.signal.aborted) {
          setResultado({ termo, versao, produtos: dados, erro: "" });
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          setResultado({
            termo,
            versao,
            produtos: [],
            erro: error instanceof Error ? error.message : "Erro na busca.",
          });
        }
      }
    }, termo ? 300 : 0);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [termo, enabled, versao]);

  const carregando = enabled && (resultado?.termo !== termo || resultado.versao !== versao);

  return {
    produtos: enabled && !carregando ? (resultado?.produtos ?? []) : [],
    carregando,
    erro: enabled && !carregando ? (resultado?.erro ?? "") : "",
    recarregar,
  };
}
