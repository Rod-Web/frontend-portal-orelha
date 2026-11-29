// ./admin/scripts/requisicao/fetchInserirBanner.js
import url from "../../../ambiente.js";

/**
 * Insere um novo banner (multipart/form-data por causa da imagem).
 * @param {FormData} formData - campos: titulo, alt, imagem (File)
 * @returns {Promise<{ mensagem?: string, erro?: string, banner?: object }>}
 */
export async function fetchInserirBanner(formData) {
  try {
    const resposta = await fetch(`${url}/rotasprivadas/inserirBanner`, {
      method: "POST",
      credentials: "include",
      body: formData,
      // ⚠️ NÃO definir Content-Type — o navegador adiciona
      // o boundary automaticamente quando body é FormData
    });

    const data = await resposta.json().catch(() => ({}));

    if (!resposta.ok) {
      return {
        erro: data.erro || data.mensagem || `Erro ${resposta.status}`,
      };
    }

    return data;
  } catch (erro) {
    console.error("Erro ao inserir banner:", erro);
    return { erro: "Não foi possível inserir o banner." };
  }
}
