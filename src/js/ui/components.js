// =========== Loading Spinner Design ============
/*
<div class="flex items-center justify-center py-12">
    <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
</div>
donee
*/

// =========== Empty State Design ============
/*
<div class="flex flex-col items-center justify-center py-12 text-center">
    <div class="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
        <i class="fa-solid fa-search text-gray-400 text-2xl"></i>
    </div>
    <p class="text-gray-500 text-lg">No recipes found</p>
    <p class="text-gray-400 text-sm mt-2">Try searching for something else</p>
</div>
*/
"use strict";

const LOG_STORAGE_KEY = "loggedProducts";

export function getLoggedProducts() {
  return JSON.parse(localStorage.getItem(LOG_STORAGE_KEY)) || [];
}

export function setLoggedProducts(products) {
  localStorage.setItem("loggedProducts", JSON.stringify(products));
}

export function addProductToLog(product) {
  const now = new Date();
  product.loggedAt = now.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });
  product.loggedDate = now.toISOString().split("T")[0];
  // const time = now.toLocaleTimeString("en-US", {
  //   hour: "2-digit",
  //   minute: "2-digit",
  // });
  // const date = now.toISOString().split("T")[0];
  // product.loggedAt = time;
  // product.loggedDate = date;
  const products = getLoggedProducts();
  products.push(product);
  localStorage.setItem(LOG_STORAGE_KEY, JSON.stringify(products));
}

export function removeLoggedProduct(index) {
  const products = getLoggedProducts();
  products.splice(index, 1);
  localStorage.setItem("loggedProducts", JSON.stringify(products));
}
export function clearLoggedProducts() {
  localStorage.removeItem(LOG_STORAGE_KEY);
}

export class Sidebar {
  constructor({
    sideBarSelector,
    overlaySelector,
    sidebarToggleSelector,
    sidebarCloseBtnSelector,
    navLinksSelector = "#sidebar a",
    sectionSelector = ".app-section",
    headerSelector = "#header-name",
  }) {
    this.sideBar = document.querySelector(sideBarSelector);
    this.overlay = document.querySelector(overlaySelector);
    this.sidebarToggle = document.querySelector(sidebarToggleSelector);
    this.sidebarCloseBtn = document.querySelector(sidebarCloseBtnSelector);
    this.navLinks = document.querySelectorAll(navLinksSelector);
    this.sections = document.querySelectorAll(sectionSelector);
    this.header = document.querySelector(headerSelector);

    this.initEvents();
    this.initNavLinks();

    this.openSectionFromURL();
    window.addEventListener("popstate", () => {
      this.openSectionFromURL();
    });
  }

  initEvents() {
    this.sidebarToggle.addEventListener("click", (e) => {
      e.stopPropagation();
      this.showSidebar();
    });
    this.sideBar.addEventListener("click", (e) => {
      e.stopPropagation();
    });
    this.sidebarCloseBtn.addEventListener("click", () => {
      this.closeSidebar();
    });

    this.overlay.addEventListener("click", () => this.closeSidebar());
    document.body.addEventListener("click", () => {
      if (window.innerWidth <= 1024) {
        this.closeSidebar();
      }
    });
    window.addEventListener("resize", () => {
      if (window.innerWidth > 1024) {
        this.sideBar.style.transform = "translateX(0)";
        this.overlay.style.display = "none";
      } else {
        this.sideBar.style.transform = "translateX(-100%)";
      }
    });
  }

  initNavLinks() {
    for (let i = 0; i < this.navLinks.length; i++) {
      this.navLinks[i].addEventListener("click", (e) => {
        e.preventDefault();

        for (let j = 0; j < this.navLinks.length; j++) {
          this.navLinks[j].classList.remove(
            "bg-emerald-50",
            "text-emerald-700",
          );
          this.navLinks[j].classList.add("text-gray-600", "hover:bg-gray-50");
        }

        e.currentTarget.classList.remove("text-gray-600", "hover:bg-gray-50");
        e.currentTarget.classList.add("bg-emerald-50", "text-emerald-700");

        if (window.innerWidth <= 1024) {
          this.closeSidebar();
        }

        for (let k = 0; k < this.sections.length; k++) {
          this.sections[k].classList.add("hidden");
        }

        const targetId = e.currentTarget.dataset.section;
        const targetSection = document.getElementById(targetId);
        if (targetSection) {
          targetSection.classList.remove("hidden");
        }
        if (targetId === "all-recipes-section") {
          const extraSections = [
            "meal-categories-section",
            "search-filters-section",
          ];
          for (let x = 0; x < extraSections.length; x++) {
            const sec = document.getElementById(extraSections[x]);
            if (sec) sec.classList.remove("hidden");
          }
        }
        this.updateHeaderTitle(targetId);
        history.pushState(null, "", `#${targetId}`);
      });
    }
  }
  updateHeaderTitle(sectionId) {
    const titles = {
      "all-recipes-section": "Meals & Recipes",
      "products-section": "Product Scanner",
      "foodlog-section": "Food Log",
    };

    const title = titles[sectionId] || "Dashboard";
    if (this.header) {
      this.header.innerText = title;
    }
  }
  openSectionFromURL() {
    const path = window.location.pathname.replace("#", "");
    const validLink = Array.from(this.navLinks).find(
      (link) => link.dataset.section === path,
    );
    if (validLink) {
      validLink.click();
    } else {
      this.navLinks[0].click();
    }
  }

  showSidebar() {
    this.sideBar.style.transform = "translateX(0)";
    this.showOverlay();
  }

  closeSidebar() {
    this.sideBar.style.transform = "translateX(-100%)";
    this.hideOverlay();
  }

  showOverlay() {
    this.overlay.style.display = "block";
    setTimeout(() => {
      this.overlay.style.opacity = "1";
    }, 10);
  }

  hideOverlay() {
    this.overlay.style.opacity = "0";
    setTimeout(() => {
      this.overlay.style.display = "none";
    }, 300);
  }
}
export class UiDisplayMeals {
  constructor(meals) {
    this.meals = meals;
  }
  render() {
    const recipesGrid = document.getElementById("recipes-grid");
    let cartona = "";
    for (let i = 0; i < this.meals.length; i++) {
      const meal = this.meals[i];
      cartona += `
            <div
              class="recipe-card bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-lg transition-all cursor-pointer group"
              data-meal-id="${meal.id}"
            >
              <div class="relative h-48 overflow-hidden">
                <img
                  class="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  src="${meal.thumbnail}"
                  alt="${meal.name}"
                  loading="lazy"
                />
                <div class="absolute bottom-3 left-3 flex gap-2">
                  <span
                    class="px-2 py-1 bg-white/90 backdrop-blur-sm text-xs font-semibold rounded-full text-gray-700"
                  >
                    ${meal.category}
                  </span>
                  <span
                    class="px-2 py-1 bg-emerald-500 text-xs font-semibold rounded-full text-white"
                  >
                    ${meal.area}
                  </span>
                </div>
              </div>
              <div class="p-4">
                <h3
                  class="text-base font-bold text-gray-900 mb-1 group-hover:text-emerald-600 transition-colors line-clamp-1"
                >
                  ${meal.name}
                </h3>
                <p class="text-xs text-gray-600 mb-3 line-clamp-2">
                ${
                  meal.instructions
                    ? meal.instructions.slice(0, 60) + "..."
                    : "Delicious recipe to try!"
                }
                </p>
                <div class="flex items-center justify-between text-xs">
                  <span class="font-semibold text-gray-900">
                    <i class="fa-solid fa-utensils text-emerald-600 mr-1"></i>
                    ${meal.category}
                  </span>
                  <span class="font-semibold text-gray-500">
                    <i class="fa-solid fa-globe text-blue-500 mr-1"></i>
                    ${meal.area}
                  </span>
                </div>
              </div>
            </div>
            `;
    }

    recipesGrid.innerHTML = cartona;
  }
}
export class UiDisplayareas {
  constructor(areas, allMealsRef, displayMealsRef) {
    this.areas = areas;
    this.allMeals = allMealsRef;
    this.displayMeals = displayMealsRef;
  }
  render() {
    const areasContainer = document.getElementById("areasContainer");
    let cartona = `<button
    data-area="All Recipes"
              class="px-4 py-2 bg-emerald-600 text-white rounded-full font-medium text-sm whitespace-nowrap hover:bg-emerald-700 transition-all"
            >
              All  Cuisines
            </button>`;
    for (let i = 0; i < this.areas.length; i++) {
      const area = this.areas[i];
      cartona += `
              <button
              data-area="${area.name}"
                class="px-4 py-2 bg-gray-100 text-gray-700 rounded-full font-medium text-sm whitespace-nowrap hover:bg-gray-200 transition-all "
              >
                ${area.name}
              </button>
            `;
    }
    areasContainer.innerHTML = cartona;
    const buttons = areasContainer.querySelectorAll("button");
    for (let i = 0; i < buttons.length; i++) {
      buttons[i].addEventListener("click", (e) => {
        const selectedArea = e.currentTarget.dataset.area;

        for (let j = 0; j < buttons.length; j++) {
          buttons[j].classList.remove(
            "bg-emerald-600",
            "text-white",
            "active-area",
          );
          buttons[j].classList.add("bg-gray-100", "text-gray-700");
        }

        e.currentTarget.classList.remove("bg-gray-100", "text-gray-700");
        e.currentTarget.classList.add(
          "bg-emerald-600",
          "text-white",
          "active-area",
        );

        if (selectedArea === "All Recipes") {
          this.displayMealsRef.length = 0;
          this.displayMeals.push(...this.Meals);
        } else {
          this.displayMeals.length = 0;
          this.displayMeals.push(
            ...this.allMeals.filter((meal) => meal.area === selectedArea),
          );
        }

        new UiDisplayMeals(this.displayMeals).render();
      });
    }
  }
}
export class SearchMeals {
  constructor({ inputSelector, allMeals, onResults }) {
    this.searchInput = document.getElementById(inputSelector);
    this.allMeals = allMeals;
    this.onResults = onResults;
    this.timeoutId = null;
    this.init();
  }
  init() {
    if (!this.searchInput) return;
    this.searchInput.addEventListener("input", (e) => {
      clearTimeout(this.timeoutId);
      this.timeoutId = setTimeout(() => {
        this.handleSearch(e.target.value);
      }, 1000);
    });
  }
  handleSearch(value) {
    const query = value.toLowerCase();
    const filteredMeals = this.allMeals.filter((meal) =>
      meal.name.toLowerCase().includes(query),
    );
    this.onResults(filteredMeals);
  }
}
export const icons = [
  {
    icon: `<i class="fa-solid fa-drumstick-bite"></i>`,
    stylebg: `from-rose-400 to-red-500`,
    styleborder: `border-red-200 hover:border-red-400`,
  },
  {
    icon: `<i class="fa-solid fa-drumstick-bite"></i>`,
    stylebg: `from-amber-400 to-orange-500`,
    styleborder: `border-amber-200 hover:border-amber-400`,
  },
  {
    icon: `<i class="fa-solid fa-cake-candles"></i>`,
    stylebg: `from-pink-400 to-rose-500`,
    styleborder: `border-pink-200 hover:border-pink-400`,
  },
  {
    icon: `<i class="fa-solid fa-drumstick-bite"></i>`,
    stylebg: `from-orange-400 to-amber-500`,
    styleborder: `border-amber-200 hover:border-amber-400`,
  },
  {
    icon: `<i class="fa-solid fa-bowl-rice"></i>`,
    stylebg: `from-slate-400 to-gray-500`,
    styleborder: `border-gray-200 hover:border-gray-400`,
  },
  {
    icon: `<i class="fa-solid fa-bowl-food"></i>`,
    stylebg: `from-yellow-400 to-amber-500`,
    styleborder: `border-yellow-200 hover:border-yellow-400`,
  },
  {
    icon: `<i class="fa-solid fa-bacon"></i>`,
    stylebg: `from-rose-400 to-red-500`,
    styleborder: `border-rose-200 hover:border-rose-400`,
  },
  {
    icon: `<i class="fa-solid fa-fish"></i>`,
    stylebg: `from-blue-400 to-blue-500`,
    styleborder: `border-blue-200 hover:border-blue-400`,
  },
  {
    icon: `<i class="fa-solid fa-plate-wheat"></i>`,
    stylebg: `from-emerald-400 to-green-500`,
    styleborder: `border-emerald-200 hover:border-emerald-400`,
  },
  {
    icon: `<i class="fa-solid fa-utensils"></i>`,
    stylebg: `from-cyan-400 to-teal-500`,
    styleborder: `border-cyan-200 hover:border-cyan-400`,
  },
  {
    icon: `<i class="fa-solid fa-leaf"></i>`,
    stylebg: `from-green-400 to-emerald-500`,
    styleborder: `border-green-200 hover:border-green-400`,
  },
  {
    icon: `<i class="fa-solid fa-seedling"></i>`,
    stylebg: `from-lime-400 to-green-500`,
    styleborder: `border-lime-200 hover:border-lime-400`,
  },
];
export class UiDisplaycategories {
  constructor(categories, icons) {
    this.categories = categories;
    this.icons = icons;
  }
  render() {
    const categoriesContainer = document.getElementById("categories-grid");
    let cartona = "";
    const length = Math.min(this.categories.length, this.icons.length);
    for (let i = 0; i < length; i++) {
      const category = this.categories[i];
      const icon = this.icons[i];
      cartona += `
              <div
              class="category-card bg-gradient-to-br from-stone-50 to-slate-50 rounded-xl p-3 border ${icon.styleborder} hover:shadow-md cursor-pointer transition-all group"
              data-category="${category.name}"
            >
              <div class="flex items-center gap-2.5">
                <div
                  class="text-white w-9 h-9 bg-gradient-to-br ${icon.stylebg} rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform shadow-sm"
                >
                  ${icon.icon}
                </div>
                <div>
                  <h3 class="text-sm font-bold text-gray-900">${category.name}</h3>
                </div>
              </div>
            </div>
            `;
    }
    categoriesContainer.innerHTML = cartona;
  }
}

// MealDetailsComponent.js

// ------------------------------------

export class UiDisplayProducts {
  constructor(products) {
    this.products = products;
  }
  render() {
    const productsGrid = document.getElementById("products-grid");
    let cartona = "";
    for (let i = 0; i < this.products.length; i++) {
      const product = this.products[i];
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
                    src=${product.image}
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
                  <p
                    class="text-xs text-emerald-600 font-semibold mb-1 truncate"
                  >
                    ${product.brand}
                  </p>
                  <h3
                    class="font-bold text-gray-900 mb-2 line-clamp-2 group-hover:text-emerald-600 transition-colors"
                  >
                    ${product.name}
                  </h3>

                  <div
                    class="flex items-center gap-3 text-xs text-gray-500 mb-3"
                  >
                    <span
                      ><i class="fa-solid fa-weight-scale mr-1"></i>${product.nutrients.fiber}g</span
                    >
                    <span
                      ><i class="fa-solid fa-fire mr-1"></i>${product.nutrients.calories} kcal/100g</span
                    >
                  </div>

                  <!-- Mini Nutrition -->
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
}

export class UiDisplayBarcode {
  constructor(barcode, foodLogDaily, foodLogWeekly) {
    this.barcode = barcode;
    this.foodLogDaily = foodLogDaily;
    this.foodLogWeekly = foodLogWeekly;
  }
  render() {
    let productscard = document.getElementById("productscard");
    let cartona = "";
    console.log(productscard);

    if (!this.barcode) {
      productscard.innerHTML = "";
      return;
    }
    const product = this.barcode;
    const proteinGoal = 50;
    const carbsGoal = 250;
    const fatGoal = 70;
    const sugarGoal = 50;

    const clamp = (v) => Math.min(100, Math.max(0, v));

    const proteinPercent = clamp(
      (product.nutrients.protein / proteinGoal) * 100,
    );
    const carbsPercent = clamp((product.nutrients.carbs / carbsGoal) * 100);
    const fatPercent = clamp((product.nutrients.fat / fatGoal) * 100);
    const sugarPercent = clamp((product.nutrients.sugar / sugarGoal) * 100);
    cartona += `
      <div class="bg-white rounded-2xl max-w-2xl w-full mx-auto mt-6 max-h-[90vh] overflow-y-auto">
                
        <div class="p-6">
            <!-- Header -->
            <div class="flex items-start gap-6 mb-6">
                <div class="w-32 h-32 bg-gray-100 rounded-xl flex items-center justify-center overflow-hidden flex-shrink-0">
                    
                        <img src=${product.image} alt="${product.name}" class="w-full h-full object-contain" loading="lazy"/>
                    
                </div>
                <div class="flex-1">
                    <p class="text-sm text-emerald-600 font-semibold mb-1">${product.brand}</p>
                    <h2 class="text-2xl font-bold text-gray-900 mb-2">${product.name}</h2>
                    <p class="text-sm text-gray-500 mb-3">${product.nutrients.calories} g</p>
                    
                    <div class="flex items-center gap-3">
                        
                            <div class="flex items-center gap-2 px-3 py-1.5 rounded-lg" style="background-color: #e63e1120">
                                <span class="w-8 h-8 rounded flex items-center justify-center text-white font-bold" style="background-color: #e63e11">
                                    ${product.nutritionGrade.toUpperCase()}
                                </span>
                                <div>
                                    <p class="text-xs font-bold" style="color: #e63e11">Nutri-Score</p>
                                    <p class="text-[10px] text-gray-600">Bad</p>
                                </div>
                            </div>
                        
                        
                        
                            <div class="flex items-center gap-2 px-3 py-1.5 rounded-lg" style="background-color: #e63e1120">
                                <span class="w-8 h-8 rounded-full flex items-center justify-center text-white font-bold" style="background-color: #e63e11">
                                    ${product.novaGroup}
                                </span>
                                <div>
                                    <p class="text-xs font-bold" style="color: #e63e11">NOVA</p>
                                    <p class="text-[10px] text-gray-600">Ultra-processed</p>
                                </div>
                            </div>
                        
                    </div>
                </div>
                <button class="close-product-modal text-gray-400 hover:text-gray-600" fdprocessedid="zdc8s">
                    <i class="text-2xl" data-fa-i2svg=""><svg class="svg-inline--fa fa-xmark" data-prefix="fas" data-icon="xmark" role="img" viewBox="0 0 384 512" aria-hidden="true" data-fa-i2svg=""><path fill="currentColor" d="M55.1 73.4c-12.5-12.5-32.8-12.5-45.3 0s-12.5 32.8 0 45.3L147.2 256 9.9 393.4c-12.5 12.5-12.5 32.8 0 45.3s32.8 12.5 45.3 0L192.5 301.3 329.9 438.6c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3L237.8 256 375.1 118.6c12.5-12.5 12.5-32.8 0-45.3s-32.8-12.5-45.3 0L192.5 210.7 55.1 73.4z"></path></svg></i>
                </button>
            </div>
            
            <!-- Nutrition Facts -->
            <div class="bg-gradient-to-br from-emerald-50 to-teal-50 rounded-xl p-5 mb-6 border border-emerald-200">
                <h3 class="font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <i class="text-emerald-600" data-fa-i2svg=""><svg class="svg-inline--fa fa-chart-pie" data-prefix="fas" data-icon="chart-pie" role="img" viewBox="0 0 576 512" aria-hidden="true" data-fa-i2svg=""><path fill="currentColor" d="M512.4 240l-176 0c-17.7 0-32-14.3-32-32l0-176c0-17.7 14.4-32.2 31.9-29.9 107 14.2 191.8 99 206 206 2.3 17.5-12.2 31.9-29.9 31.9zM222.6 37.2c18.1-3.8 33.8 11 33.8 29.5l0 197.3c0 5.6 2 11 5.5 15.3L394 438.7c11.7 14.1 9.2 35.4-6.9 44.1-34.1 18.6-73.2 29.2-114.7 29.2-132.5 0-240-107.5-240-240 0-115.5 81.5-211.9 190.2-234.8zM477.8 288l64 0c18.5 0 33.3 15.7 29.5 33.8-10.2 48.4-35 91.4-69.6 124.2-12.3 11.7-31.6 9.2-42.4-3.9L374.9 340.4c-17.3-20.9-2.4-52.4 24.6-52.4l78.2 0z"></path></svg></i>
                    Nutrition Facts <span class="text-sm font-normal text-gray-500">(per 100g)</span>
                </h3>
                
                <div class="text-center mb-4 pb-4 border-b border-emerald-200">
                    <p class="text-4xl font-bold text-gray-900">${product.nutrients.calories}</p>
                    <p class="text-sm text-gray-500">Calories</p>
                </div>
                
                <div class="grid grid-cols-4 gap-4">
                    <div class="text-center">
                        <div class="w-full bg-gray-200 rounded-full h-2 mb-2">
                            <div class="bg-emerald-500 h-2 rounded-full" style="width: ${proteinPercent}%"></div>
                        </div>
                        <p class="text-lg font-bold text-emerald-600">${product.nutrients.protein} g</p>
                        <p class="text-xs text-gray-500">Protein</p>
                    </div>
                    <div class="text-center">
                        <div class="w-full bg-gray-200 rounded-full h-2 mb-2">
                            <div class="bg-blue-500 h-2 rounded-full" style="width: ${carbsPercent}%"></div>
                        </div>
                        <p class="text-lg font-bold text-blue-600">${product.nutrients.carbs} g</p>
                        <p class="text-xs text-gray-500">Carbs</p>
                    </div>
                    <div class="text-center">
                        <div class="w-full bg-gray-200 rounded-full h-2 mb-2">
                            <div class="bg-purple-500 h-2 rounded-full" style="width:  ${fatPercent}%"></div>
                        </div>
                        <p class="text-lg font-bold text-purple-600">${product.nutrients.fat}g</p>
                        <p class="text-xs text-gray-500">Fat</p>
                    </div>
                    <div class="text-center">
                        <div class="w-full bg-gray-200 rounded-full h-2 mb-2">
                            <div class="bg-orange-500 h-2 rounded-full" style="width: ${sugarPercent}%"></div>
                        </div>
                        <p class="text-lg font-bold text-orange-600">${product.nutrients.sugar}g</p>
                        <p class="text-xs text-gray-500">Sugar</p>
                    </div>
                </div>
                
                <div class="grid grid-cols-3 gap-4 mt-4 pt-4 border-t border-emerald-200">
                    <div class="text-center">
                        <p class="text-sm font-semibold text-gray-900">10.1g</p>
                        <p class="text-xs text-gray-500">Saturated Fat</p>
                    </div>
                    <div class="text-center">
                        <p class="text-sm font-semibold text-gray-900">${product.nutrients.fiber}g</p>
                        <p class="text-xs text-gray-500">Fiber</p>
                    </div>
                    <div class="text-center">
                        <p class="text-sm font-semibold text-gray-900">6g</p>
                        <p class="text-xs text-gray-500">Sugar</p>
                    </div>
                </div>
            </div>
            
            <!-- Additional Info -->
            
                <div class="bg-gray-50 rounded-xl p-5 mb-6">
                    <h3 class="font-bold text-gray-900 mb-3 flex items-center gap-2">
                        <i class="text-gray-600" data-fa-i2svg=""><svg class="svg-inline--fa fa-list" data-prefix="fas" data-icon="list" role="img" viewBox="0 0 512 512" aria-hidden="true" data-fa-i2svg=""><path fill="currentColor" d="M40 48C26.7 48 16 58.7 16 72l0 48c0 13.3 10.7 24 24 24l48 0c13.3 0 24-10.7 24-24l0-48c0-13.3-10.7-24-24-24L40 48zM192 64c-17.7 0-32 14.3-32 32s14.3 32 32 32l288 0c17.7 0 32-14.3 32-32s-14.3-32-32-32L192 64zm0 160c-17.7 0-32 14.3-32 32s14.3 32 32 32l288 0c17.7 0 32-14.3 32-32s-14.3-32-32-32l-288 0zm0 160c-17.7 0-32 14.3-32 32s14.3 32 32 32l288 0c17.7 0 32-14.3 32-32s-14.3-32-32-32l-288 0zM16 232l0 48c0 13.3 10.7 24 24 24l48 0c13.3 0 24-10.7 24-24l0-48c0-13.3-10.7-24-24-24l-48 0c-13.3 0-24 10.7-24 24zM40 368c-13.3 0-24 10.7-24 24l0 48c0 13.3 10.7 24 24 24l48 0c13.3 0 24-10.7 24-24l0-48c0-13.3-10.7-24-24-24l-48 0z"></path></svg></i>
                        Ingredients
                    </h3>
                    <p class="text-sm text-gray-600 leading-relaxed">sugar, vegetable fat (palm), hazelnuts (13%), skimmed milk powder (8,7%), fat reduced cocoa powder (7,4%), emulsifier (lecithins (soy/sunflower flavouring (natural identical vanillini,</p>
                </div>
            
            
            
                <div class="bg-red-50 rounded-xl p-5 mb-6 border border-red-200">
                    <h3 class="font-bold text-red-700 mb-2 flex items-center gap-2">
                        <i data-fa-i2svg=""><svg class="svg-inline--fa fa-triangle-exclamation" data-prefix="fas" data-icon="triangle-exclamation" role="img" viewBox="0 0 512 512" aria-hidden="true" data-fa-i2svg=""><path fill="currentColor" d="M256 0c14.7 0 28.2 8.1 35.2 21l216 400c6.7 12.4 6.4 27.4-.8 39.5S486.1 480 472 480L40 480c-14.1 0-27.2-7.4-34.4-19.5s-7.5-27.1-.8-39.5l216-400c7-12.9 20.5-21 35.2-21zm0 352a32 32 0 1 0 0 64 32 32 0 1 0 0-64zm0-192c-18.2 0-32.7 15.5-31.4 33.7l7.4 104c.9 12.5 11.4 22.3 23.9 22.3 12.6 0 23-9.7 23.9-22.3l7.4-104c1.3-18.2-13.1-33.7-31.4-33.7z"></path></svg></i>
                        Allergens
                    </h3>
                    <p class="text-sm text-red-600">en:nuts,en:soybeans</p>
                </div>
            
            
            <!-- Actions -->
            <div class="flex gap-3">
                <button class="add-product-to-log flex-1 py-3 bg-emerald-600 text-white rounded-xl font-semibold hover:bg-emerald-700 transition-all" data-barcode="80135876" fdprocessedid="r8xmh">
                    <i class="mr-2" data-fa-i2svg=""><svg class="svg-inline--fa fa-plus" data-prefix="fas" data-icon="plus" role="img" viewBox="0 0 448 512" aria-hidden="true" data-fa-i2svg=""><path fill="currentColor" d="M256 64c0-17.7-14.3-32-32-32s-32 14.3-32 32l0 160-160 0c-17.7 0-32 14.3-32 32s14.3 32 32 32l160 0 0 160c0 17.7 14.3 32 32 32s32-14.3 32-32l0-160 160 0c17.7 0 32-14.3 32-32s-14.3-32-32-32l-160 0 0-160z"></path></svg></i>Log This Food
                </button>
                <button id="close-parcoud-modal" class="close-product-modal flex-1 py-3 bg-gray-100 text-gray-700 rounded-xl font-semibold hover:bg-gray-200 transition-all" fdprocessedid="hc750w">
                    Close
                </button>
            </div>
        </div>
    
            </div>
            `;

    productscard.innerHTML = cartona;
    document.getElementById("close-parcoud-modal").onclick = () => {
      document.querySelector(".sidebar-overlayscreen2").style.display = "none";
      console.log("hello");
    };
    document.querySelector(".close-product-modal").onclick = () => {
      document.querySelector(".sidebar-overlayscreen2").style.display = "none";
      console.log("hello");
    };
    document.querySelector(".add-product-to-log").onclick = () => {
      document.querySelector(".sidebar-overlayscreen2").style.display = "none";

      addProductToLog(this.barcode);
      this.foodLogDaily.render();
      this.foodLogWeekly.render();
      const storedProducts = getLoggedProducts();
      console.log("Stored Products:", storedProducts);
      console.log("hello2");
      const Toast = Swal.mixin({
        toast: true,
        position: "top-end",
        showConfirmButton: false,
        timer: 3000,
        timerProgressBar: true,
        didOpen: (toast) => {
          toast.onmouseenter = Swal.stopTimer;
          toast.onmouseleave = Swal.resumeTimer;
        },
      });
      Toast.fire({
        icon: "success",
        title: "Signed in successfully",
      });
    };
  }
}

export class ProductCategories {
  constructor(categories) {
    this.categories = categories;
  }
  render() {
    const productsCat = document.getElementById("product-categories");
    let cartona = "";
    for (let i = 0; i < this.categories.length; i++) {
      const category = this.categories[i];
      cartona += `
            <button
                class="product-category-btn px-4 py-2 bg-emerald-100 text-emerald-700 rounded-lg text-sm font-medium whitespace-nowrap hover:bg-emerald-200 transition-all"
              >
                <i class="fa-solid fa-cookie mr-1.5"></i>${category}
              </button>
            `;
    }

    productsCat.innerHTML = cartona;
  }
}

// -----------Food Log-----------

export class FoodLogDaily {
  constructor(foodLogWeekly) {
    this.foodLogWeekly = foodLogWeekly;
  }
  render() {
    const products = getLoggedProducts();
    let totalcalories = 0;
    let totalProtein = 0;
    let totalCarbs = 0;
    let totalFat = 0;

    for (let x = 0; x < products.length; x++) {
      totalcalories += products[x].nutrients.calories;
      totalProtein += products[x].nutrients.protein;
      totalCarbs += products[x].nutrients.carbs;
      totalFat += products[x].nutrients.fat;
    }
    const caloriesGoal = 2000;
    const proteinGoal = 50;
    const carbsGoal = 250;
    const fatGoal = 65;

    const clamp = (v) => Math.min(100, Math.max(0, v));
    const caloriesPercent = clamp((totalcalories / caloriesGoal) * 100);
    const proteinPercent = clamp((totalProtein / proteinGoal) * 100);
    const carbsPercent = clamp((totalCarbs / carbsGoal) * 100);
    const fatPercent = clamp((totalFat / fatGoal) * 100);

    const caloriesBar = document.getElementById("calories-bar");
    const proteinBar = document.getElementById("protein-bar");
    const carbsBar = document.getElementById("carbs-bar");
    const fatBar = document.getElementById("fat-bar");

    const caloriesText = document.getElementById("calories-text");
    const proteinText = document.getElementById("protein-text");
    const carbsText = document.getElementById("carbs-text");
    const fatText = document.getElementById("fat-text");

    if (caloriesBar) caloriesBar.style.width = `${caloriesPercent}%`;
    if (proteinBar) proteinBar.style.width = `${proteinPercent}%`;
    if (carbsBar) carbsBar.style.width = `${carbsPercent}%`;
    if (fatBar) fatBar.style.width = `${fatPercent}%`;

    if (caloriesText)
      caloriesText.innerText = `${totalcalories} / ${caloriesGoal} g`;
    if (proteinText)
      proteinText.innerText = `${totalProtein} / ${proteinGoal} g`;
    if (carbsText) carbsText.innerText = `${totalCarbs} / ${carbsGoal} g`;
    if (fatText) fatText.innerText = `${totalFat} / ${fatGoal} g`;

    console.log(products);
    let productslog = document.getElementById("logged-items-list");
    let cartona = "";
    document.getElementById("logged-items-title").innerText = `
    Logged Items (${products.length})
    `;
    const clearFoodlogbtn = document.getElementById("clear-foodlog");
    if (products.length === 0) {
      clearFoodlogbtn.style.display = "none";
    } else {
      clearFoodlogbtn.style.display = "inline-block";
    }
    clearFoodlogbtn.onclick = () => {
      if (products.length > 0) {
        clearLoggedProducts();
        this.render();
        this.foodLogWeekly.render();
      }
    };

    if (products.length === 0) {
      productslog.innerHTML = `
      <div class="text-center py-8 text-gray-500">
                  <i
                    class="fa-solid fa-utensils text-4xl mb-3 text-gray-300"
                  ></i>
                  <p class="font-medium">No meals logged today</p>
                  <p class="text-sm">
                    Add meals from the Meals page or scan products
                  </p>
                </div>
      `;
      document.getElementById("weekly-average").innerText = `0 Kcal`;
      document.getElementById("weekly-items").innerText = `0 items`;
      document.getElementById("days-on-goal").innerText = `0 / 7`;
      return;
    }
    for (let i = 0; i < products.length; i++) {
      const product = products[i];
      cartona += `
            <div class="flex items-center justify-between bg-gray-50 rounded-xl p-4 hover:bg-gray-100 transition-all">
                        <div class="flex items-center gap-4">
                            <div class="w-14 h-14 bg-blue-100 rounded-xl flex items-center justify-center">
                                    <i class="text-blue-600 text-xl" data-fa-i2svg=""><svg class="svg-inline--fa fa-box" data-prefix="fas" data-icon="box" role="img" viewBox="0 0 448 512" aria-hidden="true" data-fa-i2svg=""><path fill="currentColor" d="M369.4 128l-34.3-48-222.1 0-34.3 48 290.7 0zM0 148.5c0-13.3 4.2-26.3 11.9-37.2L60.9 42.8C72.9 26 92.3 16 112.9 16l222.1 0c20.7 0 40.1 10 52.1 26.8l48.9 68.5c7.8 10.9 11.9 23.9 11.9 37.2L448 416c0 35.3-28.7 64-64 64L64 480c-35.3 0-64-28.7-64-64L0 148.5z"></path></svg></i>
                                </div>
                            <div>
                                <p class="font-semibold text-gray-900">${product.name}</p>
                                <p class="text-sm text-gray-500">
                                    ${product.brand}
                                    <span class="mx-1">•</span>
                                    <span class="text-blue-600">Product</span>
                                </p>
                                <p class="text-xs text-gray-400 mt-1">${product.loggedAt}</p>
                            </div>
                        </div>
                        <div class="flex items-center gap-4">
                            <div class="text-right">
                                <p class="text-lg font-bold text-emerald-600">${product.nutrients.calories}</p>
                                <p class="text-xs text-gray-500">kcal</p>
                            </div>
                            <div class="hidden md:flex gap-2 text-xs text-gray-500">
                                <span class="px-2 py-1 bg-blue-50 rounded">${product.nutrients.protein}g P</span>
                                <span class="px-2 py-1 bg-amber-50 rounded">${product.nutrients.carbs}g C</span>
                                <span class="px-2 py-1 bg-purple-50 rounded">${product.nutrients.fat}g F</span>
                            </div>
                            <button class="remove-foodlog-item text-gray-400 hover:text-red-500 transition-all p-2" data-index="${i}" fdprocessedid="5rb11e">
                                <i data-fa-i2svg=""><svg class="svg-inline--fa fa-trash-can" data-prefix="fas" data-icon="trash-can" role="img" viewBox="0 0 448 512" aria-hidden="true" data-fa-i2svg=""><path fill="currentColor" d="M136.7 5.9C141.1-7.2 153.3-16 167.1-16l113.9 0c13.8 0 26 8.8 30.4 21.9L320 32 416 32c17.7 0 32 14.3 32 32s-14.3 32-32 32L32 96C14.3 96 0 81.7 0 64S14.3 32 32 32l96 0 8.7-26.1zM32 144l384 0 0 304c0 35.3-28.7 64-64 64L96 512c-35.3 0-64-28.7-64-64l0-304zm88 64c-13.3 0-24 10.7-24 24l0 192c0 13.3 10.7 24 24 24s24-10.7 24-24l0-192c0-13.3-10.7-24-24-24zm104 0c-13.3 0-24 10.7-24 24l0 192c0 13.3 10.7 24 24 24s24-10.7 24-24l0-192c0-13.3-10.7-24-24-24zm104 0c-13.3 0-24 10.7-24 24l0 192c0 13.3 10.7 24 24 24s24-10.7 24-24l0-192c0-13.3-10.7-24-24-24z"></path></svg></i>
                            </button>
                        </div>
                    </div>
      `;
    }
    productslog.classList.add("h-auto", "max-h-[600px]", "overflow-y-auto");
    productslog.innerHTML = cartona;
    productslog.onclick = (e) => {
      const deleteBtn = e.target.closest(".remove-foodlog-item");
      if (!deleteBtn) return;
      const index = Number(deleteBtn.dataset.index);
      removeLoggedProduct(index);
      this.render();
      this.foodLogWeekly.render();
    };
  }
}

function getCurrentWeek() {
  const today = new Date();
  const dayIndex = today.getDay();
  const startOfWeek = new Date(today);
  startOfWeek.setDate(today.getDate() - dayIndex);

  const days = [];

  for (let i = 0; i < 7; i++) {
    const da = new Date(startOfWeek);
    da.setDate(startOfWeek.getDate() + i);
    days.push({
      label: da.toLocaleDateString("en-US", { weekday: "short" }),
      date: da.toISOString().split("T")[0],
      dayNumber: da.getDate(),
    });
  }
  return days;
}

export class FoodLogWeekly {
  render() {
    const products = getLoggedProducts();
    const weekDays = getCurrentWeek();
    let weekCard = document.getElementById("week-card");
    let productsWeek = document.getElementById("weekly-chart");
    let totalWeekCalories = 0;
    let totalWeekItems = 0;
    let daysOnGoal = 0;
    const DAILY_GOAL = 2000;

    if (products.length === 0) {
      productsWeek.innerHTML = "";
      productsWeek.innerHTML = `
      <div class="text-center text-gray-400">
                <i class="fa-solid fa-chart-line text-4xl mb-2"></i>
                <p>Weekly nutrition chart will appear here</p>
              </div>
      `;
      document.getElementById("weekly-average").innerText = `0 Kcal`;
      document.getElementById("weekly-items").innerText = `0 items`;
      document.getElementById("days-on-goal").innerText = `0 / 7`;
      return;
    }
    let cartona = "";

    for (let i = 0; i < weekDays.length; i++) {
      let dayCalories = 0;
      let dayItems = 0;
      for (let j = 0; j < products.length; j++) {
        if (products[j].loggedDate === weekDays[i].date) {
          dayCalories += products[j].nutrients.calories;
          dayItems++;
        }
      }

      totalWeekCalories += dayCalories;
      totalWeekItems += dayItems;

      if (dayCalories > 0 && dayCalories <= DAILY_GOAL) {
        daysOnGoal++;
      }
      const weeklyAverage = Math.round(totalWeekCalories / 7);
      document.getElementById("weekly-average").innerText =
        `${weeklyAverage} Kcal`;
      document.getElementById("weekly-items").innerText =
        `${totalWeekItems} items`;
      document.getElementById("days-on-goal").innerText = `${daysOnGoal} / 7`;

      cartona += `
      <div class="text-center ">
      <p class="text-xs text-gray-500 mb-1">${weekDays[i].label}</p>
      <p class="text-sm font-medium text-gray-900">${weekDays[i].dayNumber}</p>
      <div class="mt-2 ${dayCalories ? "text-emerald-600" : "text-gray-300"}">
      <p class="text-lg font-bold">${dayCalories || 0}</p>
      <p class="text-xs">kcal</p>
      </div>
      <p class="text-xs text-gray-400 mt-1">${dayItems ? `${dayItems} items` : "0"}</p>
      </div>
      `;
    }
    weekCard.innerHTML = cartona;
    console.log("hello");
  }
}
