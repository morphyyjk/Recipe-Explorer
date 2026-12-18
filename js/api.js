const API_URL = "https://dummyjson.com";

export async function getRecipes() {
    const response = await fetch(`${API_URL}/recipes?limit=0`);

    if (!response.ok) {
        throw new Error("Не удалось загрузить рецепты");
    }

    const data = await response.json();

    return data.recipes;
}

export async function searchRecipes(query) {
    const response = await fetch(
        `${API_URL}/recipes/search?q=${encodeURIComponent(query)}&limit=0`
    );

    if (!response.ok) {
        throw new Error("Ошибка поиска рецептов");
    }

    const data = await response.json();

    return data.recipes;
}

export async function getRecipeById(id) {
    const response = await fetch(`${API_URL}/recipes/${id}`);

    if (response.status === 404) {
        return null;
    }

    if (!response.ok) {
        throw new Error("Не удалось загрузить рецепт");
    }

    return await response.json();
}
