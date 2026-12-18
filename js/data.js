import {
    getRecipes,
    searchRecipes as searchRecipesAPI,
    getRecipeById,
    loginUser as loginUserAPI,
    getCurrentUser as getCurrentUserAPI,
    createRecipe as createRecipeAPI
} from "./api.js";

export async function loadRecipes(sortBy = "", order = "asc") {
    return await getRecipes(sortBy, order);
}

export async function findRecipes(query, sortBy = "", order = "asc") {
    return await searchRecipesAPI(query, sortBy, order);
}

export async function loadFavoriteRecipes(ids) {
    const recipes = await Promise.all(
        ids.map(id => getRecipeById(id))
    );

    return recipes.filter(recipe => recipe !== null);
}

export async function authenticateUser(username, password) {
    return await loginUserAPI(username, password);
}

export async function fetchAuthProfile(accessToken) {
    return await getCurrentUserAPI(accessToken);
}

export async function addNewRecipe(formValues) {
    const payload = {
        name: formValues.name,
        cuisine: formValues.cuisine,
        difficulty: formValues.difficulty,
        ingredients: ["Ингредиенты уточняются"],
        instructions: ["Следуйте рецепту"],
        servings: 2,
        caloriesPerServing: 250,
        rating: 0,
        image: ""
    };

    const created = await createRecipeAPI(payload);

    return {
        ...created,
        id: created.id ?? `local-${Date.now()}`,
        name: created.name || formValues.name,
        cuisine: created.cuisine || formValues.cuisine,
        difficulty: created.difficulty || formValues.difficulty,
        rating: typeof created.rating === "number" ? created.rating : 0,
        image: created.image || ""
    };
}

export function prepareRecipe(recipe) {
    return {
        id: String(recipe.id ?? ""),
        name: recipe.name || "Без названия",
        image: recipe.image || "",
        cuisine: recipe.cuisine || "Не указано",
        difficulty: recipe.difficulty || "",
        rating: typeof recipe.rating === "number" ? recipe.rating : 0
    };
}