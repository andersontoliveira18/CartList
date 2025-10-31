const CHAVE_LISTA_ATUAL = 'cartlist_lista_atual';
const CHAVE_LISTAS_SALVAS = 'cartlist_listas_salvas';

export function salvarListaNoStorage(lista) {
    // Salva a lista que está sendo usada no momento
    localStorage.setItem(CHAVE_LISTA_ATUAL, JSON.stringify(lista));
}

export function carregarListaDoStorage() {
    // Carrega a lista que estava sendo usada
    const listaSalva = localStorage.getItem(CHAVE_LISTA_ATUAL);
    return listaSalva ? JSON.parse(listaSalva) : [];
}

export function carregarListasSalvas() {
    // Carrega o objeto com todas as listas salvas
    const listas = localStorage.getItem(CHAVE_LISTAS_SALVAS);
    return listas ? JSON.parse(listas) : {};
}

export function salvarMultiplasListas(listas) {
    // Salva o objeto com todas as listas
    localStorage.setItem(CHAVE_LISTAS_SALVAS, JSON.stringify(listas));
}

export function salvarNovaLista(nome, lista) {
    const listasSalvas = carregarListasSalvas();
    listasSalvas[nome] = lista;
    salvarMultiplasListas(listasSalvas);
}