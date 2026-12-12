import { createSlice } from "@reduxjs/toolkit";

// Seed catalogue. Anything the admin creates or edits is persisted locally in
// localStorage under the agreed `customCategories` key.
const seedCategories = [
    {
        id: "category_001",
        name: "Gaming Mice",
        description: "Gaming mice and accessories",
        image: "",
        createdAt: "2026-12-06"
    },
    {
        id: "category_002",
        name: "Keyboards",
        description: "Mechanical and membrane keyboards",
        image: "",
        createdAt: "2026-12-06"
    },
    {
        id: "category_003",
        name: "Headsets",
        description: "Gaming headsets and audio gear",
        image: "",
        createdAt: "2026-12-06"
    },
    {
        id: "category_004",
        name: "Monitors",
        description: "High refresh rate gaming monitors",
        image: "",
        createdAt: "2026-12-06"
    },
    {
        id: "category_005",
        name: "Controllers",
        description: "Gamepads and controllers",
        image: "",
        createdAt: "2026-12-06"
    },
    {
        id: "category_006",
        name: "Accessories",
        description: "Mousepads, cables and other accessories",
        image: "",
        createdAt: "2026-12-06"
    }
];

function loadCategories() {
    try {
        const stored = JSON.parse(localStorage.getItem("customCategories"));
        return Array.isArray(stored) ? stored : seedCategories;
    } catch (error) {
        return seedCategories;
    }
}

function persistCategories(categories) {
    localStorage.setItem("customCategories", JSON.stringify(categories));
}

const categoriesSlice = createSlice({
    name: "categories",
    initialState: {
        categories: loadCategories()
    },
    reducers: {
        addCategory: (state, action) => {
            state.categories.push(action.payload);
            persistCategories(state.categories);
        },
        updateCategory: (state, action) => {
            const { id, name, description, image } = action.payload;
            const category = state.categories.find((category) => category.id === id);

            if (category) {
                category.name = name;
                category.description = description;
                category.image = image;
                persistCategories(state.categories);
            }
        },
        deleteCategory: (state, action) => {
            state.categories = state.categories.filter((category) => category.id !== action.payload);
            persistCategories(state.categories);
        }
    }
});

export const { addCategory, updateCategory, deleteCategory } = categoriesSlice.actions;
export default categoriesSlice.reducer;
