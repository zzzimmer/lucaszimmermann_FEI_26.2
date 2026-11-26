const CLIENTES_POR_PAGINA = 10;
const corpoDosClientes = document.getElementById("corpo-clientes");
let paginaDeClientes = 1;

function listarSomenteClientes() {
  const todos = listarClientes();
  const resultado = [];
  for (let i = 0; i < todos.length; i++) {
    if (todos[i].perfil !== "administrador") {
      resultado.push(todos[i]);
    }
  }
  return resultado;
}

function criarCelulaDeTexto(texto) {
  const celula = document.createElement("td");
  celula.textContent = texto;
  return celula;
}

function situacaoDoCliente(cliente) {
  if (cliente.bloqueado === true) {
    return "Bloqueado";
  }
  return "Ativo";
}

function criarLinhaDeCliente(cliente) {
  const linha = document.createElement("tr");
  linha.append(
    criarCelulaDeTexto(cliente.id),
    criarCelulaDeTexto(cliente.nome),
    criarCelulaDeTexto(cliente.email),
    criarCelulaDeTexto(formatarCpf(cliente.cpf)),
    criarCelulaDeTexto(situacaoDoCliente(cliente))
  );
  return linha;
}

function mostrarClientes() {
  const clientes = listarSomenteClientes();
  let totalDePaginas = Math.ceil(clientes.length / CLIENTES_POR_PAGINA);
  if (totalDePaginas < 1) {
    totalDePaginas = 1;
  }
  if (paginaDeClientes > totalDePaginas) {
    paginaDeClientes = totalDePaginas;
  }
  const inicio = (paginaDeClientes - 1) * CLIENTES_POR_PAGINA;
  const clientesDaPagina = clientes.slice(inicio, inicio + CLIENTES_POR_PAGINA);

  corpoDosClientes.textContent = "";
  for (let i = 0; i < clientesDaPagina.length; i++) {
    corpoDosClientes.append(criarLinhaDeCliente(clientesDaPagina[i]));
  }
  document.getElementById("total-clientes").textContent = clientes.length;
  document.getElementById("texto-pagina").textContent = "Página " + paginaDeClientes + " de " + totalDePaginas;
  document.getElementById("pagina-anterior").disabled = paginaDeClientes === 1;
  document.getElementById("pagina-seguinte").disabled = paginaDeClientes === totalDePaginas;
}

function irParaPaginaAnterior() {
  paginaDeClientes = paginaDeClientes - 1;
  mostrarClientes();
}

function irParaProximaPagina() {
  paginaDeClientes = paginaDeClientes + 1;
  mostrarClientes();
}

function iniciarRelatorioDeClientes() {
  document.getElementById("pagina-anterior").addEventListener("click", irParaPaginaAnterior);
  document.getElementById("pagina-seguinte").addEventListener("click", irParaProximaPagina);
  mostrarClientes();
}
