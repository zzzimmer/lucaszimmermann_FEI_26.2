function ehDigito(caractere) {
  return caractere >= "0" && caractere <= "9";
}

function ehLetraMinuscula(caractere) {
  return caractere >= "a" && caractere <= "z";
}

function ehLetraMaiuscula(caractere) {
  return caractere >= "A" && caractere <= "Z";
}

export function somenteDigitos(texto) {
  let resultado = "";
  for (let i = 0; i < texto.length; i++) {
    if (ehDigito(texto[i])) {
      resultado = resultado + texto[i];
    }
  }
  return resultado;
}

export function validarNome(nome) {
  const texto = nome.trim();
  if (texto.length < 3) {
    return "O nome deve ter pelo menos 3 caracteres.";
  }
  const partes = texto.split(" ");
  let quantidadeDePalavras = 0;
  for (let i = 0; i < partes.length; i++) {
    if (partes[i] !== "") {
      quantidadeDePalavras = quantidadeDePalavras + 1;
    }
  }
  if (quantidadeDePalavras < 2) {
    return "Informe nome e sobrenome.";
  }
  return "";
}

export function validarFormatoEmail(email) {
  const texto = email.trim();
  if (texto === "") {
    return "Informe o e-mail.";
  }
  const formatoDeEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!formatoDeEmail.test(texto)) {
    return "Informe um e-mail válido, como maria@exemplo.com.";
  }
  return "";
}

export function validarTelefone(telefone) {
  const texto = telefone.trim();
  if (texto === "") {
    return "Informe o telefone.";
  }
  for (let i = 0; i < texto.length; i++) {
    if (!ehDigito(texto[i])) {
      return "O telefone deve ter somente números.";
    }
  }
  if (texto.length !== 11) {
    return "O telefone deve ter 11 números: DDD + celular.";
  }
  return "";
}

export function validarSenha(senha) {
  if (senha === "") {
    return "Informe a senha.";
  }
  if (senha.length < 8) {
    return "A senha deve ter pelo menos 8 caracteres.";
  }
  let temLetra = false;
  let temNumero = false;
  for (let i = 0; i < senha.length; i++) {
    if (ehLetraMinuscula(senha[i]) || ehLetraMaiuscula(senha[i])) {
      temLetra = true;
    }
    if (ehDigito(senha[i])) {
      temNumero = true;
    }
  }
  if (!temLetra || !temNumero) {
    return "A senha deve ter letras e números.";
  }
  return "";
}

export function validarConfirmacaoSenha(senha, confirmacao) {
  if (confirmacao === "") {
    return "Repita a senha.";
  }
  if (senha !== confirmacao) {
    return "As senhas não conferem.";
  }
  return "";
}

export function calcularForcaSenha(senha) {
  if (senha === "") {
    return "";
  }
  let temMinuscula = false;
  let temMaiuscula = false;
  let temNumero = false;
  let temSimbolo = false;
  for (let i = 0; i < senha.length; i++) {
    const caractere = senha[i];
    if (ehLetraMinuscula(caractere)) {
      temMinuscula = true;
    } else if (ehLetraMaiuscula(caractere)) {
      temMaiuscula = true;
    } else if (ehDigito(caractere)) {
      temNumero = true;
    } else {
      temSimbolo = true;
    }
  }
  let pontos = 0;
  if (senha.length >= 8) {
    pontos = pontos + 1;
  }
  if (senha.length >= 12) {
    pontos = pontos + 1;
  }
  if (temMinuscula && temMaiuscula) {
    pontos = pontos + 1;
  }
  if (temNumero) {
    pontos = pontos + 1;
  }
  if (temSimbolo) {
    pontos = pontos + 1;
  }
  if (pontos <= 2) {
    return "Fraca";
  }
  if (pontos === 3) {
    return "Média";
  }
  return "Forte";
}

export function formatarCpf(texto) {
  let digitos = somenteDigitos(texto);
  if (digitos.length > 11) {
    digitos = digitos.substring(0, 11);
  }
  let resultado = "";
  for (let i = 0; i < digitos.length; i++) {
    if (i === 3 || i === 6) {
      resultado = resultado + ".";
    }
    if (i === 9) {
      resultado = resultado + "-";
    }
    resultado = resultado + digitos[i];
  }
  return resultado;
}

function calcularDigitoVerificadorCpf(digitos, quantidadeDeDigitos) {
  let soma = 0;
  let peso = quantidadeDeDigitos + 1;
  for (let i = 0; i < quantidadeDeDigitos; i++) {
    soma = soma + Number(digitos[i]) * peso;
    peso = peso - 1;
  }
  let resto = (soma * 10) % 11;
  if (resto === 10) {
    resto = 0;
  }
  return resto;
}

export function validarCpf(cpf) {
  const digitos = somenteDigitos(cpf);
  if (digitos === "") {
    return "Informe o CPF.";
  }
  if (digitos.length !== 11) {
    return "O CPF deve ter 11 números.";
  }
  let todosIguais = true;
  for (let i = 1; i < digitos.length; i++) {
    if (digitos[i] !== digitos[0]) {
      todosIguais = false;
    }
  }
  if (todosIguais) {
    return "CPF inválido.";
  }
  const primeiroDigito = calcularDigitoVerificadorCpf(digitos, 9);
  const segundoDigito = calcularDigitoVerificadorCpf(digitos, 10);
  if (primeiroDigito !== Number(digitos[9]) || segundoDigito !== Number(digitos[10])) {
    return "CPF inválido.";
  }
  return "";
}

export function formatarIdCliente(numero) {
  return "C" + String(numero).padStart(3, "0");
}

function converterBytesParaHexadecimal(bytes) {
  let resultado = "";
  for (let i = 0; i < bytes.length; i++) {
    resultado = resultado + bytes[i].toString(16).padStart(2, "0");
  }
  return resultado;
}

export function gerarSalt() {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return converterBytesParaHexadecimal(bytes);
}

export async function gerarHashSenha(senha, salt) {
  const textoEmBytes = new TextEncoder().encode(salt + senha);
  const resultado = await crypto.subtle.digest("SHA-256", textoEmBytes);
  return converterBytesParaHexadecimal(new Uint8Array(resultado));
}

export function validarCep(cep) {
  const texto = cep.trim();
  if (somenteDigitos(texto).length !== 8 || texto.length > 9) {
    return "Informe um CEP com 8 números, como 88000-000.";
  }
  return "";
}

export function validarTextoMinimo(texto, tamanhoMinimo, mensagem) {
  if (texto.trim().length < tamanhoMinimo) {
    return mensagem;
  }
  return "";
}

export function validarNumeroCartao(numero) {
  const digitos = somenteDigitos(numero);
  if (digitos.length < 13 || digitos.length > 19) {
    return "O número do cartão deve ter de 13 a 19 números.";
  }
  let soma = 0;
  let dobrar = false;
  for (let i = digitos.length - 1; i >= 0; i--) {
    let digito = Number(digitos[i]);
    if (dobrar) {
      digito = digito * 2;
      if (digito > 9) {
        digito = digito - 9;
      }
    }
    soma = soma + digito;
    dobrar = !dobrar;
  }
  if (soma % 10 !== 0) {
    return "Número de cartão inválido.";
  }
  return "";
}

export function validarValidadeCartao(validade) {
  const partes = validade.trim().split("/");
  if (partes.length !== 2 || partes[0].length !== 2 || partes[1].length !== 2) {
    return "Use o formato MM/AA, como 08/29.";
  }
  const mes = Number(partes[0]);
  const ano = 2000 + Number(partes[1]);
  if (isNaN(mes) || isNaN(ano) || mes < 1 || mes > 12) {
    return "Validade inválida.";
  }
  const hoje = new Date();
  const anoAtual = hoje.getFullYear();
  const mesAtual = hoje.getMonth() + 1;
  if (ano < anoAtual || (ano === anoAtual && mes < mesAtual)) {
    return "Cartão vencido.";
  }
  return "";
}

export function validarCvv(cvv) {
  const texto = cvv.trim();
  if (texto.length < 3 || texto.length > 4 || somenteDigitos(texto) !== texto) {
    return "O CVV deve ter 3 ou 4 números.";
  }
  return "";
}

export function normalizarTexto(texto) {
  return texto.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

export function dataLocal(textoDaData) {
  const data = new Date(textoDaData);
  const mes = String(data.getMonth() + 1).padStart(2, "0");
  const dia = String(data.getDate()).padStart(2, "0");
  return data.getFullYear() + "-" + mes + "-" + dia;
}

const formatoDeDataHora = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short" });
const formatoDeData = new Intl.DateTimeFormat("pt-BR", { dateStyle: "short" });

export function formatarDataHora(textoDaData) {
  return formatoDeDataHora.format(new Date(textoDaData));
}

export function formatarData(textoDaData) {
  return formatoDeData.format(new Date(textoDaData + "T00:00:00"));
}
