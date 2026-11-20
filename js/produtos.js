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

function criarCartaoProduto(produto, caminhoRaiz) {
  const cartao = document.createElement("article");
  cartao.className = "cartao-produto";

  const imagem = document.createElement("img");
  imagem.src = caminhoRaiz + produto.imagem;
  imagem.alt = "Foto de " + produto.nome;

  const nome = document.createElement("h3");
  nome.textContent = produto.nome;

  const preco = document.createElement("p");
  preco.textContent = formatarPreco(produto.preco);

  cartao.append(imagem, nome, preco);
  return cartao;
}

function mostrarProdutos(lista, caminhoRaiz) {
  const grade = document.getElementById("lista-produtos");
  grade.textContent = "";
  for (let i = 0; i < lista.length; i++) {
    grade.append(criarCartaoProduto(lista[i], caminhoRaiz));
  }
}
