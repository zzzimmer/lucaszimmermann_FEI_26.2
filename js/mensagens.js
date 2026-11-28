function listarMensagens() {
  return lerDados(CHAVE_MENSAGENS, []);
}

function salvarMensagem(nome, email, texto) {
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
