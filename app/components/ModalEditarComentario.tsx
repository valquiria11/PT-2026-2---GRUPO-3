"use client";

import { useState } from "react";
import { X } from "lucide-react";

interface ModalEditarComentarioProps {
  aberto: boolean;
  comentarioInicial: string;
  onFechar: () => void;
  onSalvar: (texto: string) => Promise<void>;
}

export default function ModalEditarComentario({
  aberto,
  comentarioInicial,
  onFechar,
  onSalvar,
}: ModalEditarComentarioProps) {
  if (!aberto) return null;
  return (
    <ConteudoEditarComentario
      key={comentarioInicial}
      comentarioInicial={comentarioInicial}
      onFechar={onFechar}
      onSalvar={onSalvar}
    />
  );
}

function ConteudoEditarComentario({
  comentarioInicial,
  onFechar,
  onSalvar,
}: Omit<ModalEditarComentarioProps, "aberto">) {
  const [texto, setTexto] = useState(comentarioInicial);
  const [salvando, setSalvando] = useState(false);

  const handleSalvar = async () => {
    if (!texto.trim() || salvando) return;

    setSalvando(true);

    try {
      await onSalvar(texto.trim());
    } finally {
      setSalvando(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4 py-6">
      <div className="relative w-full max-w-4xl rounded-[28px] bg-[#E8E8E8] p-6 md:p-10">
        <button
          type="button"
          onClick={onFechar}
          aria-label="Fechar modal"
          disabled={salvando}
          className="absolute right-5 top-5 text-gray-600 hover:text-black"
        >
          <X className="h-6 w-6" />
        </button>

        <textarea
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          placeholder="Escreva seu comentário..."
          rows={8}
          disabled={salvando}
          className="mt-8 min-h-[240px] w-full resize-none rounded-[18px] bg-white p-6 text-base text-[#171918] outline-none focus:ring-2 focus:ring-[#6735E8]"
        />

        <div className="mt-6 flex justify-center">
          <button
            type="button"
            onClick={handleSalvar}
            disabled={!texto.trim() || salvando}
            className="rounded-full bg-[#6735E8] px-12 py-3 font-bold text-white transition-colors hover:bg-[#5428c5] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {salvando ? "Salvando..." : "Avaliar"}
          </button>
        </div>
      </div>
    </div>
  );
}
