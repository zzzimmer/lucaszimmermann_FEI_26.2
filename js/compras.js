function calcularSubtotal(itens) {
  let subtotal = 0;
  for (let i = 0; i < itens.length; i++) {
    const produto = buscarProdutoPorId(itens[i].idProduto);
    subtotal = subtotal + produto.preco * itens[i].quantidade;
  }
  return subtotal;
}

function listarCompras() {
  return lerDados(CHAVE_COMPRAS, []);
}

function gerarIdCompra() {
  const contadores = lerDados(CHAVE_CONTADORES, {});
  if (contadores.compras === undefined) {
    contadores.compras = 0;
  }
  contadores.compras = contadores.compras + 1;
  salvarDados(CHAVE_CONTADORES, contadores);
  return "CP" + String(contadores.compras).padStart(3, "0");
}

function verificarEstoque(itens) {
  for (let i = 0; i < itens.length; i++) {
    const produto = buscarProdutoPorId(itens[i].idProduto);
    if (produto === null) {
      return "Um dos produtos do carrinho não está mais disponível.";
    }
    if (itens[i].quantidade > estoqueAtual(produto)) {
      return "Estoque insuficiente para " + produto.nome + ": restam " + estoqueAtual(produto) + ". Ajuste o carrinho.";
    }
  }
  return "";
}

function registrarCompra(usuario, endereco, pagamento) {
  const itens = lerItensDoCarrinho(usuario.id);
  const itensDaCompra = [];
  for (let i = 0; i < itens.length; i++) {
    const produto = buscarProdutoPorId(itens[i].idProduto);
    itensDaCompra.push({
      idProduto: produto.id,
      nome: produto.nome,
      precoUnitario: produto.preco,
      quantidade: itens[i].quantidade
    });
  }
  const subtotal = calcularSubtotal(itens);
  const desconto = 0;
  const frete = 0;
  const compra = {
    id: gerarIdCompra(),
    cliente: { id: usuario.id, nome: usuario.nome, email: usuario.email },
    itens: itensDaCompra,
    subtotal: subtotal,
    desconto: desconto,
    frete: frete,
    total: subtotal - desconto + frete,
    pagamento: pagamento,
    endereco: endereco,
    dataHora: new Date().toISOString(),
    status: "Pago"
  };
  const compras = listarCompras();
  compras.push(compra);
  if (!salvarDados(CHAVE_COMPRAS, compras)) {
    return null;
  }
  darBaixaNoEstoque(itens);
  salvarItensDoCarrinho(usuario.id, []);
  return compra;
}

function nomeDaFormaDePagamento(pagamento) {
  if (pagamento.forma === "cartao") {
    return "Cartão de crédito terminado em " + pagamento.ultimosDigitos;
  }
  if (pagamento.forma === "boleto") {
    return "Boleto";
  }
  return "Pix";
}

function buscarCompraPorId(idCompra) {
  const compras = listarCompras();
  for (let i = 0; i < compras.length; i++) {
    if (compras[i].id === idCompra) {
      return compras[i];
    }
  }
  return null;
}

function alterarStatusDaCompra(idCompra, novoStatus) {
  const compras = listarCompras();
  for (let i = 0; i < compras.length; i++) {
    if (compras[i].id === idCompra) {
      if (compras[i].status === "Cancelado") {
        return "Uma compra cancelada não pode mudar de status.";
      }
      if (novoStatus === "Cancelado") {
        devolverAoEstoque(compras[i].itens);
      }
      compras[i].status = novoStatus;
    }
  }
  salvarDados(CHAVE_COMPRAS, compras);
  return "";
}
