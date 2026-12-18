import {
    getRecipes,
    searchRecipes as searchRecipesAPI
} from "./api.js";

export async function loadRecipes() {
    return await getRecipes();
}

export async function findRecipes(query) {
    return await searchRecipesAPI(query);
}

export function prepareRecipe(recipe) {
    return {
        id: String(recipe.id),
        name: recipe.name || "Без названия",
        image: recipe.image || "",
        cuisine: recipe.cuisine || "Не указано",
        rating: recipe.rating || 0
    };
}
