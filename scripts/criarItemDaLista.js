import gerarDiaDaSemana from "./gerarDiaDaSemana.js";
import { getTranslation } from "./i18n.js";

const inputItem = document.getElementById("input-item");
const inputQtd = document.getElementById("input-qtd"); 

/**
 * Cria um objeto de item com base nos inputs do formulário.
 * Retorna o objeto do item ou null se o input estiver vazio.
 */
export function criarObjetoItem() {
    const valorInput = inputItem.value.trim();
    
    let quantidade = parseInt(inputQtd.value, 10);
    if (isNaN(quantidade) || quantidade <= 0) {
        quantidade = 1;
    }

    if (valorInput === "") {
        alert(getTranslation('alert_empty_item'));
        return null; 
    }

    const valorCapitalizado = valorInput.charAt(0).toUpperCase() + valorInput.slice(1);

    // Limpa os inputs após criar o objeto
    inputItem.value = "";
    inputQtd.value = "1";
    inputItem.focus();

    return {
        id: new Date().getTime(), // ID único baseado no timestamp
        nome: valorCapitalizado,
        quantidade: quantidade,
        data: gerarDiaDaSemana(),
        comprado: false // Novo estado para o checkbox
    };
}

/**
 * Cria o elemento HTML (<li>) para um item da lista.
 * @param {object} item - O objeto do item a ser renderizado.
 * @param {function} onToggle - Função chamada quando o checkbox é clicado.
 * @param {function} onDelete - Função chamada quando o botão de deletar é clicado.
 */
export function criarElementoItem(item, onToggle, onDelete) {
    const itemDaLista = document.createElement("li");
    itemDaLista.dataset.id = item.id; // Adiciona o ID ao elemento para referência

    const containerPrincipal = document.createElement("div");
    containerPrincipal.classList.add("item-principal");

    const containerItemDaLista = document.createElement("div");
    containerItemDaLista.classList.add("lista-item-container");

    const inputCheckbox = document.createElement("input");
    inputCheckbox.type = "checkbox";
    inputCheckbox.id = "checkbox-" + item.id;
    inputCheckbox.classList.add("input-checkbox");
    inputCheckbox.checked = item.comprado; // Define o estado do checkbox
    
    const nomeItem = document.createElement("p");
    nomeItem.innerText = `${item.quantidade}x ${item.nome}`; 
    nomeItem.style.textDecoration = item.comprado ? "line-through" : "none";

    inputCheckbox.addEventListener('click', function () {
        // Atualiza o estilo diretamente no DOM ao clicar
        nomeItem.style.textDecoration = inputCheckbox.checked ? "line-through" : "none";
        onToggle(item.id); // Chama a função de toggle passando o ID
    });

    containerItemDaLista.appendChild(inputCheckbox);
    containerItemDaLista.appendChild(nomeItem);

    const botaoDeletar = document.createElement("button");
    botaoDeletar.classList.add("botao-deletar");
    botaoDeletar.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>`;

    botaoDeletar.addEventListener("click", () => {
        onDelete(item.id, `${item.quantidade}x ${item.nome}`); // Passa o ID e o nome para o confirm
    });

    containerPrincipal.appendChild(containerItemDaLista);
    containerPrincipal.appendChild(botaoDeletar);

    itemDaLista.appendChild(containerPrincipal);

    const itemData = document.createElement("p");
    itemData.innerText = item.data;
    itemData.classList.add("texto-data")
    itemDaLista.appendChild(itemData);

    return itemDaLista;
}