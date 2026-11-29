// scripts/index.js

import url from "../ambiente.js";

/* =========================================================
   CARROSSEL — DINÂMICO
   Busca /banners, renderiza; se vazio, remove o bloco inteiro
   ========================================================= */

const API_BANNERS = `${url}/banners`;

const carrosselEl = document.getElementById("carrossel");

let slides = [];
let pontos = [];
let slideAtual = 0;
let temporizador = null;

const PLACEHOLDER_BANNER =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(`
<svg xmlns='http://www.w3.org/2000/svg' width='800' height='350'>
  <rect width='800' height='350' fill='#f4e8df'/>
  <text x='50%' y='50%' text-anchor='middle' dy='.3em'
        font-family='sans-serif' font-size='64' fill='#63291e'>🐾</text>
</svg>
`);

/* ---------------------------------------------------------
   Renderiza o carrossel com os banners recebidos
   --------------------------------------------------------- */
function renderizarCarrossel(banners) {
  if (!carrosselEl) return;

  // Vazio → esconde o bloco inteiro (Sobre sobe)
  if (!banners.length) {
    carrosselEl.hidden = true;
    return;
  }

  // Monta slides + pontos
  const slidesHTML = banners
    .map(
      (b, i) => `
        <article class="slide${i === 0 ? " ativo" : ""}">
            <img
                src="${b.url_image || PLACEHOLDER_BANNER}"
                alt="${(b.alt || b.titulo || "Banner").replace(/"/g, "&quot;")}"
                loading="${i === 0 ? "eager" : "lazy"}"
                onerror="this.onerror=null; this.src='${PLACEHOLDER_BANNER}'"
            >
        </article>
    `,
    )
    .join("");

  const pontosHTML = banners
    .map(
      (_, i) =>
        `<button class="ponto${i === 0 ? " selecionado" : ""}" aria-label="Ir para o slide ${i + 1}"></button>`,
    )
    .join("");

  // Injeta tudo dentro do carrossel
  carrosselEl.innerHTML = `
        ${slidesHTML}

        <button class="seta anterior" aria-label="Slide anterior">‹</button>
        <button class="seta proxima" aria-label="Próximo slide">›</button>

        <div class="pontos">${pontosHTML}</div>
    `;

  // Mostra o carrossel
  carrosselEl.hidden = false;

  // Marca como single se só tiver 1 banner (esconde setas/pontos)
  carrosselEl.classList.toggle("single", banners.length === 1);

  // Atualiza referências locais
  slides = carrosselEl.querySelectorAll(".slide");
  pontos = carrosselEl.querySelectorAll(".ponto");

  // Reinicia estado
  slideAtual = 0;

  // Binda eventos
  configurarEventosCarrossel();

  // Só inicia o autoplay se tiver mais de 1 banner
  if (banners.length > 1) {
    reiniciarCarrossel();
  }
}

/* ---------------------------------------------------------
   Navegação
   --------------------------------------------------------- */
function mostrarSlide(indice) {
  if (!slides.length) return;

  slides[slideAtual].classList.remove("ativo");
  pontos[slideAtual]?.classList.remove("selecionado");

  slideAtual = (indice + slides.length) % slides.length;

  slides[slideAtual].classList.add("ativo");
  pontos[slideAtual]?.classList.add("selecionado");
}

function reiniciarCarrossel() {
  clearInterval(temporizador);
  if (slides.length > 1) {
    temporizador = setInterval(() => mostrarSlide(slideAtual + 1), 5000);
  }
}

function configurarEventosCarrossel() {
  const botaoAnterior = carrosselEl.querySelector(".seta.anterior");
  const botaoProximo = carrosselEl.querySelector(".seta.proxima");

  botaoAnterior?.addEventListener("click", () => {
    mostrarSlide(slideAtual - 1);
    reiniciarCarrossel();
  });

  botaoProximo?.addEventListener("click", () => {
    mostrarSlide(slideAtual + 1);
    reiniciarCarrossel();
  });

  pontos.forEach((ponto, indice) => {
    ponto.addEventListener("click", () => {
      mostrarSlide(indice);
      reiniciarCarrossel();
    });
  });
}

/* ---------------------------------------------------------
   Fetch + init
   --------------------------------------------------------- */
async function carregarBanners() {
  try {
    const resposta = await fetch(API_BANNERS);
    if (!resposta.ok) throw new Error(`HTTP ${resposta.status}`);

    const dados = await resposta.json();
    const banners = Array.isArray(dados) ? dados : [];

    renderizarCarrossel(banners);
  } catch (erro) {
    console.error("Erro ao carregar banners:", erro);
    if (carrosselEl) carrosselEl.hidden = true;
  }
}

carregarBanners();

/* =========================================================
   PETS EM DESTAQUE (API)
   ========================================================= */

const API_URL = `${url}/pet`;
const gradePets = document.getElementById("gradePets");

/* =========================================================
   PLACEHOLDER (SVG embutido — nunca dá 404)
   ========================================================= */
const PLACEHOLDER =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(`
<svg xmlns='http://www.w3.org/2000/svg' width='600' height='600'>
  <rect width='600' height='600' fill='#ead8c4'/>
  <text x='50%' y='50%' text-anchor='middle' dy='.3em'
        font-family='sans-serif' font-size='72' fill='#63291e'>🐾</text>
</svg>
`);

/* =========================================================
   CONSTANTES DE TEMPO
   ========================================================= */
const DIAS_POR_ANO = 365;
const DIAS_POR_MES = 30.44;
const DIAS_POR_SEMANA = 7;

/* =========================================================
   PORTE — faixas por espécie (em kg)
   ========================================================= */
const FAIXAS_PORTE = {
  CACHORRO: { pequeno: 10, medio: 25 },
  GATO: { pequeno: 4, medio: 6 },
};

const FAIXA_PADRAO = { pequeno: 10, medio: 25 };

function faixaDaEspecie(especie) {
  const chave = String(especie || "")
    .toUpperCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");

  if (chave.includes("GATO") || chave.includes("FELINO"))
    return FAIXAS_PORTE.GATO;
  if (
    chave.includes("CACHORRO") ||
    chave.includes("CAO") ||
    chave.includes("CANINO")
  )
    return FAIXAS_PORTE.CACHORRO;

  return FAIXA_PADRAO;
}

function classePorte(pesoKg, especie) {
  const faixa = faixaDaEspecie(especie);
  if (pesoKg <= faixa.pequeno) return "Pequeno";
  if (pesoKg <= faixa.medio) return "Médio";
  return "Grande";
}

function labelPorte(pesoKg, especie) {
  return `Porte ${classePorte(pesoKg, especie).toLowerCase()}`;
}

/* =========================================================
   IDADE — a partir de dias
   ========================================================= */
function idadeEmDias(pet) {
  const dias = Number(pet.idade_aproximada_em_dias);
  return Number.isFinite(dias) && dias >= 0 ? dias : null;
}

function idadeTexto(pet) {
  const dias = idadeEmDias(pet);
  if (dias === null) return "—";

  if (dias < DIAS_POR_SEMANA) {
    return dias === 1 ? "1 dia" : `${dias} dias`;
  }
  if (dias < DIAS_POR_MES) {
    const sem = Math.floor(dias / DIAS_POR_SEMANA);
    return `${sem} ${sem === 1 ? "semana" : "semanas"}`;
  }
  if (dias < DIAS_POR_ANO) {
    const meses = Math.round(dias / DIAS_POR_MES);
    return `${meses} ${meses === 1 ? "mês" : "meses"}`;
  }
  const anos = Math.floor(dias / DIAS_POR_ANO);
  return `${anos} ${anos === 1 ? "ano" : "anos"}`;
}

/* =========================================================
   UTILIDADES GERAIS
   ========================================================= */
function capitalizar(texto) {
  return texto ? texto.charAt(0) + texto.slice(1).toLowerCase() : "";
}

function formatarSexo(sexo) {
  if (sexo === "FEMEA" || sexo === "FÊMEA") return "Fêmea";
  if (sexo === "MACHO") return "Macho";
  return "—";
}

/* =========================================================
   CARD DE DESTAQUE
   ========================================================= */
function criarCardDestaque(pet) {
  const pesoKg = parseFloat(pet.peso) || 0;

  const card = document.createElement("a");
  card.className = "pet-card";
  card.href = `./pages/detalhes_pet.html?id=${pet.numero_identificacao}`;

  card.innerHTML = `
        <div class="pet-foto">
            <img src="${pet.imagem || PLACEHOLDER}" alt="${pet.nome}"
                 loading="lazy"
                 onerror="this.onerror=null; this.src='${PLACEHOLDER}'">
        </div>
        <div class="pet-info">
            <h3>${pet.nome}</h3>
            <span>${formatarSexo(pet.sexo)} · ${idadeTexto(pet)} · ${labelPorte(pesoKg, pet.especie)}</span>
            <p>✦ ${capitalizar(pet.especie)}</p>
        </div>
    `;

  return card;
}

/* =========================================================
   CARREGAR DESTAQUES
   ========================================================= */
async function carregarDestaques() {
  if (!gradePets) return;

  try {
    const resposta = await fetch(API_URL);
    if (!resposta.ok) throw new Error(`HTTP ${resposta.status}`);

    const pets = await resposta.json();

    const destaques = pets
      .filter((p) => p && p.numero_identificacao != null)
      .filter((p) => p.status === "DISPONIVEL" || !p.status)
      .slice(0, 4);

    gradePets.innerHTML = "";

    if (!destaques.length) {
      gradePets.innerHTML = `<p class="mensagem">Nenhum pet disponível no momento.</p>`;
      return;
    }

    const fragmento = document.createDocumentFragment();
    destaques.forEach((pet) => fragmento.appendChild(criarCardDestaque(pet)));
    gradePets.appendChild(fragmento);
  } catch (erro) {
    console.error("Erro ao carregar pets em destaque:", erro);
    gradePets.innerHTML = `<p class="mensagem">Não foi possível carregar os pets em destaque.</p>`;
  }
}

carregarDestaques();
