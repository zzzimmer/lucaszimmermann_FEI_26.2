const TRINTA_MINUTOS = 30 * 60 * 1000;

function iniciarSessao(usuario) {
  let perfil = "cliente";
  if (usuario.perfil === "administrador") {
    perfil = "administrador";
  }
  const agora = Date.now();
  const sessao = {
    idUsuario: usuario.id,
    perfil: perfil,
    inicio: agora,
    expiraEm: agora + TRINTA_MINUTOS
  };
  return salvarDados(CHAVE_SESSAO, sessao);
}

function encerrarSessao() {
  return removerDados(CHAVE_SESSAO);
}

function buscarUsuarioLogado() {
  const sessao = lerDados(CHAVE_SESSAO, null);
  if (sessao === null || Date.now() > sessao.expiraEm) {
    return null;
  }
  return buscarClientePorId(sessao.idUsuario);
}
