import type { Avaliacao } from "@/app/data/produtos";

// formato que o backend devolve em GET /avaliacao/:tipo?alvoId=...
export type UsuarioResumo = { id: number; nome: string; username?: string };

export type ComentarioApi = {
  id: number;
  usuario_id: number;
  conteudo: string | null;
  createdAt: string;
  usuario: UsuarioResumo;
};

export type AvaliacaoApi = {
  id: number;
  usuario_id: number;
  nota: number;
  comentario: string | null;
  createdAt: string;
  usuario: UsuarioResumo;
  comentarios: ComentarioApi[];
};

export type ResultadoAvaliacoes = {
  media: number;
  totalAvaliacoes: number;
  avaliacoes: AvaliacaoApi[];
};

/**
 * converte a avaliação do backend para o formato que as telas já usam.
 * donoLojaId marca as respostas feitas pelo dono da loja.
 */
export function paraAvaliacao(av: AvaliacaoApi, donoLojaId?: number): Avaliacao {
  return {
    id: av.id,
    usuario: av.usuario.nome,
    fotoUsuario: "",
    dataCriacao: av.createdAt,
    comentario: av.comentario ?? "",
    estrelas: av.nota,
    respostas: av.comentarios.map((c) => ({
      id: c.id,
      usuarioId: c.usuario_id,
      usuario: c.usuario.nome,
      fotoUsuario: "",
      dataCriacao: c.createdAt,
      cargo: donoLojaId !== undefined && c.usuario_id === donoLojaId ? "Dono da loja" : undefined,
      texto: c.conteudo ?? "",
    })),
  };
}
