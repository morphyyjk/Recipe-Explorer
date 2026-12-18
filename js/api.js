const API_URL = "https://dummyjson.com";

export async function getRecipes(sortBy = "", order = "asc") {
    let url = `${API_URL}/recipes?limit=30`;

    if (sortBy) {
        url += `&sortBy=${sortBy}&order=${order}`;
    }

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Не удалось загрузить рецепты");
    }

    const data = await response.json();

    return data.recipes;
}

export async function searchRecipes(query, sortBy = "", order = "asc") {
    let url = `${API_URL}/recipes/search?q=${encodeURIComponent(query)}&limit=30`;

    if (sortBy) {
        url += `&sortBy=${sortBy}&order=${order}`;
    }

    const response = await fetch(url);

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

export async function loginUser(username, password) {
    const response = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            username,
            password
        })
    });

    if (!response.ok) {
        throw new Error("Неверный логин или пароль");
    }

    return await response.json();
}

export async function getCurrentUser(accessToken) {
    const response = await fetch(`${API_URL}/auth/me`, {
        headers: {
            "Authorization": `Bearer ${accessToken}`
        }
    });

    if (!response.ok) {
        throw new Error("Не удалось получить данные профиля");
    }

    return await response.json();
}

export async function createRecipe(recipeData) {
    const response = await fetch(`${API_URL}/recipes/add`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(recipeData)
    });

    if (!response.ok) {
        throw new Error("Не удалось создать рецепт");
    }

    return await response.json();
}