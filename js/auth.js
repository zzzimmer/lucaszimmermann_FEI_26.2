const TRINTA_MINUTOS = 30 * 60 * 1000;
let indoParaLogin = false;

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

function pastaAtual() {
  const partes = window.location.pathname.split("/");
  return partes[partes.length - 2];
}

function caminhoDoLogin() {
  const pasta = pastaAtual();
  if (pasta === "index") {
    return "login.html";
  }
  if (pasta === "produtos" || pasta === "categorias") {
    return "../index/login.html";
  }
  return "index/login.html";
}

function paginaAtualVistaDoLogin() {
  const partes = window.location.pathname.split("/");
  const arquivo = partes[partes.length - 1];
  const pasta = pastaAtual();
  if (pasta === "index") {
    return arquivo;
  }
  if (pasta === "produtos" || pasta === "categorias") {
    return "../" + pasta + "/" + arquivo;
  }
  return "../" + arquivo;
}

function irParaLogin(aviso) {
  if (indoParaLogin) {
    return;
  }
  indoParaLogin = true;
  window.location.href = caminhoDoLogin() + "?aviso=" + aviso + "&retorno=" + encodeURIComponent(paginaAtualVistaDoLogin());
}

function verificarSessao() {
  const sessao = lerDados(CHAVE_SESSAO, null);
  if (sessao !== null && Date.now() > sessao.expiraEm) {
    encerrarSessao();
    irParaLogin("expirada");
  }
}

function renovarSessao() {
  const sessao = lerDados(CHAVE_SESSAO, null);
  if (sessao !== null && Date.now() <= sessao.expiraEm) {
    sessao.expiraEm = Date.now() + TRINTA_MINUTOS;
    salvarDados(CHAVE_SESSAO, sessao);
  }
}

verificarSessao();
setInterval(verificarSessao, 60000);
document.addEventListener("click", renovarSessao);
document.addEventListener("keydown", renovarSessao);

function exigirLogin() {
  const usuario = buscarUsuarioLogado();
  if (usuario === null) {
    irParaLogin("login");
  }
  return usuario;
}

function exigirAdmin() {
  const usuario = buscarUsuarioLogado();
  if (usuario === null || usuario.perfil !== "administrador") {
    irParaLogin("admin");
    return null;
  }
  return usuario;
}
