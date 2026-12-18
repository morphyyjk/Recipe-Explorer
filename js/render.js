import { prepareRecipe } from "./data.js";

export function renderRecipes(recipes) {
    const recipesList = document.querySelector("#recipes-list");

    recipesList.innerHTML = "";

    recipes.forEach(recipe => {
        const item = prepareRecipe(recipe);

        const card = document.createElement("div");
        card.className = "recipe-card";

        card.innerHTML = `
            <img src="${item.image}" alt="${item.name}">
            <h3>${item.name}</h3>
            <p>Кухня: ${item.cuisine}</p>
            <p>Рейтинг: ${item.rating}</p>
        `;

        recipesList.append(card);
    });
}

export function renderMessage(message) {
    const recipesList = document.querySelector("#recipes-list");

    recipesList.innerHTML = `<p>${message}</p>`;
}
