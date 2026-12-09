(() => {
    const shop = window.Shop;
    const { elements, state, utils } = shop;
    let checkoutItems = [];
    let cartCheckoutKeys = [];
    let isCartCheckout = false;

    function appendField(form, captionText, name, type, autocomplete, wide) {
        const label = document.createElement("label");
        label.className = wide ? "checkout-field checkout-field--wide" : "checkout-field";
        label.htmlFor = `checkout-${name}`;
        const caption = document.createElement("span");
        caption.textContent = captionText;
        const field = document.createElement(type === "textarea" ? "textarea" : "input");
        field.id = `checkout-${name}`;
        field.name = name;
        field.autocomplete = autocomplete;
        field.required = true;
        if (type !== "textarea") {
            field.type = type;
        }
        label.append(caption, field);
        form.append(label);
    }

    function renderForm(products) {
        elements.productContent.replaceChildren();
        const checkout = document.createElement("div");
        checkout.className = "checkout-content";

        const summary = document.createElement("section");
        summary.className = "checkout-summary";
        const heading = document.createElement("h3");
        heading.textContent = "Checkout";
        const note = document.createElement("p");
        note.className = "checkout-note";
        note.textContent = "Demo checkout only. No payment will be taken.";
        const items = document.createElement("div");
        items.className = "checkout-items";
        products.forEach((product) => {
            const item = document.createElement("div");
            item.className = "checkout-item";
            const image = document.createElement("img");
            image.src = product.images?.[0] || product.thumbnail;
            image.alt = "";
            const details = document.createElement("div");
            const title = document.createElement("strong");
            title.textContent = product.title;
            const price = document.createElement("span");
            price.textContent = `${utils.formatProductPrice(product)} × ${product.quantity || 1}`;
            details.append(title, price);
            item.append(image, details);
            items.append(item);
        });

        const total = document.createElement("p");
        total.className = "checkout-total";
        const totalLabel = document.createElement("span");
        totalLabel.textContent = "Total";
        const totalPrice = document.createElement("strong");
        const amount = products.reduce(
            (sum, product) =>
                sum + utils.getUnitPrice(product) * (product.quantity || 1),
            0
        );
        totalPrice.textContent = utils.formatRupeeAmount(amount);
        total.append(totalLabel, totalPrice);
        summary.append(heading, note, items, total);

        const form = document.createElement("form");
        form.id = "checkout-form";
        form.className = "checkout-form";
        appendField(form, "Full name", "fullName", "text", "name", false);
        appendField(form, "Email", "email", "email", "email", false);
        appendField(form, "Phone", "phone", "tel", "tel", false);
        appendField(form, "City", "city", "text", "address-level2", false);
        appendField(form, "Shipping address", "address", "textarea", "street-address", true);
        appendField(form, "Postal code", "postalCode", "text", "postal-code", false);

        const actions = document.createElement("div");
        actions.className = "checkout-actions";
        const back = document.createElement("button");
        back.className = "checkout-back-button";
        back.type = "button";
        back.id = "back-to-checkout-origin";
        back.textContent = isCartCheckout ? "Back to cart" : "Back to product";
        const submit = document.createElement("button");
        submit.className = "buy-now-button";
        submit.type = "submit";
        submit.textContent = "Place demo order";
        actions.append(back, submit);
        form.append(actions);
        checkout.append(summary, form);
        elements.productContent.append(checkout);
    }

    function renderConfirmation(customerName) {
        elements.productContent.replaceChildren();
        const confirmation = document.createElement("section");
        confirmation.className = "checkout-confirmation";
        const icon = document.createElement("span");
        icon.className = "checkout-confirmation-icon";
        icon.setAttribute("aria-hidden", "true");
        icon.textContent = "✓";
        const heading = document.createElement("h3");
        heading.textContent = "Demo order confirmed";
        const orderDescription = checkoutItems.map((product) => {
            const quantity = product.quantity || 1;
            return `${product.title}${quantity > 1 ? ` × ${quantity}` : ""}`;
        }).join(", ");
        const message = document.createElement("p");
        message.textContent = `Thank you, ${customerName}. Your demo order for ${orderDescription} is confirmed. No payment was processed and no order was sent to a store.`;
        const reference = document.createElement("p");
        reference.className = "checkout-reference";
        reference.textContent = `Demo reference: DEMO-${Date.now().toString().slice(-8)}`;
        const done = document.createElement("button");
        done.className = "buy-now-button";
        done.type = "button";
        done.id = "finish-checkout";
        done.textContent = "Continue shopping";
        confirmation.append(icon, heading, message, reference, done);
        elements.productContent.append(confirmation);
    }

    function startWithProducts(products, fromCart, keys) {
        checkoutItems = products;
        isCartCheckout = fromCart;
        cartCheckoutKeys = keys || [];
        renderForm(checkoutItems);
        if (!elements.productDialog.open) {
            shop.dialogs.open(elements.productDialog);
        }
        if (fromCart && elements.cartDialog.open) {
            elements.cartDialog.close();
            shop.dialogs.syncBodyLock();
        }
    }

    function startFromCart() {
        if (state.cartItems.length === 0) {
            return;
        }
        const products = state.cartItems.map((item) => ({
            ...item.product,
            priceInRupees: item.unitPriceInRupees,
            quantity: item.quantity
        }));
        startWithProducts(
            products,
            true,
            state.cartItems.map((item) => item.key)
        );
    }

    function bindEvents() {
        elements.productContent.addEventListener("click", (event) => {
            const button = event.target.closest("button");
            if (!button) {
                return;
            }
            if (button.id === "back-to-checkout-origin") {
                if (isCartCheckout) {
                    elements.productDialog.close();
                    shop.cart.open();
                } else {
                    shop.products.renderDetails(checkoutItems[0]);
                }
            } else if (button.id === "finish-checkout") {
                elements.productDialog.close();
            }
        });

        elements.productContent.addEventListener("submit", (event) => {
            if (event.target.id !== "checkout-form") {
                return;
            }
            event.preventDefault();
            const formData = new FormData(event.target);
            const customerName = String(formData.get("fullName")).trim();
            if (isCartCheckout) {
                shop.cart.removePurchased(cartCheckoutKeys);
            }
            renderConfirmation(customerName);
            isCartCheckout = false;
            cartCheckoutKeys = [];
        });
    }

    shop.checkout = {
        startWithProducts,
        startFromCart,
        bindEvents
    };
})();
