# Na Medida: metas de vendas da loja

Painel que responde a pergunta de quem abre a loja: **quanto precisamos vender hoje para bater a meta do mês?**

[Abrir o site](https://metas-loja.vercel.app/)

![Painel com uma fita métrica amarela que mostra quanto da meta já foi vendido, o gráfico de cada dia, a equipe e o formulário de venda.](docs/painel.png)

## O problema

Numa rede de lojas onde trabalhei, fiz uma planilha de metas no Excel e todas as lojas passaram a usar. Este painel é a mesma ideia em forma de site.

Uma meta de R$ 72.000 por mês não ajuda quem está no balcão às 10h de uma terça. Dividir por 30 também não: sábado vende muito mais, e domingo a loja nem abre.

O painel faz essa conta:

- cada dia recebe uma parte da meta, de acordo com o movimento: sexta vale 1,3 dia comum e sábado vale 1,8;
- domingo, Natal e 1º de janeiro não entram;
- o que ficou para trás é dividido entre os dias que faltam;
- a meta de hoje não muda enquanto as vendas entram. Só amanhã a conta é refeita.

A meta do mês é o comprimento de uma fita métrica. O alfinete vermelho mostra onde ela precisa chegar até o fim do dia.

## Como funciona

| Parte | O que faz |
|---|---|
| `dominio/` | Regras de metas, datas, dinheiro e formulários. Sem banco e sem tela |
| `banco/` | Tabelas e consultas em SQL |
| `app/` e `componentes/` | Páginas do Next.js e as ações que gravam |

**Cada visitante tem a própria loja.** Na primeira visita, o site cria uma loja de exemplo e guarda o número dela num cookie. Assim dá para registrar vendas à vontade sem mexer nos dados de ninguém. Depois de 7 dias, a loja pode ser apagada.

## Escolhas

- **SQL escrito à mão, sem ORM.** São poucas consultas, e a soma por vendedor e por dia fica no banco, que é bom nisso.
- **O banco também protege.** A chave estrangeira usa vendedor e loja juntos: mesmo com um erro no código, uma venda não entra no nome do vendedor de outra loja.
- **Dinheiro em centavos inteiros**, para não perder centavos em contas com vírgula.
- **Datas no horário de São Paulo.** O servidor fica em outro fuso, e sem isso a loja "viraria o dia" às 21h.
- **Testes com Postgres de verdade.** O PGlite roda o Postgres dentro do Node, então os testes usam o mesmo SQL do site, sem instalar nada.
- **Tudo é conferido no servidor.** O navegador ajuda, mas não é ele quem decide o que é gravado.

## Limites

- Não tem login, porque é uma demonstração. O cookie só separa os visitantes.
- O peso de cada dia da semana é fixo no código. Numa loja real, viria das vendas anteriores.
- Só Natal e 1º de janeiro contam como feriado fechado.

## Como rodar

```bash
npm install
npm run dev
npm test
```

Abre em `http://localhost:5183`. Sem configurar nada, usa um banco em memória, que recomeça a cada vez. Para usar um Postgres, copie `.env.example` para `.env.local`, preencha `DATABASE_URL` e rode `node --env-file=.env.local banco/preparar.ts` uma vez.

Feito com Next.js, React, TypeScript, PostgreSQL e Vitest. Loja, pessoas e vendas são inventadas. Desenvolvido com ajuda de IA (Claude Code).
