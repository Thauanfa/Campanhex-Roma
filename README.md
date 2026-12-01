# Campanhex

Portal estático da campanha de TTRPG ambientada no Império Romano, preparado para **GitHub Pages** com persistência em tempo real via **Firebase Firestore**.

## Publicação no GitHub Pages

O site funciona de forma 100% estática (incluindo subpaths como `https://usuario.github.io/repositorio/`) e conecta diretamente ao Firestore pelo navegador.

- **Publicação direta pela branch (`main / root`)**: em *Settings → Pages → Build and deployment*, selecione **Deploy from a branch** (`main` / `/ (root)`).
- **Publicação via GitHub Actions**: o fluxo `.github/workflows/deploy-pages.yml` também está incluído para compilar (`npm run build`), rodar os testes (`npm test`) e publicar automaticamente ao selecionar **GitHub Actions** em *Settings → Pages*.

## Desenvolvimento local

```bash
npm install
npm run build
npm run dev
```

Sempre que editar `src/sessionsData.ts`, `src/npcsData.ts`, `src/playerNotesData.ts` ou `src/styles.css`, execute `npm run build` antes de enviar ao GitHub para atualizar os arquivos gerados em `public/`.