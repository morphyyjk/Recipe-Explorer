import {
    loadRecipes,
    findRecipes,
    loadFavoriteRecipes,
    authenticateUser,
    fetchAuthProfile,
    addNewRecipe
} from "./data.js";

import { getRecipeById } from "./api.js";

import {
    renderRecipes,
    renderMessage,
    renderRecipeDetails,
    renderAuthHeader
} from "./render.js";

const AUTH_TOKEN_KEY = "authAccessToken";

let filteredRecipes = [];
let createdRecipes = [];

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

let accessToken = localStorage.getItem(AUTH_TOKEN_KEY) || "";
let currentUser = null;
let pendingCreateAfterLogin = false;

let showFavoritesOnly = false;
let currentRecipe = null;

function saveToken(token) {
    accessToken = token || "";

    if (accessToken) {
        localStorage.setItem(AUTH_TOKEN_KEY, accessToken);
    } else {
        localStorage.removeItem(AUTH_TOKEN_KEY);
    }
}

function updateFavoriteCount() {
    document.querySelector("#favorite-count").textContent =
        favoriteIds.length;
}

function getSortOptions() {
    const sortType = document.querySelector("#sort-select").value;

    if (sortType === "rating") {
        return {
            sortBy: "rating",
            order: "desc"
        };
    }

    if (sortType === "name") {
        return {
            sortBy: "name",
            order: "asc"
        };
    }

    return {
        sortBy: "",
        order: "asc"
    };
}

function sortFavoriteRecipes(recipes) {
    const sortOptions = getSortOptions();

    if (sortOptions.sortBy === "rating") {
        return recipes.sort((a, b) => b.rating - a.rating);
    }

    if (sortOptions.sortBy === "name") {
        return recipes.sort((a, b) =>
            a.name.localeCompare(b.name)
        );
    }

    return recipes;
}

function prependCreatedRecipes(baseRecipes) {
    if (createdRecipes.length === 0) {
        return baseRecipes;
    }

    const existingIds = new Set(baseRecipes.map(item => String(item.id)));
    const uniqueCreated = createdRecipes.filter(
        item => !existingIds.has(String(item.id))
    );

    return [...uniqueCreated, ...baseRecipes];
}

function clearLoginErrors() {
    document.querySelector("#username-error").textContent = "";
    document.querySelector("#password-error").textContent = "";
    document.querySelector("#login-error").textContent = "";
}

function clearCreateErrors() {
    document.querySelector("#recipe-name-error").textContent = "";
    document.querySelector("#recipe-cuisine-error").textContent = "";
    document.querySelector("#recipe-difficulty-error").textContent = "";
    document.querySelector("#create-form-error").textContent = "";
}

function showLoginScreen(noticeMessage = "") {
    clearLoginErrors();

    const noticeEl = document.querySelector("#auth-notice");

    if (noticeMessage) {
        noticeEl.textContent = noticeMessage;
        noticeEl.hidden = false;
    } else {
        noticeEl.textContent = "";
        noticeEl.hidden = true;
    }

    document.querySelector("#auth-section").hidden = false;
    document.querySelector("#create-section").hidden = true;
}

function hideAuthScreen() {
    pendingCreateAfterLogin = false;
    document.querySelector("#auth-section").hidden = true;
    document.querySelector("#auth-notice").hidden = true;
    document.querySelector("#auth-notice").textContent = "";
}

function openCreateScreen() {
    if (!accessToken || !currentUser) {
        pendingCreateAfterLogin = true;
        showLoginScreen("Войдите в аккаунт, чтобы создать рецепт.");
        return;
    }

    clearCreateErrors();
    document.querySelector("#auth-section").hidden = true;
    document.querySelector("#create-section").hidden = false;
}

function hideCreateScreen() {
    document.querySelector("#create-section").hidden = true;
}

async function restoreSession() {
    if (!accessToken) {
        currentUser = null;
        renderAuthHeader(null);
        showLoginScreen();
        return;
    }

    try {
        currentUser = await fetchAuthProfile(accessToken);
        renderAuthHeader(currentUser);
        hideAuthScreen();
    } catch (error) {
        console.error(error);
        saveToken("");
        currentUser = null;
        renderAuthHeader(null);
        showLoginScreen();
    }
}

async function updateRecipes() {
    const requestId = ++searchRequestId;

    currentRecipe = null;

    const sortOptions = getSortOptions();

    try {
        if (showFavoritesOnly) {
            filteredRecipes = await loadFavoriteRecipes(favoriteIds);

            sortFavoriteRecipes(filteredRecipes);
        } else {
            const searchText = document
                .querySelector("#search-input")
                .value
                .trim();

            if (searchText === "") {
                const loaded = await loadRecipes(
                    sortOptions.sortBy,
                    sortOptions.order
                );
                filteredRecipes = prependCreatedRecipes(loaded);
            } else {
                filteredRecipes = await findRecipes(
                    searchText,
                    sortOptions.sortBy,
                    sortOptions.order
                );
            }
        }

        if (requestId !== searchRequestId) {
            return;
        }

        document.querySelector("#results-count").textContent =
            `Показано рецептов: ${filteredRecipes.length}`;

        if (filteredRecipes.length === 0) {
            if (showFavoritesOnly) {
                renderMessage("В избранном пока пусто.");
            } else {
                renderMessage("Ничего не найдено.");
            }

            return;
        }

        renderRecipes(filteredRecipes, favoriteIds);

    } catch (error) {
        if (requestId !== searchRequestId) {
            return;
        }

        console.error(error);

        document.querySelector("#results-count").textContent =
            "Показано рецептов: 0";

        renderMessage("Не удалось загрузить рецепты.");
    }
}

async function init() {
    try {
        renderMessage("Загрузка рецептов...");

        updateFavoriteCount();

        await restoreSession();

        await updateRecipes();

    } catch (error) {
        console.error(error);

        renderMessage("Не удалось загрузить рецепты. Проверьте интернет.");
    }
}

async function searchByName() {
    await updateRecipes();
}

async function showRecipe(id) {
    const localCreated = createdRecipes.find(
        item => String(item.id) === String(id)
    );

    if (localCreated) {
        currentRecipe = localCreated;
        document.querySelector("#results-count").textContent =
            "Подробности рецепта";
        renderRecipeDetails(localCreated, favoriteIds);
        return;
    }

    const requestId = ++searchRequestId;

    try {
        renderMessage("Загрузка рецепта...");

        const recipe = await getRecipeById(id);

        if (requestId !== searchRequestId) {
            return;
        }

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
        if (requestId !== searchRequestId) {
            return;
        }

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

function validateCreateRecipeForm(values) {
    const errors = {};
    const trimmedName = values.name.trim();
    const trimmedCuisine = values.cuisine.trim();
    const allowedDifficulties = ["Easy", "Medium", "Hard"];

    if (trimmedName.length < 3 || trimmedName.length > 60) {
        errors.name = "Название должно содержать от 3 до 60 символов.";
    }

    if (trimmedCuisine.length < 3 || trimmedCuisine.length > 30) {
        errors.cuisine = "Кухня должна содержать от 3 до 30 символов.";
    }

    if (!allowedDifficulties.includes(values.difficulty)) {
        errors.difficulty = "Выберите сложность: Easy, Medium или Hard.";
    }

    return {
        isValid: Object.keys(errors).length === 0,
        errors,
        cleanValues: {
            name: trimmedName,
            cuisine: trimmedCuisine,
            difficulty: values.difficulty
        }
    };
}

document.querySelector("#login-view-button").addEventListener(
    "click",
    () => {
        showLoginScreen();
    }
);

document.querySelector("#cancel-login-button").addEventListener(
    "click",
    () => {
        hideAuthScreen();
    }
);

document.querySelector("#logout-button").addEventListener(
    "click",
    () => {
        saveToken("");
        currentUser = null;
        renderAuthHeader(null);
        hideCreateScreen();
        showLoginScreen();
    }
);

document.querySelector("#login-form").addEventListener(
    "submit",
    async (event) => {
        event.preventDefault();
        clearLoginErrors();

        const usernameInput = document.querySelector("#login-username");
        const passwordInput = document.querySelector("#login-password");
        const submitButton = document.querySelector("#login-submit");

        const username = usernameInput.value.trim();
        const password = passwordInput.value;

        let hasFieldError = false;

        if (!username) {
            document.querySelector("#username-error").textContent =
                "Введите логин.";
            hasFieldError = true;
        }

        if (!password) {
            document.querySelector("#password-error").textContent =
                "Введите пароль.";
            hasFieldError = true;
        }

        if (hasFieldError) {
            return;
        }

        submitButton.disabled = true;

        try {
            const authData = await authenticateUser(username, password);
            const token = authData.accessToken || authData.token || "";

            if (!token) {
                throw new Error("Неверный логин или пароль");
            }

            saveToken(token);
            currentUser = await fetchAuthProfile(token);
            renderAuthHeader(currentUser);

            const shouldOpenCreate = pendingCreateAfterLogin;
            hideAuthScreen();
            document.querySelector("#login-form").reset();

            if (shouldOpenCreate) {
                openCreateScreen();
            }
        } catch (error) {
            console.error(error);
            saveToken("");
            currentUser = null;
            renderAuthHeader(null);
            document.querySelector("#login-error").textContent =
                "неверный логин или пароль";
        } finally {
            submitButton.disabled = false;
        }
    }
);

document.querySelector("#create-view-button").addEventListener(
    "click",
    () => {
        openCreateScreen();
    }
);

document.querySelector("#cancel-create-button").addEventListener(
    "click",
    () => {
        hideCreateScreen();
    }
);

document.querySelector("#create-recipe-form").addEventListener(
    "submit",
    async (event) => {
        event.preventDefault();
        clearCreateErrors();

        if (!accessToken || !currentUser) {
            hideCreateScreen();
            openCreateScreen();
            return;
        }

        const name = document.querySelector("#recipe-name").value;
        const cuisine = document.querySelector("#recipe-cuisine").value;
        const difficulty = document.querySelector("#recipe-difficulty").value;
        const submitButton = document.querySelector("#create-recipe-submit");

        const validation = validateCreateRecipeForm({
            name,
            cuisine,
            difficulty
        });

        if (!validation.isValid) {
            if (validation.errors.name) {
                document.querySelector("#recipe-name-error").textContent =
                    validation.errors.name;
            }
            if (validation.errors.cuisine) {
                document.querySelector("#recipe-cuisine-error").textContent =
                    validation.errors.cuisine;
            }
            if (validation.errors.difficulty) {
                document.querySelector("#recipe-difficulty-error").textContent =
                    validation.errors.difficulty;
            }
            return;
        }

        submitButton.disabled = true;

        try {
            const createdRecipe = await addNewRecipe(validation.cleanValues);

            createdRecipes = [createdRecipe, ...createdRecipes];

            showFavoritesOnly = false;
            document.querySelector("#favorites-toggle").firstChild.textContent =
                "Показать избранное ";
            document.querySelector("#search-input").value = "";

            document.querySelector("#create-recipe-form").reset();
            hideCreateScreen();

            await updateRecipes();
        } catch (error) {
            console.error(error);
            document.querySelector("#create-form-error").textContent =
                "Не удалось сохранить рецепт. Попробуйте ещё раз.";
        } finally {
            submitButton.disabled = false;
        }
    }
);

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