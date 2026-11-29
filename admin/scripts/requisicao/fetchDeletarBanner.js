// ./admin/scripts/requisicao/fetchDeletarBanner.js
import url from "../../../ambiente.js";

/**
 * Deleta um banner.
 * @param {number} id
 * @returns {Promise<{ mensagem?: string, erro?: string }>}
 */
export async function fetchDeletarBanner(id) {
  try {
    const resposta = await fetch(`${url}/rotasprivadas/deletarBanner/${id}`, {
      method: "DELETE",
      credentials: "include",
    });

    const data = await resposta.json().catch(() => ({}));

    if (!resposta.ok) {
      return {
        erro: data.erro || data.mensagem || `Erro ${resposta.status}`,
      };
    }

    return data;
  } catch (erro) {
    console.error("Erro ao excluir banner:", erro);
    return { erro: "Não foi possível excluir o banner." };
  }
}
