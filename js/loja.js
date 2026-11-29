import "./carrinho.js";
import { PRODUTOS } from "./data/produtos.js";
import { ligarBotoesDoDetalhe, mostrarProdutos } from "./vitrine.js";

const formularioFiltros = document.getElementById("form-filtros-loja");
const campoBusca = document.getElementById("busca");
const campoCategoria = document.getElementById("categoria");
const campoPreco = document.getElementById("preco");
const campoOrdem = document.getElementById("ordem");
const avisoNadaEncontrado = document.getElementById("nada-encontrado");
let temporizadorDaBusca = null;

function passaNoFiltroDePreco(preco) {
  if (campoPreco.value === "ate-100") {
    return preco <= 100;
  }
  if (campoPreco.value === "100-300") {
    return preco > 100 && preco <= 300;
  }
  if (campoPreco.value === "acima-300") {
    return preco > 300;
  }
  return true;
}

function filtrarProdutos() {
  const termo = campoBusca.value.trim().toLowerCase();
  const resultado = [];
  for (let i = 0; i < PRODUTOS.length; i++) {
    const produto = PRODUTOS[i];
    const nomeCombina = produto.nome.toLowerCase().includes(termo);
    const categoriaCombina = campoCategoria.value === "" || produto.categoria === campoCategoria.value;
    if (nomeCombina && categoriaCombina && passaNoFiltroDePreco(produto.preco)) {
      resultado.push(produto);
    }
  }
  return resultado;
}

function compararMenorPreco(produtoA, produtoB) {
  return produtoA.preco - produtoB.preco;
}

function compararMaiorPreco(produtoA, produtoB) {
  return produtoB.preco - produtoA.preco;
}

function compararNome(produtoA, produtoB) {
  return produtoA.nome.localeCompare(produtoB.nome);
}

function ordenarProdutos(lista) {
  if (campoOrdem.value === "menor") {
    lista.sort(compararMenorPreco);
  } else if (campoOrdem.value === "maior") {
    lista.sort(compararMaiorPreco);
  } else if (campoOrdem.value === "nome") {
    lista.sort(compararNome);
  }
}

function atualizarLista() {
  const lista = filtrarProdutos();
  ordenarProdutos(lista);
  mostrarProdutos(lista, "../");
  avisoNadaEncontrado.hidden = lista.length > 0;
}

function buscarComAtraso() {
  clearTimeout(temporizadorDaBusca);
  temporizadorDaBusca = setTimeout(atualizarLista, 300);
}

function impedirEnvio(evento) {
  evento.preventDefault();
}

const categoriaDaUrl = new URLSearchParams(window.location.search).get("categoria");
if (categoriaDaUrl !== null) {
  campoCategoria.value = categoriaDaUrl;
}

formularioFiltros.addEventListener("submit", impedirEnvio);
campoBusca.addEventListener("input", buscarComAtraso);
campoCategoria.addEventListener("change", atualizarLista);
campoPreco.addEventListener("change", atualizarLista);
campoOrdem.addEventListener("change", atualizarLista);
ligarBotoesDoDetalhe();
atualizarLista();
