import { atualizarCliente, buscarClientePorId, listarClientes } from "./clientes.js";
import { criarCelulaDeTexto, impedirEnvioDoFormulario } from "./ui.js";
import { formatarCpf, normalizarTexto, somenteDigitos } from "./util.js";

const CLIENTES_POR_PAGINA = 10;
const corpoDosClientes = document.getElementById("corpo-clientes");
const campoBuscaClientes = document.getElementById("busca-clientes");
let paginaDeClientes = 1;
let colunaDeOrdenacao = "id";
let ordemCrescente = true;

export function listarSomenteClientes() {
  const todos = listarClientes();
  const resultado = [];
  for (let i = 0; i < todos.length; i++) {
    if (todos[i].perfil !== "administrador") {
      resultado.push(todos[i]);
    }
  }
  return resultado;
}

function clienteCombinaComBusca(cliente, termo) {
  if (termo === "") {
    return true;
  }
  const termoNormalizado = normalizarTexto(termo);
  if (normalizarTexto(cliente.nome).includes(termoNormalizado)) {
    return true;
  }
  if (normalizarTexto(cliente.id).includes(termoNormalizado)) {
    return true;
  }
  if (normalizarTexto(cliente.email).includes(termoNormalizado)) {
    return true;
  }
  const termoSemMascara = termo.replaceAll(".", "").replaceAll("-", "");
  if (somenteDigitos(termoSemMascara) === termoSemMascara && cliente.cpf.includes(termoSemMascara)) {
    return true;
  }
  return false;
}

export function filtrarClientes() {
  const termo = campoBuscaClientes.value.trim();
  const todos = listarSomenteClientes();
  const resultado = [];
  for (let i = 0; i < todos.length; i++) {
    if (clienteCombinaComBusca(todos[i], termo)) {
      resultado.push(todos[i]);
    }
  }
  return resultado;
}

function criarCelulaDestacada(texto, termo) {
  const celula = document.createElement("td");
  const posicao = normalizarTexto(texto).indexOf(normalizarTexto(termo));
  if (termo === "" || posicao === -1) {
    celula.textContent = texto;
    return celula;
  }
  const destaque = document.createElement("mark");
  destaque.textContent = texto.substring(posicao, posicao + termo.length);
  celula.append(texto.substring(0, posicao), destaque, texto.substring(posicao + termo.length));
  return celula;
}

function posicaoNoCpfFormatado(posicaoNosDigitos) {
  let posicao = posicaoNosDigitos;
  if (posicaoNosDigitos >= 3) {
    posicao = posicao + 1;
  }
  if (posicaoNosDigitos >= 6) {
    posicao = posicao + 1;
  }
  if (posicaoNosDigitos >= 9) {
    posicao = posicao + 1;
  }
  return posicao;
}

function criarCelulaDoCpf(cpf, termo) {
  const cpfFormatado = formatarCpf(cpf);
  const termoSemMascara = termo.replaceAll(".", "").replaceAll("-", "");
  const posicao = cpf.indexOf(termoSemMascara);
  if (termoSemMascara === "" || somenteDigitos(termoSemMascara) !== termoSemMascara || posicao === -1) {
    return criarCelulaDestacada(cpfFormatado, termo);
  }
  const inicio = posicaoNoCpfFormatado(posicao);
  const fim = posicaoNoCpfFormatado(posicao + termoSemMascara.length - 1) + 1;
  const celula = document.createElement("td");
  const destaque = document.createElement("mark");
  destaque.textContent = cpfFormatado.substring(inicio, fim);
  celula.append(cpfFormatado.substring(0, inicio), destaque, cpfFormatado.substring(fim));
  return celula;
}

export function situacaoDoCliente(cliente) {
  if (cliente.bloqueado === true) {
    return "Bloqueado";
  }
  return "Ativo";
}

function alternarBloqueio(idCliente) {
  const cliente = buscarClientePorId(idCliente);
  cliente.bloqueado = cliente.bloqueado !== true;
  atualizarCliente(cliente);
  mostrarClientes();
}

function criarBotaoDeBloqueio(cliente) {
  const botao = document.createElement("button");
  botao.type = "button";
  botao.className = "botao-remover";
  if (cliente.bloqueado === true) {
    botao.textContent = "Desbloquear";
  } else {
    botao.textContent = "Bloquear";
  }
  botao.addEventListener("click", function () {
    alternarBloqueio(cliente.id);
  });
  return botao;
}

function criarLinhaDeCliente(cliente) {
  const termo = campoBuscaClientes.value.trim();
  const linha = document.createElement("tr");
  linha.append(
    criarCelulaDestacada(cliente.id, termo),
    criarCelulaDestacada(cliente.nome, termo),
    criarCelulaDestacada(cliente.email, termo),
    criarCelulaDoCpf(cliente.cpf, termo),
    criarCelulaDeTexto(situacaoDoCliente(cliente))
  );
  const celulaDaAcao = document.createElement("td");
  celulaDaAcao.append(criarBotaoDeBloqueio(cliente));
  linha.append(celulaDaAcao);
  return linha;
}

export function compararClientes(clienteA, clienteB) {
  const valorA = String(clienteA[colunaDeOrdenacao]);
  const valorB = String(clienteB[colunaDeOrdenacao]);
  let resultado = valorA.localeCompare(valorB);
  if (!ordemCrescente) {
    resultado = -resultado;
  }
  return resultado;
}

function ordenarPorColuna(evento) {
  const coluna = evento.currentTarget.dataset.coluna;
  if (coluna === colunaDeOrdenacao) {
    ordemCrescente = !ordemCrescente;
  } else {
    colunaDeOrdenacao = coluna;
    ordemCrescente = true;
  }
  mostrarClientes();
}

function mostrarClientes() {
  const clientes = filtrarClientes();
  clientes.sort(compararClientes);
  let totalDePaginas = Math.ceil(clientes.length / CLIENTES_POR_PAGINA);
  if (totalDePaginas < 1) {
    totalDePaginas = 1;
  }
  if (paginaDeClientes > totalDePaginas) {
    paginaDeClientes = totalDePaginas;
  }
  const inicio = (paginaDeClientes - 1) * CLIENTES_POR_PAGINA;
  const clientesDaPagina = clientes.slice(inicio, inicio + CLIENTES_POR_PAGINA);

  corpoDosClientes.textContent = "";
  for (let i = 0; i < clientesDaPagina.length; i++) {
    corpoDosClientes.append(criarLinhaDeCliente(clientesDaPagina[i]));
  }
  document.getElementById("total-clientes").textContent = clientes.length;
  document.getElementById("texto-pagina").textContent = "Página " + paginaDeClientes + " de " + totalDePaginas;
  document.getElementById("pagina-anterior").disabled = paginaDeClientes === 1;
  document.getElementById("pagina-seguinte").disabled = paginaDeClientes === totalDePaginas;
}

function irParaPaginaAnterior() {
  paginaDeClientes = paginaDeClientes - 1;
  mostrarClientes();
}

function irParaProximaPagina() {
  paginaDeClientes = paginaDeClientes + 1;
  mostrarClientes();
}

function buscarClientes() {
  paginaDeClientes = 1;
  mostrarClientes();
}

export function iniciarRelatorioDeClientes() {
  campoBuscaClientes.addEventListener("input", buscarClientes);
  document.getElementById("form-busca-clientes").addEventListener("submit", impedirEnvioDoFormulario);
  const botoesDeOrdenar = document.getElementsByClassName("botao-ordenar");
  for (let i = 0; i < botoesDeOrdenar.length; i++) {
    botoesDeOrdenar[i].addEventListener("click", ordenarPorColuna);
  }
  document.getElementById("pagina-anterior").addEventListener("click", irParaPaginaAnterior);
  document.getElementById("pagina-seguinte").addEventListener("click", irParaProximaPagina);
  mostrarClientes();
}
