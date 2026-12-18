import { loadRecipes } from "./data.js";
import { renderRecipes, renderMessage } from "./render.js";

async function init() {
    try {
        renderMessage("Загрузка рецептов...");

        const recipes = await loadRecipes();

        renderRecipes(recipes);

    } catch (error) {
        console.error(error);

        renderMessage("Не удалось загрузить рецепты. Проверьте интернет.");
    }
}

init();
