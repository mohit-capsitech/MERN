(() => {
    const shop = window.Shop;
    const { elements, state } = shop;
    const wishlistStorageKey = "shoppie-wishlist";
    const themeStorageKey = "shoppie-theme";
    const viewStorageKey = "shoppie-view";

    function applyTheme(theme, persist = false) {
        const isDark = theme === "dark";
        document.documentElement.dataset.theme = isDark ? "dark" : "light";
        if (persist) {
            try {
                localStorage.setItem(themeStorageKey, isDark ? "dark" : "light");
            } catch (error) {
                console.error("Unable to save theme:", error);
            }
        }
        if (elements.themeToggle) {
            elements.themeToggle.classList.toggle("is-dark", isDark);
            elements.themeToggle.setAttribute("aria-pressed", String(isDark));
            elements.themeToggle.setAttribute(
                "aria-label",
                isDark ? "Switch to light mode" : "Switch to dark mode"
            );
            const icon = elements.themeToggle.querySelector("i");
            if (icon) {
                icon.className = isDark ? "fa-solid fa-sun" : "fa-solid fa-moon";
            }
        }
        if (elements.themeLabel) {
            elements.themeLabel.textContent = isDark ? "Light" : "Dark";
        }
        if (elements.mobileThemeBtn) {
            const mobileIcon = elements.mobileThemeBtn.querySelector("i");
            if (mobileIcon) {
                mobileIcon.className = isDark ? "fa-solid fa-sun" : "fa-solid fa-moon";
            }
        }
    }

    function toggleTheme() {
        const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
        applyTheme(next, true);
    }

    function applyView(view, persist = false) {
        const mode = view === "list" ? "list" : "grid";
        state.view = mode;
        elements.products.classList.toggle("products--list", mode === "list");
        elements.viewGrid?.classList.toggle("active", mode === "grid");
        elements.viewGrid?.setAttribute("aria-pressed", String(mode === "grid"));
        elements.viewList?.classList.toggle("active", mode === "list");
        elements.viewList?.setAttribute("aria-pressed", String(mode === "list"));
        if (persist) {
            try {
                localStorage.setItem(viewStorageKey, mode);
            } catch (error) {
                console.error("Unable to save layout view:", error);
            }
        }
    }

    function syncSearchUI() {
        const hasQuery = Boolean(elements.searchInput.value.trim());
        if (elements.searchClear) {
            elements.searchClear.hidden = !hasQuery;
        }
        if (elements.searchKbd) {
            elements.searchKbd.hidden = hasQuery;
        }
    }

    function appendFilterChip(container, text, onRemove, isReset = false) {
        const chip = document.createElement("button");
        chip.type = "button";
        chip.className = `filter-chip${isReset ? " filter-chip--reset" : ""}`;
        chip.textContent = text;
        if (!isReset) {
            const icon = document.createElement("i");
            icon.className = "fa-solid fa-xmark";
            icon.setAttribute("aria-hidden", "true");
            chip.append(icon);
        }
        chip.addEventListener("click", onRemove);
        container.append(chip);
    }

    function renderActiveFilters() {
        if (!elements.activeFilters) {
            return;
        }
        elements.activeFilters.replaceChildren();
        const sortLabels = {
            "price-asc": "Price: Low to High",
            "price-desc": "Price: High to Low",
            "rating-desc": "Top Rated"
        };
        let count = 0;

        if (state.category !== "all") {
            count += 1;
            appendFilterChip(
                elements.activeFilters,
                `Department: ${state.categoryLabel || state.category}`,
                () => selectCategory("all", "All")
            );
        }
        if (state.wishlistOnly) {
            count += 1;
            appendFilterChip(elements.activeFilters, "Wishlist Only", () => setWishlistFilter(false));
        }
        if (state.search) {
            count += 1;
            appendFilterChip(elements.activeFilters, `Search: "${state.search}"`, () => {
                elements.searchInput.value = "";
                state.search = "";
                syncSearchUI();
                shop.products.render(state.category);
            });
        }
        if (state.sort !== "featured") {
            count += 1;
            appendFilterChip(
                elements.activeFilters,
                `Sort: ${sortLabels[state.sort] || state.sort}`,
                () => {
                    state.sort = "featured";
                    if (elements.productSort) {
                        elements.productSort.value = "featured";
                    }
                    shop.products.render(state.category);
                }
            );
        }

        if (count > 1) {
            appendFilterChip(elements.activeFilters, "Clear all", () => {
                elements.searchInput.value = "";
                state.search = "";
                state.sort = "featured";
                if (elements.productSort) {
                    elements.productSort.value = "featured";
                }
                syncSearchUI();
                selectCategory("all", "All");
            }, true);
        }

        elements.activeFilters.hidden = count === 0;
    }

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
        if (elements.mobileWishlistCount) {
            elements.mobileWishlistCount.textContent = String(state.wishlist.length);
        }
        elements.likeToggle.classList.toggle("is-liked", state.wishlistOnly);
        elements.likeToggle.setAttribute("aria-pressed", String(state.wishlistOnly));
        elements.mobileWishlistBtn?.classList.toggle("is-active", state.wishlistOnly);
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
            syncSearchUI();
            shop.products.render(state.category);
        });

        elements.searchClear?.addEventListener("click", () => {
            elements.searchInput.value = "";
            state.search = "";
            syncSearchUI();
            shop.products.render(state.category);
            elements.searchInput.focus();
        });

        elements.themeToggle?.addEventListener("click", toggleTheme);
        elements.mobileThemeBtn?.addEventListener("click", toggleTheme);

        elements.viewGrid?.addEventListener("click", () => applyView("grid", true));
        elements.viewList?.addEventListener("click", () => applyView("list", true));

        elements.mobileWishlistBtn?.addEventListener("click", () => {
            setWishlistFilter(!state.wishlistOnly);
            if (state.wishlistOnly) {
                document.getElementById("products-section")?.scrollIntoView({ behavior: "smooth" });
            }
        });

        elements.mobileCartBtn?.addEventListener("click", () => {
            shop.cart.open();
        });

        if (elements.scrollTopFab) {
            window.addEventListener("scroll", () => {
                elements.scrollTopFab.hidden = window.scrollY < 420;
            }, { passive: true });
            elements.scrollTopFab.addEventListener("click", () => {
                window.scrollTo({ top: 0, behavior: "smooth" });
            });
        }

        if (window.matchMedia) {
            const mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
            mediaQuery.addEventListener("change", (event) => {
                if (!localStorage.getItem(themeStorageKey)) {
                    applyTheme(event.matches ? "dark" : "light", false);
                }
            });
        }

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
                return;
            }
            if (
                event.key === "/" &&
                !event.ctrlKey &&
                !event.metaKey &&
                !event.altKey &&
                !/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement?.tagName || "")
            ) {
                event.preventDefault();
                elements.searchInput.focus();
            }
        });
    }

    state.wishlist = loadWishlist();
    shop.toggleWishlistItem = toggleWishlistItem;
    shop.setWishlistFilter = setWishlistFilter;
    shop.renderActiveFilters = renderActiveFilters;

    let savedView = "grid";
    try {
        savedView = localStorage.getItem(viewStorageKey) || "grid";
    } catch {
        savedView = "grid";
    }
    applyTheme(document.documentElement.dataset.theme || "light", false);
    applyView(savedView, false);
    syncSearchUI();

    shop.cart.bindEvents();
    shop.checkout.bindEvents();
    shop.products.bindEvents();
    bindEvents();
    renderWishlistBadge();
    shop.products.load();
})();
