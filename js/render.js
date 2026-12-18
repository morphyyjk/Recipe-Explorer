import { prepareRecipe } from "./data.js";

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, char => {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return entities[char];
    });
}

export function renderAuthHeader(user) {
    const loginButton = document.querySelector("#login-view-button");
    const profileBlock = document.querySelector("#user-profile");
    const avatarEl = document.querySelector("#user-avatar");
    const nameEl = document.querySelector("#user-name");

    if (user) {
        loginButton.hidden = true;
        profileBlock.hidden = false;

        const fullName = [user.firstName, user.lastName]
            .filter(Boolean)
            .join(" ") || user.username || "Пользователь";

        nameEl.textContent = fullName;
        avatarEl.src = user.image || "";
        avatarEl.alt = fullName;
        avatarEl.style.display = user.image ? "inline-block" : "none";
    } else {
        loginButton.hidden = false;
        profileBlock.hidden = true;
        avatarEl.src = "";
        avatarEl.alt = "";
        nameEl.textContent = "";
    }
}

export function renderRecipes(recipes, favoriteIds = []) {
    const recipesList = document.querySelector("#recipes-list");

    recipesList.innerHTML = "";

    if (recipes.length === 0) {
        renderMessage("Ничего не найдено.");
        return;
    }

    recipes.forEach(recipe => {
        const item = prepareRecipe(recipe);

        const card = document.createElement("div");
        card.className = "recipe-card";
        card.dataset.id = item.id;

        const isFavorite = favoriteIds.includes(String(item.id));

        const difficultyLine = item.difficulty
            ? `<p>Сложность: ${escapeHTML(item.difficulty)}</p>`
            : "";

        card.innerHTML = `
            <img
                src="${escapeHTML(item.image)}"
                alt="${escapeHTML(item.name)}"
            >

            <div class="recipe-info">
                <h3>${escapeHTML(item.name)}</h3>

                <p>Кухня: ${escapeHTML(item.cuisine)}</p>

                ${difficultyLine}

                <p>Рейтинг: ${escapeHTML(item.rating)}</p>

                <button
                    class="favorite-button"
                    data-id="${escapeHTML(item.id)}"
                >
                    ${isFavorite ? "Удалить из избранного" : "В избранное"}
                </button>
            </div>
        `;

        recipesList.append(card);
    });
}

export function renderMessage(message) {
    const recipesList = document.querySelector("#recipes-list");

    recipesList.innerHTML = "";

    const text = document.createElement("p");
    text.className = "empty-message";
    text.textContent = message;

    recipesList.append(text);
}

export function renderRecipeDetails(recipe, favoriteIds = []) {
    const recipesList = document.querySelector("#recipes-list");

    const isFavorite = favoriteIds.includes(String(recipe.id));

    const ingredients = Array.isArray(recipe.ingredients)
        ? recipe.ingredients
        : [];

    const instructions = Array.isArray(recipe.instructions)
        ? recipe.instructions
        : [];

    const difficultyLine = recipe.difficulty
        ? `<p>Сложность: ${escapeHTML(recipe.difficulty)}</p>`
        : "";

    recipesList.innerHTML = `
        <div class="recipe-details">

            <button id="back-button">
                Назад к рецептам
            </button>

            <h2>${escapeHTML(recipe.name || "Название отсутствует")}</h2>

            <img
                src="${escapeHTML(recipe.image || "")}"
                alt="${escapeHTML(recipe.name || "Рецепт")}"
            >

            <button
                class="favorite-button"
                data-id="${escapeHTML(recipe.id)}"
            >
                ${isFavorite ? "Удалить из избранного" : "В избранное"}
            </button>

            <p>Кухня: ${escapeHTML(recipe.cuisine || "Не указано")}</p>

            ${difficultyLine}

            <p>Рейтинг: ${escapeHTML(recipe.rating || 0)}</p>

            <h3>Ингредиенты:</h3>

            <ul>
                ${ingredients
                    .map(item => `<li>${escapeHTML(item)}</li>`)
                    .join("")}
            </ul>

            <h3>Приготовление:</h3>

            <ol>
                ${instructions
                    .map(item => `<li>${escapeHTML(item)}</li>`)
                    .join("")}
            </ol>

            <p>Порции: ${escapeHTML(recipe.servings || "Не указано")}</p>

            <p>Калории: ${escapeHTML(recipe.caloriesPerServing || "Не указано")}</p>

        </div>
    `;
}