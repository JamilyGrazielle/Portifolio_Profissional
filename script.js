const musica = document.getElementById("musica");
const botao = document.getElementById("botao-musica");
const texto = botao.querySelector(".musica__texto");
const VOLUME = 0.18;

function lerPreferencia() {
  try { return localStorage.getItem("musica"); } catch (e) { return null; }
}
function salvarPreferencia(valor) {
  try { localStorage.setItem("musica", valor); } catch (e) {}
}

let ligada = lerPreferencia() !== "desligada";

function mostrarEstado() {
  botao.setAttribute("aria-pressed", ligada ? "true" : "false");
  texto.textContent = ligada ? "Pausar música" : "Tocar Sonata ao Luar";
}

function fade(alvo, depois) {
  clearInterval(musica._fade);
  musica._fade = setInterval(() => {
    const passo = 0.01;
    if (Math.abs(musica.volume - alvo) <= passo) {
      musica.volume = alvo;
      clearInterval(musica._fade);
      if (depois) depois();
    } else {
      musica.volume += musica.volume < alvo ? passo : -passo;
    }
  }, 60);
}

function tocar() {
  if (!musica.paused) return Promise.resolve();
  musica.volume = 0;
  return musica.play().then(() => fade(VOLUME));
}

function pausar() {
  fade(0, () => musica.pause());
}

const eventos = ["pointerdown", "keydown", "touchstart"];

function iniciarNaPrimeiraInteracao() {
  eventos.forEach((e) => document.removeEventListener(e, iniciarNaPrimeiraInteracao));
  if (ligada) tocar().catch(() => {});
}

function esperarInteracao() {
  eventos.forEach((e) => document.addEventListener(e, iniciarNaPrimeiraInteracao, { once: true }));
}

botao.addEventListener("click", () => {
  if (ligada && musica.paused) {
    tocar().catch(() => {});
    return;
  }
  ligada = !ligada;
  salvarPreferencia(ligada ? "ligada" : "desligada");
  mostrarEstado();
  if (ligada) tocar().catch(() => {});
  else pausar();
});

botao.addEventListener("pointerdown", (e) => e.stopPropagation());
botao.addEventListener("touchstart", (e) => e.stopPropagation());

mostrarEstado();
if (ligada) tocar().catch(esperarInteracao);

const elementos = document.querySelectorAll(".secao");
if ("IntersectionObserver" in window) {
  const observador = new IntersectionObserver((entradas) => {
    entradas.forEach((entrada) => {
      if (entrada.isIntersecting) {
        entrada.target.classList.add("visivel");
        observador.unobserve(entrada.target);
      }
    });
  }, { threshold: 0.12 });
  elementos.forEach((el) => { el.classList.add("revelar"); observador.observe(el); });
}
