# Tralharia

## Descrição

A Tralharia é uma loja virtual fictícia que vende vestuário (camisetas, calças, jaquetas, bonés), eletrônicos (fone, mouse, teclado, telefone) e acessórios (mochila, relógio).

O site é feito com HTML, CSS e JavaScript puro, sem servidor nem banco de dados: os dados ficam no `localStorage` do navegador. Tem catálogo de produtos por categoria, páginas de produto, login, cadastro, contato, perfil do cliente com tabela de pedidos e relatórios de clientes e compras.

Para a senha ser protegida com `crypto.subtle`, abra o site por um servidor local (por exemplo, a extensão Live Server do VS Code) em vez de abrir o arquivo direto.

## Conta administradora

Criada automaticamente na primeira vez que o site é aberto.

- E-mail: `admin@tralharia.com`
- Senha: `Admin1234`

## Conta de cliente de exemplo

Criada automaticamente na primeira vez que o site é aberto.

- E-mail: `cliente@tralharia.com`
- Senha: `Cliente123`

## Cupons

| Código | Regra | Compra mínima | Validade |
|---|---|---|---|
| `DESCONTO10` | 10% de desconto | R$ 100,00 | 31/12/2026 |
| `MENOS50` | R$ 50,00 de desconto | R$ 300,00 | 31/12/2026 |
| `FRETEGRATIS` | Frete grátis | R$ 150,00 | 31/12/2026 |
| `BLACKFRIDAY` | 20% de desconto (vencido) | R$ 200,00 | 28/11/2026 |

## Faixas de frete

| CEP | Frete |
|---|---|
| 88000-000 a 89999-999 (SC) | R$ 15,00 |
| 80000-000 a 87999-999 (PR) | R$ 25,00 |
| 90000-000 a 99999-999 (RS) | R$ 25,00 |
| Demais CEPs | R$ 40,00 |

Frete grátis em compras a partir de R$ 300,00.

## Mapa de chaves do localStorage

Todas as chaves usam o prefixo `loja:`. Os valores são guardados em JSON.

| Chave | O que guarda | Formato |
|---|---|---|
| `loja:clientes` | Clientes cadastrados | Lista de `{ id, nome, email, telefone, cpf, salt, hashSenha, perfil, bloqueado }`. `id` no formato `C001`; `perfil` é `"cliente"` ou `"administrador"`; `bloqueado` é `true` ou `false` (o admin bloqueia pelo relatório); `email` em minúsculas; `telefone` com 11 números; `cpf` só com os 11 números; `salt` e `hashSenha` em hexadecimal (SHA-256 de `salt + senha`). A senha nunca é guardada. |
| `loja:contadores` | Último número usado em cada tipo de ID | `{ clientes: 3, compras: 2 }`. Só aumenta, nunca diminui, para um ID não ser reaproveitado. |
| `loja:sessao` | Usuário logado | `{ idUsuario: "C001", perfil: "cliente", inicio: 1795000000000, expiraEm: 1795001800000 }`. `perfil` é `"cliente"` ou `"administrador"`; `inicio` e `expiraEm` em milissegundos. `expiraEm` é sempre 30 min depois da última interação (clique ou tecla). Removida ao sair, ao expirar ou ao excluir a conta. |
| `loja:bloqueio-login` | Tentativas de login erradas | `{ tentativas: 2, bloqueadoAte: 1795000000000 }`. Na 3ª falha, `bloqueadoAte` recebe o horário atual + 60 s (em milissegundos) e as tentativas voltam a 0. Removida ao entrar com sucesso. |
| `loja:carrinho` | Carrinho de cada usuário | `{ "visitante": [{ idProduto, quantidade }], "C001": [...] }` |
| `loja:cupons-aplicados` | Cupom aplicado em cada carrinho | `{ "C001": "DESCONTO10" }` |
| `loja:estoque` | Estoque atual dos produtos | `{ "P001": 18 }` |
| `loja:compras` | Compras realizadas | Lista de `{ id, cliente, itens, subtotal, desconto, cupom, frete, total, pagamento, endereco, dataHora, status }` |
| `loja:mensagens` | Mensagens de contato | Lista de `{ id, nome, email, texto, dataHora, lida }` |

## Estrutura de pastas

```
.
├── README.md
├── acessorios.html
├── bone.html
├── cadastro.html
├── calca.html
├── camiseta.html
├── contato.html
├── css
│   ├── base.css
│   ├── componentes.css
│   ├── layout.css
│   ├── relatorios.css
│   └── responsivo.css
├── eletronicos.html
├── fone.html
├── img
│   ├── banner.svg
│   ├── bone.svg
│   ├── calca.jpg
│   ├── camiseta.jpg
│   ├── fone.svg
│   ├── jaqueta.svg
│   ├── logo.svg
│   ├── loja-equipe.svg
│   ├── loja-fachada.svg
│   ├── mochila.svg
│   ├── mouse.svg
│   ├── relogio.svg
│   ├── teclado.jpg
│   └── telefone.jpg
├── index.html
├── jaqueta.html
├── login.html
├── loja.html
├── mochila.html
├── mouse.html
├── perfil.html
├── relatorios.html
├── relogio.html
├── sobre.html
├── teclado.html
├── telefone.html
└── vestuario.html
```

- `css/`: estilos (base, layout, componentes, relatórios e responsivo)
- `img/`: imagens e logos
