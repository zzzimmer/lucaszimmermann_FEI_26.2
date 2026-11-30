import { adicionarCliente, buscarClientePorEmail, buscarClientePorId, gerarIdCliente, listarClientes, salvarClientes } from "./clientes.js";
import { CHAVE_SESSAO, lerDados, removerDados, salvarDados } from "./storage.js";

const TRINTA_MINUTOS = 30 * 60 * 1000;
let indoParaLogin = false;

export function iniciarSessao(usuario) {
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

export function encerrarSessao() {
  return removerDados(CHAVE_SESSAO);
}

export function buscarUsuarioLogado() {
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

function mostrarItensDoMenu(classe, mostrar) {
  const itens = document.getElementsByClassName(classe);
  for (let i = 0; i < itens.length; i++) {
    itens[i].hidden = !mostrar;
  }
}

function atualizarMenu() {
  const usuario = buscarUsuarioLogado();
  if (usuario === null) {
    return;
  }
  const primeiroNome = usuario.nome.split(" ")[0];
  document.getElementById("menu-saudacao").textContent = "Olá, " + primeiroNome;
  mostrarItensDoMenu("so-visitante", false);
  mostrarItensDoMenu("so-logado", true);
  if (usuario.perfil === "administrador") {
    mostrarItensDoMenu("so-admin", true);
  }
}

export function exigirLogin() {
  const usuario = buscarUsuarioLogado();
  if (usuario === null) {
    irParaLogin("login");
  }
  return usuario;
}

export function exigirAdmin() {
  const usuario = buscarUsuarioLogado();
  if (usuario === null || usuario.perfil !== "administrador") {
    irParaLogin("admin");
    return null;
  }
  return usuario;
}

function criarAdminSeNaoExistir() {
  const usuarios = listarClientes();
  for (let i = 0; i < usuarios.length; i++) {
    if (usuarios[i].perfil === "administrador") {
      return;
    }
  }
  usuarios.push({
    id: "ADM",
    nome: "Administrador Tralharia",
    email: "admin@tralharia.com",
    telefone: "",
    cpf: "",
    salt: "8d14102dd98a312f77d496426ed179c6",
    hashSenha: "c1161de326fba5301c1adb674740c43c8cb8cbd0974194af09c6526d5708df26",
    perfil: "administrador",
    bloqueado: false
  });
  salvarClientes(usuarios);
}

function criarClienteExemploSeNaoExistir() {
  if (buscarClientePorEmail("cliente@tralharia.com") !== null) {
    return;
  }
  adicionarCliente({
    id: gerarIdCliente(),
    nome: "Cliente Exemplo",
    email: "cliente@tralharia.com",
    telefone: "48999990000",
    cpf: "52914736819",
    salt: "327157ef81f8fea2384c05f42445c557",
    hashSenha: "9d0d9e90657e021682c73799395393f9d33c1a8c162be85b6d86f181ae9b52e4",
    perfil: "cliente",
    bloqueado: false
  });
}

criarAdminSeNaoExistir();
criarClienteExemploSeNaoExistir();
verificarSessao();
atualizarMenu();
setInterval(verificarSessao, 60000);
document.addEventListener("click", renovarSessao);
document.addEventListener("keydown", renovarSessao);
document.getElementById("link-sair").addEventListener("click", encerrarSessao);
