import { criarObjetoItem, criarElementoItem } from "./scripts/criarItemDaLista.js";
import verificarListaVazia from "./scripts/verificarListaVazia.js";
import { salvarListaNoStorage, carregarListaDoStorage, carregarListasSalvas, salvarNovaLista, salvarMultiplasListas } from "./scripts/storage.js";
import { setLanguage, getTranslation } from "./scripts/i18n.js";

const listaDeCompras = document.getElementById("lista-de-compras");
const formItem = document.getElementById("form-item");
const botaoLimpar = document.getElementById("limpar-lista");
const botaoOrdenar = document.getElementById("botao-ordenar");
const dropdownListas = document.getElementById("saved-lists-dropdown");
const botaoCarregar = document.getElementById("carregar-lista");
const botaoSalvar = document.getElementById("salvar-lista");
const botaoDeletar = document.getElementById("deletar-lista");
const langSelector = document.getElementById("lang-select");

// O "estado" da nossa aplicação: a lista de itens.
let listaDeItens = [];

// Função para renderizar toda a lista na tela
function renderizarListaInicial() {
    // Limpa a lista atual no HTML
    listaDeCompras.innerHTML = '';

    // Cria e adiciona cada item do nosso array de estado
    listaDeItens.forEach(item => {
        const elementoItem = criarElementoItem(item, handleToggleItem, confirmarExclusao);
        listaDeCompras.appendChild(elementoItem);
    });

    verificarListaVazia(listaDeCompras);
    salvarListaNoStorage(listaDeItens);
}

// Função para lidar com a adição de um novo item
function handleAddItem(evento) {
    evento.preventDefault();
    const novoItem = criarObjetoItem();

    if (novoItem) {
        listaDeItens.push(novoItem); // Adiciona ao nosso array de estado
        salvarListaNoStorage(listaDeItens);

        // Cria o elemento HTML e o adiciona ao DOM com animação
        const elementoItem = criarElementoItem(novoItem, handleToggleItem, confirmarExclusao);
        elementoItem.style.animation = 'fadeIn 0.3s ease-out';
        listaDeCompras.appendChild(elementoItem);

        verificarListaVazia(listaDeCompras);
    }
}

// Função que pede confirmação e inicia a animação de exclusão
function confirmarExclusao(id, nome) {
    if (confirm(getTranslation('confirm_delete_item', { itemName: nome }))) {
        const itemParaRemover = document.querySelector(`[data-id='${id}']`);
        if (itemParaRemover) {
            itemParaRemover.style.animation = 'fadeOut 0.3s ease-out forwards';

            // Espera a animação terminar para remover o item
            itemParaRemover.addEventListener('animationend', () => {
                handleDeleteItem(id);
            }, { once: true }); // O listener é removido após ser executado uma vez
        }
    }
}

// Função que efetivamente remove o item dos dados e do DOM
function handleDeleteItem(id) {    
    listaDeItens = listaDeItens.filter(item => item.id !== id); // Remove do array
    salvarListaNoStorage(listaDeItens);

    // Remove o elemento do DOM (já invisível pela animação)
    const itemElement = document.querySelector(`[data-id='${id}']`);
    if (itemElement) itemElement.remove();

    verificarListaVazia(listaDeCompras);
}

// Função para lidar com o clique no checkbox (marcar/desmarcar)
function handleToggleItem(id) {
    const item = listaDeItens.find(item => item.id === id);
    if (item) {
        item.comprado = !item.comprado; // Atualiza o estado
        salvarListaNoStorage(listaDeItens); // Salva a mudança
    }
}

// Adiciona o listener para o formulário
formItem.addEventListener("submit", (evento) => {
    handleAddItem(evento);
});

// Adiciona o listener para o botão de limpar tudo
botaoLimpar.addEventListener("click", () => {
    // Só mostra o confirm se a lista não estiver vazia
    if (listaDeItens.length > 0) {
        if (confirm(getTranslation('confirm_clear_list'))) {
            listaDeItens = []; // Esvazia o array de estado
            salvarListaNoStorage(listaDeItens); // Atualiza o storage
            listaDeCompras.innerHTML = ''; // Limpa o HTML da lista
            verificarListaVazia(listaDeCompras); // Mostra a mensagem de lista vazia
        }
    }
});

// Adiciona o listener para o botão de ordenar
botaoOrdenar.addEventListener("click", () => {
    if (listaDeItens.length > 1) {
        listaDeItens.sort((a, b) => {
            return a.nome.localeCompare(b.nome);
        });
        renderizarListaInicial(); // Re-renderiza a lista na nova ordem
    }
});

// --- NOVAS FUNÇÕES PARA GERENCIAR LISTAS ---

function popularDropdown() {
    const listasSalvas = carregarListasSalvas();
    dropdownListas.innerHTML = `<option value="">${getTranslation('manager_select_default')}</option>`;

    for (const nomeDaLista in listasSalvas) {
        const option = document.createElement('option');
        option.value = nomeDaLista;
        option.textContent = nomeDaLista;
        dropdownListas.appendChild(option);
    }
}

botaoSalvar.addEventListener('click', () => {
    const nomeDaLista = prompt(getTranslation('prompt_save_list'));
    document.querySelectorAll('[data-i18n-key]').forEach(element => {
        element.textContent = getTranslation(element.dataset.i18nKey);
    });
    if (nomeDaLista && nomeDaLista.trim() !== "") {
        if (listaDeItens.length === 0) {
            alert(getTranslation('alert_cannot_save_empty_list'));
            return;
        }
        salvarNovaLista(nomeDaLista.trim(), listaDeItens);
        popularDropdown();
        alert(getTranslation('alert_list_saved', { listName: nomeDaLista.trim() }));
    } else if (nomeDaLista !== null) { // Se o usuário não cancelou, mas deixou em branco
        alert(getTranslation('alert_empty_list_name'));
    }
});

botaoCarregar.addEventListener('click', () => {
    const nomeDaLista = dropdownListas.value;
    if (nomeDaLista) {
        const listasSalvas = carregarListasSalvas();
        listaDeItens = listasSalvas[nomeDaLista];
        renderizarListaInicial();
        popularDropdown(); // Atualiza o dropdown
        alert(getTranslation('alert_list_loaded', { listName: nomeDaLista }));
    } else {
        alert(getTranslation('manager_select_default'));
    }
});

botaoDeletar.addEventListener('click', () => {
    const nomeDaLista = dropdownListas.value;
    if (nomeDaLista) {
        if (confirm(getTranslation('confirm_delete_item', { itemName: nomeDaLista }))) {
            const listasSalvas = carregarListasSalvas();
            delete listasSalvas[nomeDaLista];
            salvarMultiplasListas(listasSalvas);
            popularDropdown();
            alert(getTranslation('alert_list_deleted', { listName: nomeDaLista }));
        }
    } else {
        alert(getTranslation('manager_select_default'));
    }
});

/**
 * Aplica as traduções a todos os elementos marcados na página.
 */
function applyTranslations() {
    document.querySelectorAll('[data-i18n-key]').forEach(element => {
        element.textContent = getTranslation(element.dataset.i18nKey);
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach(element => {
        element.placeholder = getTranslation(element.dataset.i18nPlaceholder);
    });
    popularDropdown(); // Repopula o dropdown com o texto traduzido
}

langSelector.addEventListener('change', async (event) => {
    const newLang = event.target.value;
    localStorage.setItem('cartlist_lang', newLang); // Salva a preferência do usuário
    await setLanguage(newLang);
    applyTranslations();
});

async function inicializar() {
    const savedLang = localStorage.getItem('cartlist_lang') || 'pt-br';
    langSelector.value = savedLang;
    await setLanguage(savedLang);

    listaDeItens = carregarListaDoStorage(); // Carrega os dados
    renderizarListaInicial(); // Renderiza a lista pela primeira vez, sem animações
    applyTranslations(); // Aplica as traduções em toda a UI
}

// Inicia a aplicação quando a página carrega
inicializar();