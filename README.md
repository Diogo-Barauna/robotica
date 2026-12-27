# Imersão em Robótica

## Publicar no GitHub Pages

Em **Settings → Pages → Build and deployment → Source**, escolha **GitHub Actions**. Envie as alterações para a branch `main`, incluindo `.github/workflows/pages.yml` e `package-lock.json`. O fluxo compila a aplicação e publica somente `dist/`. Para repetir a publicação, abra **Actions → Publicar no GitHub Pages → Run workflow**.

## Desenvolvimento local

Landing page da oficina Buzz Line da UFRPE/UABJ. Usa Svelte 5, Tailwind CSS 4, Vite e Three.js.

Com Node.js 22.12+ ou 24, execute `npm ci` e `npm run dev`. Para gerar o site estático em `dist/`, execute `npm run build`. Use `npm run preview` para conferir o resultado localmente.

Após a compilação, `npm test` roda os testes com Playwright e grava capturas em `.test/`. No Windows usa o Edge instalado. Em outros sistemas, instale o Chromium pelo Playwright com `npx playwright install chromium`.

- `src/App.svelte` reúne o conteúdo da oficina, o menu e as etapas interativas.
- `src/robot.js` modela o mascote e anima apenas a abertura. A imagem em `public/mascote.png` mantém a abertura visível durante o carregamento e sem WebGL.
- `src/Workshop.svelte` controla a sequência automática da oficina. Escolher um tópico reproduz só a etapa escolhida. “Continuar” reativa o avanço automático. Ao sair da área visível, a cena suspende a reprodução.
- `src/assembly.js` desenha a montagem em Three.js. Cada cena usa o índice da etapa e o progresso de 0 a 1 para permitir saltos e repetições. A fiação e a transferência de código são ilustrativas. Sem WebGL, a oficina mostra as fotos e o texto das etapas.
- As três ilustrações estáticas em `public/*.webp` são geradas a partir do mesmo modelo. Para atualizar as poses, edite `tools/poses.js` e execute `node tools/render.mjs` com o navegador de testes instalado.
- `src/style.css` controla a identidade visual e as adaptações para celular.

As fotos e marcas de apoio vêm da apresentação fornecida pelo projeto. A programação reproduz os horários da apresentação, sem data de nova turma. Antes de uma nova edição, revise a seção `programacao`.

