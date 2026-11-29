import { iniciarSessao } from "./auth.js";
import { mesclarCarrinhoDoVisitante } from "./carrinho.js";
import { buscarClientePorEmail } from "./clientes.js";
import { CHAVE_BLOQUEIO_LOGIN, lerDados, removerDados, salvarDados } from "./storage.js";
import { exibirValidacao, focarPrimeiroInvalido } from "./ui.js";
import { gerarHashSenha, validarFormatoEmail } from "./util.js";

const formularioLogin = document.getElementById("form-login");
const campoEmail = document.getElementById("email");
const campoSenha = document.getElementById("senha");
const paragrafoResultado = document.getElementById("mensagem-resultado");
const parametrosDaUrl = new URLSearchParams(window.location.search);

function mostrarAviso() {
  const aviso = parametrosDaUrl.get("aviso");
  if (aviso === "expirada") {
    paragrafoResultado.textContent = "Sua sessão expirou por inatividade. Entre novamente.";
  } else if (aviso === "login") {
    paragrafoResultado.textContent = "Faça login para acessar essa página.";
  } else if (aviso === "admin") {
    paragrafoResultado.textContent = "Essa página é só para o administrador.";
  }
}

function destinoAposLogin(usuario) {
  const retorno = parametrosDaUrl.get("retorno");
  if (retorno === null || retorno.includes(":") || retorno.startsWith("//")) {
    if (usuario.perfil === "administrador") {
      return "../admin.html";
    }
    return "perfil.html";
  }
  return retorno;
}

function validarCampoEmail() {
  return exibirValidacao(campoEmail, validarFormatoEmail(campoEmail.value));
}

function validarCampoSenha() {
  let mensagem = "";
  if (campoSenha.value === "") {
    mensagem = "Informe a senha.";
  }
  return exibirValidacao(campoSenha, mensagem);
}

function validarFormularioLogin() {
  const camposInvalidos = [];
  if (!validarCampoEmail()) {
    camposInvalidos.push(campoEmail);
  }
  if (!validarCampoSenha()) {
    camposInvalidos.push(campoSenha);
  }
  return focarPrimeiroInvalido(camposInvalidos);
}

function segundosDeBloqueio() {
  const bloqueio = lerDados(CHAVE_BLOQUEIO_LOGIN, { tentativas: 0, bloqueadoAte: 0 });
  return Math.ceil((bloqueio.bloqueadoAte - Date.now()) / 1000);
}

function atualizarContagem() {
  const segundos = segundosDeBloqueio();
  if (segundos > 0) {
    paragrafoResultado.textContent = "Muitas tentativas. Tente novamente em " + segundos + " segundos.";
    setTimeout(atualizarContagem, 1000);
  } else {
    paragrafoResultado.textContent = "";
  }
}

function registrarFalha() {
  const bloqueio = lerDados(CHAVE_BLOQUEIO_LOGIN, { tentativas: 0, bloqueadoAte: 0 });
  bloqueio.tentativas = bloqueio.tentativas + 1;
  if (bloqueio.tentativas >= 3) {
    bloqueio.tentativas = 0;
    bloqueio.bloqueadoAte = Date.now() + 60000;
  }
  salvarDados(CHAVE_BLOQUEIO_LOGIN, bloqueio);
  if (segundosDeBloqueio() > 0) {
    atualizarContagem();
  } else {
    paragrafoResultado.textContent = "E-mail ou senha inválidos.";
  }
}

async function entrar(evento) {
  evento.preventDefault();

  if (segundosDeBloqueio() > 0 || !validarFormularioLogin()) {
    return;
  }
  paragrafoResultado.textContent = "";

  const cliente = buscarClientePorEmail(campoEmail.value);
  if (cliente === null) {
    registrarFalha();
    return;
  }

  const hashDigitado = await gerarHashSenha(campoSenha.value, cliente.salt);
  if (hashDigitado !== cliente.hashSenha) {
    registrarFalha();
    return;
  }

  if (cliente.bloqueado === true) {
    paragrafoResultado.textContent = "Esta conta está bloqueada. Fale com a loja.";
    return;
  }

  removerDados(CHAVE_BLOQUEIO_LOGIN);
  iniciarSessao(cliente);
  mesclarCarrinhoDoVisitante(cliente.id);
  window.location.href = destinoAposLogin(cliente);
}

campoEmail.addEventListener("input", validarCampoEmail);
campoSenha.addEventListener("input", validarCampoSenha);
formularioLogin.addEventListener("submit", entrar);
atualizarContagem();
mostrarAviso();
