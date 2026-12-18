import { prepareRecipe } from "./data.js";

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

        card.innerHTML = `
            <img src="${item.image}" alt="${item.name}">

            <div class="recipe-info">
                <h3>${item.name}</h3>

                <p>Кухня: ${item.cuisine}</p>

                <p>Рейтинг: ${item.rating}</p>

                <button
                    class="favorite-button"
                    data-id="${item.id}"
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

    recipesList.innerHTML = `
        <div class="recipe-details">

            <button id="back-button">
                Назад к рецептам
            </button>

            <h2>${recipe.name || "Название отсутствует"}</h2>

            <img
                src="${recipe.image || ""}"
                alt="${recipe.name || "Рецепт"}"
            >

            <button
                class="favorite-button"
                data-id="${recipe.id}"
            >
                ${isFavorite ? "Удалить из избранного" : "В избранное"}
            </button>

            <p>Кухня: ${recipe.cuisine || "Не указано"}</p>

            <p>Рейтинг: ${recipe.rating || 0}</p>

            <h3>Ингредиенты:</h3>

            <ul>
                ${(recipe.ingredients || [])
                    .map(item => `<li>${item}</li>`)
                    .join("")}
            </ul>

            <h3>Приготовление:</h3>

            <ol>
                ${(recipe.instructions || [])
                    .map(item => `<li>${item}</li>`)
                    .join("")}
            </ol>

            <p>Порции: ${recipe.servings || "Не указано"}</p>

            <p>Калории: ${recipe.caloriesPerServing || "Не указано"}</p>

        </div>
    `;
}
