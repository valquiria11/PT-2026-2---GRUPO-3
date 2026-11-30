export type Produto = {
  id: number;
  nome: string;
  descricao: string | null;
  preco: number;
  stock: number;
  categoria_id: number;
  createdAt: string;
  categoria: { id: number; nome: string };
  loja: { id: number; nome: string; logo_url: string | null; usuario_id?: number };
  imagens: { id: number; image_url: string; pedido: number }[];
};

function urlImagemProduto(url: string) {
  if (!url.startsWith("/uploads/products/")) return url;

  const filename = url.slice("/uploads/products/".length);
  return `/api/product-image/${encodeURIComponent(filename)}`;
}

// todas as imagens do produto, na ordem definida por "pedido"
export function imagensDoProduto(produto: Produto) {
  return [...produto.imagens]
    .sort((a, b) => a.pedido - b.pedido)
    .map((imagem) => urlImagemProduto(imagem.image_url));
}

export function imagemProduto(produto: Produto) {
  return imagensDoProduto(produto)[0] ?? null;
}

export function imagemLoja(url: string | null | undefined) {
  if (!url) return undefined;
  if (!url.startsWith("/uploads/lojas/")) return url;

  const filename = url.slice("/uploads/lojas/".length);
  return `/api/store-image/${encodeURIComponent(filename)}`;
}
