// ./admin/scripts/admin-banners.js

import { fetchCapturarBanners } from "./requisicao/fetchCapturarBanners.js";
import { fetchDeletarBanner } from "./requisicao/fetchDeletarBanner.js";
import { fetchInserirBanner } from "./requisicao/fetchInserirBanner.js";

/* =========================================================
   CONFIG
   ========================================================= */
const MAX_BANNERS = 6;
const MIN_BANNERS = 1;

/* =========================================================
   ESTADO
   ========================================================= */
let banners = [];
let arquivoSelecionado = null;
let bannerParaExcluir = null;
let enviando = false;

/* =========================================================
   ELEMENTOS
   ========================================================= */
const gridEl = document.getElementById("bannersGrid");
const infoTextoEl = document.getElementById("bannersInfoTexto");

// Modal criar
const modalCriar = document.getElementById("modalCriarBanner");
const fecharModalBannerBtn = document.getElementById("fecharModalBanner");
const cancelarCriarBtn = document.getElementById("cancelarCriarBanner");
const formCriar = document.getElementById("formCriarBanner");
const salvarBannerBtn = document.getElementById("salvarBanner");

const uploadBanner = document.getElementById("uploadBanner");
const inputImagemBanner = document.getElementById("inputImagemBanner");
const uploadPlaceholder = document.getElementById("uploadPlaceholder");
const uploadPreview = document.getElementById("uploadPreview");
const previewImagem = document.getElementById("previewImagem");
const removerImagemBtn = document.getElementById("removerImagem");

const inputTituloBanner = document.getElementById("inputTituloBanner");
const inputAltBanner = document.getElementById("inputAltBanner");
const contadorTitulo = document.getElementById("contadorTitulo");
const contadorAlt = document.getElementById("contadorAlt");

// Modal excluir
const modalExcluir = document.getElementById("modalExcluirBanner");
const modalExcluirTexto = document.getElementById("modalExcluirTexto");
const cancelarExcluirBtn = document.getElementById("cancelarExcluirBanner");
const confirmarExcluirBtn = document.getElementById("confirmarExcluirBanner");

// Toast
const toastEl = document.getElementById("toast");

/* =========================================================
   HELPERS
   ========================================================= */
const PLACEHOLDER_IMG =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(`
<svg xmlns='http://www.w3.org/2000/svg' width='800' height='350'>
  <rect width='800' height='350' fill='#ead8c4'/>
  <text x='50%' y='50%' text-anchor='middle' dy='.3em'
        font-family='sans-serif' font-size='64' fill='#63291e'>🖼️</text>
</svg>
`);

function escaparHtml(texto) {
  return String(texto ?? "").replace(
    /[&<>"']/g,
    (c) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[c],
  );
}

function formatarData(iso) {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

let toastTimer = null;
function mostrarToast(mensagem, tipo = "sucesso") {
  if (!toastEl) return;
  clearTimeout(toastTimer);
  toastEl.textContent = mensagem;
  toastEl.className = `toast ${tipo}`;
  toastEl.hidden = false;
  toastTimer = setTimeout(() => {
    toastEl.hidden = true;
  }, 3200);
}

/* =========================================================
   RENDERIZAÇÃO
   ========================================================= */

function criarCardBanner(banner) {
  const card = document.createElement("article");
  card.className = "banner-card";
  card.dataset.id = banner.id;

  const podeExcluir = banners.length > MIN_BANNERS;

  card.innerHTML = `
        <div class="banner-imagem">
            <img
                src="${escaparHtml(banner.url_image || PLACEHOLDER_IMG)}"
                alt="${escaparHtml(banner.alt || "")}"
                onerror="this.onerror=null; this.src='${PLACEHOLDER_IMG}'"
                loading="lazy"
            >
            <button
                type="button"
                class="banner-excluir"
                data-id="${banner.id}"
                aria-label="Excluir banner ${escaparHtml(banner.titulo)}"
                title="${podeExcluir ? "Excluir banner" : "É necessário manter pelo menos 1 banner"}"
                ${podeExcluir ? "" : "disabled"}
            >
                <i class="fa-solid fa-trash-can"></i>
            </button>
        </div>

        <div class="banner-info">
            <h3>${escaparHtml(banner.titulo)}</h3>
            <p class="alt-texto">${escaparHtml(banner.alt || "Sem texto alternativo")}</p>
            <p class="data-cadastro">
                <i class="fa-solid fa-calendar-days"></i>
                Cadastrado em ${formatarData(banner.data_cadastro)}
            </p>
        </div>
    `;

  return card;
}

function criarCardAdicionar() {
  const ativo = banners.length < MAX_BANNERS;

  const btn = document.createElement("button");
  btn.type = "button";
  btn.className = `banner-add${ativo ? "" : " desabilitado"}`;
  btn.id = "btnAdicionarBanner";
  btn.disabled = !ativo;
  btn.setAttribute(
    "aria-label",
    ativo
      ? "Adicionar novo banner"
      : `Limite de ${MAX_BANNERS} banners atingido`,
  );

  btn.innerHTML = `
        <i class="fa-solid fa-plus"></i>
        <span>
            ${ativo ? "Adicionar banner" : `Limite de ${MAX_BANNERS} atingido`}
        </span>
    `;

  return btn;
}

function renderizar() {
  gridEl.innerHTML = "";

  banners.forEach((banner) => {
    gridEl.appendChild(criarCardBanner(banner));
  });

  if (banners.length < MAX_BANNERS) {
    gridEl.appendChild(criarCardAdicionar());
  }

  if (banners.length >= MAX_BANNERS) {
    infoTextoEl.textContent = `Você tem ${banners.length} de ${MAX_BANNERS} banners cadastrados. Limite máximo atingido.`;
  } else {
    infoTextoEl.textContent = `Você tem ${banners.length} de ${MAX_BANNERS} banners cadastrados.`;
  }
}

/* =========================================================
   CARREGAMENTO
   ========================================================= */

async function carregarBanners() {
  const resultado = await fetchCapturarBanners();

  if (resultado?.erro) {
    gridEl.innerHTML = `<p class="vazio">${resultado.erro}</p>`;
    infoTextoEl.textContent = "";
    return;
  }

  // Ordena: mais recentes primeiro
  banners = [...resultado].sort(
    (a, b) => Date.parse(b.data_cadastro) - Date.parse(a.data_cadastro),
  );

  renderizar();
}

/* =========================================================
   MODAL CRIAR — abrir/fechar
   ========================================================= */

function abrirModalCriar() {
  if (banners.length >= MAX_BANNERS) {
    mostrarToast(`Limite de ${MAX_BANNERS} banners atingido.`, "falha");
    return;
  }

  resetarFormulario();
  modalCriar.hidden = false;

  setTimeout(() => inputTituloBanner.focus(), 50);
}

function fecharModalCriar() {
  if (enviando) return;
  modalCriar.hidden = true;
  resetarFormulario();
}

function resetarFormulario() {
  formCriar.reset();
  arquivoSelecionado = null;

  uploadPlaceholder.hidden = false;
  uploadPreview.hidden = true;
  previewImagem.src = "";

  contadorTitulo.textContent = "0";
  contadorAlt.textContent = "0";
}

/* =========================================================
   UPLOAD — preview
   ========================================================= */

uploadBanner?.addEventListener("click", (e) => {
  if (e.target.closest(".remover-imagem")) return;
  inputImagemBanner.click();
});

inputImagemBanner?.addEventListener("change", () => {
  const arquivo = inputImagemBanner.files[0];
  if (!arquivo) return;

  if (!arquivo.type.startsWith("image/")) {
    mostrarToast("Selecione um arquivo de imagem.", "falha");
    inputImagemBanner.value = "";
    return;
  }

  if (arquivo.size > 5 * 1024 * 1024) {
    mostrarToast("A imagem é muito grande (máx. 5 MB).", "falha");
    inputImagemBanner.value = "";
    return;
  }

  arquivoSelecionado = arquivo;

  const blobUrl = URL.createObjectURL(arquivo);
  previewImagem.src = blobUrl;
  previewImagem.onload = () => URL.revokeObjectURL(blobUrl);

  uploadPlaceholder.hidden = true;
  uploadPreview.hidden = false;
});

removerImagemBtn?.addEventListener("click", (e) => {
  e.stopPropagation();
  arquivoSelecionado = null;
  inputImagemBanner.value = "";
  previewImagem.src = "";
  uploadPreview.hidden = true;
  uploadPlaceholder.hidden = false;
});

/* =========================================================
   CONTADORES
   ========================================================= */

inputTituloBanner?.addEventListener("input", () => {
  contadorTitulo.textContent = inputTituloBanner.value.length;
});

inputAltBanner?.addEventListener("input", () => {
  contadorAlt.textContent = inputAltBanner.value.length;
});

/* =========================================================
   SUBMIT — criar banner
   ========================================================= */

formCriar?.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (enviando) return;

  const titulo = inputTituloBanner.value.trim();
  const alt = inputAltBanner.value.trim();

  if (!arquivoSelecionado) {
    mostrarToast("Selecione uma imagem para o banner.", "falha");
    return;
  }
  if (!titulo) {
    mostrarToast("O título é obrigatório.", "falha");
    inputTituloBanner.focus();
    return;
  }
  if (!alt) {
    mostrarToast("O texto alternativo é obrigatório.", "falha");
    inputAltBanner.focus();
    return;
  }

  enviando = true;
  const htmlOriginal = salvarBannerBtn.innerHTML;
  salvarBannerBtn.disabled = true;
  salvarBannerBtn.innerHTML =
    '<i class="fa-solid fa-spinner fa-spin"></i><span>Enviando…</span>';

  try {
    const formData = new FormData();
    formData.append("titulo", titulo);
    formData.append("alt", alt);
    formData.append("imagem", arquivoSelecionado);

    const resultado = await fetchInserirBanner(formData);

    if (resultado.erro) {
      mostrarToast(resultado.erro, "falha");
      return;
    }

    mostrarToast("Banner adicionado com sucesso.", "sucesso");

    fecharModalCriar();

    // Recarrega a lista do backend (fonte de verdade)
    await carregarBanners();
  } catch (erro) {
    console.error("Erro ao criar banner:", erro);
    mostrarToast("Não foi possível adicionar o banner.", "falha");
  } finally {
    enviando = false;
    salvarBannerBtn.disabled = false;
    salvarBannerBtn.innerHTML = htmlOriginal;
  }
});

/* =========================================================
   EXCLUSÃO
   ========================================================= */

function abrirModalExcluir(banner) {
  bannerParaExcluir = banner;
  modalExcluirTexto.textContent = `O banner "${banner.titulo}" será removido permanentemente. Essa ação não pode ser desfeita.`;
  modalExcluir.hidden = false;
}

function fecharModalExcluir() {
  bannerParaExcluir = null;
  modalExcluir.hidden = true;
}

/* =========================================================
   EVENTOS NA GRID
   ========================================================= */

gridEl.addEventListener("click", (e) => {
  // Excluir
  const btnExcluir = e.target.closest(".banner-excluir");
  if (btnExcluir) {
    if (btnExcluir.disabled) return;
    const id = Number(btnExcluir.dataset.id);
    const banner = banners.find((b) => b.id === id);
    if (!banner) return;
    abrirModalExcluir(banner);
    return;
  }

  // Adicionar
  const btnAdicionar = e.target.closest(".banner-add");
  if (btnAdicionar) {
    if (btnAdicionar.disabled) return;
    abrirModalCriar();
  }
});

cancelarExcluirBtn?.addEventListener("click", fecharModalExcluir);

modalExcluir?.addEventListener("click", (e) => {
  if (e.target === modalExcluir) fecharModalExcluir();
});

document.addEventListener("keydown", (e) => {
  if (e.key !== "Escape") return;
  if (!modalExcluir.hidden) fecharModalExcluir();
  if (!modalCriar.hidden) fecharModalCriar();
});

confirmarExcluirBtn?.addEventListener("click", async () => {
  if (!bannerParaExcluir) return;

  const id = bannerParaExcluir.id;
  const titulo = bannerParaExcluir.titulo;

  confirmarExcluirBtn.disabled = true;
  confirmarExcluirBtn.innerHTML =
    '<i class="fa-solid fa-spinner fa-spin"></i> Excluindo…';

  try {
    const resultado = await fetchDeletarBanner(id);

    if (resultado.erro) {
      mostrarToast(resultado.erro, "falha");
      return;
    }

    mostrarToast(`"${titulo}" foi excluído.`, "sucesso");

    fecharModalExcluir();

    // Atualiza local + re-renderiza
    banners = banners.filter((b) => b.id !== id);
    renderizar();
  } catch (erro) {
    console.error("Erro ao excluir banner:", erro);
    mostrarToast("Não foi possível excluir o banner.", "falha");
  } finally {
    confirmarExcluirBtn.disabled = false;
    confirmarExcluirBtn.textContent = "Sim, excluir";
  }
});

/* =========================================================
   EVENTOS DOS MODAIS
   ========================================================= */

fecharModalBannerBtn?.addEventListener("click", fecharModalCriar);
cancelarCriarBtn?.addEventListener("click", fecharModalCriar);

modalCriar?.addEventListener("click", (e) => {
  if (e.target === modalCriar) fecharModalCriar();
});

/* =========================================================
   INIT
   ========================================================= */

carregarBanners();
