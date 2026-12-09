(() => {
    const shop = window.Shop;
    const { elements, state } = shop;
    const wishlistStorageKey = "shoppie-wishlist";

    function loadWishlist() {
        try {
            const saved = localStorage.getItem(wishlistStorageKey);
            const parsed = saved ? JSON.parse(saved) : [];
            return Array.isArray(parsed) ? parsed.filter((item) => typeof item === "string") : [];
        } catch {
            return [];
        }
    }

    function saveWishlist() {
        try {
            localStorage.setItem(wishlistStorageKey, JSON.stringify(state.wishlist));
        } catch (error) {
            console.error("Unable to save wishlist:", error);
        }
    }

    function renderWishlistBadge() {
        if (elements.wishlistCount) {
            elements.wishlistCount.textContent = String(state.wishlist.length);
        }
        elements.likeToggle.classList.toggle("is-liked", state.wishlistOnly);
        elements.likeToggle.setAttribute("aria-pressed", String(state.wishlistOnly));
        const icon = elements.likeToggle.querySelector("i");
        if (icon) {
            icon.classList.toggle("fa-regular", !state.wishlistOnly);
            icon.classList.toggle("fa-solid", state.wishlistOnly);
        }
    }

    function toggleWishlistItem(key, title) {
        const exists = state.wishlist.includes(key);
        state.wishlist = exists
            ? state.wishlist.filter((item) => item !== key)
            : [...state.wishlist, key];
        saveWishlist();
        renderWishlistBadge();
        shop.products.render(state.category);
        shop.cart.feedback(
            exists ? `${title} removed from wishlist.` : `${title} saved to wishlist.`
        );
    }

    function setWishlistFilter(enabled) {
        state.wishlistOnly = enabled;
        renderWishlistBadge();
        const label = state.categoryLabel || "All";
        elements.heading.textContent = enabled
            ? "Saved Wishlist"
            : (state.category === "all" ? "Our Products" : `${label} Products`);
        elements.headingDescription.textContent = enabled
            ? "Your favorite saved items in one place"
            : (state.category === "all"
                ? "Explore our latest products"
                : `Explore our ${label.toLowerCase()} products`);
        shop.products.render(state.category);
    }

    function selectCategory(category, label) {
        state.category = category;
        state.categoryLabel = label;
        state.wishlistOnly = false;
        renderWishlistBadge();
        elements.categoryLinks.forEach((link) => {
            link.classList.toggle("active", link.dataset.category === category);
        });
        elements.categoryToggle.classList.toggle("active", category !== "all");
        elements.heading.textContent = category === "all" ? "Our Products" : `${label} Products`;
        elements.headingDescription.textContent = category === "all"
            ? "Explore our latest products"
            : `Explore our ${label.toLowerCase()} products`;
        elements.categoryMenu.classList.remove("open");
        elements.categoryToggle.setAttribute("aria-expanded", "false");
        shop.products.render(category);
    }

    function bindEvents() {
        elements.categoryToggle.addEventListener("click", () => {
            const isOpen = elements.categoryMenu.classList.toggle("open");
            elements.categoryToggle.setAttribute("aria-expanded", String(isOpen));
        });

        elements.categoryLinks.forEach((link) => {
            link.addEventListener("click", (event) => {
                event.preventDefault();
                const label = link.dataset.categoryLabel || link.textContent.trim();
                selectCategory(link.dataset.category, label);
                if (link.dataset.scrollTo) {
                    document.getElementById(link.dataset.scrollTo)?.scrollIntoView({ behavior: "smooth" });
                } else if (link.getAttribute("href") === "#top") {
                    window.scrollTo({ top: 0, behavior: "smooth" });
                }
            });
        });

        elements.searchInput.addEventListener("input", () => {
            state.search = elements.searchInput.value.trim().toLowerCase();
            shop.products.render(state.category);
        });

        if (elements.productSort) {
            elements.productSort.addEventListener("change", () => {
                state.sort = elements.productSort.value;
                shop.products.render(state.category);
            });
        }

        if (elements.signinToggle && elements.signinDialog) {
            elements.signinToggle.addEventListener("click", () => {
                shop.dialogs.open(elements.signinDialog);
            });
            elements.closeSigninDialog?.addEventListener("click", () => {
                elements.signinDialog.close();
            });
            elements.cancelSigninDialog?.addEventListener("click", () => {
                elements.signinDialog.close();
            });
            elements.signinDialog.addEventListener("close", shop.dialogs.syncBodyLock);
            elements.signinForm?.addEventListener("submit", (event) => {
                event.preventDefault();
                const formData = new FormData(event.target);
                const rawName = String(formData.get("name") || "").trim();
                const firstName = rawName.split(/\s+/)[0] || "Shopper";
                if (elements.signinLabel) {
                    elements.signinLabel.textContent = `Hi, ${firstName}`;
                }
                elements.signinDialog.close();
                shop.cart.feedback(`Welcome, ${firstName}! Signed in for this session.`);
            });
        }

        if (elements.spotlightViewBtn) {
            elements.spotlightViewBtn.addEventListener("click", () => {
                const watch = state.products.find((item) => item.priceInRupees >= 5000000000);
                if (watch) {
                    shop.products.openDetails(watch);
                } else {
                    shop.cart.feedback("Catalog is still loading. Please try again in a moment.", true);
                }
            });
        }

        if (elements.newsletterForm) {
            elements.newsletterForm.addEventListener("submit", (event) => {
                event.preventDefault();
                event.target.reset();
                shop.cart.feedback("Subscribed! Weekly updates enabled (demo).");
            });
        }

        elements.likeToggle.addEventListener("click", () => {
            setWishlistFilter(!state.wishlistOnly);
            if (state.wishlistOnly) {
                document.getElementById("products-section")?.scrollIntoView({ behavior: "smooth" });
            }
        });

        document.addEventListener("click", (event) => {
            if (!event.target.closest(".category-dropdown")) {
                elements.categoryMenu.classList.remove("open");
                elements.categoryToggle.setAttribute("aria-expanded", "false");
            }
        });

        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape") {
                elements.categoryMenu.classList.remove("open");
                elements.categoryToggle.setAttribute("aria-expanded", "false");
            }
        });
    }

    state.wishlist = loadWishlist();
    shop.toggleWishlistItem = toggleWishlistItem;
    shop.setWishlistFilter = setWishlistFilter;

    shop.cart.bindEvents();
    shop.checkout.bindEvents();
    shop.products.bindEvents();
    bindEvents();
    renderWishlistBadge();
    shop.products.load();
})();
