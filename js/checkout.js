const etapas = ["etapa-resumo"];
const corpoDoResumo = document.getElementById("itens-resumo");
let usuarioLogado = null;

function mostrarEtapa(idEtapa) {
  for (let i = 0; i < etapas.length; i++) {
    document.getElementById(etapas[i]).hidden = etapas[i] !== idEtapa;
  }
}

function criarCelulaDoResumo(texto) {
  const celula = document.createElement("td");
  celula.textContent = texto;
  return celula;
}

function mostrarResumo() {
  const itens = lerItensDoCarrinho(usuarioLogado.id);
  corpoDoResumo.textContent = "";
  for (let i = 0; i < itens.length; i++) {
    const produto = buscarProdutoPorId(itens[i].idProduto);
    const linha = document.createElement("tr");
    linha.append(
      criarCelulaDoResumo(produto.nome),
      criarCelulaDoResumo(itens[i].quantidade),
      criarCelulaDoResumo(formatarPreco(produto.preco)),
      criarCelulaDoResumo(formatarPreco(produto.preco * itens[i].quantidade))
    );
    corpoDoResumo.append(linha);
  }
  const subtotal = calcularSubtotal(itens);
  document.getElementById("resumo-subtotal").textContent = formatarPreco(subtotal);
  document.getElementById("resumo-total").textContent = formatarPreco(subtotal);
}

function iniciarCheckout() {
  usuarioLogado = exigirLogin();
  if (usuarioLogado === null) {
    return;
  }
  if (lerItensDoCarrinho(usuarioLogado.id).length === 0) {
    window.location.href = "carrinho.html";
    return;
  }
  mostrarResumo();
}

iniciarCheckout();
