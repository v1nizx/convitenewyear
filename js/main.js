import { CONFIG } from "./config.js";
import { AudioManager } from "./audio.js";
import { SkyEffects } from "./fireworks.js";

const body = document.body;
const envelope = document.getElementById("envelope");
const invitationScene = document.getElementById("invitation-scene");
const audioToggle = document.getElementById("audio-toggle");
const audioLabel = document.getElementById("audio-label");
const replayBtn = document.getElementById("replay-btn");
const spotifyLink = document.getElementById("spotify-link");
const skyCanvas = document.getElementById("sky-canvas");

const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Preenche os textos e links do convite a partir de js/config.js
 */
function hydrateConfig() {
  document.title = `Convite de Ano Novo ${CONFIG.year}`;

  const setText = (id, value) => {
    const el = document.getElementById(id);
    if (el && typeof value === "string") {
      el.textContent = value;
    }
  };

  setText("envelope-pre-title", CONFIG.envelopePreTitle);
  setText("peek-kicker", `Réveillon ${CONFIG.year}`);
  setText("seal-year", CONFIG.year);
  setText("event-kicker", CONFIG.kicker);
  setText("invite-title", CONFIG.title);
  setText("invite-message", CONFIG.message);
  setText("event-date", CONFIG.date);
  setText("event-time", CONFIG.time);
  setText("event-location", CONFIG.location);
  setText("playlist-heading", CONFIG.playlistHeading);
  setText("playlist-desc", CONFIG.playlistDescription);
  setText("spotify-cta-label", CONFIG.spotifyButtonLabel);
  setText("invite-footer", CONFIG.footerMessage);

  const tapHint = document.getElementById("tap-hint");
  if (tapHint && CONFIG.envelopeTapHint) {
    tapHint.innerHTML = `<span class="tap-dot" aria-hidden="true"></span>${CONFIG.envelopeTapHint}`;
  }

  const noteWrap = document.getElementById("detail-note-wrap");
  if (CONFIG.note && CONFIG.note.trim()) {
    setText("event-note", CONFIG.note);
  } else if (noteWrap) {
    noteWrap.hidden = true;
  }

  if (spotifyLink && CONFIG.spotifyPlaylistUrl) {
    spotifyLink.href = CONFIG.spotifyPlaylistUrl;
  }
}

hydrateConfig();

const sky = new SkyEffects(skyCanvas);

const audio = new AudioManager({
  src: CONFIG.musicSrc,
  volume: CONFIG.musicVolume,
  fadeInSeconds: CONFIG.musicFadeInSeconds,
  onStateChange(playing) {
    audioToggle.hidden = false;
    audioToggle.classList.toggle("is-playing", playing);
    audioToggle.setAttribute("aria-pressed", String(playing));
    audioToggle.setAttribute(
      "aria-label",
      playing ? "Pausar música de fundo" : "Tocar música de fundo"
    );
    audioLabel.textContent = playing ? "Tocando" : "Mudo";
  },
});

let openTimer = null;

function openEnvelope() {
  if (body.dataset.state !== "closed") return;

  // Inicia o áudio dentro do gesto do usuário (necessário para mobile/WebView)
  audio.start();

  // Dispara fogos de artifício dourados
  sky.celebrate();

  if (reducedMotion) {
    body.dataset.state = "open";
    invitationScene.setAttribute("aria-hidden", "false");
    window.scrollTo({ top: 0 });
    return;
  }

  body.dataset.state = "opening";

  clearTimeout(openTimer);
  openTimer = setTimeout(() => {
    body.dataset.state = "open";
    invitationScene.setAttribute("aria-hidden", "false");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, 1050);
}

function closeEnvelope() {
  clearTimeout(openTimer);
  body.dataset.state = "closed";
  invitationScene.setAttribute("aria-hidden", "true");
  window.scrollTo({ top: 0 });
}

envelope.addEventListener("click", openEnvelope);
envelope.addEventListener("keydown", (event) => {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    openEnvelope();
  }
});

audioToggle.addEventListener("click", () => {
  audio.toggle();
});

replayBtn.addEventListener("click", closeEnvelope);

// Pausa a música suavemente quando o convidado clica para ir ao Spotify
spotifyLink.addEventListener("click", () => {
  audio.pause();
});
