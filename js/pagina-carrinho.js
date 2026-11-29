import { exigirLogin } from "./auth.js";
import { alterarQuantidade, idDoCarrinhoAtual, lerItensDoCarrinho, removerDoCarrinho } from "./carrinho.js";
import { buscarProdutoPorId, estoqueAtual, formatarPreco } from "./produtos.js";

const corpoDaTabela = document.getElementById("itens-carrinho");
const textoTotal = document.getElementById("total-carrinho");
const avisoCarrinhoVazio = document.getElementById("carrinho-vazio");
const botaoFinalizar = document.getElementById("botao-finalizar");

function criarCelula(conteudo) {
  const celula = document.createElement("td");
  celula.append(conteudo);
  return celula;
}

function criarBotao(texto, classe, funcaoAoClicar) {
  const botao = document.createElement("button");
  botao.type = "button";
  botao.className = classe;
  botao.textContent = texto;
  botao.addEventListener("click", funcaoAoClicar);
  return botao;
}

function criarLinhaDoItem(item, produto) {
  const botaoMenos = criarBotao("−", "botao-quantidade", function () {
    alterarQuantidade(produto.id, -1);
    mostrarCarrinho();
  });
  botaoMenos.disabled = item.quantidade <= 1;

  const botaoMais = criarBotao("+", "botao-quantidade", function () {
    alterarQuantidade(produto.id, 1);
    mostrarCarrinho();
  });
  botaoMais.disabled = item.quantidade >= estoqueAtual(produto);

  const botaoRemover = criarBotao("Remover", "botao-remover", function () {
    removerDoCarrinho(produto.id);
    mostrarCarrinho();
  });

  const celulaQuantidade = document.createElement("td");
  celulaQuantidade.append(botaoMenos, " " + item.quantidade + " ", botaoMais);

  const linha = document.createElement("tr");
  linha.append(
    criarCelula(produto.nome),
    celulaQuantidade,
    criarCelula(formatarPreco(produto.preco)),
    criarCelula(formatarPreco(produto.preco * item.quantidade)),
    criarCelula(botaoRemover)
  );
  return linha;
}

function mostrarCarrinho() {
  const itens = lerItensDoCarrinho(idDoCarrinhoAtual());
  corpoDaTabela.textContent = "";
  let total = 0;
  for (let i = 0; i < itens.length; i++) {
    const produto = buscarProdutoPorId(itens[i].idProduto);
    if (produto !== null) {
      corpoDaTabela.append(criarLinhaDoItem(itens[i], produto));
      total = total + produto.preco * itens[i].quantidade;
    }
  }
  textoTotal.textContent = formatarPreco(total);
  avisoCarrinhoVazio.hidden = itens.length > 0;
  botaoFinalizar.disabled = itens.length === 0;
}

function irParaCheckout() {
  if (exigirLogin() !== null) {
    window.location.href = "checkout.html";
  }
}

botaoFinalizar.addEventListener("click", irParaCheckout);
mostrarCarrinho();
