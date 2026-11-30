export interface RespostaAvaliacao {
  id: number;
  usuario: string;
  usuarioId?: number;
  fotoUsuario: string;
  dataCriacao?: string;
  tempo?: string;
  cargo?: string;
  texto: string;
}

export interface Avaliacao {
  id: number;
  usuario: string;
  fotoUsuario: string;
  dataCriacao?: string;
  tempo?: string;
  comentario: string;
  estrelas: number;
  respostas?: RespostaAvaliacao[];
}

export interface Produto {
  id: number;
  nome: string;
  preco: string;
  unidade?: string;
  disponivel: boolean;
  quantidadeDisponivel?: number;
  categoria: string;
  nota?: number;
  totalReviews?: number;
  imagemUrl: string;
  galeria?: string[];
  lojaSeloUrl: string;
  nomeLoja: string;
  descricao?: string;
  ingredientes?: string;
  alergicos?: string;
  avaliacoes?: Avaliacao[];
}

export const TODOS_PRODUTOS: Produto[] = [
  // MERCADO
  {
    id: 1,
    nome: "Brownie Meio Amargo",
    preco: "R$4,70",
    disponivel: true,
    quantidadeDisponivel: 3,
    categoria: "mercado",
    nota: 4.5,
    totalReviews: 15,
    imagemUrl: "/produtos/brownie.png",
    galeria: [
      "/produtos/brownie.png",
      "/produtos/brownie2.png",
      "/produtos/brownie3.png",
      "/produtos/brownietabela.jpg",
    ],
    lojaSeloUrl: "/lojas/cjr.png",
    nomeLoja: "CJR",
    descricao:
      "BROWNIE MEIO AMARGO 80g\n\nRecheado com uma ganache de chocolate meio amargo bem cremosa, esse brownie conquistou o coração de muita gente!",
    ingredientes:
      "Achocolatado em pó, farinha de trigo enriquecido com ferro e ácido fólico, chocolate meio amargo, açúcar cristal, manteiga, água, creme de leite, ovo em pó, glucose em pó, emulsificante: lecitina de soja, conservantes: sorbato de potássio, propionato de cálcio e conservante para doces (sal refinado sem iodo, açúcar refinado, conservantes INS 202 e INS 211 e acidulante INS 330) e antioxidante: sal não iodado, amido de milho, antioxidantes INS 321 e INS 319.",
    alergicos:
      "CONTÉM GLÚTEN.\nCONTÉM LACTOSE.\nALÉRGICOS: CONTÉM OVO E DERIVADOS DE LEITE, TRIGO E SOJA.",
  },
 {
    id: 2,
    nome: "Brownie Trad.",
    preco: "R$3,80",
    disponivel: false,
    quantidadeDisponivel: 0,
    categoria: "mercado",
    nota: 4.8,
    totalReviews: 22,
    imagemUrl: "/produtos/browniet.png",
    lojaSeloUrl: "/lojas/cjr.png",
    nomeLoja: "CJR",
    descricao: "BROWNIE TRADICIONAL 80g\n\nMassa úmida e casquinha crocante feita com chocolate nobre.",
  },
  {
    id: 16,
    nome: "Brownie Doce L.",
    preco: "R$4,70",
    disponivel: true,
    quantidadeDisponivel: 8,
    categoria: "mercado",
    nota: 4.9,
    totalReviews: 19,
    imagemUrl: "/produtos/brownie-doce.png",
    lojaSeloUrl: "/lojas/cjr.png",
    nomeLoja: "CJR",
    descricao: "BROWNIE DOCE DE LEITE 80g\n\nRecheado com doce de leite cremoso artesanal.",
  },
  {
    id: 17,
    nome: "Brownie Nozes",
    preco: "R$4,70",
    disponivel: true,
    quantidadeDisponivel: 5,
    categoria: "mercado",
    nota: 4.7,
    totalReviews: 14,
    imagemUrl: "/produtos/brownie-nozes.png",
    lojaSeloUrl: "/lojas/cjr.png",
    nomeLoja: "CJR",
    descricao: "BROWNIE NOZES 80g\n\nChocolate intenso com pedaços crocantes de nozes.",
  },
  {
    id: 18,
    nome: "Brownie Cookies",
    preco: "R$4,70",
    disponivel: false,
    quantidadeDisponivel: 0,
    categoria: "mercado",
    nota: 4.8,
    totalReviews: 25,
    imagemUrl: "/produtos/brownie-cookies.png",
    lojaSeloUrl: "/lojas/cjr.png",
    nomeLoja: "CJR",
    descricao: "BROWNIE COOKIES & CREAM 80g\n\nRecheio cremoso de chocolate branco com pedaços de biscoito.",
  },
  {
    id: 19,
    nome: "Brownie M&Ms",
    preco: "R$4,70",
    disponivel: true,
    quantidadeDisponivel: 4,
    categoria: "mercado",
    nota: 4.9,
    totalReviews: 32,
    imagemUrl: "/produtos/brownie-mm.png",
    lojaSeloUrl: "/lojas/cjr.png",
    nomeLoja: "CJR",
    descricao: "BROWNIE CONFEITOS 80g\n\nMassa tradicional coberta e recheada com confeitos coloridos.",
  },
  {
    id: 3,
    nome: "Nozes",
    preco: "R$29,99",
    unidade: "/kg",
    disponivel: true,
    quantidadeDisponivel: 12,
    categoria: "mercado",
    nota: 4.7,
    totalReviews: 9,
    imagemUrl: "/produtos/nozes.png",
    lojaSeloUrl: "/lojas/db.png",
    nomeLoja: "The Croc Brew",
    descricao: "Nozes selecionadas frescas, vendidas por quilo.",
  },
  {
    id: 4,
    nome: "Banana",
    preco: "R$3,99",
    unidade: "/kg",
    disponivel: true,
    quantidadeDisponivel: 25,
    categoria: "mercado",
    nota: 4.9,
    totalReviews: 30,
    imagemUrl: "/produtos/banana.png",
    lojaSeloUrl: "/lojas/maumau.png",
    nomeLoja: "MauMau Hortifruti",
    descricao: "Banana prata selecionada e madura.",
  },
  {
    id: 5,
    nome: "Limão Siciliano",
    preco: "R$17,99",
    unidade: "/kg",
    disponivel: false,
    quantidadeDisponivel: 0,
    categoria: "mercado",
    nota: 4.6,
    totalReviews: 11,
    imagemUrl: "/produtos/limao.png",
    lojaSeloUrl: "/lojas/maumau.png",
    nomeLoja: "MauMau Hortifruti",
    descricao: "Limão siciliano fresco ideal para sucos e culinária.",
  },

  // BELEZA
  {
    id: 6,
    nome: "Limpador Facial",
    preco: "R$74,99",
    disponivel: true,
    quantidadeDisponivel: 8,
    categoria: "beleza",
    nota: 4.9,
    totalReviews: 45,
    imagemUrl: "/produtos/limpador.png",
    lojaSeloUrl: "/lojas/creamy.png",
    nomeLoja: "Creamy",
    descricao: "Gel de limpeza facial suave para todos os tipos de pele.",
  },
  {
    id: 7,
    nome: "Blush",
    preco: "R$199,99",
    disponivel: false,
    quantidadeDisponivel: 0,
    categoria: "beleza",
    nota: 5.0,
    totalReviews: 64,
    imagemUrl: "/produtos/blush.png",
    lojaSeloUrl: "/lojas/rare.png",
    nomeLoja: "Rare Beauty",
    descricao: "Blush líquido de alta pigmentação e acabamento natural.",
  },
  {
    id: 8,
    nome: "Sérum Facial",
    preco: "R$99,90",
    disponivel: true,
    quantidadeDisponivel: 14,
    categoria: "beleza",
    nota: 4.8,
    totalReviews: 31,
    imagemUrl: "/produtos/serum.png",
    lojaSeloUrl: "/lojas/creamy.png",
    nomeLoja: "Creamy",
    descricao: "Sérum hidratante e uniformizador de textura.",
  },
  {
    id: 9,
    nome: "Iluminador",
    preco: "R$249,90",
    disponivel: true,
    quantidadeDisponivel: 5,
    categoria: "beleza",
    nota: 4.9,
    totalReviews: 19,
    imagemUrl: "/produtos/iluminador.png",
    lojaSeloUrl: "/lojas/rare.png",
    nomeLoja: "Rare Beauty",
    descricao: "Iluminador compacto com brilho sedoso.",
  },
  {
    id: 10,
    nome: "Body Splash",
    preco: "R$179,99",
    disponivel: false,
    quantidadeDisponivel: 0,
    categoria: "beleza",
    nota: 4.7,
    totalReviews: 28,
    imagemUrl: "/produtos/bodysplash.png",
    lojaSeloUrl: "/lojas/roots.png",
    nomeLoja: "Roots",
    descricao: "Colônia corporal refrescante com notas de baunilha.",
  },

  // MODA
  {
    id: 11,
    nome: "Saia",
    preco: "R$75,99",
    disponivel: true,
    quantidadeDisponivel: 6,
    categoria: "moda",
    nota: 4.6,
    totalReviews: 12,
    imagemUrl: "/produtos/saia.png",
    lojaSeloUrl: "/lojas/melina.png",
    nomeLoja: "amoca",
    descricao: "Saia midi fluida em tecido leve.",
  },
  {
    id: 12,
    nome: "New Balance",
    preco: "R$399,99",
    disponivel: false,
    quantidadeDisponivel: 0,
    categoria: "moda",
    nota: 4.9,
    totalReviews: 53,
    imagemUrl: "/produtos/tenis.png",
    lojaSeloUrl: "/lojas/fsh.png",
    nomeLoja: "Repiit",
    descricao: "Tênis casual confortável com amortecimento.",
  },
  {
    id: 13,
    nome: "Bota",
    preco: "R$115,90",
    disponivel: true,
    quantidadeDisponivel: 4,
    categoria: "moda",
    nota: 4.5,
    totalReviews: 17,
    imagemUrl: "/produtos/bota.png",
    lojaSeloUrl: "/lojas/fsh.png",
    nomeLoja: "Repiit",
    descricao: "Bota coturno tratorada em material sintético.",
  },
  {
    id: 14,
    nome: "Bolsa",
    preco: "R$349,90",
    disponivel: true,
    quantidadeDisponivel: 7,
    categoria: "moda",
    nota: 4.8,
    totalReviews: 21,
    imagemUrl: "/produtos/bolsa.png",
    lojaSeloUrl: "/lojas/melina.png",
    nomeLoja: "amoca",
    descricao: "Bolsa tiracolo matelassê com alça de corrente.",
  },
  {
    id: 15,
    nome: "Calça Jeans",
    preco: "R$159,99",
    disponivel: false,
    quantidadeDisponivel: 0,
    categoria: "moda",
    nota: 4.7,
    totalReviews: 14,
    imagemUrl: "/produtos/calca.png",
    lojaSeloUrl: "/lojas/melina.png",
    nomeLoja: "amoca",
    descricao: "Calça jeans wide leg cintura alta.",
  },
];