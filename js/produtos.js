import { PRODUTOS } from "./data/produtos.js";
import { CHAVE_ESTOQUE, lerDados, salvarDados } from "./storage.js";

export function buscarProdutoPorId(id) {
  for (let i = 0; i < PRODUTOS.length; i++) {
    if (PRODUTOS[i].id === id) {
      return PRODUTOS[i];
    }
  }
  return null;
}

export function estoqueAtual(produto) {
  const estoques = lerDados(CHAVE_ESTOQUE, {});
  if (estoques[produto.id] === undefined) {
    return produto.estoque;
  }
  return estoques[produto.id];
}

export function darBaixaNoEstoque(itens) {
  const estoques = lerDados(CHAVE_ESTOQUE, {});
  for (let i = 0; i < itens.length; i++) {
    const produto = buscarProdutoPorId(itens[i].idProduto);
    estoques[produto.id] = estoqueAtual(produto) - itens[i].quantidade;
  }
  return salvarDados(CHAVE_ESTOQUE, estoques);
}

export function devolverAoEstoque(itens) {
  const estoques = lerDados(CHAVE_ESTOQUE, {});
  for (let i = 0; i < itens.length; i++) {
    const produto = buscarProdutoPorId(itens[i].idProduto);
    if (produto !== null) {
      estoques[produto.id] = estoqueAtual(produto) + itens[i].quantidade;
    }
  }
  return salvarDados(CHAVE_ESTOQUE, estoques);
}

const formatoDeMoeda = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

export function formatarPreco(valor) {
  return formatoDeMoeda.format(valor);
}

