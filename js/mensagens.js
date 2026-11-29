import { CHAVE_MENSAGENS, lerDados, salvarDados } from "./storage.js";

export function listarMensagens() {
  return lerDados(CHAVE_MENSAGENS, []);
}

export function salvarMensagem(nome, email, texto) {
  const mensagens = listarMensagens();
  mensagens.push({
    id: "M" + Date.now(),
    nome: nome,
    email: email,
    texto: texto,
    dataHora: new Date().toISOString(),
    lida: false
  });
  return salvarDados(CHAVE_MENSAGENS, mensagens);
}

export function marcarMensagemComoLida(idMensagem) {
  const mensagens = listarMensagens();
  for (let i = 0; i < mensagens.length; i++) {
    if (mensagens[i].id === idMensagem) {
      mensagens[i].lida = true;
    }
  }
  return salvarDados(CHAVE_MENSAGENS, mensagens);
}
