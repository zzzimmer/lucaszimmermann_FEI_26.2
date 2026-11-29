import { buscarUsuarioLogado } from "./auth.js";
import { buscarProdutoPorId, estoqueAtual } from "./produtos.js";
import { CHAVE_CARRINHO, lerDados, salvarDados } from "./storage.js";

export function idDoCarrinhoAtual() {
  const usuario = buscarUsuarioLogado();
  if (usuario === null) {
    return "visitante";
  }
  return usuario.id;
}

export function lerItensDoCarrinho(idCarrinho) {
  const carrinhos = lerDados(CHAVE_CARRINHO, {});
  if (carrinhos[idCarrinho] === undefined) {
    return [];
  }
  return carrinhos[idCarrinho];
}

export function salvarItensDoCarrinho(idCarrinho, itens) {
  const carrinhos = lerDados(CHAVE_CARRINHO, {});
  carrinhos[idCarrinho] = itens;
  const salvou = salvarDados(CHAVE_CARRINHO, carrinhos);
  atualizarContadorDoCarrinho();
  return salvou;
}

export function buscarItem(itens, idProduto) {
  for (let i = 0; i < itens.length; i++) {
    if (itens[i].idProduto === idProduto) {
      return itens[i];
    }
  }
  return null;
}

export function quantidadeNoCarrinho(idProduto) {
  const item = buscarItem(lerItensDoCarrinho(idDoCarrinhoAtual()), idProduto);
  if (item === null) {
    return 0;
  }
  return item.quantidade;
}

export function adicionarAoCarrinho(idProduto, quantidade) {
  const produto = buscarProdutoPorId(idProduto);
  const idCarrinho = idDoCarrinhoAtual();
  const itens = lerItensDoCarrinho(idCarrinho);
  let item = buscarItem(itens, idProduto);
  if (item === null) {
    item = { idProduto: idProduto, quantidade: 0 };
    itens.push(item);
  }
  if (item.quantidade + quantidade > estoqueAtual(produto)) {
    return "Estoque insuficiente. Você já tem " + item.quantidade + " no carrinho.";
  }
  item.quantidade = item.quantidade + quantidade;
  salvarItensDoCarrinho(idCarrinho, itens);
  return "";
}

export function alterarQuantidade(idProduto, variacao) {
  const produto = buscarProdutoPorId(idProduto);
  const idCarrinho = idDoCarrinhoAtual();
  const itens = lerItensDoCarrinho(idCarrinho);
  const item = buscarItem(itens, idProduto);
  const novaQuantidade = item.quantidade + variacao;
  if (novaQuantidade >= 1 && novaQuantidade <= estoqueAtual(produto)) {
    item.quantidade = novaQuantidade;
    salvarItensDoCarrinho(idCarrinho, itens);
  }
}

export function removerDoCarrinho(idProduto) {
  const idCarrinho = idDoCarrinhoAtual();
  const itens = lerItensDoCarrinho(idCarrinho);
  const itensRestantes = [];
  for (let i = 0; i < itens.length; i++) {
    if (itens[i].idProduto !== idProduto) {
      itensRestantes.push(itens[i]);
    }
  }
  salvarItensDoCarrinho(idCarrinho, itensRestantes);
}

export function mesclarCarrinhoDoVisitante(idCliente) {
  const itensDoVisitante = lerItensDoCarrinho("visitante");
  const itensDoCliente = lerItensDoCarrinho(idCliente);
  for (let i = 0; i < itensDoVisitante.length; i++) {
    const produto = buscarProdutoPorId(itensDoVisitante[i].idProduto);
    if (produto !== null) {
      let item = buscarItem(itensDoCliente, produto.id);
      if (item === null) {
        item = { idProduto: produto.id, quantidade: 0 };
        itensDoCliente.push(item);
      }
      item.quantidade = Math.min(item.quantidade + itensDoVisitante[i].quantidade, estoqueAtual(produto));
    }
  }
  salvarItensDoCarrinho(idCliente, itensDoCliente);
  salvarItensDoCarrinho("visitante", []);
}

function atualizarContadorDoCarrinho() {
  const itens = lerItensDoCarrinho(idDoCarrinhoAtual());
  let quantidadeTotal = 0;
  for (let i = 0; i < itens.length; i++) {
    quantidadeTotal = quantidadeTotal + itens[i].quantidade;
  }
  document.getElementById("contador-carrinho").textContent = quantidadeTotal;
}

atualizarContadorDoCarrinho();
