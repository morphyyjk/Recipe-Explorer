const API_URL = "https://dummyjson.com";

export async function getRecipes() {
    const response = await fetch(`${API_URL}/recipes?limit=30`);

    if (!response.ok) {
        throw new Error("Ошибка загрузки рецептов");
    }

    const data = await response.json();

    return data.recipes;
}

export async function getRecipeById(id) {
    const response = await fetch(`${API_URL}/recipes/${id}`);

    if (!response.ok) {
        throw new Error("Рецепт не найден");
    }

    return await response.json();
}
