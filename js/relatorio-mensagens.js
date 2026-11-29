import { listarMensagens, marcarMensagemComoLida } from "./mensagens.js";
import { criarCelulaDeTexto } from "./ui.js";
import { formatarDataHora } from "./util.js";

const corpoDasMensagens = document.getElementById("corpo-mensagens");

function criarBotaoMarcarLida(mensagem) {
  const botao = document.createElement("button");
  botao.type = "button";
  botao.className = "botao";
  botao.textContent = "Marcar como lida";
  botao.addEventListener("click", function () {
    marcarMensagemComoLida(mensagem.id);
    mostrarMensagens();
  });
  return botao;
}

export function mostrarMensagens() {
  const mensagens = listarMensagens();
  let naoLidas = 0;
  corpoDasMensagens.textContent = "";
  for (let i = 0; i < mensagens.length; i++) {
    const mensagem = mensagens[i];
    const celulaDaAcao = document.createElement("td");
    let situacao = "Lida";
    if (!mensagem.lida) {
      situacao = "Não lida";
      naoLidas = naoLidas + 1;
      celulaDaAcao.append(criarBotaoMarcarLida(mensagem));
    }
    const linha = document.createElement("tr");
    linha.append(
      criarCelulaDeTexto(formatarDataHora(mensagem.dataHora)),
      criarCelulaDeTexto(mensagem.nome),
      criarCelulaDeTexto(mensagem.email),
      criarCelulaDeTexto(mensagem.texto),
      criarCelulaDeTexto(situacao),
      celulaDaAcao
    );
    corpoDasMensagens.append(linha);
  }
  document.getElementById("total-nao-lidas").textContent = naoLidas;
}
