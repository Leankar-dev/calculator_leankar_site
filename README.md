# Calculator Leankar: website

Website do **Calculator Leankar**, calculadora básica, científica e de IMC para Android, desenvolvida por [Leankar.dev](https://leankar.dev).

- [Baixar na Google Play](https://play.google.com/store/apps/details?id=leankar.dev.calculator_05122025)
- [Política de privacidade do app](https://leankar-dev.github.io/calculator-leankar-privacy/)

Endereço do site: <https://calculator.leankar.dev>

## O que o site tem

| Área | Descrição |
|---|---|
| Calculadora | básica e científica no navegador, com os mesmos resultados do app; não guarda nem envia nada |
| Guia | todas as teclas da científica, com exemplos resolvidos pelo próprio motor |
| Demais páginas | início, perguntas frequentes, suporte e 404 |
| Idiomas | português do Brasil, inglês, espanhol, francês e italiano |
| Temas | automático, claro e escuro |
| Qualidade | responsivo de 320 a 1440 px, testes de acessibilidade com axe |

O site não usa cookies, analytics nem scripts de terceiros.

## Tecnologia

| Camada | Escolha |
|---|---|
| Site estático | [Astro](https://astro.build) e TypeScript |
| Estilos | Tailwind CSS |
| Testes | Vitest e Playwright |
| Publicação | GitHub Pages, por GitHub Actions |

## Instalação e comandos

Requer Node 24 (ver `.nvmrc`).

```bash
npm ci
npx playwright install
```

| Comando | O que faz |
|---|---|
| `npm run dev` | servidor de desenvolvimento em `http://localhost:4321` |
| `npm run check` | verificação de tipos |
| `npm run build` | verificação de tipos e build em `dist/` |
| `npm run preview` | serve o que está em `dist/` |
| `npm test` | testes de unidade |
| `npm run test:e2e` | testes no Chromium, Firefox e WebKit e jornada em três perfis de celular e tablet; rode `npm run build` antes |
| `npm run test:linux` | build e todos os testes em um contêiner Linux, como no GitHub; precisa do Docker aberto |
| `npm run review` | gera em `docs/REVISAO_<idioma>.md` a planilha de revisão dos textos, mantendo o que já foi anotado |
| `npm run og` | gera em `public/og/` a imagem de compartilhamento de cada idioma; rode ao mudar o texto do topo |
| `npm run icons` | gera os ícones em `public/icons/` e o `favicon.ico` |

O endereço público vem da variável `SITE_URL`. Sem ela, o build usa `http://localhost:4321`; no GitHub Actions, o build falha.

## Publicação

O workflow `.github/workflows/deploy.yml` tem três etapas:

| Etapa | Quando roda | O que faz |
|---|---|---|
| Testes | push e pull request na `main`, ou manualmente | testes de unidade, build e testes no navegador |
| Build de publicação | só na `main`, com a variável `SITE_URL` definida | gera o site com o endereço público |
| Publicação | depois do build | envia o site ao GitHub Pages |

Para publicar em um repositório:

1. Em **Settings → Pages**, escolha **GitHub Actions** como fonte.
2. Informe o domínio próprio na mesma tela e crie o registro `CNAME` no DNS.
3. Em **Settings → Secrets and variables → Actions → Variables**, crie `SITE_URL` com o endereço público.
4. Rode o workflow e, com o certificado emitido, ative **Enforce HTTPS**.

O workflow não usa segredos. Sem `SITE_URL`, só os testes rodam.

## Paridade com o app

O motor do site é uma cópia, em TypeScript, do motor do app. A cada versão nova do app, confira antes de publicar. Última conferência: 2026-12-24, app 0.13.1.

| O que conferir | No app | No site |
|---|---|---|
| Regras de cálculo e formatação | `lib/domain/services/` | `src/calculator/engine/`, com arquivos de nomes equivalentes |
| Teclas e estados das calculadoras | ViewModels da básica e da científica | `src/calculator/` |
| Resultados gravados do app | — | `tests/fixtures/parity.json` |
| Limites (dígitos, histórico, fatorial, peso e altura) | `lib/domain/constants/`, `numeric_input_policy.dart` e `rpn_evaluator_service.dart` | motor, guia e FAQ em `src/i18n/` |
| Anúncios e consentimento | tela de consentimento e Configurações > Anúncios | privacidade, requisitos e FAQ em `src/i18n/` |
| Mensagens de erro e nomes de teclas | arquivos `.arb` | `src/i18n/` |
| Versão, Android mínimo e permissões | `pubspec.yaml` e build de release | `src/config/site.ts` e requisitos em `src/i18n/` |
| Política de privacidade | âncoras da página publicada | `src/config/site.ts` e seção de privacidade |
| Capturas e vídeo | telas que mudaram | `src/assets/screens/`, `public/video/`, `src/assets/ORIGIN.md` e transcrição |
| Afirmações proibidas | recursos novos ou outras plataformas | `tests/forbidden.ts` |

Regras que não mudam sem conferir o app:

- Nada de "sem anúncios", "100% offline" ou "não coleta dados".
- Só a plataforma publicada é citada, sem "em breve".
- O IMC aparece sempre com o aviso de que não substitui avaliação profissional.

Depois de ajustar:

```bash
npm test
npm run build
npm run test:e2e
npm run test:linux
```

Se o topo da página inicial mudar, rode `npm run og`. Se algum texto mudar, rode `npm run review` e revise os cinco idiomas.

## Convenções

- Commits em [Conventional Commits](https://www.conventionalcommits.org/pt-br/), em português.
- Nomes no código em inglês; só o texto visível é traduzido.
- Código sem comentários: nomes claros carregam o significado.
