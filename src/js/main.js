/**
 * NutriPlan - Main Entry Point
 *
 * This is the main entry point for the application.
 * Import your modules and initialize the app here.
 */
"use strict";
import {
  Sidebar,
  UiDisplayMeals,
  UiDisplayareas,
  SearchMeals,
  UiDisplaycategories,
  icons,
  UiDisplayProducts,
  UiDisplayBarcode,
  FoodLogDaily,
  FoodLogWeekly,
  addProductToLog,
} from "./ui/components.js";
let AllSections = document.querySelectorAll("section");
let API_KEY = "QqJt7XfNddkEboqbPiDRRf6WcHoP1aHuPsPeCBQP";
let foodLogDaily;
let foodLogWeekly;

window.addEventListener("DOMContentLoaded", () => {
  const today = new Date();
  document.getElementById("foodlog-date").textContent =
    today.toLocaleDateString("en-US", {
      weekday: "long",
      month: "short",
      day: "numeric",
    });
});

const appLoading = document.getElementById("app-loading-overlay");
const btncat = document.querySelector(".btncat");
function showLoader() {
  appLoading.classList.remove("loading");
}
function hideLoader() {
  appLoading.classList.add("loading");
}
function showLoadered() {
  btncat.classList.remove("loading");
  document.getElementById("products-grid").classList.add("hidden");
}
function hideLoadeedr() {
  btncat.classList.add("loading");
  document.getElementById("products-grid").classList.remove("hidden");
}

// open-close sidebar
const sidebar = new Sidebar({
  sideBarSelector: "#sidebar",
  overlaySelector: "#sidebar-overlay",
  sidebarToggleSelector: "#header-menu-btn",
  sidebarCloseBtnSelector: "#sidebar-close-btn",
});
let allMeals = [];
let displayMeals = [];
class MealService {
  async getMeals() {
    const response = await fetch(
      "https://nutriplan-api.vercel.app/api/meals/search?q=&page=1&limit=25",
    );
    if (response.ok) {
      let data = await response.json();
      console.log("data from API:", data);
      return data.results;
    } else {
      console.log("Error");
      return [];
    }
  }
}
const mealService = new MealService();
async function loadMeals() {
  showLoader();
  allMeals = await mealService.getMeals();
  displayMeals = [...allMeals];
  new UiDisplayMeals(displayMeals).render();
  // new UiDisplayMeals(allMeals).render();
  new SearchMeals({
    inputSelector: "search-input",
    allMeals: allMeals,
    onResults: (filteredMeals) => {
      new UiDisplayMeals(filteredMeals).render();
    },
  });
  hideLoader();
}
class AreasService {
  async getareas() {
    const response = await fetch(
      "https://nutriplan-api.vercel.app/api/meals/areas",
    );
    if (response.ok) {
      let data = await response.json();
      const limitedItems = data.results.slice(0, 10);
      console.log("data from API:", data);
      return limitedItems;
    } else {
      console.log("Error");
      return [];
    }
  }
}
const areasService = new AreasService();
async function loadAreas() {
  showLoader();
  const areas = await areasService.getareas();
  console.log("All Meals:", allMeals);
  console.log("Areas:", areas);
  const ui = new UiDisplayareas(areas, allMeals, displayMeals);
  ui.render();
  const areasContainer = document.getElementById("areasContainer");
  areasContainer.addEventListener("click", (e) => {
    const btn = e.target.closest("button");
    if (!btn) return;
    const selectedArea = btn.dataset.area;
    if (selectedArea === "All Recipes") {
      displayMeals = [...allMeals];
    } else {
      displayMeals = allMeals.filter((meal) => meal.area === selectedArea);
    }
    const uiMeals = new UiDisplayMeals(displayMeals);
    uiMeals.render();
  });

  hideLoader();
}
class FilterMealsService {
  async getMealsByCategory(category) {
    const response = await fetch(
      `https://nutriplan-api.vercel.app/api/meals/filter?category=${category}&page=1&limit=25`,
    );
    if (response.ok) {
      let data = await response.json();
      const limitedItems = data.results.slice(0, 25);
      console.log("data from API:", data);
      return limitedItems;
    } else {
      console.log("Error");
      return [];
    }
  }
}
const filterMealsService = new FilterMealsService();
async function loadFilterMeals(category) {
  // showLoader();
  allMeals = await filterMealsService.getMealsByCategory(category);
  new UiDisplayMeals(allMeals).render();
  // new SearchMeals({
  // inputSelector: "search-input",
  // allMeals,
  // onResults: (filteredMeals) => {
  // new UiDisplayMeals(filteredMeals).render();
  // }  });
  // hideLoader();
}
class CategoryService {
  async getcategories() {
    const response = await fetch(
      "https://nutriplan-api.vercel.app/api/meals/categories",
    );
    if (response.ok) {
      let data = await response.json();
      const limitedItems = data.results.slice(0, 12);
      console.log("data from API:", data);
      return limitedItems;
    } else {
      console.log("Error");
      return [];
    }
  }
}
const categoriesService = new CategoryService();
async function loadCategories() {
  showLoader();
  const categories = await categoriesService.getcategories();
  const iconsArray = icons;
  const ui = new UiDisplaycategories(categories, iconsArray);
  ui.render();
  const categoriesGrid = document.getElementById("categories-grid");
  categoriesGrid.addEventListener("click", (e) => {
    console.log("hi");
    const card = e.target.closest(".category-card");
    if (!card) return;
    const selectedCategory = card.dataset.category;
    loadFilterMeals(selectedCategory);
    // displayMeals = allMeals.filter(meal => meal.category === selectedCategory);
    // const uiMeals = new UiDisplayMeals(displayMeals);
    // uiMeals.render();
  });
  hideLoader();
}
document.addEventListener("DOMContentLoaded", async () => {
  await loadMeals();
  await loadAreas();
  await loadCategories();
  await loadFilterMeals(category);
});

// // ===== Meal Details Logic =====
async function showMealDetails(mealId) {
  showLoader();
  const mealSection = document.getElementById("meal-details");
  const allRecipesSection = document.getElementById("all-recipes-section");
  const heroImg = mealSection.querySelector("img");
  const heroTitle = mealSection.querySelector("h1");
  const heroCategory = mealSection.querySelectorAll(
    ".bg-emerald-500, .bg-blue-500, .bg-purple-500",
  );
  const heroServings = document.getElementById("hero-servings");
  const heroCalories = document.getElementById("hero-calories");
  const ingredientsContainer = mealSection.querySelector(
    ".grid-cols-1.md\\:grid-cols-2",
  );
  const instructionsContainer = mealSection.querySelector(".space-y-4");
  const videoFrame = mealSection.querySelector("iframe");
  const logMealBtn = document.getElementById("log-meal-btn");
  const overlayscreen = document.getElementById("overlay-screen");
  const nutritionFactsContainer = document.getElementById(
    "nutrition-facts-container",
  );

  const response = await fetch(
    `https://nutriplan-api.vercel.app/api/meals/${mealId}`,
  );
  if (!response.ok) {
    console.log("Error fetching meal details");
    hideLoader();
    return;
  }
  const data = await response.json();
  const meal = data.result;
  const ingredientsList = meal.ingredients.map(
    (ing) => `${ing.measure} ${ing.ingredient}`,
  );

  const nutritionRes = await fetch(
    "https://nutriplan-api.vercel.app/api/nutrition/analyze",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": "QqJt7XfNddkEboqbPiDRRf6WcHoP1aHuPsPeCBQP",
      },
      body: JSON.stringify({
        recipeName: meal.name,
        ingredients: ingredientsList,
      }),
    },
  );

  let calories;
  let protein;
  let fat;
  let carbs;
  let fiber;
  let sugar;
  let servings;
  let nutritionData;

  if (nutritionRes.ok) {
    nutritionData = await nutritionRes.json();
    console.log("FULL nutrition response:", nutritionData);
    if (nutritionData && nutritionData.data && nutritionData.data.perServing) {
      const n = nutritionData.data.perServing;
      calories = Math.round(n.calories ?? calories);
      protein = Math.round(n.protein ?? protein);
      fat = Math.round(n.fat ?? fat);
      carbs = Math.round(n.carbs ?? carbs);
      fiber = Math.round(n.fiber ?? fiber);
      sugar = Math.round(n.sugar ?? sugar);
      servings = nutritionData.data.servings || servings;
    }
  }
  heroImg.src = meal.thumbnail;
  heroImg.alt = meal.name;
  heroTitle.textContent = meal.name;

  if (heroCategory.length >= 3) {
    heroCategory[0].textContent = meal.category || "";
    heroCategory[1].textContent = meal.area || "";
    if (meal.tags && Array.isArray(meal.tags) && meal.tags.length == 1) {
      heroCategory[2].textContent = meal.tags[0];
    } else {
      heroCategory[2].remove();
    }
  }

  heroServings.textContent = `${servings} servings`;
  heroCalories.textContent = `${calories} cal/serving`;

  ingredientsContainer.innerHTML = "";
  for (let i = 0; i < meal.ingredients.length; i++) {
    const ing = meal.ingredients[i];
    ingredientsContainer.innerHTML += `
    <div
                    class="flex items-center gap-3 p-3 bg-gray-50 rounded-xl hover:bg-emerald-50 transition-colors"
                  >
                    <input
                      type="checkbox"
                      class="ingredient-checkbox w-5 h-5 text-emerald-600 rounded border-gray-300"
                    />
                    <span class="text-gray-700">
                      <span class="font-medium text-gray-900">${ing.measure}</span> ${ing.ingredient}
                    </span>
                  </div>
    `;
  }

  instructionsContainer.innerHTML = "";
  for (let k = 0; k < meal.instructions.length; k++) {
    const step = meal.instructions[k];
    instructionsContainer.innerHTML += `
    <div
                    class="flex gap-4 p-4 rounded-xl hover:bg-gray-50 transition-colors"
                  >
                    <div
                      class="w-10 h-10 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold shrink-0"
                    >
                      ${k + 1}
                    </div>
                    <p class="text-gray-700 leading-relaxed pt-2">
                      ${step}
                    </p>
                  </div>
    `;
  }
  const TARGETS = {
    calories: 2000,
    protein: 100,
    carbs: 220,
    fat: 400,
    fiber: 80,
    sugar: 250,
  };
  function percentOfTarget(value, target) {
    if (!value || !target) return 0;
    return Math.min(100, Math.round((value / target) * 100));
  }

  const caloriesP = percentOfTarget(calories, TARGETS.calories);
  const proteinP = percentOfTarget(protein, TARGETS.protein);
  const carbsP = percentOfTarget(carbs, TARGETS.carbs);
  const fatP = percentOfTarget(fat, TARGETS.fat);
  const fiberP = percentOfTarget(fiber, TARGETS.fiber);
  const sugarP = percentOfTarget(sugar, TARGETS.sugar);

  nutritionFactsContainer.innerHTML = `
    <p class="text-sm text-gray-500 mb-4">Per serving</p>
                  <div
                    class="text-center py-4 mb-4 bg-linear-to-br from-emerald-50 to-teal-50 rounded-xl"
                  >
                    <p class="text-sm text-gray-600">Calories per serving</p>
                    <p class="text-4xl font-bold text-emerald-600">${calories}</p>
                    <p class="text-xs text-gray-500 mt-1">Total: ${nutritionData.data.totals.calories} cal</p>
                  </div>

                  <div class="space-y-4">
                    <div class="flex items-center justify-between">
                      <div class="flex items-center gap-2">
                        <div class="w-3 h-3 rounded-full bg-emerald-500"></div>
                        <span class="text-gray-700">Protein</span>
                      </div>
                      <span class="font-bold text-gray-900">${protein}g</span>
                    </div>
                    <div class="w-full bg-gray-100 rounded-full h-2">
                      <div
                        class="bg-emerald-500 h-2 rounded-full"
                        style="width: ${proteinP}%"
                      ></div>
                    </div>

                    <div class="flex items-center justify-between">
                      <div class="flex items-center gap-2">
                        <div class="w-3 h-3 rounded-full bg-blue-500"></div>
                        <span class="text-gray-700">Carbs</span>
                      </div>
                      <span class="font-bold text-gray-900">${carbs}g</span>
                    </div>
                    <div class="w-full bg-gray-100 rounded-full h-2">
                      <div
                        class="bg-blue-500 h-2 rounded-full"
                        style="width: ${carbsP}%"
                      ></div>
                    </div>

                    <div class="flex items-center justify-between">
                      <div class="flex items-center gap-2">
                        <div class="w-3 h-3 rounded-full bg-purple-500"></div>
                        <span class="text-gray-700">Fat</span>
                      </div>
                      <span class="font-bold text-gray-900">${fat}g</span>
                    </div>
                    <div class="w-full bg-gray-100 rounded-full h-2">
                      <div
                        class="bg-purple-500 h-2 rounded-full"
                        style="width: ${fatP}%"
                      ></div>
                    </div>

                    <div class="flex items-center justify-between">
                      <div class="flex items-center gap-2">
                        <div class="w-3 h-3 rounded-full bg-orange-500"></div>
                        <span class="text-gray-700">Fiber</span>
                      </div>
                      <span class="font-bold text-gray-900">${fiber}g</span>
                    </div>
                    <div class="w-full bg-gray-100 rounded-full h-2">
                      <div
                        class="bg-orange-500 h-2 rounded-full"
                        style="width: ${fiberP}%"
                      ></div>
                    </div>

                    <div class="flex items-center justify-between">
                      <div class="flex items-center gap-2">
                        <div class="w-3 h-3 rounded-full bg-pink-500"></div>
                        <span class="text-gray-700">Sugar</span>
                      </div>
                      <span class="font-bold text-gray-900">${sugar}g</span>
                    </div>
                    <div class="w-full bg-gray-100 rounded-full h-2">
                      <div
                        class="bg-pink-500 h-2 rounded-full"
                        style="width: ${sugarP}%"
                      ></div>
                    </div>
                  </div>

                  <div class="mt-6 pt-6 border-t border-gray-100">
                    <h3 class="text-sm font-semibold text-gray-900 mb-3">
                      Vitamins & Minerals (% Daily Value)
                    </h3>
                    <div class="grid grid-cols-2 gap-3 text-sm">
                      <div class="flex justify-between">
                        <span class="text-gray-600">Vitamin A</span>
                        <span class="font-medium">15%</span>
                      </div>
                      <div class="flex justify-between">
                        <span class="text-gray-600">Vitamin C</span>
                        <span class="font-medium">25%</span>
                      </div>
                      <div class="flex justify-between">
                        <span class="text-gray-600">Calcium</span>
                        <span class="font-medium">4%</span>
                      </div>
                      <div class="flex justify-between">
                        <span class="text-gray-600">Iron</span>
                        <span class="font-medium">12%</span>
                      </div>
                    </div>
                  </div>
  `;

  if (meal.youtube) {
    const videoId = meal.youtube.split("v=")[1]?.split("&")[0];
    videoFrame.src = `https://www.youtube.com/embed/${videoId}`;
  } else {
    videoFrame.src = "https://www.youtube.com/embed/4aZr5hZXP_s";
  }

  function showOverlay() {
    overlayscreen.style.display = "block";
    setTimeout(() => {
      overlayscreen.style.opacity = "1";
    }, 10);
  }

  function hideOverlay() {
    overlayscreen.style.opacity = "0";
    setTimeout(() => {
      overlayscreen.style.display = "none";
    }, 300);
  }

  // Log This Meal
  logMealBtn.dataset.mealId = meal.id;

  logMealBtn.onclick = () => {
    showOverlay();
    overlayscreen.innerHTML = `
  <div class="fixed inset-0 bg-gray-800 bg-opacity-50 flex items-center justify-center">
    <!-- Modal Box -->
    <div class="bg-white rounded-2xl w-50 p-6 shadow-xl">
      
      <!-- Header -->
      <div class="flex items-center gap-4">
        <img src=${meal.thumbnail}
            alt="${meal.name}"
            class="w-14 h-14 rounded-lg object-cover" />
        
        <div>
          <h2 class="text-xl font-semibold">Log This Meal</h2>
          <p class="text-gray-500 text-sm mt-1">${meal.name}</p>
        </div>
      </div>

      <!-- Servings -->
      <div class="mt-6">
        <p class="text-sm text-gray-500 font-medium">Number of Servings</p>

        <div class="flex items-center gap-4 mt-3">
          <button id="minusBtn" class="w-10 h-10 rounded-lg bg-gray-100 text-gray-600 font-bold text-xl hover:bg-gray-200 transition">−</button>

          <div id="servingsCount" class="w-16 h-12 rounded-lg bg-white border border-gray-200 flex items-center justify-center font-semibold text-lg">
            1
          </div>
          
          <button id="plusBtn" class="w-10 h-10 rounded-lg bg-gray-100 text-gray-600 font-bold text-xl hover:bg-gray-200 transition">+</button>
        </div>
      </div>

      <!-- Nutrition Box -->
      <div class="mt-6 bg-green-50 rounded-lg p-5">
        <p class="text-sm text-gray-600">Estimated nutrition per serving:</p>

        <div class="flex justify-between mt-4">
          <div class="text-center">
            <p class="text-lg font-bold text-green-700">${calories}</p>
            <p class="text-xs text-gray-500">Calories</p>
          </div>
          <div class="text-center">
            <p class="text-lg font-bold text-blue-600">${protein}g</p>
            <p class="text-xs text-gray-500">Protein</p>
          </div>
          <div class="text-center">
            <p class="text-lg font-bold text-orange-500">${carbs}g</p>
            <p class="text-xs text-gray-500">Carbs</p>
          </div>
          <div class="text-center">
            <p class="text-lg font-bold text-purple-600">${fat}g</p>
            <p class="text-xs text-gray-500">Fat</p>
          </div>
        </div>
      </div>

      <!-- Buttons -->
      <div class="mt-6 flex gap-4">
        <button id="cancelBtn" class="flex-1 h-12 rounded-xl bg-gray-100 text-gray-700 font-semibold hover:bg-gray-200 transition">
          Cancel
        </button>

        <button id="logBtn" class="flex-1 h-12 rounded-xl bg-blue-600 text-white font-semibold hover:bg-blue-700 transition">
          Log Meal
        </button>
      </div>
    </div>
  </div>`;
    console.log("hi");
    // alert(`Logged meal: ${meal.name}`);
    document.getElementById("cancelBtn").onclick = () => {
      hideOverlay();
    };
    const plusBtn = document.getElementById("plusBtn");
    const minusBtn = document.getElementById("minusBtn");
    const servingsCount = document.getElementById("servingsCount");

    plusBtn.addEventListener("click", () => {
      let value = Number(servingsCount.textContent);
      servingsCount.textContent = value + 0.5;
    });

    minusBtn.addEventListener("click", () => {
      let value = Number(servingsCount.textContent);
      if (value > 0.5) {
        servingsCount.textContent = value - 0.5;
      }
    });

    document.getElementById("logBtn").onclick = () => {
      const currentServings = Number(servingsCount.textContent);
      const totalCalories = calories * currentServings;
      const productToLog = {
        name: meal.name,
        brand: meal.brand || "Meal",
        loggedAt: new Date().toLocaleString(),
        nutrients: {
          calories: calories * currentServings,
          protein: protein * currentServings,
          carbs: carbs * currentServings,
          fat: fat * currentServings,
        },
      };
      addProductToLog(productToLog);
      foodLogDaily.render();
      foodLogWeekly.render();

      console.log("hi");
      Swal.fire({
        position: "top-center",
        icon: "success",
        title: "Meal Logged!",
        text: `${meal.name} (${currentServings} serving) has been added to your daily log.+${totalCalories} calories`,
        showConfirmButton: false,
        timer: 1500,
      });

      hideOverlay();
    };
  };

  allRecipesSection.classList.add("hidden");
  document.getElementById("search-filters-section").classList.add("hidden");
  document.getElementById("meal-categories-section").classList.add("hidden");
  mealSection.classList.remove("hidden");

  hideLoader();
}
document.getElementById("recipes-grid").addEventListener("click", (e) => {
  const card = e.target.closest(".recipe-card");
  if (!card) return;
  const mealId = card.dataset.mealId;
  showMealDetails(mealId);
});
document.getElementById("back-to-meals-btn").addEventListener("click", () => {
  document.getElementById("meal-details").classList.add("hidden");
  document.getElementById("all-recipes-section").classList.remove("hidden");
  document.getElementById("search-filters-section").classList.remove("hidden");
  document.getElementById("meal-categories-section").classList.remove("hidden");
});

// -------------------------------------------------------

let allProducts = [];
let displayProducts = [];
let prodecutValue = document.getElementById("product-search-input");
let searchProductBtn = document.getElementById("search-product-btn");

class ProductService {
  async getProducts(Productvalue) {
    const response = await fetch(
      `https://nutriplan-api.vercel.app/api/products/search?q=${Productvalue}&page=1&limit=24`,
    );
    if (response.ok) {
      let dataProducts = await response.json();
      console.log("data from API:", dataProducts.results);
      return dataProducts.results;
    } else {
      console.log("Error");
      return [];
    }
  }
}
const productService = new ProductService();
async function loadProducts(Productvalue) {
  if (!prodecutValue) {
    console.log("Empty search string — no API call");
    allProducts = [];
    displayProducts = [];
    new UiDisplayProducts(displayProducts).render();
    return;
  }
  showLoadered();
  allProducts = await productService.getProducts(Productvalue);
  console.log("allProducts:", allProducts);
  displayProducts = [...allProducts];
  new UiDisplayProducts(displayProducts).render();
  hideLoadeedr();
}

prodecutValue.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    const Productvalue = prodecutValue.value.toLowerCase().trim();
    loadProducts(Productvalue);
    prodecutValue.value = "";
    document.querySelector(".hiddenproduct").style.display = "none";
  }
});

searchProductBtn.addEventListener("click", () => {
  const Productvalue = prodecutValue.value.toLowerCase().trim();
  console.log("User typed:", Productvalue);
  if (Productvalue === "") {
    document.querySelector(".hiddenproduct").style.display = "block";
    console.log("Empty input — skip API");
    displayProducts = [];
    new UiDisplayProducts(displayProducts).render();

    return;
  }
  loadProducts(Productvalue);
  prodecutValue.value = "";
  document.querySelector(".hiddenproduct").style.display = "none";
});

class ProductsService {
  async getproductsservice(categoryAPI) {
    const response = await fetch(
      `https://nutriplan-api.vercel.app/api/products/category/${categoryAPI}`,
    );
    if (response.ok) {
      let data = await response.json();
      const limitedItems = data.results.slice(0, 10);
      console.log("data from API:", data);
      return limitedItems;
    } else {
      console.log("Error");
      return [];
    }
  }
}
const ProductsServicecat = new ProductsService();

async function loadProductCategories(category) {
  showLoadered();
  const products = await ProductsServicecat.getproductsservice(category);

  // data is already array
  new UiDisplayProducts(products).render();
  hideLoadeedr();
}

const categoriesContainer = document.getElementById("product-categories");

categoriesContainer.addEventListener("click", (e) => {
  const btn = e.target.closest(".product-category-btn");
  if (!btn) return;

  const categoryAPI = btn.dataset.category;
  loadProductCategories(categoryAPI);
  document.querySelector(".hiddenproduct").style.display = "none";
});

// ------------------------------------------------

const filterButtons = document.querySelectorAll(".nutri-score-filter");
const productsGrid = document.getElementById("products-grid");
for (let i = 0; i < filterButtons.length; i++) {
  filterButtons[i].addEventListener("click", (e) => {
    const grade = e.currentTarget.dataset.grade;
    filterAndRender(grade);
  });
}

function filterAndRender(grade) {
  let productsToShow = allProducts;

  if (grade) {
    productsToShow = allProducts.filter((p) => p.nutritionGrade === grade);
  }
  if (productsToShow.length === 0) {
    productsToShow = allProducts;
  }
  render(productsToShow);
}

function render(products) {
  let cartona = "";

  for (let i = 0; i < products.length; i++) {
    const product = products[i];
    cartona += `
      <div
        class="product-card bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all cursor-pointer group"
        data-barcode="${product.barcode}"
      >
        <div
          class="relative h-40 bg-gray-100 flex items-center justify-center overflow-hidden"
        >
          <img
            class="w-full h-full object-contain group-hover:scale-110 transition-transform duration-300"
            src="${product.image}"
            alt="${product.name}"
            loading="lazy"
          />

          <!-- Nutri-Score Badge -->
          <div
            class="absolute top-2 left-2 bg-green-500 text-white text-xs font-bold px-2 py-1 rounded uppercase"
          >
            Nutri-Score ${product.nutritionGrade.toUpperCase()}
          </div>

          <!-- NOVA Badge -->
          <div
            class="absolute top-2 right-2 bg-lime-500 text-white text-xs font-bold w-6 h-6 rounded-full flex items-center justify-center"
            title="NOVA ${product.novaGroup}"
          >
            ${product.novaGroup}
          </div>
        </div>

        <div class="p-4">
          <p class="text-xs text-emerald-600 font-semibold mb-1 truncate">
            ${product.brand}
          </p>
          <h3 class="font-bold text-gray-900 mb-2 line-clamp-2 group-hover:text-emerald-600 transition-colors">
            ${product.name}
          </h3>

          <div class="flex items-center gap-3 text-xs text-gray-500 mb-3">
            <span><i class="fa-solid fa-weight-scale mr-1"></i>${product.nutrients.fiber}g</span>
            <span><i class="fa-solid fa-fire mr-1"></i>${product.nutrients.calories} kcal/100g</span>
          </div>

          <div class="grid grid-cols-4 gap-1 text-center">
            <div class="bg-emerald-50 rounded p-1.5">
              <p class="text-xs font-bold text-emerald-700">${product.nutrients.protein}g</p>
              <p class="text-[10px] text-gray-500">Protein</p>
            </div>
            <div class="bg-blue-50 rounded p-1.5">
              <p class="text-xs font-bold text-blue-700">${product.nutrients.carbs}g</p>
              <p class="text-[10px] text-gray-500">Carbs</p>
            </div>
            <div class="bg-purple-50 rounded p-1.5">
              <p class="text-xs font-bold text-purple-700">${product.nutrients.fat}g</p>
              <p class="text-[10px] text-gray-500">Fat</p>
            </div>
            <div class="bg-orange-50 rounded p-1.5">
              <p class="text-xs font-bold text-orange-700">${product.nutrients.sugar}g</p>
              <p class="text-[10px] text-gray-500">Sugar</p>
            </div>
          </div>
        </div>
      </div>
    `;
  }
  productsGrid.innerHTML = cartona;
}

let prodectbarcode;
let displaybarcode;
let barcodeInput = document.getElementById("barcode-input");
let barcodeBtn = document.getElementById("lookup-barcode-btn");

class BarcodeService {
  async getBarcode(barcodeValue) {
    const response = await fetch(
      `https://nutriplan-api.vercel.app/api/products/barcode/${barcodeValue}`,
    );
    if (response.ok) {
      let dataBarcode = await response.json();
      console.log("data from API:", dataBarcode.result);
      return dataBarcode.result;
    } else {
      console.log("Error");
      return null;
    }
  }
}
const barcodeService = new BarcodeService();

async function loadBarcode(barcodeValue) {
  if (!barcodeValue) {
    console.log("Empty search string — no API call");
    prodectbarcode = null;
    displaybarcode = null;
    new UiDisplayBarcode(null).render();
    return;
  }

  prodectbarcode = await barcodeService.getBarcode(barcodeValue);
  console.log("prodectbarcode:", prodectbarcode);
  displaybarcode = prodectbarcode;
  new UiDisplayBarcode(displaybarcode, foodLogDaily, foodLogWeekly).render();
}

barcodeInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") {
    const barcodeValue = Number(barcodeInput.value.trim());
    loadBarcode(barcodeValue);
    barcodeInput.value = "";
  }
});
barcodeBtn.addEventListener("click", () => {
  const barcodeValue = Number(barcodeInput.value.trim());
  console.log("User typed:", barcodeValue);
  if (!barcodeValue) {
    alert("Please enter a barcode value");
    console.log("Empty input — skip API");
    new UiDisplayBarcode(null).render();
    document.querySelector(".sidebar-overlayscreen2").style.display = "none";
    return;
  } else {
    document.querySelector(".sidebar-overlayscreen2").style.display = "block";
  }
  loadBarcode(barcodeValue);
  barcodeInput.value = "";
});

// -------------Food Log------------------

document.addEventListener("DOMContentLoaded", () => {
  foodLogWeekly = new FoodLogWeekly();
  foodLogDaily = new FoodLogDaily(foodLogWeekly);

  foodLogDaily.render();
  foodLogWeekly.render();
});
