import { exigirAdmin } from "./auth.js";
import "./carrinho.js";
import { nomeDaFormaDePagamento } from "./compras.js";
import { compararClientes, filtrarClientes, iniciarRelatorioDeClientes, situacaoDoCliente } from "./relatorio-clientes.js";
import { filtrarCompras, iniciarRelatorioDeCompras, nomesDosProdutos, quantidadeDeItens } from "./relatorio-compras.js";
import { mostrarMensagens } from "./relatorio-mensagens.js";
import { mostrarPainel } from "./relatorio-painel.js";
import { formatarCpf, formatarDataHora } from "./util.js";

function escaparCampoCsv(valor) {
  const texto = String(valor);
  if (texto.includes(";") || texto.includes('"') || texto.includes("\n")) {
    return '"' + texto.replaceAll('"', '""') + '"';
  }
  return texto;
}

function baixarCsv(nomeDoArquivo, linhas) {
  let conteudo = "";
  for (let i = 0; i < linhas.length; i++) {
    const campos = [];
    for (let j = 0; j < linhas[i].length; j++) {
      campos.push(escaparCampoCsv(linhas[i][j]));
    }
    conteudo = conteudo + campos.join(";") + "\r\n";
  }
  const arquivo = new Blob(["\uFEFF" + conteudo], { type: "text/csv;charset=utf-8" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(arquivo);
  link.download = nomeDoArquivo;
  link.click();
  URL.revokeObjectURL(link.href);
}

function formatarNumeroCsv(valor) {
  return valor.toFixed(2).replace(".", ",");
}

function exportarClientes() {
  const clientes = filtrarClientes();
  clientes.sort(compararClientes);
  const linhas = [["ID", "Nome", "E-mail", "CPF", "Telefone", "Situação"]];
  for (let i = 0; i < clientes.length; i++) {
    const cliente = clientes[i];
    linhas.push([cliente.id, cliente.nome, cliente.email, formatarCpf(cliente.cpf), cliente.telefone, situacaoDoCliente(cliente)]);
  }
  baixarCsv("clientes.csv", linhas);
}

function exportarCompras() {
  const compras = filtrarCompras();
  const linhas = [["ID", "Cliente", "E-mail", "Produtos", "Quantidade", "Total (R$)", "Data", "Status", "Pagamento"]];
  for (let i = 0; i < compras.length; i++) {
    const compra = compras[i];
    linhas.push([compra.id, compra.cliente.nome, compra.cliente.email, nomesDosProdutos(compra), quantidadeDeItens(compra), formatarNumeroCsv(compra.total), formatarDataHora(compra.dataHora), compra.status, nomeDaFormaDePagamento(compra.pagamento)]);
  }
  baixarCsv("compras.csv", linhas);
}

function imprimirRelatorio() {
  window.print();
}

function preencherCabecalhoERodape(administrador) {
  document.getElementById("data-emissao").textContent = formatarDataHora(new Date().toISOString());
  document.getElementById("admin-responsavel").textContent = administrador.nome + " (" + administrador.email + ")";
}

function iniciarAreaAdministrativa() {
  const administrador = exigirAdmin();
  if (administrador === null) {
    return;
  }
  preencherCabecalhoERodape(administrador);
  document.getElementById("botao-imprimir").addEventListener("click", imprimirRelatorio);
  document.getElementById("botao-exportar-clientes").addEventListener("click", exportarClientes);
  document.getElementById("botao-exportar-compras").addEventListener("click", exportarCompras);
  mostrarPainel();
  iniciarRelatorioDeClientes();
  iniciarRelatorioDeCompras();
  mostrarMensagens();
}

iniciarAreaAdministrativa();
