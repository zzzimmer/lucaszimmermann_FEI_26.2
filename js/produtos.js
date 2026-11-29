let produtoAberto = null;

function buscarProdutoPorId(id) {
  for (let i = 0; i < PRODUTOS.length; i++) {
    if (PRODUTOS[i].id === id) {
      return PRODUTOS[i];
    }
  }
  return null;
}

function estoqueAtual(produto) {
  const estoques = lerDados(CHAVE_ESTOQUE, {});
  if (estoques[produto.id] === undefined) {
    return produto.estoque;
  }
  return estoques[produto.id];
}

function darBaixaNoEstoque(itens) {
  const estoques = lerDados(CHAVE_ESTOQUE, {});
  for (let i = 0; i < itens.length; i++) {
    const produto = buscarProdutoPorId(itens[i].idProduto);
    estoques[produto.id] = estoqueAtual(produto) - itens[i].quantidade;
  }
  return salvarDados(CHAVE_ESTOQUE, estoques);
}

function devolverAoEstoque(itens) {
  const estoques = lerDados(CHAVE_ESTOQUE, {});
  for (let i = 0; i < itens.length; i++) {
    const produto = buscarProdutoPorId(itens[i].idProduto);
    if (produto !== null) {
      estoques[produto.id] = estoqueAtual(produto) + itens[i].quantidade;
    }
  }
  return salvarDados(CHAVE_ESTOQUE, estoques);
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

  const botao = document.createElement("button");
  botao.type = "button";
  botao.className = "botao";
  botao.textContent = "Ver detalhes";
  botao.addEventListener("click", function () {
    abrirDetalhes(produto, caminhoRaiz);
  });

  cartao.append(imagem, nome, preco, botao);
  return cartao;
}

function mostrarProdutos(lista, caminhoRaiz) {
  const grade = document.getElementById("lista-produtos");
  grade.textContent = "";
  for (let i = 0; i < lista.length; i++) {
    grade.append(criarCartaoProduto(lista[i], caminhoRaiz));
  }
}

function abrirDetalhes(produto, caminhoRaiz) {
  produtoAberto = produto;
  const imagem = document.getElementById("detalhe-imagem");
  imagem.src = caminhoRaiz + produto.imagem;
  imagem.alt = "Foto de " + produto.nome;
  document.getElementById("detalhe-nome").textContent = produto.nome;
  document.getElementById("detalhe-descricao").textContent = produto.descricao;
  document.getElementById("detalhe-preco").textContent = formatarPreco(produto.preco);
  atualizarEstoqueDoDetalhe();
  document.getElementById("detalhe-mensagem").textContent = "";
  document.getElementById("dialogo-produto").showModal();
}

function atualizarEstoqueDoDetalhe() {
  const noCarrinho = quantidadeNoCarrinho(produtoAberto.id);
  const disponivel = estoqueAtual(produtoAberto) - noCarrinho;
  let texto = "Estoque disponível: " + disponivel;
  if (noCarrinho > 0) {
    texto = texto + " (você já tem " + noCarrinho + " no carrinho)";
  }
  document.getElementById("detalhe-estoque").textContent = texto;
  const campoQuantidade = document.getElementById("detalhe-quantidade");
  campoQuantidade.value = 1;
  campoQuantidade.max = disponivel;
  document.getElementById("botao-adicionar-detalhe").disabled = disponivel < 1;
}

function fecharDetalhes() {
  document.getElementById("dialogo-produto").close();
}

function adicionarProdutoAberto() {
  const quantidade = Number(document.getElementById("detalhe-quantidade").value);
  const mensagem = document.getElementById("detalhe-mensagem");
  if (!Number.isInteger(quantidade) || quantidade < 1) {
    mensagem.textContent = "Informe uma quantidade válida.";
    return;
  }
  const erro = adicionarAoCarrinho(produtoAberto.id, quantidade);
  if (erro === "") {
    mensagem.textContent = "Produto adicionado ao carrinho.";
    atualizarEstoqueDoDetalhe();
  } else {
    mensagem.textContent = erro;
  }
}

function ligarBotoesDoDetalhe() {
  document.getElementById("botao-fechar-detalhe").addEventListener("click", fecharDetalhes);
  document.getElementById("botao-adicionar-detalhe").addEventListener("click", adicionarProdutoAberto);
}
