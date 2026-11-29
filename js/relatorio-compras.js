import { alterarStatusDaCompra, buscarCompraPorId, listarCompras, nomeDaFormaDePagamento } from "./compras.js";
import { formatarPreco } from "./produtos.js";
import { mostrarPainel } from "./relatorio-painel.js";
import { criarCelulaDeTexto, impedirEnvioDoFormulario } from "./ui.js";
import { dataLocal, formatarDataHora, normalizarTexto } from "./util.js";

const formularioBuscaCompras = document.getElementById("form-busca-compras");
const corpoDasCompras = document.getElementById("corpo-compras");
const dialogoCompra = document.getElementById("dialogo-compra");
const campoStatus = document.getElementById("compra-status");
let idDaCompraAberta = "";

function valorDoCampo(id) {
  return document.getElementById(id).value.trim();
}

export function nomesDosProdutos(compra) {
  const nomes = [];
  for (let i = 0; i < compra.itens.length; i++) {
    nomes.push(compra.itens[i].nome);
  }
  return nomes.join(", ");
}

export function quantidadeDeItens(compra) {
  let quantidade = 0;
  for (let i = 0; i < compra.itens.length; i++) {
    quantidade = quantidade + compra.itens[i].quantidade;
  }
  return quantidade;
}

function textoContem(texto, procurado) {
  return normalizarTexto(texto).includes(normalizarTexto(procurado));
}

function compraCombinaComFiltros(compra) {
  const id = valorDoCampo("busca-id");
  const cliente = valorDoCampo("busca-cliente");
  const dataInicial = valorDoCampo("busca-data-inicial");
  const dataFinal = valorDoCampo("busca-data-final");
  const valorMinimo = valorDoCampo("busca-valor-minimo");
  const valorMaximo = valorDoCampo("busca-valor-maximo");
  const produto = valorDoCampo("busca-produto");
  const dataDaCompra = dataLocal(compra.dataHora);

  if (id !== "" && !textoContem(compra.id, id)) {
    return false;
  }
  if (cliente !== "" && !textoContem(compra.cliente.id + " " + compra.cliente.nome + " " + compra.cliente.email, cliente)) {
    return false;
  }
  if (dataInicial !== "" && dataDaCompra < dataInicial) {
    return false;
  }
  if (dataFinal !== "" && dataDaCompra > dataFinal) {
    return false;
  }
  if (valorMinimo !== "" && compra.total < Number(valorMinimo)) {
    return false;
  }
  if (valorMaximo !== "" && compra.total > Number(valorMaximo)) {
    return false;
  }
  if (produto !== "" && !textoContem(nomesDosProdutos(compra), produto)) {
    return false;
  }
  return true;
}

export function filtrarCompras() {
  const todas = listarCompras();
  const resultado = [];
  for (let i = 0; i < todas.length; i++) {
    if (compraCombinaComFiltros(todas[i])) {
      resultado.push(todas[i]);
    }
  }
  return resultado;
}

function abrirDetalhesDaCompra(idCompra) {
  const compra = buscarCompraPorId(idCompra);
  idDaCompraAberta = compra.id;
  document.getElementById("titulo-compra").textContent = "Compra " + compra.id;
  document.getElementById("compra-cliente").textContent = "Cliente: " + compra.cliente.nome + " (" + compra.cliente.id + ", " + compra.cliente.email + ")";
  document.getElementById("compra-data").textContent = "Data: " + formatarDataHora(compra.dataHora);
  document.getElementById("compra-endereco").textContent = "Entrega: " + compra.endereco.endereco + ", " + compra.endereco.cidade + " - CEP " + compra.endereco.cep;
  document.getElementById("compra-pagamento").textContent = "Pagamento: " + nomeDaFormaDePagamento(compra.pagamento);
  const listaDeItens = document.getElementById("compra-itens");
  listaDeItens.textContent = "";
  for (let i = 0; i < compra.itens.length; i++) {
    const item = compra.itens[i];
    const linha = document.createElement("li");
    linha.textContent = item.quantidade + " x " + item.nome + " (" + formatarPreco(item.precoUnitario) + " cada)";
    listaDeItens.append(linha);
  }
  document.getElementById("compra-total").textContent = "Subtotal: " + formatarPreco(compra.subtotal) + " | Desconto: " + formatarPreco(compra.desconto) + " | Frete: " + formatarPreco(compra.frete) + " | Total: " + formatarPreco(compra.total);
  campoStatus.value = compra.status;
  campoStatus.disabled = compra.status === "Cancelado";
  document.getElementById("compra-mensagem").textContent = "";
  dialogoCompra.showModal();
}

function salvarStatusDaCompra() {
  const erro = alterarStatusDaCompra(idDaCompraAberta, campoStatus.value);
  const mensagem = document.getElementById("compra-mensagem");
  if (erro !== "") {
    mensagem.textContent = erro;
    return;
  }
  mensagem.textContent = "Status salvo.";
  campoStatus.disabled = campoStatus.value === "Cancelado";
  mostrarCompras();
  mostrarPainel();
}

function fecharDetalhesDaCompra() {
  dialogoCompra.close();
}

function criarLinhaDeCompra(compra) {
  const linha = document.createElement("tr");
  linha.append(
    criarCelulaDeTexto(compra.id),
    criarCelulaDeTexto(compra.cliente.nome),
    criarCelulaDeTexto(nomesDosProdutos(compra)),
    criarCelulaDeTexto(quantidadeDeItens(compra)),
    criarCelulaDeTexto(formatarPreco(compra.total)),
    criarCelulaDeTexto(formatarDataHora(compra.dataHora)),
    criarCelulaDeTexto(compra.status)
  );
  const botaoDetalhes = document.createElement("button");
  botaoDetalhes.type = "button";
  botaoDetalhes.className = "botao";
  botaoDetalhes.textContent = "Detalhes";
  botaoDetalhes.addEventListener("click", function () {
    abrirDetalhesDaCompra(compra.id);
  });
  const celulaDaAcao = document.createElement("td");
  celulaDaAcao.append(botaoDetalhes);
  linha.append(celulaDaAcao);
  return linha;
}

function mostrarCompras() {
  const compras = filtrarCompras();
  let soma = 0;
  corpoDasCompras.textContent = "";
  for (let i = 0; i < compras.length; i++) {
    corpoDasCompras.append(criarLinhaDeCompra(compras[i]));
    soma = soma + compras[i].total;
  }
  document.getElementById("quantidade-compras").textContent = compras.length;
  document.getElementById("soma-compras").textContent = formatarPreco(soma);
}

function limparFiltrosDeCompras() {
  formularioBuscaCompras.reset();
  mostrarCompras();
}

export function iniciarRelatorioDeCompras() {
  formularioBuscaCompras.addEventListener("input", mostrarCompras);
  formularioBuscaCompras.addEventListener("submit", impedirEnvioDoFormulario);
  document.getElementById("botao-limpar-filtros").addEventListener("click", limparFiltrosDeCompras);
  document.getElementById("botao-salvar-status").addEventListener("click", salvarStatusDaCompra);
  document.getElementById("botao-fechar-compra").addEventListener("click", fecharDetalhesDaCompra);
  mostrarCompras();
}
