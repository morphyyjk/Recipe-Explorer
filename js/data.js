import { getRecipes } from "./api.js";

export let recipes = [];

export async function loadRecipes() {
    recipes = await getRecipes();

    return recipes;
}

export function prepareRecipe(recipe) {
    return {
        id: recipe.id,
        name: recipe.name || "Название отсутствует",
        image: recipe.image || "",
        cuisine: recipe.cuisine || "Не указано",
        rating: recipe.rating || 0
    };
}
