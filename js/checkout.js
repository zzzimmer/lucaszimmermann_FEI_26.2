import { exigirLogin } from "./auth.js";
import { calcularValores, lerItensDoCarrinho } from "./carrinho.js";
import { nomeDaFormaDePagamento, registrarCompra, verificarEstoque } from "./compras.js";
import { buscarProdutoPorId, formatarPreco } from "./produtos.js";
import { exibirValidacao, focarPrimeiroInvalido } from "./ui.js";
import { somenteDigitos, validarCep, validarCvv, validarNumeroCartao, validarTextoMinimo, validarValidadeCartao } from "./util.js";

const etapas = ["etapa-resumo", "etapa-endereco", "etapa-pagamento", "etapa-confirmacao"];
const corpoDoResumo = document.getElementById("itens-resumo");
const formularioEndereco = document.getElementById("form-endereco");
const campoCep = document.getElementById("cep");
const campoEndereco = document.getElementById("endereco");
const campoCidade = document.getElementById("cidade");
const formularioPagamento = document.getElementById("form-pagamento");
const opcoesDePagamento = document.getElementsByName("forma");
const dadosDoCartao = document.getElementById("dados-cartao");
const campoNumeroCartao = document.getElementById("numero-cartao");
const campoValidade = document.getElementById("validade-cartao");
const campoCvv = document.getElementById("cvv");
const mensagemPagamento = document.getElementById("mensagem-pagamento");
let usuarioLogado = null;

function mostrarEtapa(idEtapa) {
  for (let i = 0; i < etapas.length; i++) {
    document.getElementById(etapas[i]).hidden = etapas[i] !== idEtapa;
  }
}

function criarCelulaDoResumo(texto) {
  const celula = document.createElement("td");
  celula.textContent = texto;
  return celula;
}

function mostrarResumo() {
  const itens = lerItensDoCarrinho(usuarioLogado.id);
  corpoDoResumo.textContent = "";
  for (let i = 0; i < itens.length; i++) {
    const produto = buscarProdutoPorId(itens[i].idProduto);
    const linha = document.createElement("tr");
    linha.append(
      criarCelulaDoResumo(produto.nome),
      criarCelulaDoResumo(itens[i].quantidade),
      criarCelulaDoResumo(formatarPreco(produto.preco)),
      criarCelulaDoResumo(formatarPreco(produto.preco * itens[i].quantidade))
    );
    corpoDoResumo.append(linha);
  }
  const valores = calcularValores(itens, "");
  let textoDoDesconto = formatarPreco(valores.desconto);
  if (valores.cupom !== null) {
    textoDoDesconto = textoDoDesconto + " (cupom " + valores.cupom.codigo + ")";
  }
  document.getElementById("resumo-subtotal").textContent = formatarPreco(valores.subtotal);
  document.getElementById("resumo-desconto").textContent = textoDoDesconto;
  document.getElementById("resumo-total").textContent = formatarPreco(valores.total);
}

function textoDosValores(valores) {
  let textoDoFrete = formatarPreco(valores.frete);
  if (valores.frete === 0) {
    textoDoFrete = "grátis";
  }
  return "Subtotal: " + formatarPreco(valores.subtotal) + " | Desconto: " + formatarPreco(valores.desconto) + " | Frete: " + textoDoFrete;
}

function mostrarValoresComFrete() {
  const valores = calcularValores(lerItensDoCarrinho(usuarioLogado.id), campoCep.value);
  document.getElementById("valores-pagamento").textContent = textoDosValores(valores) + " | Total a pagar: " + formatarPreco(valores.total);
}

function irParaEndereco() {
  mostrarEtapa("etapa-endereco");
}

function voltarParaResumo() {
  mostrarEtapa("etapa-resumo");
}

function confirmarEndereco(evento) {
  evento.preventDefault();
  const camposInvalidos = [];
  if (!exibirValidacao(campoCep, validarCep(campoCep.value))) {
    camposInvalidos.push(campoCep);
  }
  if (!exibirValidacao(campoEndereco, validarTextoMinimo(campoEndereco.value, 5, "Informe a rua e o número."))) {
    camposInvalidos.push(campoEndereco);
  }
  if (!exibirValidacao(campoCidade, validarTextoMinimo(campoCidade.value, 2, "Informe a cidade."))) {
    camposInvalidos.push(campoCidade);
  }
  if (focarPrimeiroInvalido(camposInvalidos)) {
    mostrarValoresComFrete();
    mostrarEtapa("etapa-pagamento");
  }
}

function formaDePagamentoSelecionada() {
  for (let i = 0; i < opcoesDePagamento.length; i++) {
    if (opcoesDePagamento[i].checked) {
      return opcoesDePagamento[i].value;
    }
  }
  return "";
}

function mostrarCamposDoCartao() {
  dadosDoCartao.hidden = formaDePagamentoSelecionada() !== "cartao";
}

function voltarParaEndereco() {
  mostrarEtapa("etapa-endereco");
}

function validarCartao() {
  const camposInvalidos = [];
  if (!exibirValidacao(campoNumeroCartao, validarNumeroCartao(campoNumeroCartao.value))) {
    camposInvalidos.push(campoNumeroCartao);
  }
  if (!exibirValidacao(campoValidade, validarValidadeCartao(campoValidade.value))) {
    camposInvalidos.push(campoValidade);
  }
  if (!exibirValidacao(campoCvv, validarCvv(campoCvv.value))) {
    camposInvalidos.push(campoCvv);
  }
  return focarPrimeiroInvalido(camposInvalidos);
}

function mostrarConfirmacao(compra) {
  document.getElementById("numero-pedido").textContent = compra.id;
  document.getElementById("valores-pedido").textContent = textoDosValores(compra);
  document.getElementById("total-pedido").textContent = formatarPreco(compra.total);
  document.getElementById("forma-pedido").textContent = nomeDaFormaDePagamento(compra.pagamento);
  mostrarEtapa("etapa-confirmacao");
}

function confirmarPagamento(evento) {
  evento.preventDefault();
  const forma = formaDePagamentoSelecionada();
  const pagamento = { forma: forma };
  if (forma === "cartao") {
    if (!validarCartao()) {
      return;
    }
    const digitos = somenteDigitos(campoNumeroCartao.value);
    pagamento.ultimosDigitos = digitos.substring(digitos.length - 4);
  }
  const endereco = {
    cep: somenteDigitos(campoCep.value),
    endereco: campoEndereco.value.trim(),
    cidade: campoCidade.value.trim()
  };
  const erroDeEstoque = verificarEstoque(lerItensDoCarrinho(usuarioLogado.id));
  if (erroDeEstoque !== "") {
    mensagemPagamento.textContent = erroDeEstoque;
    return;
  }
  const compra = registrarCompra(usuarioLogado, endereco, pagamento);
  if (compra === null) {
    mensagemPagamento.textContent = "Não foi possível registrar a compra. Tente novamente.";
    return;
  }
  mostrarConfirmacao(compra);
}

function iniciarCheckout() {
  usuarioLogado = exigirLogin();
  if (usuarioLogado === null) {
    return;
  }
  if (lerItensDoCarrinho(usuarioLogado.id).length === 0) {
    window.location.href = "carrinho.html";
    return;
  }
  mostrarResumo();
  document.getElementById("botao-ir-endereco").addEventListener("click", irParaEndereco);
  document.getElementById("botao-voltar-resumo").addEventListener("click", voltarParaResumo);
  formularioEndereco.addEventListener("submit", confirmarEndereco);
  document.getElementById("botao-voltar-endereco").addEventListener("click", voltarParaEndereco);
  for (let i = 0; i < opcoesDePagamento.length; i++) {
    opcoesDePagamento[i].addEventListener("change", mostrarCamposDoCartao);
  }
  formularioPagamento.addEventListener("submit", confirmarPagamento);
}

iniciarCheckout();
