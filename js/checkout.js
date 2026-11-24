const etapas = ["etapa-resumo", "etapa-endereco"];
const corpoDoResumo = document.getElementById("itens-resumo");
const formularioEndereco = document.getElementById("form-endereco");
const campoCep = document.getElementById("cep");
const campoEndereco = document.getElementById("endereco");
const campoCidade = document.getElementById("cidade");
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

function irParaEndereco() {
  mostrarEtapa("etapa-endereco");
}

function voltarParaResumo() {
  mostrarEtapa("etapa-resumo");
}

function confirmarEndereco(evento) {
  evento.preventDefault();
  const camposInvalidos = [];
  if (!exibirValidacao(campoCep, validarCep(campoCep.value))) {
    camposInvalidos.push(campoCep);
  }
  if (!exibirValidacao(campoEndereco, validarTextoMinimo(campoEndereco.value, 5, "Informe a rua e o número."))) {
    camposInvalidos.push(campoEndereco);
  }
  if (!exibirValidacao(campoCidade, validarTextoMinimo(campoCidade.value, 2, "Informe a cidade."))) {
    camposInvalidos.push(campoCidade);
  }
  if (focarPrimeiroInvalido(camposInvalidos)) {
    mostrarEtapa("etapa-pagamento");
  }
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
  document.getElementById("botao-ir-endereco").addEventListener("click", irParaEndereco);
  document.getElementById("botao-voltar-resumo").addEventListener("click", voltarParaResumo);
  formularioEndereco.addEventListener("submit", confirmarEndereco);
}

iniciarCheckout();
