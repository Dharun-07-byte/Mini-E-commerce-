"use strict";

// Each product is a plain object. The product cards are built from this data.
const products = [
  { id: 1, name: "Sunday Ceramic Mug", price: 649, category: "Home", image: "☕", description: "Your slow mornings just got a little sweeter.", rating: 4.9, tint: "#f4e9dc" },
  { id: 2, name: "Pocket Sunshine Tote", price: 899, category: "Accessories", image: "👜", description: "Room for the little things (and big plans).", rating: 4.8, tint: "#f2edda" },
  { id: 3, name: "Cloud Nine Candle", price: 549, category: "Home", image: "🕯️", description: "Soft vanilla, warm light, instant exhale.", rating: 4.7, tint: "#f2e7df" },
  { id: 4, name: "Tiny Garden Notebook", price: 399, category: "Stationery", image: "📔", description: "A happy home for every passing thought.", rating: 4.9, tint: "#e8efdf" },
  { id: 5, name: "Weekend Daisy Vase", price: 749, category: "Home", image: "🏺", description: "For fresh flowers and fresh starts.", rating: 4.6, tint: "#e8e9df" },
  { id: 6, name: "Little Loop Socks", price: 299, category: "Accessories", image: "🧦", description: "A soft, cheerful hug for your feet.", rating: 4.8, tint: "#eee5ed" },
  { id: 7, name: "Daydream Water Bottle", price: 799, category: "Everyday", image: "🧴", description: "A good-looking reminder to take a sip.", rating: 4.7, tint: "#e1ece9" },
  { id: 8, name: "Meadow Pen Set", price: 349, category: "Stationery", image: "🖊️", description: "For notes that deserve a little color.", rating: 4.5, tint: "#f1e8dc" },
  { id: 9, name: "Slow Sunday Plant Pot", price: 599, category: "Home", image: "🪴", description: "A cozy little home for your leafy friend.", rating: 4.9, tint: "#e4ecdf" },
  { id: 10, name: "Happy Trails Keychain", price: 249, category: "Accessories", image: "🔑", description: "A tiny pop of joy for every journey.", rating: 4.6, tint: "#f2e5d7" }
];

const CART_STORAGE_KEY = "little-market-cart";
const TAX_RATE = 0.05;
const SHIPPING_FEE = 99;

let cart = loadCart();
let activeCategory = "All";
let searchTerm = "";
let sortOrder = "featured";
let toastTimeout;
let lastFocusedElement = null;

const productGrid = document.querySelector("#product-grid");
const categoryList = document.querySelector("#category-list");
const cartPanel = document.querySelector("#cart-panel");
const drawerBackdrop = document.querySelector("#drawer-backdrop");
const checkoutModal = document.querySelector("#checkout-modal");
const toast = document.querySelector("#toast");

// Format all prices consistently, including prices in the checkout preview.
function formatPrice(amount) {
  return `₹${amount.toFixed(2)}`;
}

// Render the category chips from the categories that actually exist in the data.
function renderCategories() {
  const categories = ["All", ...new Set(products.map((product) => product.category))];

  categoryList.innerHTML = categories.map((category) => `
    <button class="category-button${category === activeCategory ? " active" : ""}"
      type="button" data-category="${category}" aria-pressed="${category === activeCategory}">
      ${category}
    </button>
  `).join("");
}

// Apply the search, category, and sort choices before creating product cards.
function renderProducts() {
  let visibleProducts = products.filter((product) => {
    const matchesName = product.name.toLowerCase().includes(searchTerm);
    const matchesCategory = activeCategory === "All" || product.category === activeCategory;
    return matchesName && matchesCategory;
  });

  if (sortOrder === "low-to-high") {
    visibleProducts = [...visibleProducts].sort((a, b) => a.price - b.price);
  } else if (sortOrder === "high-to-low") {
    visibleProducts = [...visibleProducts].sort((a, b) => b.price - a.price);
  }

  document.querySelector("#result-count").textContent =
    `${visibleProducts.length} ${visibleProducts.length === 1 ? "lovely find" : "lovely finds"}`;

  if (visibleProducts.length === 0) {
    productGrid.innerHTML = `
      <div class="no-results">
        <span aria-hidden="true">🔎</span>
        <h3>No little finds just yet</h3>
        <p>Try another search or choose a different category.</p>
      </div>
    `;
    return;
  }

  productGrid.innerHTML = visibleProducts.map((product) => `
    <article class="product-card">
      <div class="product-art" style="--product-tint: ${product.tint}">
        <span class="product-label">${product.category}</span>
        <span class="product-emoji" role="img" aria-label="${product.name}">${product.image}</span>
      </div>
      <div class="product-info">
        <p class="product-category">${product.category}</p>
        <div class="product-name-row">
          <h3 class="product-name">${product.name}</h3>
          <span class="product-rating" aria-label="Rated ${product.rating} out of 5">★ ${product.rating}</span>
        </div>
        <p class="product-description">${product.description}</p>
        <div class="product-bottom">
          <span class="product-price">${formatPrice(product.price)}</span>
          <button class="add-button" type="button" data-add="${product.id}" aria-label="Add ${product.name} to cart">
            <span aria-hidden="true">+</span> Add
          </button>
        </div>
      </div>
    </article>
  `).join("");
}

// Add one product, or increase its existing quantity rather than duplicating it.
function addToCart(productId) {
  const product = products.find((item) => item.id === productId);
  if (!product) return;

  const cartItem = cart.find((item) => item.id === productId);
  if (cartItem) {
    cartItem.quantity += 1;
  } else {
    cart.push({ id: productId, quantity: 1 });
  }

  updateCart();
  showToast(`${product.name} added to your bag`);
}

// Calculate the merchandise subtotal from the product data and cart quantities.
function calculateTotal() {
  return cart.reduce((total, item) => {
    const product = products.find((entry) => entry.id === item.id);
    return product ? total + product.price * item.quantity : total;
  }, 0);
}

// Refresh every part of the cart UI and persist the latest cart to the browser.
function updateCart() {
  const itemCount = cart.reduce((total, item) => total + item.quantity, 0);
  const subtotal = calculateTotal();

  document.querySelector("#cart-count").textContent = itemCount;
  document.querySelector("#drawer-count").textContent = `(${itemCount})`;
  document.querySelector("#cart-subtotal").textContent = formatPrice(subtotal);
  document.querySelector("#checkout-button").disabled = itemCount === 0;

  if (cart.length === 0) {
    document.querySelector("#cart-items").innerHTML = `
      <div class="cart-empty">
        <span class="empty-bag" aria-hidden="true">🛍️</span>
        <h3>Your bag is taking a little nap</h3>
        <p>Find something lovely and it will show up here.</p>
      </div>
    `;
  } else {
    document.querySelector("#cart-items").innerHTML = cart.map((item) => {
      const product = products.find((entry) => entry.id === item.id);
      if (!product) return "";

      return `
        <article class="cart-item">
          <div class="cart-item-art" style="--product-tint: ${product.tint}" role="img" aria-label="${product.name}">${product.image}</div>
          <div class="cart-item-main">
            <h3 class="cart-item-name">${product.name}</h3>
            <p class="cart-item-price">${formatPrice(product.price)} each</p>
            <div class="quantity-control" aria-label="Quantity for ${product.name}">
              <button type="button" data-quantity="-1" data-id="${product.id}" aria-label="Decrease ${product.name} quantity">−</button>
              <span>${item.quantity}</span>
              <button type="button" data-quantity="1" data-id="${product.id}" aria-label="Increase ${product.name} quantity">+</button>
            </div>
          </div>
          <div class="cart-item-end">
            <p class="cart-item-subtotal">${formatPrice(product.price * item.quantity)}</p>
            <button class="remove-item" type="button" data-remove="${product.id}" aria-label="Remove ${product.name} from cart">Remove</button>
          </div>
        </article>
      `;
    }).join("");
  }

  saveCart();
}

// Store only the product IDs and quantities; product details stay in the data array.
function saveCart() {
  localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
}

// Safely restore valid cart entries after a page refresh.
function loadCart() {
  try {
    const savedCart = JSON.parse(localStorage.getItem(CART_STORAGE_KEY) || "[]");
    if (!Array.isArray(savedCart)) return [];

    return savedCart.filter((item) => {
      return item && products.some((product) => product.id === item.id) &&
        Number.isInteger(item.quantity) && item.quantity > 0;
    });
  } catch (error) {
    console.warn("The saved cart could not be read. Starting with an empty cart.", error);
    return [];
  }
}

// Open the cart drawer, keeping keyboard and screen-reader state in sync.
function openCart() {
  lastFocusedElement = document.activeElement;
  cartPanel.classList.add("open");
  cartPanel.removeAttribute("inert");
  cartPanel.setAttribute("aria-hidden", "false");
  drawerBackdrop.classList.add("visible");
  document.body.classList.add("drawer-open");
  document.querySelector("#close-cart").focus();
}

function closeCart() {
  cartPanel.classList.remove("open");
  cartPanel.setAttribute("inert", "");
  cartPanel.setAttribute("aria-hidden", "true");
  drawerBackdrop.classList.remove("visible");
  document.body.classList.remove("drawer-open");
  if (lastFocusedElement) lastFocusedElement.focus();
}

// Build the order preview using the current cart and the demo tax/shipping rates.
function openModal() {
  if (cart.length === 0) return;
  closeCart();
  lastFocusedElement = document.querySelector("#cart-toggle");

  document.querySelector("#checkout-items").innerHTML = cart.map((item) => {
    const product = products.find((entry) => entry.id === item.id);
    return product ? `
      <div class="checkout-line-item">
        <span>${product.name} × ${item.quantity}</span>
        <strong>${formatPrice(product.price * item.quantity)}</strong>
      </div>
    ` : "";
  }).join("");

  const subtotal = calculateTotal();
  const tax = subtotal * TAX_RATE;
  const shipping = SHIPPING_FEE;
  const grandTotal = subtotal + tax + shipping;
  document.querySelector("#checkout-totals").innerHTML = `
    <div class="checkout-total-row"><span>Subtotal</span><strong>${formatPrice(subtotal)}</strong></div>
    <div class="checkout-total-row"><span>Tax (5%)</span><strong>${formatPrice(tax)}</strong></div>
    <div class="checkout-total-row"><span>Shipping</span><strong>${formatPrice(shipping)}</strong></div>
    <div class="checkout-total-row grand-total"><span>Total</span><strong>${formatPrice(grandTotal)}</strong></div>
  `;

  checkoutModal.classList.add("visible");
  checkoutModal.removeAttribute("inert");
  checkoutModal.setAttribute("aria-hidden", "false");
  document.body.classList.add("modal-open");
  document.querySelector("#close-modal").focus();
}

function closeModal() {
  checkoutModal.classList.remove("visible");
  checkoutModal.setAttribute("inert", "");
  checkoutModal.setAttribute("aria-hidden", "true");
  document.body.classList.remove("modal-open");
  if (lastFocusedElement) lastFocusedElement.focus();
}

// Give a short, polite confirmation when the cart changes.
function showToast(message) {
  window.clearTimeout(toastTimeout);
  toast.textContent = message;
  toast.classList.add("visible");
  toastTimeout = window.setTimeout(() => toast.classList.remove("visible"), 2600);
}

// Product actions use one listener on the grid, even after it is re-rendered.
productGrid.addEventListener("click", (event) => {
  const addButton = event.target.closest("[data-add]");
  if (addButton) addToCart(Number(addButton.dataset.add));
});

categoryList.addEventListener("click", (event) => {
  const categoryButton = event.target.closest("[data-category]");
  if (!categoryButton) return;
  activeCategory = categoryButton.dataset.category;
  renderCategories();
  renderProducts();
});

document.querySelector("#search-input").addEventListener("input", (event) => {
  searchTerm = event.target.value.trim().toLowerCase();
  renderProducts();
});

document.querySelector("#sort-select").addEventListener("change", (event) => {
  sortOrder = event.target.value;
  renderProducts();
});

document.querySelector("#cart-toggle").addEventListener("click", openCart);
document.querySelector("#close-cart").addEventListener("click", closeCart);
drawerBackdrop.addEventListener("click", closeCart);

document.querySelector("#cart-items").addEventListener("click", (event) => {
  const quantityButton = event.target.closest("[data-quantity]");
  const removeButton = event.target.closest("[data-remove]");

  if (quantityButton) {
    const item = cart.find((entry) => entry.id === Number(quantityButton.dataset.id));
    if (!item) return;
    item.quantity += Number(quantityButton.dataset.quantity);
    if (item.quantity <= 0) cart = cart.filter((entry) => entry.id !== item.id);
    updateCart();
  }

  if (removeButton) {
    cart = cart.filter((item) => item.id !== Number(removeButton.dataset.remove));
    updateCart();
  }
});

document.querySelector("#checkout-button").addEventListener("click", openModal);
document.querySelector("#close-modal").addEventListener("click", closeModal);
checkoutModal.addEventListener("click", (event) => {
  if (event.target === checkoutModal) closeModal();
});

document.querySelector("#place-order").addEventListener("click", () => {
  cart = [];
  updateCart();
  closeModal();
  showToast("Order placed! Thanks for shopping with us ♡");
});

// Escape closes the topmost open surface.
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    if (checkoutModal.classList.contains("visible")) closeModal();
    else if (cartPanel.classList.contains("open")) closeCart();
  }

  // The slash shortcut focuses search without interfering with text fields.
  if (event.key === "/" && !["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName)) {
    event.preventDefault();
    document.querySelector("#search-input").focus();
  }
});

renderCategories();
renderProducts();
updateCart();
