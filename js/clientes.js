import { CHAVE_CLIENTES, CHAVE_CONTADORES, lerDados, salvarDados } from "./storage.js";
import { formatarIdCliente, somenteDigitos } from "./util.js";

export function listarClientes() {
  return lerDados(CHAVE_CLIENTES, []);
}

export function salvarClientes(clientes) {
  return salvarDados(CHAVE_CLIENTES, clientes);
}

export function buscarClientePorId(id) {
  const clientes = listarClientes();
  for (let i = 0; i < clientes.length; i++) {
    if (clientes[i].id === id) {
      return clientes[i];
    }
  }
  return null;
}

export function buscarClientePorEmail(email) {
  const emailProcurado = email.trim().toLowerCase();
  const clientes = listarClientes();
  for (let i = 0; i < clientes.length; i++) {
    if (clientes[i].email === emailProcurado) {
      return clientes[i];
    }
  }
  return null;
}

export function emailJaCadastrado(email, idIgnorado) {
  const cliente = buscarClientePorEmail(email);
  if (cliente === null) {
    return false;
  }
  return cliente.id !== idIgnorado;
}

export function cpfJaCadastrado(cpf, idIgnorado) {
  const cpfProcurado = somenteDigitos(cpf);
  const clientes = listarClientes();
  for (let i = 0; i < clientes.length; i++) {
    if (clientes[i].cpf === cpfProcurado && clientes[i].id !== idIgnorado) {
      return true;
    }
  }
  return false;
}

export function gerarIdCliente() {
  const contadores = lerDados(CHAVE_CONTADORES, {});
  if (contadores.clientes === undefined) {
    contadores.clientes = 0;
  }
  contadores.clientes = contadores.clientes + 1;
  salvarDados(CHAVE_CONTADORES, contadores);
  return formatarIdCliente(contadores.clientes);
}

export function adicionarCliente(cliente) {
  const clientes = listarClientes();
  clientes.push(cliente);
  return salvarClientes(clientes);
}

export function atualizarCliente(clienteAtualizado) {
  const clientes = listarClientes();
  for (let i = 0; i < clientes.length; i++) {
    if (clientes[i].id === clienteAtualizado.id) {
      clientes[i] = clienteAtualizado;
    }
  }
  return salvarClientes(clientes);
}

export function excluirCliente(id) {
  const clientes = listarClientes();
  const clientesRestantes = [];
  for (let i = 0; i < clientes.length; i++) {
    if (clientes[i].id !== id) {
      clientesRestantes.push(clientes[i]);
    }
  }
  return salvarClientes(clientesRestantes);
}
