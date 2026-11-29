// ./admin/scripts/requisicao/fetchCapturarBanners.js
import url from "../../../ambiente.js";

/**
 * Busca todos os banners cadastrados.
 * @returns {Promise<Array|{ erro: string }>}
 */
export async function fetchCapturarBanners() {
  try {
    const resposta = await fetch(`${url}/banners`, {
      method: "GET",
      credentials: "include",
    });

    if (!resposta.ok) {
      throw new Error(`HTTP ${resposta.status}`);
    }

    const dados = await resposta.json();
    return Array.isArray(dados) ? dados : [];
  } catch (erro) {
    console.error("Erro ao carregar banners:", erro);
    return { erro: "Não foi possível carregar os banners." };
  }
}
