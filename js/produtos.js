function buscarProdutoPorId(id) {
  for (let i = 0; i < PRODUTOS.length; i++) {
    if (PRODUTOS[i].id === id) {
      return PRODUTOS[i];
    }
  }
  return null;
}

function formatarPreco(valor) {
  return "R$ " + valor.toFixed(2).replace(".", ",");
}
