import type { Avaliacao } from "@/app/data/produtos";

// formato que o backend devolve em GET /avaliacao/:tipo?alvoId=...
export type UsuarioResumo = {
  id: number;
  nome: string;
  username?: string;
  profile_picture_url?: string | null;
};

export function urlFotoPerfil(url?: string | null): string | undefined {
  if (!url) return undefined;
  const prefixo = "/uploads/profiles/";
  if (url.startsWith(prefixo)) {
    const arquivo = url.slice(prefixo.length);
    return arquivo ? `/api/profile-image/${encodeURIComponent(arquivo)}` : undefined;
  }
  return url;
}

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
    fotoUsuario: urlFotoPerfil(av.usuario.profile_picture_url) ?? "",
    dataCriacao: av.createdAt,
    comentario: av.comentario ?? "",
    estrelas: av.nota,
    respostas: av.comentarios.map((c) => ({
      id: c.id,
      usuarioId: c.usuario_id,
      usuario: c.usuario.nome,
      fotoUsuario: urlFotoPerfil(c.usuario.profile_picture_url) ?? "",
      dataCriacao: c.createdAt,
      cargo: donoLojaId !== undefined && c.usuario_id === donoLojaId ? "Dono da loja" : undefined,
      texto: c.conteudo ?? "",
    })),
  };
}
