import { adicionarAoCarrinho, quantidadeNoCarrinho } from "./carrinho.js";
import { estoqueAtual, formatarPreco } from "./produtos.js";

let produtoAberto = null;

function criarCartaoProduto(produto, caminhoRaiz) {
  const cartao = document.createElement("article");
  cartao.className = "cartao-produto";

  const imagem = document.createElement("img");
  imagem.src = caminhoRaiz + produto.imagem;
  imagem.alt = "Foto de " + produto.nome;

  const nome = document.createElement("h3");
  nome.textContent = produto.nome;

  const preco = document.createElement("p");
  preco.textContent = formatarPreco(produto.preco);

  const botao = document.createElement("button");
  botao.type = "button";
  botao.className = "botao";
  botao.textContent = "Ver detalhes";
  botao.addEventListener("click", function () {
    abrirDetalhes(produto, caminhoRaiz);
  });

  cartao.append(imagem, nome, preco, botao);
  return cartao;
}

export function mostrarProdutos(lista, caminhoRaiz) {
  const grade = document.getElementById("lista-produtos");
  grade.textContent = "";
  for (let i = 0; i < lista.length; i++) {
    grade.append(criarCartaoProduto(lista[i], caminhoRaiz));
  }
}

function abrirDetalhes(produto, caminhoRaiz) {
  produtoAberto = produto;
  const imagem = document.getElementById("detalhe-imagem");
  imagem.src = caminhoRaiz + produto.imagem;
  imagem.alt = "Foto de " + produto.nome;
  document.getElementById("detalhe-nome").textContent = produto.nome;
  document.getElementById("detalhe-descricao").textContent = produto.descricao;
  document.getElementById("detalhe-preco").textContent = formatarPreco(produto.preco);
  atualizarEstoqueDoDetalhe();
  document.getElementById("detalhe-mensagem").textContent = "";
  document.getElementById("dialogo-produto").showModal();
}

function atualizarEstoqueDoDetalhe() {
  const noCarrinho = quantidadeNoCarrinho(produtoAberto.id);
  const disponivel = estoqueAtual(produtoAberto) - noCarrinho;
  let texto = "Estoque disponível: " + disponivel;
  if (noCarrinho > 0) {
    texto = texto + " (você já tem " + noCarrinho + " no carrinho)";
  }
  document.getElementById("detalhe-estoque").textContent = texto;
  const campoQuantidade = document.getElementById("detalhe-quantidade");
  campoQuantidade.value = 1;
  campoQuantidade.max = disponivel;
  document.getElementById("botao-adicionar-detalhe").disabled = disponivel < 1;
}

function fecharDetalhes() {
  document.getElementById("dialogo-produto").close();
}

function adicionarProdutoAberto() {
  const quantidade = Number(document.getElementById("detalhe-quantidade").value);
  const mensagem = document.getElementById("detalhe-mensagem");
  if (!Number.isInteger(quantidade) || quantidade < 1) {
    mensagem.textContent = "Informe uma quantidade válida.";
    return;
  }
  const erro = adicionarAoCarrinho(produtoAberto.id, quantidade);
  if (erro === "") {
    mensagem.textContent = "Produto adicionado ao carrinho.";
    atualizarEstoqueDoDetalhe();
  } else {
    mensagem.textContent = erro;
  }
}

export function ligarBotoesDoDetalhe() {
  document.getElementById("botao-fechar-detalhe").addEventListener("click", fecharDetalhes);
  document.getElementById("botao-adicionar-detalhe").addEventListener("click", adicionarProdutoAberto);
}
