(() => {
    const shop = window.Shop;
    const { elements, state, utils } = shop;
    const storageKey = "shoppie-saved-cart";
    let feedbackTimer;

    function loadSavedCart() {
        try {
            const saved = localStorage.getItem(storageKey);
            if (!saved) {
                return [];
            }
            const parsed = JSON.parse(saved);
            if (!Array.isArray(parsed)) {
                throw new Error("Saved cart data must be an array");
            }
            return parsed.filter((item) =>
                item &&
                typeof item.key === "string" &&
                item.product &&
                typeof item.product.title === "string" &&
                Number.isInteger(item.quantity) &&
                item.quantity > 0 &&
                Number.isFinite(item.unitPriceInRupees) &&
                item.unitPriceInRupees >= 0
            );
        } catch (error) {
            console.error("Unable to load the saved cart:", error);
            return [];
        }
    }

    function save() {
        try {
            localStorage.setItem(storageKey, JSON.stringify(state.cartItems));
            return true;
        } catch (error) {
            console.error("Unable to save the cart:", error);
            return false;
        }
    }

    function feedback(message, isError) {
        window.clearTimeout(feedbackTimer);
        elements.cartFeedback.textContent = message;
        elements.cartFeedback.classList.toggle("error", isError);
        feedbackTimer = window.setTimeout(() => {
            elements.cartFeedback.textContent = "";
            elements.cartFeedback.classList.remove("error");
        }, 3000);
    }

    function getQuantity() {
        return state.cartItems.reduce((total, item) => total + item.quantity, 0);
    }

    function renderCount() {
        const quantity = getQuantity();
        elements.cartCount.textContent = String(quantity);
        if (elements.mobileCartCount) {
            elements.mobileCartCount.textContent = String(quantity);
        }
        elements.cartToggle.setAttribute("aria-label", `Cart, ${quantity} items`);
    }

    function syncProductCards() {
        if (state.products.length > 0 && shop.products?.render) {
            shop.products.render(state.category);
        }
    }

    function add(product) {
        let unitPriceInRupees;
        try {
            unitPriceInRupees = utils.getUnitPrice(product);
        } catch (error) {
            console.error("Unable to add product to cart:", error);
            feedback("This product's price is unavailable.", true);
            return;
        }

        const key = utils.getProductKey(product);
        const existing = state.cartItems.find((item) => item.key === key);
        if (existing) {
            existing.quantity += 1;
        } else {
            state.cartItems.push({
                key,
                product: {
                    id: product.id ?? null,
                    title: product.title,
                    category: product.category,
                    thumbnail: product.thumbnail,
                    price: product.price,
                    priceLabel: product.priceLabel,
                    priceInRupees: unitPriceInRupees
                },
                unitPriceInRupees,
                quantity: 1
            });
        }

        renderCount();
        syncProductCards();
        const saved = save();
        feedback(
            saved ? `${product.title} added to cart.` : "Cart changed, but couldn't save it in this browser.",
            !saved
        );
        if (elements.cartDialog.open) {
            render();
        }
    }

    function render() {
        elements.cartContent.replaceChildren();
        if (state.cartItems.length === 0) {
            const empty = document.createElement("div");
            empty.className = "cart-empty";
            const message = document.createElement("p");
            message.textContent = "Your cart is empty.";
            empty.append(message);
            elements.cartContent.append(empty);
            return;
        }

        const layout = document.createElement("div");
        layout.className = "cart-layout";
        const list = document.createElement("div");
        list.className = "cart-items";

        state.cartItems.forEach((cartItem) => {
            const row = document.createElement("article");
            row.className = "cart-item";
            const image = document.createElement("img");
            image.className = "cart-item-image";
            image.src = cartItem.product.thumbnail;
            image.alt = "";

            const info = document.createElement("div");
            info.className = "cart-item-info";
            const title = document.createElement("strong");
            title.textContent = cartItem.product.title;
            const category = document.createElement("span");
            category.textContent = cartItem.product.category;
            const price = document.createElement("span");
            price.textContent = `${cartItem.product.priceLabel ||
                utils.formatRupeeAmount(cartItem.unitPriceInRupees)} each`;
            info.append(title, category, price);

            const controls = document.createElement("div");
            controls.className = "cart-item-controls";
            const decrease = document.createElement("button");
            decrease.type = "button";
            decrease.dataset.cartAction = "decrease";
            decrease.dataset.cartKey = cartItem.key;
            decrease.setAttribute("aria-label", `Decrease ${cartItem.product.title} quantity`);
            decrease.textContent = "−";
            const quantity = document.createElement("span");
            quantity.textContent = String(cartItem.quantity);
            const increase = document.createElement("button");
            increase.type = "button";
            increase.dataset.cartAction = "increase";
            increase.dataset.cartKey = cartItem.key;
            increase.setAttribute("aria-label", `Increase ${cartItem.product.title} quantity`);
            increase.textContent = "+";
            const remove = document.createElement("button");
            remove.type = "button";
            remove.className = "cart-remove";
            remove.dataset.cartAction = "remove";
            remove.dataset.cartKey = cartItem.key;
            remove.textContent = "Remove";
            controls.append(decrease, quantity, increase, remove);
            row.append(image, info, controls);
            list.append(row);
        });

        const footer = document.createElement("div");
        footer.className = "cart-footer";
        const total = document.createElement("p");
        const count = document.createElement("span");
        count.textContent = `${getQuantity()} item(s) · Saved in this browser`;
        const subtotal = state.cartItems.reduce(
            (sum, item) => sum + item.unitPriceInRupees * item.quantity,
            0
        );
        const amount = document.createElement("strong");
        amount.textContent = `Subtotal: ${utils.formatRupeeAmount(subtotal)}`;
        total.append(count, amount);

        const footerActions = document.createElement("div");
        footerActions.className = "cart-footer-actions";
        const clearBtn = document.createElement("button");
        clearBtn.className = "cart-clear-button";
        clearBtn.type = "button";
        clearBtn.id = "cart-clear";
        clearBtn.textContent = "Clear";
        const checkout = document.createElement("button");
        checkout.className = "buy-now-button";
        checkout.type = "button";
        checkout.id = "cart-checkout";
        checkout.textContent = "Proceed to checkout";
        footerActions.append(clearBtn, checkout);
        footer.append(total, footerActions);
        layout.append(list, footer);
        elements.cartContent.append(layout);
    }

    function open() {
        render();
        shop.dialogs.open(elements.cartDialog);
    }

    function removePurchased(keys) {
        const purchased = new Set(keys);
        state.cartItems = state.cartItems.filter((item) => !purchased.has(item.key));
        renderCount();
        syncProductCards();
        const saved = save();
        if (!saved) {
            feedback("Demo checkout completed, but the saved cart could not be updated.", true);
        }
        return saved;
    }

    function bindEvents() {
        state.cartItems = loadSavedCart();
        renderCount();
        elements.cartToggle.addEventListener("click", open);
        elements.closeCartDialog.addEventListener("click", () => elements.cartDialog.close());
        elements.cartDialog.addEventListener("close", shop.dialogs.syncBodyLock);

        elements.cartContent.addEventListener("click", (event) => {
            const button = event.target.closest("button");
            if (!button) {
                return;
            }
            if (button.id === "cart-checkout") {
                shop.checkout.startFromCart();
                return;
            }
            if (button.id === "cart-clear") {
                state.cartItems = [];
                renderCount();
                syncProductCards();
                save();
                render();
                feedback("Cart cleared.");
                return;
            }

            const action = button.dataset.cartAction;
            const item = state.cartItems.find((cartItem) => cartItem.key === button.dataset.cartKey);
            if (!action || !item) {
                return;
            }
            if (action === "increase") {
                item.quantity += 1;
            } else if (action === "decrease" && item.quantity > 1) {
                item.quantity -= 1;
            } else if (action === "remove") {
                state.cartItems = state.cartItems.filter((cartItem) => cartItem.key !== item.key);
            }
            renderCount();
            syncProductCards();
            if (!save()) {
                feedback("Cart changed, but couldn't save it in this browser.", true);
            }
            render();
        });

        window.addEventListener("storage", (event) => {
            if (event.key === storageKey) {
                state.cartItems = loadSavedCart();
                renderCount();
                syncProductCards();
                if (elements.cartDialog.open) {
                    render();
                }
            }
        });
    }

    shop.cart = { add, render, open, getQuantity, removePurchased, feedback, bindEvents };
})();
