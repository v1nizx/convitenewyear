# ✨ Convite Animado de Ano Novo (Mobile WebView)

Convite interativo pensado para celular (WhatsApp, Instagram, iOS Safari e Android Chrome), com envelope animado em 3D com selo de cera, fogos dourados, música de fundo e link para uma **playlist colaborativa no Spotify**.

## Como personalizar

### 1. Coloque sua música (`.mp3`)
Salve o arquivo de áudio desejado em:

```text
assets/music.mp3
```

> Enquanto o arquivo `assets/music.mp3` não for adicionado, o convite reproduz automaticamente uma trilha ambiente festiva sintetizada no navegador.

### 2. Edite os textos e o link do Spotify
Abra o arquivo [`js/config.js`](./js/config.js) e preencha:
- `year`, `title`, `message`, `date`, `time`, `location`, `note`
- `spotifyPlaylistUrl`: cole o link de **convite de colaboração** da sua playlist no Spotify.
  - **Dica no app do Spotify**: abra sua playlist → toque no ícone **Convidar colaboradores** (pessoa com `+`) → **Copiar link**.

## Como publicar no GitHub Pages

1. Faça commit e push dos arquivos para o repositório no GitHub.
2. No GitHub, acesse **Settings → Pages**.
3. Em **Build and deployment → Source**, selecione **Deploy from a branch**.
4. Escolha a branch (`main` ou `master`), pasta `/ (root)` e clique em **Save**.
5. Em cerca de 1 minuto, o link do seu convite estará no ar para compartilhar no WhatsApp!

## Testar localmente

```bash
python3 -m http.server 8080
```

Depois abra `http://localhost:8080` no navegador (use o modo responsivo/mobile do DevTools para simular um celular).
