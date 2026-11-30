"use client";

import Image from "next/image";
import { useState } from "react";
import CartaoProduto from "../components/CartaoProduto";
import { useProducts } from "../hooks/useProducts";
import { useLojas } from "../hooks/useLojas";
import { useCategorias } from "../hooks/useCategorias";
import { imagemLoja, imagemProduto, type Produto } from "../lib/products";
import Link from "next/link";
import { Vegetables } from "@healthicons/react"
import { HugeiconsIcon } from "@hugeicons/react"
import { Medicine02Icon } from "@hugeicons/core-free-icons"
import { PiDress } from "react-icons/pi";
import { LuGamepad2 } from "react-icons/lu";
import { CiSearch, CiFilter } from "react-icons/ci";
import { Icon } from "@iconify/react"
import CIcon from "@coreui/icons-react";
import { cilLaptop, cilHome } from "@coreui/icons"
import DollIcon from "./../../public/categorias/DollIcon"


const CATEGORIAS = [
  { nome: "Eletrônicos", icone: <CIcon icon={cilLaptop}/>},
  { nome: "Farmácia", icone: <HugeiconsIcon icon={Medicine02Icon}/> },
  { nome: "Beleza", icone: <Icon icon="streamline-ultimate:make-up-lipstick"/>},
  { nome: "Moda", icone: <PiDress/> },
  { nome: "Mercado", icone: <Vegetables/> },
  { nome: "Jogos", icone: <LuGamepad2/> },
  { nome: "Brinquedos", icone: <DollIcon/> },
  { nome: "Casa", icone: <CIcon icon={cilHome}/>  },
];


// categorias que aparecem como seções de produtos no feed (mesmos nomes do seed)
const SECOES_PRODUTOS = ["Mercado", "Beleza", "Moda"];

const normalizar = (texto: string) => texto.trim().toLowerCase();

const formatarPreco = (preco: number) =>
  preco.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

function cartaoDoProduto(produto: Produto) {
  return (
    <CartaoProduto
      key={produto.id}
      id={produto.id}
      nome={produto.nome}
      preco={formatarPreco(produto.preco)}
      disponivel={produto.stock > 0}
      imagemUrl={imagemProduto(produto) ?? ""}
      lojaUrl={imagemLoja(produto.loja.logo_url)}
      nomeLoja={produto.loja.nome}
    />
  );
}


export default function FeedPage() {
  const [busca, setBusca] = useState("");
  const { produtos, carregando, erro } = useProducts(busca, busca.trim().length > 0);
  // todos os produtos do banco (populado pelo seed), separados por categoria abaixo
  const {
    produtos: catalogo,
    carregando: carregandoCatalogo,
    erro: erroCatalogo,
  } = useProducts("");
  const { lojas, carregando: carregandoLojas, erro: erroLojas } = useLojas();
  const { idDaCategoria } = useCategorias();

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
                {produtos.map(cartaoDoProduto)}
              </div>
            )}
          </section>
        ) : (
          <>

{/* categorias */}
        <section className="mb-12">
          <div className="flex justify-between items-baseline mb-6">
            <h2 className="text-2xl font-bold text-[#171918]">Categoria</h2>
            
              
            
          </div>

          <div className="grid grid-cols-4 lg:grid-cols-8 gap-3">
            {CATEGORIAS.map((cat) => {
              const id = idDaCategoria(cat.nome);
              return id ? (
              <Link
                key={cat.nome}
                href={`/categoria/${id}`}
                className="group bg-white rounded-3xl p-3 h-[112px] flex flex-col items-center justify-center shadow-sm cursor-pointer hover:scale-105 transition-transform"
              >
                <span className="text-3xl text-[#6A38F3] group-hover:opacity-60 flex items-center justify-center [&_svg]:w-10 [&_svg]:h-10 mb-1.5">
                  {cat.icone}
                </span>
                <span className="text-xs font-bold text-[#171918] group-hover:opacity-55">
                  {cat.nome}
                </span>
              </Link>
              ) : null;
            })}
          </div>
        </section>

        {/* produtos por categoria */}
        {SECOES_PRODUTOS.map((categoria, indice) => {
          const produtosDaCategoria = catalogo.filter(
            (produto) => normalizar(produto.categoria.nome) === normalizar(categoria),
          );

          const categoriaId = idDaCategoria(categoria);

          return (
            <section
              key={categoria}
              // a primeira seção é o destino do link "#produtos"
              id={indice === 0 ? "produtos" : undefined}
              className="mb-12"
            >
              <div className="flex justify-between items-baseline mb-6">
                <h2 className="text-2xl font-bold text-[#171918]">
                  Produtos <span className="text-xs text-[#6735E8] font-normal">em {categoria}</span>
                </h2>
                {categoriaId && (
                  <Link
                    href={`/categoria/${categoriaId}`}
                    className="text-xs text-[#6735E8] font-bold hover:underline"
                  >
                    ver mais
                  </Link>
                )}
              </div>

              {carregandoCatalogo && <p role="status">Carregando produtos...</p>}
              {erroCatalogo && <p role="alert" className="text-[#C4002B]">{erroCatalogo}</p>}
              {!carregandoCatalogo && !erroCatalogo && produtosDaCategoria.length === 0 && (
                <p>Nenhum produto nesta categoria.</p>
              )}

              <div className="flex gap-5 overflow-x-auto pb-4 scrollbar-none -mr-6 pr-6">
                {produtosDaCategoria.map(cartaoDoProduto)}
              </div>
            </section>
          );
        })}

        {/* lojas */}
        <section className="mb-16 pt-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-3xl font-bold text-[#171918]">Lojas</h2>
            <div className="flex items-center gap-6">
              <Link href="/lojas" aria-label="Filtrar lojas" className="bg-white rounded-full px-5 py-2 flex items-center gap-4 shadow-sm text-sm text-gray-400 border border-gray-100 cursor-pointer">
                <span>filtros</span>
                <svg className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </Link>
              <Link
                href="/lojas"
                className="text-xs text-[#6735E8] font-bold hover:underline"
              >
                ver mais
              </Link>
            </div>
          </div>

          {carregandoLojas && <p role="status">Carregando lojas...</p>}
          {erroLojas && <p role="alert" className="text-[#C4002B]">{erroLojas}</p>}
          {!carregandoLojas && !erroLojas && lojas.length === 0 && <p>Nenhuma loja cadastrada.</p>}

          {/* imagens loja */}
          <div className="flex gap-6 overflow-x-auto pb-4 scrollbar-none -mr-6 pr-6">
            {lojas.map((loja) => {
              const logo = imagemLoja(loja.logo_url);

              return (
                <div key={loja.id} className="flex flex-col items-center min-w-[110px] shrink-0">
                  <Link
                    href={`/lojas/${loja.id}`}
                    aria-label={`Abrir loja ${loja.nome}`}
                    className="block relative w-36 h-36 rounded-full overflow-hidden bg-white shadow-sm border border-gray-100 cursor-pointer hover:scale-105 transition-transform"
                  >
                    {logo ? (
                      <Image
                        src={logo}
                        alt={loja.nome}
                        fill
                        unoptimized
                        className="object-cover"
                      />
                    ) : (
                      <span className="flex h-full w-full items-center justify-center text-5xl font-bold text-[#171918]">
                        {loja.nome[0]}
                      </span>
                    )}
                  </Link>
                  <span className="text-sm font-bold text-[#171918] mt-2 text-center">
                    {loja.nome}
                  </span>
                  <span className="text-xs text-[#6735E8] lowercase">
                    {loja.categoria?.nome}
                  </span>
                </div>
              );
            })}
          </div>
        </section>
          </>
        )}
      </div>
    </main>
  );
}
