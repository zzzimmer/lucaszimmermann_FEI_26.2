export const CHAVE_CLIENTES = "loja:clientes";
export const CHAVE_CONTADORES = "loja:contadores";
export const CHAVE_SESSAO = "loja:sessao";
export const CHAVE_BLOQUEIO_LOGIN = "loja:bloqueio-login";
export const CHAVE_CARRINHO = "loja:carrinho";
export const CHAVE_ESTOQUE = "loja:estoque";
export const CHAVE_COMPRAS = "loja:compras";
export const CHAVE_MENSAGENS = "loja:mensagens";
export const CHAVE_CUPONS_APLICADOS = "loja:cupons-aplicados";

export function lerDados(chave, valorPadrao) {
  try {
    const texto = localStorage.getItem(chave);
    if (texto === null) {
      return valorPadrao;
    }
    return JSON.parse(texto);
  } catch (erro) {
    console.error("Não foi possível ler a chave " + chave, erro);
    return valorPadrao;
  }
}

export function salvarDados(chave, valor) {
  try {
    localStorage.setItem(chave, JSON.stringify(valor));
    return true;
  } catch (erro) {
    console.error("Não foi possível salvar a chave " + chave, erro);
    return false;
  }
}

export function removerDados(chave) {
  try {
    localStorage.removeItem(chave);
    return true;
  } catch (erro) {
    console.error("Não foi possível remover a chave " + chave, erro);
    return false;
  }
}
