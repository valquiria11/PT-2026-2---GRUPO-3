"use client";

import { useEffect, useState } from "react";

export type Loja = {
  id: number;
  nome: string;
  logo_url: string | null;
  categoria: { id: number; nome: string } | null;
};

// busca todas as lojas cadastradas no banco (GET /lojas do backend)
export function useLojas() {
  const [lojas, setLojas] = useState<Loja[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    (async () => {
      try {
        const resposta = await fetch("/api/lojas", { signal: controller.signal });
        const dados = await resposta.json();

        if (!resposta.ok || !Array.isArray(dados)) {
          throw new Error(dados?.message ?? "Não foi possível buscar as lojas.");
        }

        setLojas(dados);
        setErro("");
      } catch (error) {
        if (controller.signal.aborted) return;
        setLojas([]);
        setErro(error instanceof Error ? error.message : "Erro ao buscar as lojas.");
      } finally {
        if (!controller.signal.aborted) setCarregando(false);
      }
    })();

    return () => controller.abort();
  }, []);

  return { lojas, carregando, erro };
}
