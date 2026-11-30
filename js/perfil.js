import { buscarUsuarioLogado, encerrarSessao, exigirLogin } from "./auth.js";
import "./carrinho.js";
import { atualizarCliente, cpfJaCadastrado, emailJaCadastrado, excluirCliente } from "./clientes.js";
import { listarCompras, nomeDaFormaDePagamento } from "./compras.js";
import { formatarPreco } from "./produtos.js";
import { exibirValidacao, focarPrimeiroInvalido, mostrarErro, mostrarForcaSenha } from "./ui.js";
import { formatarCpf, formatarDataHora, gerarHashSenha, gerarSalt, somenteDigitos, validarConfirmacaoSenha, validarCpf, validarFormatoEmail, validarNome, validarSenha, validarTelefone } from "./util.js";

const formularioPerfil = document.getElementById("form-perfil");
const campoId = document.getElementById("id");
const campoNome = document.getElementById("nome");
const campoEmail = document.getElementById("email");
const campoTelefone = document.getElementById("telefone");
const campoCpf = document.getElementById("cpf");
const campoSenhaAtual = document.getElementById("senha-atual");
const campoSenha = document.getElementById("senha");
const campoConfirmacao = document.getElementById("senha2");
const paragrafoForcaSenha = document.getElementById("forca-senha");
const paragrafoResultado = document.getElementById("mensagem-resultado");
const botaoExcluir = document.getElementById("botao-excluir");
const dialogoExcluir = document.getElementById("dialogo-excluir");
const botaoCancelarExclusao = document.getElementById("botao-cancelar-exclusao");
const botaoConfirmarExclusao = document.getElementById("botao-confirmar-exclusao");

function preencherFormulario(cliente) {
  campoId.value = cliente.id;
  campoNome.value = cliente.nome;
  campoEmail.value = cliente.email;
  campoTelefone.value = cliente.telefone;
  campoCpf.value = formatarCpf(cliente.cpf);
}

function validarCampoNome() {
  return exibirValidacao(campoNome, validarNome(campoNome.value));
}

function validarCampoEmail() {
  let mensagem = validarFormatoEmail(campoEmail.value);
  if (mensagem === "" && emailJaCadastrado(campoEmail.value, campoId.value)) {
    mensagem = "Este e-mail já está cadastrado.";
  }
  return exibirValidacao(campoEmail, mensagem);
}

function validarCampoTelefone() {
  return exibirValidacao(campoTelefone, validarTelefone(campoTelefone.value));
}

function validarCampoCpf() {
  let mensagem = validarCpf(campoCpf.value);
  if (mensagem === "" && cpfJaCadastrado(campoCpf.value, campoId.value)) {
    mensagem = "Este CPF já está cadastrado.";
  }
  return exibirValidacao(campoCpf, mensagem);
}

function querTrocarSenha() {
  return campoSenha.value !== "" || campoConfirmacao.value !== "";
}

function validarCampoSenhaAtual() {
  let mensagem = "";
  if (querTrocarSenha() && campoSenhaAtual.value === "") {
    mensagem = "Informe a senha atual para trocar a senha.";
  }
  return exibirValidacao(campoSenhaAtual, mensagem);
}

function validarCampoSenha() {
  let mensagem = "";
  if (querTrocarSenha()) {
    mensagem = validarSenha(campoSenha.value);
  }
  return exibirValidacao(campoSenha, mensagem);
}

function validarCampoConfirmacao() {
  let mensagem = "";
  if (querTrocarSenha()) {
    mensagem = validarConfirmacaoSenha(campoSenha.value, campoConfirmacao.value);
  }
  return exibirValidacao(campoConfirmacao, mensagem);
}

function validarFormularioPerfil() {
  const camposInvalidos = [];
  if (!validarCampoNome()) {
    camposInvalidos.push(campoNome);
  }
  if (!validarCampoEmail()) {
    camposInvalidos.push(campoEmail);
  }
  if (!validarCampoTelefone()) {
    camposInvalidos.push(campoTelefone);
  }
  if (!validarCampoCpf()) {
    camposInvalidos.push(campoCpf);
  }
  if (!validarCampoSenhaAtual()) {
    camposInvalidos.push(campoSenhaAtual);
  }
  if (!validarCampoSenha()) {
    camposInvalidos.push(campoSenha);
  }
  if (!validarCampoConfirmacao()) {
    camposInvalidos.push(campoConfirmacao);
  }
  return focarPrimeiroInvalido(camposInvalidos);
}

function aplicarMascaraCpf() {
  campoCpf.value = formatarCpf(campoCpf.value);
}

function atualizarForcaSenha() {
  mostrarForcaSenha(paragrafoForcaSenha, campoSenha.value);
}

async function salvarPerfil(evento) {
  evento.preventDefault();
  paragrafoResultado.textContent = "";

  if (!validarFormularioPerfil()) {
    return;
  }

  const cliente = buscarUsuarioLogado();
  const novoNome = campoNome.value.trim();
  const novoEmail = campoEmail.value.trim().toLowerCase();
  const novoTelefone = campoTelefone.value.trim();
  const novoCpf = somenteDigitos(campoCpf.value);
  const trocarSenha = querTrocarSenha();

  let houveAlteracao = false;
  if (novoNome !== cliente.nome) {
    houveAlteracao = true;
  }
  if (novoEmail !== cliente.email) {
    houveAlteracao = true;
  }
  if (novoTelefone !== cliente.telefone) {
    houveAlteracao = true;
  }
  if (novoCpf !== cliente.cpf) {
    houveAlteracao = true;
  }
  if (trocarSenha) {
    houveAlteracao = true;
  }

  if (!houveAlteracao) {
    paragrafoResultado.textContent = "Nenhuma alteração para salvar.";
    return;
  }

  if (trocarSenha) {
    const hashSenhaAtual = await gerarHashSenha(campoSenhaAtual.value, cliente.salt);
    if (hashSenhaAtual !== cliente.hashSenha) {
      mostrarErro(campoSenhaAtual, "Senha atual incorreta.");
      campoSenhaAtual.focus();
      return;
    }
    cliente.salt = gerarSalt();
    cliente.hashSenha = await gerarHashSenha(campoSenha.value, cliente.salt);
  }

  cliente.nome = novoNome;
  cliente.email = novoEmail;
  cliente.telefone = novoTelefone;
  cliente.cpf = novoCpf;

  if (!atualizarCliente(cliente)) {
    paragrafoResultado.textContent = "Não foi possível salvar. Tente novamente.";
    return;
  }

  campoSenhaAtual.value = "";
  campoSenha.value = "";
  campoConfirmacao.value = "";
  paragrafoForcaSenha.textContent = "";
  paragrafoResultado.textContent = "Dados atualizados com sucesso.";
}

function abrirDialogoExclusao() {
  dialogoExcluir.showModal();
}

function fecharDialogoExclusao() {
  dialogoExcluir.close();
}

function confirmarExclusao() {
  excluirCliente(campoId.value);
  encerrarSessao();
  window.location.href = "../index.html";
}

function criarParagrafo(texto) {
  const paragrafo = document.createElement("p");
  paragrafo.textContent = texto;
  return paragrafo;
}

function criarPedido(compra) {
  const resumo = document.createElement("summary");
  resumo.textContent = compra.id + " — " + formatarDataHora(compra.dataHora) + " — " + formatarPreco(compra.total) + " — " + compra.status;

  const listaDeItens = document.createElement("ul");
  for (let i = 0; i < compra.itens.length; i++) {
    const item = compra.itens[i];
    const linha = document.createElement("li");
    linha.textContent = item.quantidade + " x " + item.nome + " (" + formatarPreco(item.precoUnitario) + " cada)";
    listaDeItens.append(linha);
  }

  let textoDoDesconto = formatarPreco(compra.desconto);
  if (compra.cupom) {
    textoDoDesconto = textoDoDesconto + " (cupom " + compra.cupom + ")";
  }

  const pedido = document.createElement("details");
  pedido.className = "pedido";
  pedido.append(
    resumo,
    listaDeItens,
    criarParagrafo("Subtotal: " + formatarPreco(compra.subtotal) + " | Desconto: " + textoDoDesconto + " | Frete: " + formatarPreco(compra.frete)),
    criarParagrafo("Pagamento: " + nomeDaFormaDePagamento(compra.pagamento)),
    criarParagrafo("Entrega: " + compra.endereco.endereco + ", " + compra.endereco.cidade + " - CEP " + compra.endereco.cep)
  );
  return pedido;
}

function mostrarMeusPedidos(idCliente) {
  const lista = document.getElementById("lista-pedidos");
  const compras = listarCompras();
  let quantidade = 0;
  lista.textContent = "";
  for (let i = compras.length - 1; i >= 0; i--) {
    if (compras[i].cliente.id === idCliente) {
      lista.append(criarPedido(compras[i]));
      quantidade = quantidade + 1;
    }
  }
  document.getElementById("sem-pedidos").hidden = quantidade > 0;
}

function iniciarPaginaPerfil() {
  const cliente = exigirLogin();
  if (cliente === null) {
    return;
  }
  preencherFormulario(cliente);
  mostrarMeusPedidos(cliente.id);

  campoNome.addEventListener("input", validarCampoNome);
  campoEmail.addEventListener("input", validarCampoEmail);
  campoTelefone.addEventListener("input", validarCampoTelefone);
  campoCpf.addEventListener("input", aplicarMascaraCpf);
  campoCpf.addEventListener("input", validarCampoCpf);
  campoSenhaAtual.addEventListener("input", validarCampoSenhaAtual);
  campoSenha.addEventListener("input", atualizarForcaSenha);
  campoSenha.addEventListener("input", validarCampoSenha);
  campoConfirmacao.addEventListener("input", validarCampoConfirmacao);
  formularioPerfil.addEventListener("submit", salvarPerfil);
  botaoExcluir.addEventListener("click", abrirDialogoExclusao);
  botaoCancelarExclusao.addEventListener("click", fecharDialogoExclusao);
  botaoConfirmarExclusao.addEventListener("click", confirmarExclusao);
}

iniciarPaginaPerfil();
