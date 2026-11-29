import "./carrinho.js";
import { PRODUTOS } from "./data/produtos.js";
import { ligarBotoesDoDetalhe, mostrarProdutos } from "./vitrine.js";

mostrarProdutos(PRODUTOS, "");
ligarBotoesDoDetalhe();
