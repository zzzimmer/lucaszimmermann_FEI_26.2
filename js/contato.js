import "./carrinho.js";
import { salvarMensagem } from "./mensagens.js";
import { exibirValidacao, focarPrimeiroInvalido } from "./ui.js";
import { validarFormatoEmail, validarTextoMinimo } from "./util.js";

const formularioContato = document.getElementById("form-contato");
const campoNome = document.getElementById("nome");
const campoEmail = document.getElementById("email");
const campoMensagem = document.getElementById("mensagem");
const paragrafoResultado = document.getElementById("mensagem-resultado");

function validarCampoNome() {
  return exibirValidacao(campoNome, validarTextoMinimo(campoNome.value, 3, "Informe seu nome com pelo menos 3 letras."));
}

function validarCampoEmail() {
  return exibirValidacao(campoEmail, validarFormatoEmail(campoEmail.value));
}

function validarCampoMensagem() {
  return exibirValidacao(campoMensagem, validarTextoMinimo(campoMensagem.value, 10, "Escreva uma mensagem com pelo menos 10 caracteres."));
}

function enviarMensagem(evento) {
  evento.preventDefault();
  paragrafoResultado.textContent = "";
  const camposInvalidos = [];
  if (!validarCampoNome()) {
    camposInvalidos.push(campoNome);
  }
  if (!validarCampoEmail()) {
    camposInvalidos.push(campoEmail);
  }
  if (!validarCampoMensagem()) {
    camposInvalidos.push(campoMensagem);
  }
  if (!focarPrimeiroInvalido(camposInvalidos)) {
    return;
  }
  const salvou = salvarMensagem(campoNome.value.trim(), campoEmail.value.trim(), campoMensagem.value.trim());
  if (!salvou) {
    paragrafoResultado.textContent = "Não foi possível enviar. Tente novamente.";
    return;
  }
  formularioContato.reset();
  paragrafoResultado.textContent = "Mensagem enviada! Responderemos em breve.";
}

campoNome.addEventListener("input", validarCampoNome);
campoEmail.addEventListener("input", validarCampoEmail);
campoMensagem.addEventListener("input", validarCampoMensagem);
formularioContato.addEventListener("submit", enviarMensagem);
