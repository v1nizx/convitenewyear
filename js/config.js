/**
 * Configurações do Convite de Ano Novo
 * ---------------------------------------------------------------------------
 * Edite os campos abaixo com os dados da sua festa, o link da playlist
 * colaborativa do Spotify e o caminho da música de fundo (.mp3).
 */
export const CONFIG = {
  // Ano exibido no selo de cera e no título
  year: "2027",

  // Textos do envelope fechado
  envelopePreTitle: "Você recebeu um convite",
  envelopeTapHint: "Toque no selo para abrir",

  // Textos principais do convite
  kicker: "✦ Réveillon 2027 ✦",
  title: "Vamos celebrar a virada juntos!",
  message:
    "Um novo ano merece começar com boa companhia, boas risadas e a trilha sonora perfeita. Preparamos uma noite especial para brindarmos a chegada de 2027!",

  // Detalhes do evento
  date: "31 de Dezembro",
  time: "A partir das 19:30h",
  location: "Bom Jardim - São José de Ribamar",
  note: "Venha confortável e traga sua melhor energia para a virada!",

  // Seção final — Playlist colaborativa do Spotify
  playlistHeading: "Adicione músicas à nossa playlist de Ano Novo",
  playlistDescription:
    "Coloque seus hits favoritos agora para que na hora da festa ninguém fique sem música nem sem saber o que tocar!",
  spotifyButtonLabel: "Adicionar músicas no Spotify",

  // 👉 COLE AQUI o link de convite de colaboração da sua playlist no Spotify
  // Dica: no app do Spotify, abra a playlist > ícone "Convidar colaboradores" > Copiar link
  spotifyPlaylistUrl: "https://open.spotify.com/playlist/0nPrC0U9VGMOKuvrO7tcz6?si=8x9wuxFhR_2he7Fiz_2CQg&utm_source=copy-link&pt=55e012932061d686bb7eddbe0cfc86a0&pi=UeNMQSLhQq6HC",

  // Assinatura / rodapé do convite
  footerMessage: "Esperamos você para brindar a chegada de 2027! 🥂✨",

  // 👉 MÚSICA DE FUNDO:
  // Coloque seu arquivo MP3 em ./assets/music.mp3 (ou altere o caminho abaixo).
  // Enquanto o arquivo não existir, o convite toca uma trilha ambiente suave
  // gerada automaticamente no navegador.
  musicSrc: "./assets/music.mp3",
  musicVolume: 0.18,
  musicFadeInSeconds: 3.5,
};
