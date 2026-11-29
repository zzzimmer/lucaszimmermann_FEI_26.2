import { calcularForcaSenha } from "./util.js";

export function mostrarErro(campo, mensagem) {
  const paragrafoDeErro = document.getElementById("erro-" + campo.id);
  paragrafoDeErro.textContent = mensagem;
  campo.classList.add("campo-invalido");
}

function limparErro(campo) {
  const paragrafoDeErro = document.getElementById("erro-" + campo.id);
  paragrafoDeErro.textContent = "";
  campo.classList.remove("campo-invalido");
}

export function exibirValidacao(campo, mensagem) {
  if (mensagem === "") {
    limparErro(campo);
    return true;
  }
  mostrarErro(campo, mensagem);
  return false;
}

export function mostrarForcaSenha(paragrafo, senha) {
  const forca = calcularForcaSenha(senha);
  if (forca === "") {
    paragrafo.textContent = "";
  } else {
    paragrafo.textContent = "Força da senha: " + forca;
  }
}

export function focarPrimeiroInvalido(camposInvalidos) {
  if (camposInvalidos.length > 0) {
    camposInvalidos[0].focus();
    return false;
  }
  return true;
}

export function criarCelulaDeTexto(texto) {
  const celula = document.createElement("td");
  celula.textContent = texto;
  return celula;
}

export function impedirEnvioDoFormulario(evento) {
  evento.preventDefault();
}
