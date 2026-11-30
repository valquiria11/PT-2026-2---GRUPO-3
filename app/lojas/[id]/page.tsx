'use client'

import { Suspense, useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import CartaoProduto from "@/app/components/CartaoProduto";
import CartaoAvaliacao from "@/app/components/CartaoAvaliacao";
import ModalCriarProduto from "@/app/components/ModalCriarProduto";
import ModalEditarProduto from "@/app/components/ModalEditarProduto";
import { useProducts } from "@/app/hooks/useProducts";
import { imagemLoja, imagemProduto, type Produto } from "@/app/lib/products";
import axios from "axios";
import { LuPen } from "react-icons/lu";
import { MdKeyboardArrowLeft, MdKeyboardArrowRight } from "react-icons/md";
import ModalEditarLoja from "@/app/components/ModalEditarLoja";
import { urlFotoPerfil } from "@/app/lib/avaliacoes";

type Lojas = {
    id: number;
    usuario_id: number;
    categoria_id: number;
    nome: string;
    descricao?: string | null;
    logo_url?: string | null;
    banner_url?: string | null;
    sticker_url?: string | null;
    createdAt: string;
    updatedAt?: string;

    usuario:{
      id: number;
      nome: string;
    }
};

type Categorias = {
  id: number;
  nome: string;
  categoria_principal_id?: number | null;
  created_at: string;
  updated_at?: string;
};

type Avaliacoes = {
  id: number;
  usuario_id: number;
  loja_id?: number;
  produto_id?: number;
  nota: number;
  comentario: string | null;
  created_at: string;

  usuario: {
    id: number;
    nome: string;
    username: string;
    profile_picture_url?: string | null;
  };
}

type ResultadoAvaliacoes = {
  media: number;
  totalAvaliacoes: number;
  avaliacoes: Avaliacoes[];
}

type Usuario = {
  id: number;
  nome: string;
};


function propsCartao(produto: Produto) {
  return {
    id: produto.id,
    nome: produto.nome,
    preco: Number(produto.preco).toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL",
    }),
    disponivel: produto.stock > 0,
    imagemUrl: imagemProduto(produto) || "/img.png",
    lojaUrl: imagemLoja(produto.loja?.logo_url),
    nomeLoja: produto.loja?.nome || undefined,
  };
}

function CartaoGerenciavel({
  produto,
  podeEditar,
  onEditar,
}: {
  produto: Produto;
  podeEditar: boolean;
  onEditar: (produto: Produto) => void;
}) {
  return (
    <div className="relative w-fit">
      <CartaoProduto {...propsCartao(produto)} />
      {podeEditar && (
        <button
          type="button"
          onClick={() => onEditar(produto)}
          aria-label={`Editar ${produto.nome}`}
          className="absolute left-3 top-3 z-20 flex h-9 w-9 cursor-pointer items-center justify-center rounded-full bg-[#6A38F3] text-white shadow-md hover:bg-[#5229D4]"
        >
          <LuPen size={18} />
        </button>
      )}
    </div>
  );
}

export default function LojaPage() {
  return (
    <Suspense fallback={<h1 className=" min-h-screen flex items-center justify-center">Carregando Loja...</h1>}>
      <LojaConteudo />
    </Suspense>
  );
}

function LojaConteudo(){
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const lojaId = Number(params.id);
  const [usuarioLogado, setUsuarioLogado] = useState<Usuario | null>(null);

  const [lojas, setLojas] = useState<Lojas[]>([]);
  const [categorias, setCategorias] = useState<Categorias[]>([])
  const { produtos, carregando, erro, recarregar } = useProducts("");
  const [criandoProduto, setCriandoProduto] = useState(false);
  const [produtoEmEdicao, setProdutoEmEdicao] = useState<Produto | null>(null);


  const [avaliacoesLojas, setAvaliacoesLojas] = useState<ResultadoAvaliacoes | null>(null);
  const [avaliacoesProd, setAvaliacoesProd] = useState<ResultadoAvaliacoes | null>(null);
  const [pagina, setPagina] = useState(1);
  const [modalEditarAberto, setModalEditarAberto] = useState(false);

  //API
  useEffect(() => {
    let ativo = true;

    async function carregarLojas() {
      try {
        const res = await axios.get<Lojas[]>("/api/lojas");
        if (ativo) setLojas(res.data);
      } catch (error) {
        console.error("Erro ao buscar lojas", error);
      }
    }

    async function carregarCategorias() {
      try {
        const res = await axios.get<Categorias[]>("/api/categorias");
        if (ativo) setCategorias(res.data);
      } catch (error) {
        console.error("Erro ao buscar categorias", error);
      }
    }

    async function carregarAvaliacoesLoja() {
      try {
        const res = await axios.get<ResultadoAvaliacoes>(`/api/avaliacao/loja?alvoId=${lojaId}`);
        if (ativo) setAvaliacoesLojas(res.data);
      } catch (error) {
        console.error("Erro ao buscar avaliações da loja.", error);
      }
    }

    async function carregarAvaliacoesProd() {
      try {
        const res = await axios.get<ResultadoAvaliacoes>("/api/avaliacao/produto");
        if (ativo) setAvaliacoesProd(res.data);
      } catch (error) {
        console.error("Erro ao buscar avaliações dos produtos.", error);
      }
    }

    void carregarLojas();
    void carregarCategorias();
    void carregarAvaliacoesLoja();
    void carregarAvaliacoesProd();

    return () => { ativo = false; };
  }, [lojaId]);

  useEffect(() => {
    async function login() {
      try {
        const res = await axios.get<Usuario>("/api/session");
        setUsuarioLogado(res.data)
      } catch {
        setUsuarioLogado(null);
      }
    }
    login();
  }, []);

  //identificação
  const loja = lojas.find((item) => item.id === lojaId);
  const categoriaLoja = categorias.find((cat) => cat.id === loja?.categoria_id);
  const produtosdaLoja = produtos.filter((produto) => produto.loja?.id === lojaId);
  const donoDaLoja = usuarioLogado !== null && usuarioLogado.id === loja?.usuario_id;
  

  //validação
  if (!Number.isInteger(lojaId) || lojaId <= 0) {
    return (
      <p className="p-10 text-center">ID de loja inválido.</p>
    );
  }
  if (!loja) {
    return <p>Loja não encontrada.</p>
  }

  const banner = imagemLoja(loja.banner_url);

  //melhores avaliados
  const notasPorProduto = new Map<
    number,
    { soma: number; total: number }
  >();

  for (const avaliacao of avaliacoesProd?.avaliacoes ?? []) {
    if (avaliacao.produto_id === undefined) continue;

    const atual = notasPorProduto.get(avaliacao.produto_id) ?? {
      soma: 0,
      total: 0,
    };

    notasPorProduto.set(avaliacao.produto_id, {
      soma: atual.soma + avaliacao.nota,
      total: atual.total + 1,
    });
  }

  const melhoresAvaliados = [...produtosdaLoja]
  .filter((produto) => notasPorProduto.has(produto.id))
  .sort((a, b) => {
      const notaA = notasPorProduto.get(a.id)!;
      const notaB = notasPorProduto.get(b.id)!;

      const mediaA = notaA.soma / notaA.total;
      const mediaB = notaB.soma / notaB.total;

      return mediaB - mediaA || notaB.total - notaA.total;
    })
    .slice(0, 6);

  //Paginação
    const totalPaginas = Math.max(1, Math.ceil(produtosdaLoja.length / 15));
    const paginaAtual = Math.min(pagina, totalPaginas);
    const produtosPaginados = produtosdaLoja.slice((paginaAtual - 1) * 15, paginaAtual * 15);

  return (
    <main className="min-h-screen bg-[#F6F3E4]">

      {/*Header*/}
      <header className="relative w-full h-[540px] bg-black flex justify-center">

        {/*Banner*/}
        <div className="relative h-[540px] w-full flex justify-center">
          {banner && (
            <Image
              src={banner}
              alt={loja.nome}
              fill
              unoptimized
              className="object-cover object-center"
            />
          )}

          <div className="absolute inset-0 bg-linear-to-b from-black/100 to-black/40 flex justify-center">
            <div className="flex flex-col justify-center text-[#F6F3E4] capitalize z-10 mx-10">
              <h1 className="text-8xl font-medium">{loja.nome}</h1>
              <Link
                key={categoriaLoja?.id}
                href={`/categoria/${categoriaLoja?.id}`}
                className="cursor-pointer hover:underline">
                <span className="text-2xl">{categoriaLoja?.nome}</span>
              </Link>
            </div>

          {/*Botões modais*/}
          {donoDaLoja && (
              <div className="absolute right-0 py-10 px-25 flex flex-col gap-4">
                <button
                  type="button"
                   onClick={() => {setModalEditarAberto(true)}}
                  className="rounded-full hover:opacity-80 w-[45px] h-[45px] bg-[#6A38F3] flex justify-center items-center text-white text-6xl">
                  <LuPen size={30}></LuPen>
                </button>
                <button
                  type="button"
                  onClick={() => setCriandoProduto(true)}
                  aria-label="Adicionar produto"
                  className="rounded-full hover:opacity-80 w-[45px] h-[45px] bg-[#6A38F3] flex cursor-pointer justify-center text-white text-6xl">
                  <span>+</span>
                </button>
              </div>
          )}

            {/*Autor*/}
            <div className="absolute bottom-[35px] right-0 mx-25">
              {loja.usuario?.nome && (
                <Link
                  key={loja.usuario.nome}
                  href={`/perfil/${loja.usuario.id}`}
                  className="text-xl text-[#F6F3E4] flex items-baseline-last gap-2"
                  >
                  by<p className="cursor-pointer hover:underline capitalize">{loja.usuario.nome}</p>
                </Link>
              )}
            </div>
          </div>
        </div>
      </header>
    
      {/*Reviews e Comentários*/}
      <section className="relative w-full h-[600px] bg-black flex flex-col justify-center items-center">
        <h2 className="text-5xl text-white p-5">Reviews e Comentários</h2>
          
        {avaliacoesLojas && (
          <div className="flex flex-col items-center gap-2">
            <p className="text-7xl ">{avaliacoesLojas.media}</p>

            {/*Estrelas*/}
            <div className="relative flex">
              <div className="text-7xl text-gray">
                ★★★★★
              </div>
              <div className="absolute text-[#FFE44D] text-7xl overflow-hidden" style={{width: `${avaliacoesLojas.media/5*100}%`}}> 
                ★★★★★
              </div>
            </div>
          </div>
          )}

        {/*Ver todas as avaliações*/}
        <div className="flex w-full max-w-[1212px] justify-end pt-6">
          <Link
            href={`/lojas/${lojaId}/avaliacoes`}
            className="text-2xl text-[#6A38F3] hover:underline"
          >
            ver mais
          </Link>
        </div>

        {/*Cartões de Avaliação*/}
        {avaliacoesLojas?.avaliacoes.length ? (
          <div className="flex gap-5 overflow-x-auto pb-15 pt-4 scrollbar-none w-full max-w-[1212px]">
          
            {avaliacoesLojas.avaliacoes.map((avaliacao) => (
            // largura fixa: um card inteiro e o próximo aparecendo pela metade
            <div key={avaliacao.id} className="w-[77%] shrink-0">
              <CartaoAvaliacao
                id={avaliacao.id}
                autorNome={avaliacao.usuario.nome}
                autorFotoUrl={urlFotoPerfil(avaliacao.usuario.profile_picture_url)}
                nota={avaliacao.nota}
                comentario={avaliacao.comentario ?? ""}
                href={`/lojas/${lojaId}/avaliacao/${avaliacao.id}`}
                className="max-w-none h-full"
              />
            </div>
            ))}

          </div>
        ) : ( <p className="text-gray-500 text-3xl">
              Esta loja ainda não possui avaliações.
              </p>
        )}
      </section>
      
      {/*Melhor Avaliados*/}
      <section className="w-full px-[100px] my-10">
        <div className="flex items-baseline">
          <h3 className="text-black text-5xl font-medium">Produtos</h3><p className="text-2xl m-1 text-black">melhor avaliados</p>
        </div>

        {melhoresAvaliados.length > 0 ? (
          <div className="flex gap-6 overflow-x-auto py-5">
            {melhoresAvaliados.map((produto) => (
              <CartaoGerenciavel
                key={produto.id}
                produto={produto}
                podeEditar={donoDaLoja}
                onEditar={setProdutoEmEdicao}
              />
            ))}
          </div>
        ) : ( <p className="text-red-400 text-2xl py-5">Esta loja não possui produtos avaliados.</p>
        )}

      </section>

      {/*Produtos da Loja*/}
      <section className="w-full px-[100px] my-10">
        <div className="flex items-baseline">
          <h3 className="text-black text-5xl font-medium">Produtos</h3><p className="text-2xl m-1 text-black lowercase">de {loja.nome}</p>
        </div>
        {carregando && <p role="status">Carregando produtos...</p>}
        {erro && <p role="alert">{erro}</p>}
        <div className="grid sm:grid-cols-3 lg:grid-cols-5 gap-10">
        {produtosPaginados.map((produto) => (
          <CartaoGerenciavel
            key={produto.id}
            produto={produto}
            podeEditar={donoDaLoja}
            onEditar={setProdutoEmEdicao}
          />
        ))}
       </div>
      </section>

      {/*Paginação*/}
      <nav className="flex items-center justify-center gap-6 text-4xl leading-none text-black">
          <button 
              type="button"
              aria-label="Página anterior"
              disabled={paginaAtual === 1}
              onClick={() => setPagina(paginaAtual - 1)}
              className="cursor-pointer disabled:cursor-blocked disabled:opacity-30"
          >
          <MdKeyboardArrowLeft size={60}/>
          </button>
          {Array.from({ length: totalPaginas }, (_, i) => i + 1).map(
              (numero) => (
                  <button
                      key={numero}
                      type="button"
                      onClick={() => setPagina(numero)}
                      className={`w-10 h-10 rounded-full cursor-pointer
                          ${paginaAtual === numero? "font-bold text-black" : "text-black"} `}
                  >
                      {numero}
                  </button>
              )
          )}
        <button
          type="button"
          aria-label="Próxima página"
          disabled={paginaAtual === totalPaginas}
          onClick={() => setPagina(paginaAtual + 1)}
          className="cursor-pointer disabled:cursor-default disabled:opacity-30"
        >
          <MdKeyboardArrowRight size={60}/>
        </button>
      </nav>
      {donoDaLoja && criandoProduto && (
        <ModalCriarProduto
          lojaId={loja.id}
          categoriaLojaId={loja.categoria_id}
          onClose={() => setCriandoProduto(false)}
          onCreated={recarregar}
        />
      )}
      {donoDaLoja && produtoEmEdicao && (
        <ModalEditarProduto
          produto={produtoEmEdicao}
          onClose={() => setProdutoEmEdicao(null)}
          onSaved={recarregar}
        />
      )}
      {donoDaLoja && modalEditarAberto && (
      <ModalEditarLoja
        loja={loja}
        onFechar={() => setModalEditarAberto(false)}
        onLojaEditada={(lojaAtualizada) => {
          setLojas((lojasAtuais) =>
            lojasAtuais.map((item) =>
              item.id === lojaAtualizada.id
              ? { ...item, ...lojaAtualizada }
               : item
              )
             );
          }}
        onLojaExcluida={() => {
          setModalEditarAberto(false);
          router.replace("/lojas");
        }}
        />
      )}

    </main>
  )
}
