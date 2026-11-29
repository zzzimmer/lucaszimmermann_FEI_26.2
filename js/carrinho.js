import { buscarUsuarioLogado } from "./auth.js";
import { buscarProdutoPorId, estoqueAtual, formatarPreco } from "./produtos.js";
import { CHAVE_CARRINHO, CHAVE_CUPONS_APLICADOS, lerDados, salvarDados } from "./storage.js";
import { dataLocal, formatarData, somenteDigitos } from "./util.js";

const CUPONS = [
  { codigo: "DESCONTO10", tipo: "percentual", valor: 10, minimo: 100, validade: "2026-12-31" },
  { codigo: "MENOS50", tipo: "fixo", valor: 50, minimo: 300, validade: "2026-12-31" },
  { codigo: "FRETEGRATIS", tipo: "frete", valor: 0, minimo: 150, validade: "2026-12-31" },
  { codigo: "BLACKFRIDAY", tipo: "percentual", valor: 20, minimo: 200, validade: "2026-11-28" }
];

const FAIXAS_DE_FRETE = [
  { regiao: "Santa Catarina", cepInicial: 88000000, cepFinal: 89999999, valor: 15 },
  { regiao: "Paraná", cepInicial: 80000000, cepFinal: 87999999, valor: 25 },
  { regiao: "Rio Grande do Sul", cepInicial: 90000000, cepFinal: 99999999, valor: 25 },
  { regiao: "Demais regiões", cepInicial: 0, cepFinal: 79999999, valor: 40 }
];

const VALOR_PARA_FRETE_GRATIS = 300;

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

export function calcularSubtotal(itens) {
  let subtotal = 0;
  for (let i = 0; i < itens.length; i++) {
    const produto = buscarProdutoPorId(itens[i].idProduto);
    subtotal = subtotal + produto.preco * itens[i].quantidade;
  }
  return subtotal;
}

function buscarCupom(codigo) {
  const codigoProcurado = codigo.trim().toUpperCase();
  for (let i = 0; i < CUPONS.length; i++) {
    if (CUPONS[i].codigo === codigoProcurado) {
      return CUPONS[i];
    }
  }
  return null;
}

function verificarCupom(codigo, subtotal) {
  const cupom = buscarCupom(codigo);
  if (cupom === null) {
    return "Cupom inválido.";
  }
  const hoje = dataLocal(new Date().toISOString());
  if (hoje > cupom.validade) {
    return "Este cupom venceu em " + formatarData(cupom.validade) + ".";
  }
  if (subtotal < cupom.minimo) {
    return "Este cupom vale para compras a partir de " + formatarPreco(cupom.minimo) + ".";
  }
  return "";
}

export function descricaoDoCupom(cupom) {
  if (cupom.tipo === "percentual") {
    return cupom.valor + "% de desconto";
  }
  if (cupom.tipo === "fixo") {
    return formatarPreco(cupom.valor) + " de desconto";
  }
  return "frete grátis";
}

export function aplicarCupom(codigo, subtotal) {
  const erro = verificarCupom(codigo, subtotal);
  if (erro !== "") {
    return erro;
  }
  const aplicados = lerDados(CHAVE_CUPONS_APLICADOS, {});
  aplicados[idDoCarrinhoAtual()] = buscarCupom(codigo).codigo;
  salvarDados(CHAVE_CUPONS_APLICADOS, aplicados);
  return "";
}

export function removerCupom() {
  const aplicados = lerDados(CHAVE_CUPONS_APLICADOS, {});
  delete aplicados[idDoCarrinhoAtual()];
  salvarDados(CHAVE_CUPONS_APLICADOS, aplicados);
}

export function cupomAplicado(subtotal) {
  const codigo = lerDados(CHAVE_CUPONS_APLICADOS, {})[idDoCarrinhoAtual()];
  if (codigo === undefined || verificarCupom(codigo, subtotal) !== "") {
    return null;
  }
  return buscarCupom(codigo);
}

function calcularDesconto(cupom, subtotal) {
  if (cupom.tipo === "percentual") {
    return Math.round(subtotal * cupom.valor) / 100;
  }
  if (cupom.tipo === "fixo") {
    return Math.min(cupom.valor, subtotal);
  }
  return 0;
}

function calcularFrete(cep, valorDosProdutos, cupom) {
  if (cupom !== null && cupom.tipo === "frete") {
    return 0;
  }
  if (valorDosProdutos >= VALOR_PARA_FRETE_GRATIS) {
    return 0;
  }
  const numeroDoCep = Number(somenteDigitos(cep));
  for (let i = 0; i < FAIXAS_DE_FRETE.length; i++) {
    const faixa = FAIXAS_DE_FRETE[i];
    if (numeroDoCep >= faixa.cepInicial && numeroDoCep <= faixa.cepFinal) {
      return faixa.valor;
    }
  }
  return FAIXAS_DE_FRETE[FAIXAS_DE_FRETE.length - 1].valor;
}

export function calcularValores(itens, cep) {
  const subtotal = calcularSubtotal(itens);
  const cupom = cupomAplicado(subtotal);
  let desconto = 0;
  if (cupom !== null) {
    desconto = calcularDesconto(cupom, subtotal);
  }
  let frete = 0;
  if (cep !== "") {
    frete = calcularFrete(cep, subtotal - desconto, cupom);
  }
  return {
    subtotal: subtotal,
    desconto: desconto,
    frete: frete,
    total: subtotal - desconto + frete,
    cupom: cupom
  };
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
