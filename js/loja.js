const campoCategoria = document.getElementById("categoria");

function filtrarProdutos() {
  const resultado = [];
  for (let i = 0; i < PRODUTOS.length; i++) {
    const produto = PRODUTOS[i];
    if (campoCategoria.value === "" || produto.categoria === campoCategoria.value) {
      resultado.push(produto);
    }
  }
  return resultado;
}

function atualizarLista() {
  mostrarProdutos(filtrarProdutos(), "../");
}

const categoriaDaUrl = new URLSearchParams(window.location.search).get("categoria");
if (categoriaDaUrl !== null) {
  campoCategoria.value = categoriaDaUrl;
}

campoCategoria.addEventListener("change", atualizarLista);
atualizarLista();
