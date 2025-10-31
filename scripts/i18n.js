let translations = {};

/**
 * Carrega o arquivo de tradução para o idioma selecionado.
 * @param {string} lang - O código do idioma (ex: 'pt-br', 'en').
 * @returns {Promise<void>}
 */
async function loadTranslations(lang) {
    try {
        // O fetch funciona corretamente com um servidor local (Live Server)
        const response = await fetch(`./locales/${lang}.json`);
        if (!response.ok) {
            throw new Error(`Falha ao carregar arquivo de tradução para ${lang}`);
        }
        translations = await response.json();
    } catch (error) {
        console.error(error);
        // Em caso de erro, tenta carregar o idioma padrão para não quebrar a UI
        if (lang !== 'pt-br') {
            await loadTranslations('pt-br');
        }
    }
}

/**
 * Retorna a tradução para uma chave específica.
 * @param {string} key - A chave de tradução (ex: 'slogan').
 * @param {object} replacements - Um objeto para substituir variáveis no texto (ex: {itemName: 'Maçã'}).
 * @returns {string}
 */
export function getTranslation(key, replacements = {}) {
    let text = translations[key] || `[${key}]`; // Mostra a chave se a tradução não for encontrada
    for (const placeholder in replacements) {
        text = text.replace(`{${placeholder}}`, replacements[placeholder]);
    }
    return text;
}

/**
 * Define o idioma atual e carrega as traduções correspondentes.
 * @param {string} lang - O código do idioma a ser definido.
 * @returns {Promise<void>}
 */
export async function setLanguage(lang) {
    // Garante que o idioma seja válido, senão usa o padrão
    const languageToLoad = ['pt-br', 'en', 'es', 'fr', 'de', 'zh-cn', 'hi'].includes(lang) ? lang : 'pt-br';
    await loadTranslations(languageToLoad);
}