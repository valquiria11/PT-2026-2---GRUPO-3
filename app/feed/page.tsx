"use client";

import Image from "next/image";
import { useState } from "react";
import CartaoProduto from "../components/CartaoProduto";
import { useProducts } from "../hooks/useProducts";
import { imagemLoja, imagemProduto, type Produto } from "../lib/products";
import Link from "next/link";
import { Vegetables } from "@healthicons/react"
import { HugeiconsIcon } from "@hugeicons/react"
import { Medicine02Icon } from "@hugeicons/core-free-icons"
import { PiDress } from "react-icons/pi";
import { LuGamepad2 } from "react-icons/lu";
import { Icon } from "@iconify/react"
import CIcon from "@coreui/icons-react";
import { cilLaptop, cilHome } from "@coreui/icons"
import DollIcon from "./../../public/categorias/DollIcon"


const CATEGORIAS = [
  { id: 1, nome: "Eletrônicos", icone: <CIcon icon={cilLaptop}/>},
    { id: 2, nome: "Farmácia", icone: <HugeiconsIcon icon={Medicine02Icon}/> },
    { id: 3, nome: "Beleza", icone: <Icon icon="streamline-ultimate:make-up-lipstick"/>},
    { id: 4, nome: "Moda", icone: <PiDress/> },
    { id: 5, nome: "Mercado", icone: <Vegetables/> },
    { id: 6, nome: "Jogos", icone: <LuGamepad2/> },
    { id: 7, nome: "Brinquedos", icone: <DollIcon/> },
    { id: 8, nome: "Casa", icone: <CIcon icon={cilHome}/>  },
];


const LOJAS = [
  { id: 1, nome: "CJR", categoria: "mercado", logoUrl: "/lojas/cjr.png" },
  { id: 2, nome: "Rare Beauty", categoria: "beleza", logoUrl: "/lojas/rare.png" },
  { id: 3, nome: "The Croc Brew", categoria: "mercado", logoUrl: "/lojas/croc.png" },
  { id: 4, nome: "Mini Reno", categoria: "casa", logoUrl: "/lojas/minireno.png" },
  { id: 5, nome: "amoca", categoria: "moda", logoUrl: "/lojas/amoca.png" },
  { id: 6, nome: "Repiit", categoria: "eletrônicos", logoUrl: "/lojas/repiit.png" },
  { id: 7, nome: "Creamy", categoria: "beleza", logoUrl: "/lojas/creamy.png" },
];

function CartaoDoBanco({ produto }: { produto: Produto }) {
  return (
    <CartaoProduto
      id={produto.id}
      nome={produto.nome}
      preco={produto.preco.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
      disponivel={produto.stock > 0}
      imagemUrl={imagemProduto(produto) ?? ""}
      lojaUrl={imagemLoja(produto.loja.logo_url)}
      nomeLoja={produto.loja.nome}
    />
  );
}

export default function FeedPage() {
  const [busca, setBusca] = useState("");
  const { produtos, carregando, erro } = useProducts(busca);
  const produtosDaCategoria = (nome: string) =>
    produtos.filter((produto) =>
      produto.categoria.nome.toLocaleLowerCase("pt-BR") === nome.toLocaleLowerCase("pt-BR")
    );

  return (
    <main className="min-h-screen bg-[#F7F4E8] overflow-x-hidden">
      
      <section className="bg-black text-[#F7F4E8] px-1 pt-1 rounded-b-[35px] relative overflow-hidden">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between mt-1 mb-4 px-1">
          <div className="max-w-7xl mx-auto w-full flex items-start justify-center h-[410px] relative">
            <div className="relative w-full h-[350px] md:h-[700px] -mb-40">
              <Image
                src="/feed-completo.png"
                alt="Mascote Stock.io"
                fill
                className="object-contain object-bottom"
                priority
              />
            </div>
          </div>
        </div>
      </section>

      {/* caixa main */}
      <div className="max-w-6xl mx-auto px-6 mt-6">
        {/* pesquisa */}
        <div className="flex justify-end mb-8">
          <div className="relative w-full max-w-md">
            <input
              type="text"
              placeholder="Procurar por..."
              value={busca}
              onChange={(event) => setBusca(event.target.value)}
              aria-label="Procurar produtos"
              className="w-full bg-white text-gray-800 rounded-full py-3.5 px-6 pr-12 text-sm shadow-sm outline-none border border-transparent focus:border-[#6735E8]"
            />
            <svg className="w-5 h-5 text-gray-400 absolute right-4 top-1/2 -translate-y-1/2" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <circle cx="11" cy="11" r="7" />
              <path d="m16 16 5 5" />
            </svg>
          </div>
        </div>

        {busca.trim() ? (
          <section className="mb-12">
            <h2 className="text-2xl font-bold text-[#171918] mb-6">Resultados da busca</h2>
            {carregando && <p role="status">Buscando produtos...</p>}
            {erro && <p role="alert" className="text-[#C4002B]">{erro}</p>}
            {!carregando && !erro && produtos.length === 0 && <p>Nenhum produto encontrado.</p>}
            {!carregando && !erro && (
              <div className="flex gap-5 overflow-x-auto pb-4">
                {produtos.map((produto) => (
                  <CartaoDoBanco key={produto.id} produto={produto} />
                ))}
              </div>
            )}
          </section>
        ) : (
          <>
        {carregando && <p role="status">Carregando produtos...</p>}
        {erro && <p role="alert" className="text-[#C4002B]">{erro}</p>}
        {!carregando && !erro && produtos.length === 0 && <p>Nenhum produto cadastrado.</p>}

{/* categorias */}
        <section className="mb-12">
          <div className="flex justify-between items-baseline mb-6">
            <h2 className="text-2xl font-bold text-[#171918]">Categoria</h2>
            <Link
              href="/lojas"
              className="text-xs text-[#6735E8] font-bold hover:underline"
            >
              ver mais
            </Link>
          </div>

          <div className="flex items-center gap-4 overflow-x-auto pb-4 scrollbar-none -mr-6 pr-6">
            {CATEGORIAS.map((cat) => (
              <Link
                key={cat.id}
                href={`/categoria/${cat.id}`}
                className="group bg-white rounded-3xl p-4 min-w-[130px] h-[130px] flex flex-col items-center justify-center shadow-sm cursor-pointer hover:scale-105 transition-transform shrink-0"
              >
                <span className="text-3xl text-[#6A38F3] group-hover:opacity-60 flex items-center justify-center [&_svg]:w-12 [&_svg]:h-12 mb-2">
                  {cat.icone}
                </span>
                <span className="text-xs font-bold text-[#171918] group-hover:opacity-55">
                  {cat.nome}
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* mercado */}
        <section id="produtos" className="mb-12">
          <div className="flex justify-between items-baseline mb-6">
            <h2 className="text-2xl font-bold text-[#171918]">
              Produtos <span className="text-xs text-[#6735E8] font-normal">em Mercado</span>
            </h2>
            <button className="text-xs text-[#6735E8] font-bold hover:underline">
              ver mais
            </button>
          </div>

          <div className="flex gap-5 overflow-x-auto pb-4 scrollbar-none -mr-6 pr-6">
            {produtosDaCategoria("Mercado").map((produto) => (
              <CartaoDoBanco key={produto.id} produto={produto} />
            ))}
          </div>
        </section>

        {/* beleza */}
        <section className="mb-12">
          <div className="flex justify-between items-baseline mb-6">
            <h2 className="text-2xl font-bold text-[#171918]">
              Produtos <span className="text-xs text-[#6735E8] font-normal">em Beleza</span>
            </h2>
            <button className="text-xs text-[#6735E8] font-bold hover:underline">
              ver mais
            </button>
          </div>

          <div className="flex gap-5 overflow-x-auto pb-4 scrollbar-none -mr-6 pr-6">
            {produtosDaCategoria("Beleza").map((produto) => (
              <CartaoDoBanco key={produto.id} produto={produto} />
            ))}
          </div>
        </section>

        {/* moda */}
        <section className="mb-12">
          <div className="flex justify-between items-baseline mb-6">
            <h2 className="text-2xl font-bold text-[#171918]">
              Produtos <span className="text-xs text-[#6735E8] font-normal">em Moda</span>
            </h2>
            <button className="text-xs text-[#6735E8] font-bold hover:underline">
              ver mais
            </button>
          </div>

          <div className="flex gap-5 overflow-x-auto pb-4 scrollbar-none -mr-6 pr-6">
            {produtosDaCategoria("Moda").map((produto) => (
              <CartaoDoBanco key={produto.id} produto={produto} />
            ))}
          </div>
        </section>

        {/* lojas */}
        <section className="mb-16 pt-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-3xl font-bold text-[#171918]">Lojas</h2>
            <div className="flex items-center gap-6">
              <div className="bg-white rounded-full px-5 py-2 flex items-center gap-4 shadow-sm text-sm text-gray-400 border border-gray-100 cursor-pointer">
                <span>filtros</span>
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </div>
              <button className="text-xs text-[#6735E8] font-bold hover:underline">
                ver mais
              </button>
            </div>
          </div>

          {/* imagens loja */}
          <div className="flex gap-6 overflow-x-auto pb-4 scrollbar-none -mr-6 pr-6">
            {LOJAS.map((loja) => (
              <div key={loja.id} className="flex flex-col items-center min-w-[110px] shrink-0">
                <div className="relative w-36 h-36 rounded-full overflow-hidden bg-white shadow-sm border border-gray-100 cursor-pointer hover:scale-105 transition-transform">
                  <Image
                    src={loja.logoUrl}
                    alt={loja.nome}
                    fill
                    className="object-cover"
                  />
                </div>
                <span className="text-sm font-bold text-[#171918] mt-2 text-center">
                  {loja.nome}
                </span>
                <span className="text-xs text-[#6735E8] capitalize">
                  {loja.categoria}
                </span>
              </div>
            ))}
          </div>
        </section>
          </>
        )}
      </div>
    </main>
  );
}
