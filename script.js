
      const products = [
      {
        id: 1,
        name: "The Lounge Chair",
        category: "Furniture",
        description: "A place to slow down",
        price: 349,
        badge: "Bestseller",
        image: "https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?auto=format&fit=crop&w=800&q=80"
      },
      {
        id: 2,
        name: "Sculptural Table Lamp",
        category: "Lighting",
        description: "A softer kind of light",
        price: 129,
        badge: "New",
        image: "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80"
      },
      {
        id: 3,
        name: "Organic Ceramic Vase",
        category: "Decor",
        description: "Naturally beautiful",
        price: 58,
        badge: "",
        image: "https://images.unsplash.com/photo-1578500494198-246f612d3b3d?auto=format&fit=crop&w=800&q=80"
      },
      {
        id: 4,
        name: "Everyday Linen Cushion",
        category: "Living",
        description: "Softness in every detail",
        price: 48,
        badge: "",
        image: "https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?auto=format&fit=crop&w=800&q=80"
      },
      {
        id: 5,
        name: "The Reading Chair",
        category: "Furniture",
        description: "A modern classic",
        price: 289,
        badge: "",
        image: "https://images.unsplash.com/photo-1503602642458-232111445657?auto=format&fit=crop&w=800&q=80"
      },
      {
        id: 6,
        name: "Gathering Table",
        category: "Furniture",
        description: "Made for moments together",
        price: 420,
        badge: "Editor's pick",
        image: "https://images.unsplash.com/photo-1499933374294-4584851497cc?auto=format&fit=crop&w=800&q=80"
      },
      {
        id: 7,
        name: "Quiet Corner Light",
        category: "Lighting",
        description: "Warmth after dark",
        price: 115,
        badge: "",
        image: "https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=800&q=80"
      },
      {
        id: 8,
        name: "Natural Woven Basket",
        category: "Living",
        description: "Beautifully practical",
        price: 64,
        badge: "New",
        image: "https://images.unsplash.com/photo-1594224457860-9a836bb44721?auto=format&fit=crop&w=800&q=80"
      }
    ];

    const productGrid = document.getElementById("productGrid");
    const cartItems = document.getElementById("cartItems");
    const cartCount = document.getElementById("cartCount");
    const subtotal = document.getElementById("subtotal");
    const cartDrawer = document.getElementById("cartDrawer");
    const overlay = document.getElementById("overlay");
    const searchInput = document.getElementById("searchInput");
    const searchBar = document.getElementById("searchBar");
    const searchToggle = document.getElementById("searchToggle");
    const menuToggle = document.getElementById("menuToggle");
    const navLinks = document.getElementById("navLinks");
    const toast = document.getElementById("toast");

    let selectedCategory = "All";
    let cart = loadCart();
    let toastTimer;

    function loadCart() {
      try {
        const saved = JSON.parse(localStorage.getItem("elan-cart") || "{}");
        if (!saved || typeof saved !== "object" || Array.isArray(saved)) return {};

        const clean = {};
        for (const product of products) {
          const quantity = Number(saved[product.id]);
          if (Number.isInteger(quantity) && quantity > 0) {
            clean[product.id] = Math.min(quantity, 99);
          }
        }
        return clean;
      } catch {
        return {};
      }
    }

    function saveCart() {
      try {
        localStorage.setItem("elan-cart", JSON.stringify(cart));
      } catch {
        // The cart still works for the current session if storage is unavailable.
      }
    }

    function money(value) {
      return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD"
      }).format(value);
    }

    function showToast(message) {
      toast.textContent = message;
      toast.classList.add("show");
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => toast.classList.remove("show"), 2500);
    }

    function renderProducts() {
      const query = searchInput.value.trim().toLowerCase();

      const filtered = products.filter((product) => {
        const matchesCategory =
          selectedCategory === "All" || product.category === selectedCategory;
        const text = `${product.name} ${product.category} ${product.description}`.toLowerCase();
        return matchesCategory && text.includes(query);
      });

      if (!filtered.length) {
        productGrid.innerHTML = '<p class="empty-results">No pieces found. Try another search or category.</p>';
        return;
      }

      productGrid.innerHTML = filtered.map((product, index) => `
        <article class="product-card" style="animation-delay: ${index * 40}ms">
          <div class="product-image-wrap">
            <img src="${product.image}" alt="${product.name}" loading="lazy" />
            ${product.badge ? `<span class="badge">${product.badge}</span>` : ""}
            <button class="quick-add" data-add="${product.id}">
              Add to bag +
            </button>
          </div>
          <div class="product-info">
            <div>
              <h3>${product.name}</h3>
              <p>${product.description}</p>
            </div>
            <span class="price">${money(product.price)}</span>
          </div>
        </article>
      `).join("");
    }

    function renderCart() {
      const entries = products.filter((product) => cart[product.id]);
      const totalCount = entries.reduce((sum, product) => sum + cart[product.id], 0);
      const totalPrice = entries.reduce(
        (sum, product) => sum + product.price * cart[product.id],
        0
      );

      cartCount.textContent = totalCount;
      subtotal.textContent = money(totalPrice);

      if (!entries.length) {
        cartItems.innerHTML = '<p class="cart-empty">Your bag is empty. Let’s find something beautiful.</p>';
        return;
      }

      cartItems.innerHTML = entries.map((product) => `
        <div class="cart-item">
          <img src="${product.image}" alt="${product.name}" />
          <div>
            <h3>${product.name}</h3>
            <p>${money(product.price)}</p>
            <div class="quantity">
              <button data-change="${product.id}" data-delta="-1"
                aria-label="Remove one ${product.name}">−</button>
              <span>${cart[product.id]}</span>
              <button data-change="${product.id}" data-delta="1"
                aria-label="Add one ${product.name}">+</button>
            </div>
          </div>
          <span class="price">${money(product.price * cart[product.id])}</span>
        </div>
      `).join("");
    }

    function changeQuantity(id, delta) {
      const next = (cart[id] || 0) + delta;
      if (next <= 0) delete cart[id];
      else cart[id] = Math.min(next, 99);
      saveCart();
      renderCart();
    }

    function openCart() {
      overlay.classList.add("open");
      cartDrawer.classList.add("open");
      cartDrawer.removeAttribute("inert");
      cartDrawer.setAttribute("aria-hidden", "false");
      document.body.classList.add("locked");
      document.getElementById("closeCart").focus();
    }

    function closeCart() {
      overlay.classList.remove("open");
      cartDrawer.classList.remove("open");
      cartDrawer.setAttribute("inert", "");
      cartDrawer.setAttribute("aria-hidden", "true");
      document.body.classList.remove("locked");
      document.getElementById("openCart").focus();
    }

    function closeSearch() {
      searchBar.classList.remove("open");
      searchToggle.setAttribute("aria-expanded", "false");
      searchToggle.focus();
    }

    productGrid.addEventListener("click", (event) => {
      const button = event.target.closest("[data-add]");
      if (!button) return;

      const id = Number(button.dataset.add);
      const product = products.find((item) => item.id === id);
      changeQuantity(id, 1);
      showToast(`${product.name} added to your bag`);
    });

    cartItems.addEventListener("click", (event) => {
      const button = event.target.closest("[data-change]");
      if (!button) return;
      changeQuantity(Number(button.dataset.change), Number(button.dataset.delta));
    });

    document.getElementById("filters").addEventListener("click", (event) => {
      const button = event.target.closest("[data-category]");
      if (!button) return;

      selectedCategory = button.dataset.category;
      document.querySelectorAll(".filter").forEach((filter) => {
        const active = filter === button;
        filter.classList.toggle("active", active);
        filter.setAttribute("aria-pressed", String(active));
      });
      renderProducts();
    });

    searchInput.addEventListener("input", renderProducts);

    searchToggle.addEventListener("click", () => {
      const open = searchBar.classList.toggle("open");
      searchToggle.setAttribute("aria-expanded", String(open));
      if (open) searchInput.focus();
    });

    document.getElementById("closeSearch").addEventListener("click", closeSearch);
    document.getElementById("openCart").addEventListener("click", openCart);
    document.getElementById("closeCart").addEventListener("click", closeCart);
    overlay.addEventListener("click", closeCart);

    menuToggle.addEventListener("click", () => {
      const open = navLinks.classList.toggle("open");
      menuToggle.setAttribute("aria-expanded", String(open));
    });

    navLinks.addEventListener("click", (event) => {
      if (event.target.closest("a")) {
        navLinks.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
      }
    });

    document.addEventListener("keydown", (event) => {
      if (event.key !== "Escape") return;
      if (cartDrawer.classList.contains("open")) closeCart();
      else if (searchBar.classList.contains("open")) closeSearch();
      else {
        navLinks.classList.remove("open");
        menuToggle.setAttribute("aria-expanded", "false");
      }
    });

    document.getElementById("checkoutButton").addEventListener("click", () => {
      showToast("Checkout is not connected in this portfolio demo.");
    });

    document.getElementById("newsletterForm").addEventListener("submit", (event) => {
      event.preventDefault();
      document.getElementById("formMessage").textContent =
        "Thanks! This is a demo, so no email was submitted.";
      event.currentTarget.reset();
    });

    document.getElementById("year").textContent = new Date().getFullYear();

    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("visible");
            observer.unobserve(entry.target);
          }
        });
      }, { threshold: 0.12 });

      document.querySelectorAll(".reveal").forEach((element) => observer.observe(element));
    } else {
      document.querySelectorAll(".reveal").forEach((element) => element.classList.add("visible"));
    }

    renderProducts();
    renderCart();