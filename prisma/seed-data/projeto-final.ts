import { fullDay, review } from "./helpers";
import type { DayContext, SeedDay } from "./types";

const SECTION = "Projeto final";

const SISTEMA: DayContext = { sectionTitle: SECTION, moduleTitle: "Revisão do sistema" };
const PORTFOLIO: DayContext = { sectionTitle: SECTION, moduleTitle: "Portfólio e GitHub" };
const MINI_CRM: DayContext = { sectionTitle: SECTION, moduleTitle: "Mini CRM" };
const ENTREVISTA: DayContext = { sectionTitle: SECTION, moduleTitle: "Preparação para entrevistas" };
const FECHAMENTO: DayContext = { sectionTitle: SECTION, moduleTitle: "Fechamento do curso" };

export const projetoFinal: SeedDay[] = [
  fullDay("REVISAO", SISTEMA, {
    topicTitle: "Revisão do sistema de estudos: back-end e front-end",
    summaryContent:
      "## Back-end\n\nRevise o back-end do sistema: camadas (controllers finos, use-cases, repositórios), validação com DTOs e Zod, tratamento de erros, autenticação JWT, RLS e testes. Procure acoplamentos indevidos, como regra de negócio em controllers ou o Prisma fora dos repositórios, e refatore o que encontrar com a rede de segurança dos testes.\n\n## Front-end\n\nRevise o front-end: separação entre Server e Client Components, regras fora dos componentes, estados de carregamento, erro e vazio, acessibilidade (foco visível, labels, contraste) e responsividade em 375 px e 1440 px. Teste os fluxos principais apenas com o teclado e anote qualquer ponto em que a navegação trave.",
    keyTakeaways: [
      "Controllers finos, regras em use-cases e Prisma isolado nos repositórios.",
      "Toda entrada é validada na borda.",
      "Refatore apenas com testes passando.",
      "Mantenha o máximo no servidor e empurre 'use client' para as folhas.",
      "Trate carregamento, erro e estados vazios em todas as telas.",
      "Teste os fluxos usando só o teclado.",
    ],
    tasks: [
      "Caçar regras de negócio fora dos use-cases e movê-las",
      "Conferir que só os repositórios importam o Prisma",
      "Rodar todos os testes e corrigir o que falhar",
      "Navegar por todas as telas somente com o teclado",
      "Revisar o layout em 375 px e em 1440 px",
    ],
    flashcards: [
      {
        question: "Qual direção devem seguir as dependências na Clean Architecture?",
        answer:
          "De fora para dentro: interface e infraestrutura dependem de casos de uso e domínio; o domínio não depende de nada externo.",
      },
      {
        question: "Por que testar a interface só com o teclado?",
        answer:
          "Porque revela problemas de foco, ordem de tabulação e elementos não acessíveis que afetam usuários de leitores de tela e quem não usa mouse.",
      },
    ],
    challenges: [
      {
        title: "Detectar acoplamento",
        description:
          "Escreva importaPrisma(codigo) que retorna true se o texto do código contiver uma linha de import vindo de '@prisma/client'.",
        starterCode: "function importaPrisma(codigo) {\n  \n}\n",
        hint: "Use uma regex sobre a linha de import.",
        solutionCode: "function importaPrisma(codigo) {\n  return /import[^;]*from\\s+[\"']@prisma\\/client[\"']/.test(codigo);\n}\n",
      },
      {
        title: "Contraste mínimo",
        description:
          "Escreva contrasteSuficiente(razao) que retorna true se a razão de contraste for pelo menos 4.5 (nível AA para texto comum).",
        starterCode: "function contrasteSuficiente(razao) {\n  \n}\n",
        hint: "Compare com 4.5.",
        solutionCode: "function contrasteSuficiente(razao) {\n  return razao >= 4.5;\n}\n",
      },
    ],
  }),
  fullDay("REVISAO", PORTFOLIO, {
    topicTitle: "Revisão do portfólio e README no GitHub",
    summaryContent:
      "## Portfólio\n\nRevise o portfólio como um recrutador faria: em 30 segundos, ele entende quem você é, o que sabe fazer e onde ver o código? Destaque dois ou três projetos com descrição do problema, tecnologias, desafios e links para repositório e demonstração. Corrija textos, links quebrados e a performance, e escolha seus melhores projetos em vez de listar todos.\n\n## README e GitHub\n\nO README é a porta de entrada do repositório: descreva o problema, a solução, a stack, como instalar e rodar, as variáveis de ambiente, decisões de arquitetura e inclua capturas de tela ou uma demonstração curta. Organize o perfil do GitHub com repositórios fixados, commits pequenos e mensagens claras, e mantenha o .env fora do repositório.",
    keyTakeaways: [
      "Em 30 segundos, o recrutador deve entender quem você é e o que faz.",
      "Destaque poucos projetos bem explicados.",
      "O README explica o problema, a stack e como rodar.",
      "Nunca versione segredos; use .env.example.",
    ],
    tasks: [
      "Pedir a uma pessoa para olhar o portfólio por 30 segundos e resumir o que entendeu",
      "Reescrever a descrição dos 3 melhores projetos",
      "Testar todos os links e rodar o Lighthouse",
      "Escrever o README do sistema de estudos com instalação e decisões",
      "Fixar os melhores repositórios e varrer os repositórios em busca de segredos",
    ],
    flashcards: [
      {
        question: "O que destacar em cada projeto do portfólio?",
        answer:
          "O problema resolvido, as tecnologias usadas, os desafios técnicos e as decisões, com links para o código e a demonstração.",
      },
      {
        question: "O que um bom README de projeto deve conter?",
        answer:
          "Descrição do problema e da solução, stack, instruções para instalar e rodar, variáveis de ambiente, decisões de arquitetura e capturas de tela ou demonstração.",
      },
    ],
    challenges: [
      {
        title: "Links quebrados",
        description:
          "Escreva linksQuebrados(links, statusPorLink) que retorna os links cujo status em statusPorLink seja 400 ou maior, ou que não existam no objeto.",
        starterCode: "function linksQuebrados(links, statusPorLink) {\n  \n}\n",
        hint: "filter com a checagem do status.",
        solutionCode:
          "function linksQuebrados(links, statusPorLink) {\n  return links.filter((link) => !(link in statusPorLink) || statusPorLink[link] >= 400);\n}\n",
      },
      {
        title: "Índice do README",
        description:
          "Escreva indiceDoReadme(titulos) que recebe títulos e retorna uma lista em markdown, uma linha por título no formato '- [Título](#titulo-em-minusculas-com-hifens)'.",
        starterCode: "function indiceDoReadme(titulos) {\n  \n}\n",
        hint: "Gere o slug com toLowerCase e troca de espaços por hífen.",
        solutionCode:
          "function indiceDoReadme(titulos) {\n  return titulos\n    .map((titulo) => \"- [\" + titulo + \"](#\" + titulo.toLowerCase().replace(/\\s+/g, \"-\") + \")\")\n    .join(\"\\n\");\n}\n",
      },
    ],
  }),
  fullDay("PROJETO", MINI_CRM, {
    topicTitle: "Mini CRM: modelagem no Prisma e RLS",
    summaryContent:
      "## Objetivo\n\nModelar o banco do Mini CRM, um sistema multiusuário de vendas em que cada usuário só enxerga os próprios leads e atividades.\n\n## Passos\n\n1. Crie o schema com `User`, `Lead` (nome, e-mail, empresa, etapa e `ownerId`) e `Activity` (tipo, descrição, data prevista, concluída, `leadId` e `ownerId`).\n2. Defina as etapas do funil como enum: NOVO, CONTATO, PROPOSTA, GANHO e PERDIDO.\n3. Rode a migration e um seed com dois usuários e alguns leads de cada um.\n4. Habilite o RLS em `Lead` e `Activity` com uma policy que compara `ownerId` com `current_setting('app.user_id')`.\n5. Teste no SQL, trocando o `app.user_id`, que um usuário não vê os leads do outro.",
    keyTakeaways: [
      "Toda tabela de dados do usuário tem um ownerId.",
      "O funil é uma lista fechada de etapas: use enum.",
      "O RLS é a última barreira: mesmo um bug no back-end não vaza dados de outro usuário.",
    ],
    tasks: [
      "Escrever o schema.prisma com User, Lead, Activity e o enum de etapas",
      "Rodar a migration e o seed com dois usuários",
      "Criar as policies de RLS e testar com os dois usuários",
    ],
    flashcards: [
      {
        question: "Por que guardar ownerId em Lead e também em Activity?",
        answer:
          "Para que a policy de RLS de cada tabela filtre direto pelo dono, sem depender de um join, e para que nenhuma consulta esquecida devolva dados de outro usuário.",
      },
      {
        question: "Como o PostgreSQL sabe quem é o usuário atual numa policy de RLS?",
        answer:
          "A aplicação define uma configuração da sessão, como set_config('app.user_id', id, true), dentro da transação, e a policy lê esse valor com current_setting('app.user_id').",
      },
    ],
    challenges: [
      {
        title: "Próxima etapa do funil",
        description:
          "Escreva proximaEtapa(etapa) que recebe NOVO, CONTATO ou PROPOSTA e devolve a etapa seguinte do funil. Para GANHO, PERDIDO ou um valor desconhecido, devolva null.",
        starterCode: "const FUNIL = [\"NOVO\", \"CONTATO\", \"PROPOSTA\", \"GANHO\"];\n\nfunction proximaEtapa(etapa) {\n  \n}\n",
        hint: "Ache o índice da etapa no array do funil e devolva o próximo, cuidando do último item.",
        solutionCode:
          "const FUNIL = [\"NOVO\", \"CONTATO\", \"PROPOSTA\", \"GANHO\"];\n\nfunction proximaEtapa(etapa) {\n  const indice = FUNIL.indexOf(etapa);\n  if (indice === -1 || indice === FUNIL.length - 1) return null;\n  return FUNIL[indice + 1];\n}\n\nconsole.log(proximaEtapa(\"CONTATO\"));\nconsole.log(proximaEtapa(\"GANHO\"));\n",
      },
    ],
  }),
  fullDay("PROJETO", MINI_CRM, {
    topicTitle: "Mini CRM: API em NestJS com JWT",
    summaryContent:
      "## Objetivo\n\nCriar a API do Mini CRM em NestJS com login por JWT, usando o banco e o RLS do dia anterior.\n\n## Passos\n\n1. Crie os módulos `auth`, `leads` e `activities`, com o `PrismaService` compartilhado.\n2. Implemente o login: confira a senha com hash e devolva um JWT com o id do usuário.\n3. Proteja as rotas com um guard que valida o JWT e coloca o usuário na requisição.\n4. Em cada requisição, abra uma transação e rode `set_config('app.user_id', id, true)` antes das consultas, para o RLS funcionar.\n5. Crie as rotas: listar, criar e mudar a etapa de leads; listar e concluir atividades. Valide tudo com DTOs.",
    keyTakeaways: [
      "O JWT diz quem é o usuário; o RLS garante o que ele pode ver.",
      "Valide toda entrada com DTOs antes de chegar ao serviço.",
      "Mudança de etapa é regra de negócio: fica no serviço, não no controller.",
    ],
    tasks: [
      "Criar os módulos auth, leads e activities",
      "Implementar o login com JWT e o guard das rotas",
      "Aplicar o app.user_id por requisição e testar as rotas com dois usuários",
    ],
    flashcards: [
      {
        question: "O que vai dentro do payload de um JWT de login?",
        answer:
          "Só o necessário para identificar o usuário, como o id (sub) e a expiração. Nunca a senha nem dados sensíveis, porque o payload pode ser lido por qualquer um.",
      },
      {
        question: "Qual a função de um guard no NestJS?",
        answer:
          "Decidir antes do controller se a requisição pode seguir, por exemplo validando o JWT. Se o guard recusa, a rota nem é executada.",
      },
    ],
    challenges: [
      {
        title: "Mudança de etapa permitida",
        description:
          "Escreva podeMudar(de, para) que retorna true se a mudança de etapa é permitida: andar para a etapa seguinte do funil ou ir para PERDIDO a partir de qualquer etapa aberta. Leads em GANHO ou PERDIDO não mudam mais.",
        starterCode: "const FUNIL = [\"NOVO\", \"CONTATO\", \"PROPOSTA\", \"GANHO\"];\n\nfunction podeMudar(de, para) {\n  \n}\n",
        hint: "Trate primeiro as etapas finais, depois o caso PERDIDO e por fim compare os índices.",
        solutionCode:
          "const FUNIL = [\"NOVO\", \"CONTATO\", \"PROPOSTA\", \"GANHO\"];\n\nfunction podeMudar(de, para) {\n  if (de === \"GANHO\" || de === \"PERDIDO\") return false;\n  if (para === \"PERDIDO\") return true;\n  return FUNIL.indexOf(para) === FUNIL.indexOf(de) + 1;\n}\n\nconsole.log(podeMudar(\"NOVO\", \"CONTATO\"));\nconsole.log(podeMudar(\"NOVO\", \"GANHO\"));\nconsole.log(podeMudar(\"PROPOSTA\", \"PERDIDO\"));\n",
      },
    ],
  }),
  fullDay("PROJETO", MINI_CRM, {
    topicTitle: "Mini CRM: telas em Next.js",
    summaryContent:
      "## Objetivo\n\nCriar as telas do Mini CRM em Next.js consumindo a API do dia anterior.\n\n## Passos\n\n1. Tela de login que guarda o JWT em um cookie httpOnly pelo servidor.\n2. Lista de leads com filtro por etapa e um formulário para criar lead.\n3. Quadro do funil com uma coluna por etapa e um botão para avançar a etapa de cada lead.\n4. Página do lead com os dados e a lista de atividades, com botão para concluir cada uma.\n5. Trate carregamento, erro e lista vazia em todas as telas.",
    keyTakeaways: [
      "O token fica em cookie httpOnly, nunca no localStorage.",
      "Busque os dados em Server Components e deixe 'use client' só onde há interação.",
      "Cada tela trata carregamento, erro e vazio.",
    ],
    tasks: [
      "Fazer a tela de login com cookie httpOnly",
      "Fazer a lista de leads e o quadro do funil",
      "Fazer a página do lead com as atividades",
    ],
    flashcards: [
      {
        question: "Por que guardar o JWT em cookie httpOnly e não no localStorage?",
        answer:
          "Porque o JavaScript da página não consegue ler um cookie httpOnly, então um ataque XSS não rouba o token. No localStorage, qualquer script injetado lê o token.",
      },
      {
        question: "Onde buscar os leads em uma página do App Router?",
        answer:
          "Em um Server Component, chamando a API no servidor com o cookie da requisição. O componente cliente só cuida de botões e formulários.",
      },
    ],
    challenges: [
      {
        title: "Agrupar leads por etapa",
        description:
          "Escreva agruparPorEtapa(leads) que recebe uma lista de { nome, etapa } e devolve um objeto com uma chave por etapa do funil (NOVO, CONTATO, PROPOSTA, GANHO, PERDIDO) e a lista de nomes de cada uma, inclusive as vazias.",
        starterCode:
          "const ETAPAS = [\"NOVO\", \"CONTATO\", \"PROPOSTA\", \"GANHO\", \"PERDIDO\"];\n\nfunction agruparPorEtapa(leads) {\n  \n}\n",
        hint: "Comece com um objeto que já tem todas as etapas com listas vazias e depois percorra os leads.",
        solutionCode:
          "const ETAPAS = [\"NOVO\", \"CONTATO\", \"PROPOSTA\", \"GANHO\", \"PERDIDO\"];\n\nfunction agruparPorEtapa(leads) {\n  const grupos = {};\n  for (const etapa of ETAPAS) grupos[etapa] = [];\n  for (const lead of leads) grupos[lead.etapa].push(lead.nome);\n  return grupos;\n}\n\nconsole.log(agruparPorEtapa([{ nome: \"Ana\", etapa: \"NOVO\" }, { nome: \"Bia\", etapa: \"GANHO\" }]));\n",
      },
    ],
  }),
  fullDay("PROJETO", MINI_CRM, {
    topicTitle: "Mini CRM: testes, deploy e README",
    summaryContent:
      "## Objetivo\n\nFechar a versão mínima do Mini CRM: testada, publicada e documentada.\n\n## Passos\n\n1. Escreva testes com Jest para os serviços de leads (mudança de etapa) e um teste e2e do login.\n2. Publique o banco, a API e as telas, com as variáveis de ambiente configuradas e as migrations aplicadas.\n3. Escreva o README: problema, stack, como rodar, variáveis de ambiente, como o RLS protege os dados e capturas de tela.\n4. Fixe o repositório no seu perfil do GitHub.\n\n## Versão mínima e próximos passos\n\nEm 4 dias, o Mini CRM é uma versão mínima: login, leads, funil e uma lista de atividades. O restante (relatórios, equipes com convites, notificações, importação de CSV e busca) pode continuar depois dos 120 dias, como evolução do projeto no portfólio.",
    keyTakeaways: [
      "Teste a regra de mudança de etapa, que é o coração do funil.",
      "Publique com migrations aplicadas e variáveis conferidas.",
      "Uma versão mínima publicada vale mais que uma completa pela metade.",
    ],
    tasks: [
      "Escrever os testes do serviço de leads e o teste e2e do login",
      "Publicar o banco, a API e as telas",
      "Escrever o README e listar no repositório o que fica para depois dos 120 dias",
    ],
    flashcards: [
      {
        question: "O que testar primeiro em um CRM com funil?",
        answer:
          "As regras de negócio que mudam dados, como a mudança de etapa permitida, e o login. São os pontos em que um bug causa mais prejuízo.",
      },
      {
        question: "O que conferir antes de publicar uma API com banco?",
        answer:
          "Variáveis de ambiente, migrations aplicadas, segredos fora do repositório, CORS e um usuário de teste para validar o login em produção.",
      },
    ],
    challenges: [
      {
        title: "Resumo do funil",
        description:
          "Escreva resumoDoFunil(leads) que recebe uma lista de { etapa } e devolve { total, ganhos, taxaDeConversao }, em que taxaDeConversao é a porcentagem de leads em GANHO arredondada para inteiro (0 para lista vazia).",
        starterCode: "function resumoDoFunil(leads) {\n  \n}\n",
        hint: "Conte os leads em GANHO e trate a lista vazia antes de dividir.",
        solutionCode:
          "function resumoDoFunil(leads) {\n  const ganhos = leads.filter((lead) => lead.etapa === \"GANHO\").length;\n  const taxaDeConversao = leads.length === 0 ? 0 : Math.round((ganhos / leads.length) * 100);\n  return { total: leads.length, ganhos, taxaDeConversao };\n}\n\nconsole.log(resumoDoFunil([{ etapa: \"GANHO\" }, { etapa: \"NOVO\" }, { etapa: \"PERDIDO\" }]));\n",
      },
    ],
  }),
  review(
    ENTREVISTA,
    "Simulado de entrevista: JavaScript e TypeScript",
    "Simule uma entrevista técnica sobre JavaScript e TypeScript: closures, this, event loop, Promises, async/await, coerção, módulos, tipos, genéricos e narrowing. Responda em voz alta e com exemplos de código, cronometrando cada resposta, e grave a si mesmo para identificar hesitações. Resolva ao menos dois problemas no estilo LeetCode Easy sem consultar a solução.",
    [
      "Explique conceitos em voz alta, com exemplos de código.",
      "Cronometre e grave suas respostas para achar hesitações.",
      "Treine problemas no estilo LeetCode Easy.",
    ],
    [
      "Responder em voz alta 10 perguntas de JavaScript e TypeScript",
      "Resolver 2 problemas LeetCode Easy sem consultar a solução",
      "Anotar as perguntas em que você hesitou",
    ],
    [
      "Como explicar o event loop em uma entrevista?",
      "O JavaScript tem uma pilha de chamadas e delega tarefas assíncronas ao ambiente; o event loop move callbacks das filas para a pilha quando ela está vazia, com microtasks (Promises) antes das macrotasks (timers).",
    ],
    [
      "Pontuar simulado",
      "Escreva pontuarSimulado(respostas) que recebe um array de { correta } e retorna a porcentagem de respostas corretas arredondada para inteiro (0 para lista vazia).",
      "Conte as corretas e trate o caso vazio.",
      "function pontuarSimulado(respostas) {\n  if (respostas.length === 0) return 0;\n  const corretas = respostas.filter((resposta) => resposta.correta).length;\n  return Math.round((corretas / respostas.length) * 100);\n}\n",
      "function pontuarSimulado(respostas) {\n  \n}\n",
    ],
  ),
  review(
    ENTREVISTA,
    "Simulado de entrevista: React e Next.js",
    "Simule perguntas sobre React e Next.js: estado e efeitos, key em listas, Context, renderização de Server e Client Components, Server Actions, cache e revalidação, deploy. Prepare uma explicação de dois minutos sobre uma decisão de arquitetura do seu projeto, incluindo as alternativas que você descartou e por quê.",
    [
      "Explique por que e quando usar cada hook.",
      "Diferencie Server e Client Components com exemplos.",
      "Prepare uma explicação de dois minutos sobre uma decisão sua.",
    ],
    [
      "Responder em voz alta 10 perguntas de React e Next.js",
      "Preparar a explicação de uma decisão de arquitetura do projeto",
      "Revisar os flashcards das seções 4 e 5",
    ],
    [
      "Como explicar Server Components a um entrevistador?",
      "São componentes renderizados apenas no servidor, que acessam dados diretamente e não enviam JavaScript ao cliente; os Client Components ('use client') cuidam de estado e interação.",
    ],
    [
      "Escolher tipo de componente",
      "Escreva tipoDeComponente({ usaEstado, usaEventos }) que retorna 'client' se qualquer propriedade for true e 'server' caso contrário.",
      "some sobre Object.values.",
      "function tipoDeComponente(recursos) {\n  return Object.values(recursos).some(Boolean) ? \"client\" : \"server\";\n}\n",
      "function tipoDeComponente(recursos) {\n  \n}\n",
    ],
  ),
  review(
    ENTREVISTA,
    "Simulado de entrevista: back-end, banco e infraestrutura",
    "Simule perguntas sobre Node.js, NestJS, Prisma, PostgreSQL, autenticação e infraestrutura: injeção de dependência, DTOs, N+1, índices, transações, RLS, JWT, Docker, Nginx e deploy. Treine desenhar no papel a arquitetura do seu sistema e explicar o caminho de uma requisição autenticada do navegador até o banco.",
    [
      "Saiba explicar o caminho completo de uma requisição autenticada.",
      "Domine os conceitos de N+1, índices, transações e RLS.",
      "Desenhe a arquitetura do seu sistema no papel.",
    ],
    [
      "Responder em voz alta 10 perguntas de back-end e banco",
      "Desenhar a arquitetura do sistema de estudos no papel",
      "Revisar os flashcards das seções 6 a 9 e da trilha de lacunas",
    ],
    [
      "O que é o problema N+1 e como evitá-lo?",
      "Uma consulta inicial seguida de uma consulta por item da lista. Evita-se carregando as relações na mesma consulta (include/select) ou buscando os ids de uma vez com where in.",
    ],
    [
      "Detectar N+1",
      "Escreva temNMaisUm(consultas) que recebe os textos das consultas executadas e retorna true se alguma consulta idêntica se repetir 5 ou mais vezes.",
      "Conte as ocorrências em um objeto.",
      "function temNMaisUm(consultas) {\n  const contagem = {};\n  for (const consulta of consultas) {\n    contagem[consulta] = (contagem[consulta] ?? 0) + 1;\n  }\n  return Object.values(contagem).some((quantidade) => quantidade >= 5);\n}\n",
      "function temNMaisUm(consultas) {\n  \n}\n",
    ],
  ),
  fullDay("REVISAO", FECHAMENTO, {
    topicTitle: "Fechamento do curso e próximos passos",
    summaryContent:
      "Você concluiu a trilha de 120 dias. Olhe para o caminho percorrido: do JavaScript básico a um sistema completo com Next.js, NestJS, PostgreSQL, RLS, autenticação e deploy. Registre o que aprendeu, o que ainda quer aprofundar e monte um plano para os próximos 90 dias: contribuir com projetos open source, fazer um projeto novo e manter a rotina de revisão com flashcards.\n\n## Nota opcional: revisão geral\n\nSe sobrar tempo, faça as duas revisões gerais que antes tinham dias próprios.\n\n**Flashcards e lacunas.** Zere a fila de flashcards vencidos, refaça sem consultar os desafios em que você mais errou e releia suas anotações de erros das avaliações. Priorize o que cai com mais frequência em entrevistas e no trabalho: JavaScript assíncrono, tipos, React, SQL e segurança. Transforme cada lacuna em um flashcard novo.\n\n**Refatorar e publicar.** Refatore pontos fracos do sistema de estudos, rode testes, tsc e build, atualize o README, confira o deploy e as variáveis de ambiente e revise as configurações de segurança (CORS, cookies, headers, rate limit). Um projeto pequeno, limpo, testado e publicado vale mais do que um grande e inacabado.",
    keyTakeaways: [
      "Registre o que aprendeu e o que quer aprofundar.",
      "Monte um plano de 90 dias com metas pequenas e mensuráveis.",
      "Mantenha a rotina de revisão com flashcards.",
    ],
    tasks: [
      "Escrever uma carta para si mesmo sobre o que aprendeu no curso",
      "Montar o plano dos próximos 90 dias com metas mensuráveis",
      "Publicar o sistema final e compartilhar o link com alguém",
    ],
    flashcards: [
      {
        question: "Como manter o aprendizado depois do curso?",
        answer:
          "Construindo projetos novos, contribuindo com projetos abertos, mantendo a revisão espaçada e ensinando ou documentando o que aprende.",
      },
      {
        question: "Qual a melhor forma de revisar antes de uma entrevista?",
        answer:
          "Recuperar da memória (flashcards, exercícios sem consulta, explicar em voz alta), priorizando as lacunas, em vez de apenas reler o material.",
      },
      {
        question: "Qual a checagem mínima antes de publicar uma versão?",
        answer:
          "Testes passando, checagem de tipos e build sem erros, variáveis de ambiente configuradas, migrações aplicadas e um plano de rollback.",
      },
    ],
    challenges: [
      {
        title: "Dias do plano",
        description:
          "Escreva diasRestantes(hoje, fim) que recebe duas datas ISO (AAAA-MM-DD) e retorna quantos dias faltam de hoje até fim (0 se já passou).",
        starterCode: "function diasRestantes(hoje, fim) {\n  \n}\n",
        hint: "Subtraia as datas em milissegundos e converta para dias com Math.ceil.",
        solutionCode:
          "function diasRestantes(hoje, fim) {\n  const diferenca = new Date(fim).getTime() - new Date(hoje).getTime();\n  return Math.max(0, Math.ceil(diferenca / (24 * 60 * 60 * 1000)));\n}\n",
      },
      {
        title: "Próximo intervalo",
        description:
          "Opcional: escreva proximoIntervalo(intervaloAtual, facilidade) que retorna o novo intervalo em dias: o atual multiplicado pela facilidade e arredondado para cima, com mínimo de 1.",
        starterCode: "function proximoIntervalo(intervaloAtual, facilidade) {\n  \n}\n",
        hint: "Math.max(1, Math.ceil(...)).",
        solutionCode:
          "function proximoIntervalo(intervaloAtual, facilidade) {\n  return Math.max(1, Math.ceil(intervaloAtual * facilidade));\n}\n",
      },
      {
        title: "Pronto para publicar",
        description:
          "Opcional: escreva prontoParaPublicar({ testes, tipos, build, ambiente }) que retorna true apenas se todas as propriedades forem true.",
        starterCode: "function prontoParaPublicar(estado) {\n  \n}\n",
        hint: "Object.values com every.",
        solutionCode: "function prontoParaPublicar(estado) {\n  return Object.values(estado).every(Boolean);\n}\n",
      },
    ],
  }),
];
