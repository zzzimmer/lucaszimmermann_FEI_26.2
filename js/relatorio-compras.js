const formularioBuscaCompras = document.getElementById("form-busca-compras");
const corpoDasCompras = document.getElementById("corpo-compras");

function valorDoCampo(id) {
  return document.getElementById(id).value.trim();
}

function dataLocalDaCompra(compra) {
  const data = new Date(compra.dataHora);
  const mes = String(data.getMonth() + 1).padStart(2, "0");
  const dia = String(data.getDate()).padStart(2, "0");
  return data.getFullYear() + "-" + mes + "-" + dia;
}

function formatarDataHora(textoDaData) {
  return new Date(textoDaData).toLocaleString("pt-BR");
}

function nomesDosProdutos(compra) {
  const nomes = [];
  for (let i = 0; i < compra.itens.length; i++) {
    nomes.push(compra.itens[i].nome);
  }
  return nomes.join(", ");
}

function quantidadeDeItens(compra) {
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
  const dataDaCompra = dataLocalDaCompra(compra);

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

function filtrarCompras() {
  const todas = listarCompras();
  const resultado = [];
  for (let i = 0; i < todas.length; i++) {
    if (compraCombinaComFiltros(todas[i])) {
      resultado.push(todas[i]);
    }
  }
  return resultado;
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

function iniciarRelatorioDeCompras() {
  formularioBuscaCompras.addEventListener("input", mostrarCompras);
  formularioBuscaCompras.addEventListener("submit", impedirEnvioDoFormulario);
  document.getElementById("botao-limpar-filtros").addEventListener("click", limparFiltrosDeCompras);
  mostrarCompras();
}
