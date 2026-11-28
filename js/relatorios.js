function listarComprasValidas() {
  const todas = listarCompras();
  const validas = [];
  for (let i = 0; i < todas.length; i++) {
    if (todas[i].status !== "Cancelado") {
      validas.push(todas[i]);
    }
  }
  return validas;
}

function compararQuantidadeVendida(produtoA, produtoB) {
  return produtoB.quantidade - produtoA.quantidade;
}

function mostrarMaisVendidos(compras) {
  const vendidos = [];
  for (let i = 0; i < compras.length; i++) {
    for (let j = 0; j < compras[i].itens.length; j++) {
      const item = compras[i].itens[j];
      let registro = buscarItem(vendidos, item.idProduto);
      if (registro === null) {
        registro = { idProduto: item.idProduto, nome: item.nome, quantidade: 0 };
        vendidos.push(registro);
      }
      registro.quantidade = registro.quantidade + item.quantidade;
    }
  }
  vendidos.sort(compararQuantidadeVendida);
  const lista = document.getElementById("mais-vendidos");
  lista.textContent = "";
  for (let i = 0; i < vendidos.length && i < 5; i++) {
    const linha = document.createElement("li");
    linha.textContent = vendidos[i].nome + " (" + vendidos[i].quantidade + " unidades)";
    lista.append(linha);
  }
}

function mostrarGraficoDeVendas(compras) {
  const vendasPorDia = {};
  for (let i = 0; i < compras.length; i++) {
    const dia = dataLocalDaCompra(compras[i]);
    if (vendasPorDia[dia] === undefined) {
      vendasPorDia[dia] = 0;
    }
    vendasPorDia[dia] = vendasPorDia[dia] + compras[i].total;
  }
  const dias = Object.keys(vendasPorDia).sort();
  let maiorValor = 0;
  for (let i = 0; i < dias.length; i++) {
    if (vendasPorDia[dias[i]] > maiorValor) {
      maiorValor = vendasPorDia[dias[i]];
    }
  }
  const grafico = document.getElementById("grafico-vendas");
  grafico.textContent = "";
  for (let i = 0; i < dias.length; i++) {
    const valor = vendasPorDia[dias[i]];
    const partes = dias[i].split("-");
    const rotulo = document.createElement("span");
    rotulo.className = "grafico-rotulo";
    rotulo.textContent = partes[2] + "/" + partes[1];
    const barra = document.createElement("span");
    barra.className = "grafico-barra";
    barra.style.width = (valor / maiorValor) * 100 + "%";
    const textoDoValor = document.createElement("span");
    textoDoValor.textContent = formatarPreco(valor);
    const linha = document.createElement("div");
    linha.className = "grafico-linha";
    linha.append(rotulo, barra, textoDoValor);
    grafico.append(linha);
  }
}

function mostrarPainel() {
  const compras = listarComprasValidas();
  let faturamento = 0;
  for (let i = 0; i < compras.length; i++) {
    faturamento = faturamento + compras[i].total;
  }
  let ticketMedio = 0;
  if (compras.length > 0) {
    ticketMedio = faturamento / compras.length;
  }
  document.getElementById("indicador-clientes").textContent = listarSomenteClientes().length;
  document.getElementById("indicador-compras").textContent = compras.length;
  document.getElementById("indicador-faturamento").textContent = formatarPreco(faturamento);
  document.getElementById("indicador-ticket").textContent = formatarPreco(ticketMedio);
  mostrarMaisVendidos(compras);
  mostrarGraficoDeVendas(compras);
}

function iniciarAreaAdministrativa() {
  const administrador = exigirAdmin();
  if (administrador === null) {
    return;
  }
  mostrarPainel();
  iniciarRelatorioDeClientes();
  iniciarRelatorioDeCompras();
  mostrarMensagens();
}

iniciarAreaAdministrativa();
