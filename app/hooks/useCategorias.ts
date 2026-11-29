"use client";

import { useEffect, useState } from "react";

export type Categoria = {
  id: number;
  nome: string;
  categoria_principal_id: number | null;
};

const normalizar = (texto: string) => texto.trim().toLowerCase();

// busca as categorias do banco e devolve uma função que acha o id pelo nome
export function useCategorias() {
  const [categorias, setCategorias] = useState<Categoria[]>([]);

  useEffect(() => {
    const controller = new AbortController();

    fetch("/api/categorias", { signal: controller.signal })
      .then((resposta) => resposta.json())
      .then((dados) => {
        if (Array.isArray(dados)) setCategorias(dados);
      })
      .catch((error) => {
        if (!controller.signal.aborted) console.error("Erro ao buscar categorias:", error);
      });

    return () => controller.abort();
  }, []);

  // só categorias principais (as subcategorias de eletrônicos ficam de fora)
  const idDaCategoria = (nome: string) =>
    categorias.find(
      (cat) => cat.categoria_principal_id == null && normalizar(cat.nome) === normalizar(nome),
    )?.id;

  return { categorias, idDaCategoria };
}
