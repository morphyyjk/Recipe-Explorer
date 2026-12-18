import { loadRecipes, findRecipes } from "./data.js";
import { getRecipeById } from "./api.js";

import {
    renderRecipes,
    renderMessage,
    renderRecipeDetails
} from "./render.js";

let allRecipes = [];
let filteredRecipes = [];
let searchResults = [];

let searchTimer;
let searchRequestId = 0;

let favoriteIds = [];

try {
    const savedFavorites = JSON.parse(
        localStorage.getItem("favorites")
    );

    if (Array.isArray(savedFavorites)) {
        favoriteIds = [...new Set(savedFavorites.map(String))];
    }
} catch (error) {
    favoriteIds = [];
}

let showFavoritesOnly = false;
let currentRecipe = null;

function updateFavoriteCount() {
    document.querySelector("#favorite-count").textContent =
        favoriteIds.length;
}

function updateRecipes() {
    const sortType = document.querySelector("#sort-select").value;

    filteredRecipes = [...searchResults];

    if (showFavoritesOnly) {
        filteredRecipes = filteredRecipes.filter(recipe =>
            favoriteIds.includes(String(recipe.id))
        );
    }

    if (sortType === "rating") {
        filteredRecipes.sort((a, b) => b.rating - a.rating);
    }

    if (sortType === "name") {
        filteredRecipes.sort((a, b) =>
            a.name.localeCompare(b.name)
        );
    }

    document.querySelector("#results-count").textContent =
        `Показано рецептов: ${filteredRecipes.length}`;

    if (filteredRecipes.length === 0) {
        if (showFavoritesOnly && favoriteIds.length === 0) {
            renderMessage("В избранном пока пусто.");
        } else {
            renderMessage("Ничего не найдено.");
        }

        return;
    }

    renderRecipes(filteredRecipes, favoriteIds);
}

async function init() {
    try {
        renderMessage("Загрузка рецептов...");

        allRecipes = await loadRecipes();

        searchResults = allRecipes;

        updateFavoriteCount();
        updateRecipes();

    } catch (error) {
        console.error(error);

        renderMessage("Не удалось загрузить рецепты. Проверьте интернет.");
    }
}

async function searchByName() {
    const searchText = document
        .querySelector("#search-input")
        .value
        .toLowerCase()
        .trim();

    const requestId = ++searchRequestId;

    if (searchText === "") {
        searchResults = allRecipes;
        updateRecipes();
        return;
    }

    try {
        renderMessage("Поиск рецептов...");

        const recipes = await findRecipes(searchText);

        if (requestId !== searchRequestId) {
            return;
        }

        searchResults = recipes;

        updateRecipes();

    } catch (error) {
        if (requestId !== searchRequestId) {
            return;
        }

        console.error(error);

        document.querySelector("#results-count").textContent =
            "Показано рецептов: 0";

        renderMessage("Не удалось выполнить поиск.");
    }
}

async function showRecipe(id) {
    try {
        renderMessage("Загрузка рецепта...");

        const recipe = await getRecipeById(id);

        if (!recipe) {
            currentRecipe = null;
            renderMessage("Рецепт не найден.");
            return;
        }

        currentRecipe = recipe;

        document.querySelector("#results-count").textContent =
            "Подробности рецепта";

        renderRecipeDetails(recipe, favoriteIds);

    } catch (error) {
        console.error(error);

        currentRecipe = null;

        renderMessage("Не удалось загрузить рецепт.");
    }
}

function toggleFavorite(id) {
    id = String(id);

    if (favoriteIds.includes(id)) {
        favoriteIds = favoriteIds.filter(
            favoriteId => favoriteId !== id
        );
    } else {
        favoriteIds.push(id);
    }

    localStorage.setItem(
        "favorites",
        JSON.stringify(favoriteIds)
    );

    updateFavoriteCount();

    if (currentRecipe) {
        renderRecipeDetails(currentRecipe, favoriteIds);
    } else {
        updateRecipes();
    }
}

document.querySelector("#recipes-list").addEventListener(
    "click",
    async (event) => {

        const backButton = event.target.closest("#back-button");

        if (backButton) {
            currentRecipe = null;
            updateRecipes();
            return;
        }

        const favoriteButton = event.target.closest(".favorite-button");

        if (favoriteButton) {
            toggleFavorite(favoriteButton.dataset.id);
            return;
        }

        const card = event.target.closest(".recipe-card");

        if (card) {
            await showRecipe(card.dataset.id);
        }
    }
);

document.querySelector("#search-input").addEventListener(
    "input",
    () => {
        clearTimeout(searchTimer);
        searchRequestId++;

        searchTimer = setTimeout(() => {
            searchByName();
        }, 400);
    }
);

document.querySelector("#sort-select").addEventListener(
    "change",
    () => {
        updateRecipes();
    }
);

document.querySelector("#favorites-toggle").addEventListener(
    "click",
    () => {
        showFavoritesOnly = !showFavoritesOnly;

        const button = document.querySelector("#favorites-toggle");

        if (showFavoritesOnly) {
            button.firstChild.textContent = "Показать все рецепты ";
        } else {
            button.firstChild.textContent = "Показать избранное ";
        }

        updateRecipes();
    }
);

init();
