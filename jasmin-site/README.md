# Jasmin

Site em português com página inicial e um painel de várias páginas: agenda inteligente,
estudos, finanças e hábitos. Foque · Organize · Conquiste.

## Como abrir

Descompacte a pasta inteira e dê dois cliques em `index.html`.
O botão "Abrir painel" leva para `painel/hoje.html`. Precisa de internet apenas para
carregar as fontes (Sora e Inter, do Google Fonts).

## Estrutura

```
jasmin-site/
├── index.html              Página inicial (herói, prévia, recursos, passos)
├── painel/
│   ├── hoje.html           Resumo do dia: relógio, metas, foco, hábitos, estudos, finanças
│   ├── agenda.html         Agenda por dia, conflitos e sugestão inteligente
│   ├── estudos.html        Horas, matérias, provas e ritmo ideal
│   ├── financas.html       Gastos, orçamento por categoria e projeção do mês
│   ├── habitos.html        Hábitos, metas do dia e mapa de constância
│   └── ajustes.html        Nome, renda, horários e apagar dados
├── css/
│   ├── base.css            Cores, fontes, botões, formulários, gráficos
│   ├── landing.css         Visual da página inicial
│   ├── motion.css          Animações (entradas, gráficos, transições); respeita "reduzir movimento"
│   └── app.css             Visual do painel (menu lateral, cartões)
├── js/
│   ├── core.js             Dados e regras compartilhados por todas as páginas
│   ├── shell.js            Menu lateral e barra do topo do painel
│   ├── landing.js          Rolagem suave da página inicial
│   └── hoje.js, agenda.js, estudos.js, financas.js, habitos.js, ajustes.js
├── assets/                 Foto de fundo, logo e favicon
└── README.md
```

## Como as páginas se conectam

Todas leem e gravam nos mesmos dados (salvos no navegador), então uma ação aparece nas outras:

- Agenda → Hoje: o próximo bloco aparece no resumo e o calendário abre a agenda do dia clicado.
- Finanças → Hoje: registrar um gasto cumpre a meta "Registrar os gastos do dia".
- Hoje (foco) → metas: cada Pomodoro concluído soma na meta "Blocos de foco".
- Estudos → Hoje: horas registradas, próxima prova e provas no calendário.
- Hábitos e metas → Hoje: novos hábitos e metas aparecem no resumo.
- Ajustes → todas: nome na saudação, renda no saldo, horários na barra "Dia acordado".

## Como personalizar

- **Cores:** variáveis no topo de `css/base.css` (`--emerald`, `--mint`, `--gold`, `--cream`, `--graphite`).
- **Foto de fundo:** troque `assets/bg.jpg` por outra imagem com o mesmo nome.
- **Textos da página inicial:** `build.py` não está incluso; edite `index.html` direto.
- **Dados de exemplo:** início de `js/core.js` (agenda, matérias, provas, gastos, hábitos).

## Hospedagem

Os arquivos são estáticos. Envie a pasta inteira para Netlify, Vercel, GitHub Pages
ou qualquer hospedagem.

## Observação

Os dados ficam salvos só no navegador (localStorage). Em "Ajustes" há o botão para apagar tudo.
