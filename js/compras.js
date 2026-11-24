function calcularSubtotal(itens) {
  let subtotal = 0;
  for (let i = 0; i < itens.length; i++) {
    const produto = buscarProdutoPorId(itens[i].idProduto);
    subtotal = subtotal + produto.preco * itens[i].quantidade;
  }
  return subtotal;
}
