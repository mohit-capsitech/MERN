(() => {
    const shop = window.Shop;
    const { elements, state, utils } = shop;

    const nonVegPattern = /\b(beef|chicken|fish|steak|egg|meat|seafood|shrimp|tuna|prawn|turkey|bacon|ham|sausage)\b/i;
    const nonProductPattern = /\b(cat|dog|pet|tissue)\b/i;

    function matchesCategory(product, category) {
        if (category === "all") {
            return true;
        }
        if (category === "grocery") {
            return product.category === "groceries";
        }
        if (category === "cosmetics") {
            return ["beauty", "fragrances", "skin-care"].includes(product.category);
        }
        if (category === "watches") {
            return product.category === "watches";
        }
        if (category === "non-veg") {
            return product.category === "groceries" &&
                nonVegPattern.test(`${product.title} ${product.description}`);
        }
        if (category === "veg") {
            return product.category === "groceries" &&
                !nonVegPattern.test(`${product.title} ${product.description}`) &&
                !nonProductPattern.test(`${product.title} ${product.description}`);
        }
        return true;
    }

    function sortProducts(products) {
        if (state.sort === "price-asc") {
            return [...products].sort((a, b) => utils.getUnitPrice(a) - utils.getUnitPrice(b));
        }
        if (state.sort === "price-desc") {
            return [...products].sort((a, b) => utils.getUnitPrice(b) - utils.getUnitPrice(a));
        }
        if (state.sort === "rating-desc") {
            return [...products].sort((a, b) => Number(b.rating || 0) - Number(a.rating || 0));
        }
        return products;
    }

    function render(category) {
        elements.products.replaceChildren();
        const filteredProducts = sortProducts(state.products.filter((product) =>
            matchesCategory(product, category) &&
            (!state.wishlistOnly || state.wishlist.includes(utils.getProductKey(product))) &&
            `${product.title} ${product.description} ${product.brand || ""} ${product.category}`
                .toLowerCase()
                .includes(state.search)
        ));

        if (elements.productsCount) {
            elements.productsCount.textContent = `${filteredProducts.length} ${
                filteredProducts.length === 1 ? "product" : "products"
            }`;
        }
        if (typeof shop.renderActiveFilters === "function") {
            shop.renderActiveFilters();
        }

        if (filteredProducts.length === 0) {
            const message = document.createElement("div");
            message.className = "products-status";
            const text = document.createElement("p");
            if (state.wishlistOnly && state.wishlist.length === 0) {
                text.textContent = "Your wishlist is empty. Tap the heart on any product to save it here.";
            } else if (state.wishlistOnly) {
                text.textContent = "No saved wishlist items match your current filter.";
            } else {
                text.textContent = state.search
                    ? `No products found for "${state.search}".`
                    : `No ${category} products found.`;
            }
            message.append(text);
            if (state.wishlistOnly) {
                const resetBtn = document.createElement("button");
                resetBtn.type = "button";
                resetBtn.className = "hero-btn hero-btn--secondary";
                resetBtn.id = "clear-wishlist-filter";
                resetBtn.textContent = "Browse all products";
                message.append(resetBtn);
            }
            elements.products.append(message);
            return;
        }

        filteredProducts.forEach((product) => {
            const productIndex = String(state.products.indexOf(product));
            const productKey = utils.getProductKey(product);
            const isSaved = state.wishlist.includes(productKey);

            const card = document.createElement("article");
            card.className = "product-card";

            const imageWrap = document.createElement("div");
            imageWrap.className = "product-image-wrap";
            imageWrap.dataset.openProductIndex = productIndex;

            if (product.priceInRupees >= 5000000000) {
                const badge = document.createElement("span");
                badge.className = "product-badge";
                badge.textContent = "Collector's Piece";
                imageWrap.append(badge);
            } else if (Number(product.discountPercentage) >= 10) {
                const badge = document.createElement("span");
                badge.className = "product-badge product-badge--deal";
                badge.textContent = `${Math.round(product.discountPercentage)}% OFF`;
                imageWrap.append(badge);
            }

            const wishlistBtn = document.createElement("button");
            wishlistBtn.type = "button";
            wishlistBtn.className = `wishlist-card-btn${isSaved ? " is-saved" : ""}`;
            wishlistBtn.dataset.wishlistKey = productKey;
            wishlistBtn.dataset.productTitle = product.title;
            wishlistBtn.setAttribute("aria-pressed", String(isSaved));
            wishlistBtn.setAttribute("aria-label", isSaved ? `Remove ${product.title} from wishlist` : `Save ${product.title} to wishlist`);
            const heartIcon = document.createElement("i");
            heartIcon.className = isSaved ? "fa-solid fa-heart" : "fa-regular fa-heart";
            heartIcon.setAttribute("aria-hidden", "true");
            wishlistBtn.append(heartIcon);
            imageWrap.append(wishlistBtn);

            const image = document.createElement("img");
            image.src = product.thumbnail;
            image.alt = product.title;
            image.loading = "lazy";
            imageWrap.append(image);

            const info = document.createElement("div");
            info.className = "product-info";
            const categoryLabel = document.createElement("div");
            categoryLabel.className = "product-category";
            categoryLabel.textContent = product.category;

            const title = document.createElement("h2");
            title.textContent = product.title;
            title.dataset.openProductIndex = productIndex;
            const description = document.createElement("p");
            description.textContent = product.description;

            const priceRow = document.createElement("div");
            priceRow.className = "product-price-row";
            const price = document.createElement("div");
            price.className = "price";
            price.textContent = utils.formatProductPrice(product);
            const rating = document.createElement("div");
            rating.className = "product-rating";
            const star = document.createElement("span");
            star.setAttribute("aria-hidden", "true");
            star.textContent = "★";
            rating.append(star, ` ${Number(product.rating).toFixed(1)}`);
            priceRow.append(price, rating);

            const actions = document.createElement("div");
            actions.className = "product-card-actions";
            const inCartItem = state.cartItems.find((item) => item.key === productKey);
            const addButton = document.createElement("button");
            addButton.type = "button";
            addButton.className = `add-to-cart-button${inCartItem ? " in-cart" : ""}`;
            addButton.dataset.productIndex = productIndex;
            addButton.textContent = inCartItem ? `In cart (${inCartItem.quantity}) +` : "Add to cart";
            const viewButton = document.createElement("button");
            viewButton.type = "button";
            viewButton.className = "view-product-button";
            viewButton.dataset.productIndex = productIndex;
            viewButton.textContent = "Quick view";
            actions.append(addButton, viewButton);

            info.append(categoryLabel, title, description, priceRow, actions);
            card.append(imageWrap, info);
            elements.products.append(card);
        });
    }

    function appendDetail(grid, label, value) {
        if (value === undefined || value === null || value === "") {
            return;
        }
        const item = document.createElement("div");
        item.className = "product-detail-item";
        const name = document.createElement("span");
        name.textContent = label;
        const detail = document.createElement("strong");
        detail.textContent = value;
        item.append(name, detail);
        grid.append(item);
    }

    function getEstimatedWeight(product) {
        const title = product.title.toLowerCase();
        const titleEstimates = [
            [/\b(laptop|macbook|notebook)\b/, "Approx. 2 kg"],
            [/\b(smartphone|iphone|phone)\b/, "Approx. 200 g"],
            [/\b(tablet|ipad)\b/, "Approx. 500 g"],
            [/\b(watch|watches)\b/, "Approx. 150 g"],
            [/\b(earring|ring|necklace|jewellery|jewelry)\b/, "Approx. 25 g"],
            [/\b(shoe|shoes|sneaker|slipper|boot)\b/, "Approx. 800 g per pair"],
            [/\b(sofa|couch)\b/, "Approx. 45 kg"],
            [/\b(bed)\b/, "Approx. 35 kg"],
            [/\b(chair)\b/, "Approx. 10 kg"],
            [/\b(sink|cabinet|dresser|table|desk)\b/, "Approx. 15 kg"],
            [/\b(motorcycle|motorbike)\b/, "Approx. 180 kg"],
            [/\b(car|touring)\b/, "Approx. 1,500 kg"],
            [/\b(beef|chicken|fish|steak|meat)\b/, "Approx. 500 g"],
            [/\b(milk|water|juice|soft drink|cooking oil)\b/, "Approx. 1 kg"],
            [/\b(rice|potatoes|cat food|dog food|protein powder)\b/, "Approx. 1 kg"]
        ];
        const titleEstimate = titleEstimates.find(([pattern]) => pattern.test(title));
        if (titleEstimate) {
            return titleEstimate[1];
        }
        const categoryEstimates = {
            groceries: "Approx. 500 g",
            beauty: "Approx. 100 g",
            fragrances: "Approx. 150 g",
            "skin-care": "Approx. 100 g",
            laptops: "Approx. 2 kg",
            smartphones: "Approx. 200 g",
            tablets: "Approx. 500 g",
            "mobile-accessories": "Approx. 250 g",
            furniture: "Approx. 12 kg",
            "home-decoration": "Approx. 1 kg",
            "kitchen-accessories": "Approx. 500 g",
            "mens-shirts": "Approx. 400 g",
            "mens-shoes": "Approx. 800 g per pair",
            "womens-shoes": "Approx. 800 g per pair",
            "mens-watches": "Approx. 150 g",
            "womens-watches": "Approx. 150 g",
            watches: "Approx. 150 g",
            "womens-jewellery": "Approx. 25 g",
            "womens-bags": "Approx. 700 g",
            "womens-dresses": "Approx. 500 g",
            tops: "Approx. 400 g",
            motorcycle: "Approx. 180 kg",
            vehicle: "Approx. 1,500 kg",
            "sports-accessories": "Approx. 500 g",
            sunglasses: "Approx. 100 g"
        };
        return categoryEstimates[product.category] || "Not specified";
    }

    function renderDetails(product) {
        state.currentProduct = product;
        elements.productContent.replaceChildren();
        const layout = document.createElement("div");
        layout.className = "product-detail-layout";

        const media = document.createElement("div");
        media.className = "product-detail-media";
        const imageBox = document.createElement("div");
        imageBox.className = "product-detail-image-box";
        const image = document.createElement("img");
        image.className = "product-detail-image";
        image.src = product.images?.[0] || product.thumbnail;
        image.alt = product.title;
        imageBox.append(image);
        media.append(imageBox);

        if (Array.isArray(product.images) && product.images.length > 1) {
            const gallery = document.createElement("div");
            gallery.className = "product-detail-gallery";
            product.images.slice(0, 5).forEach((src, index) => {
                const thumbBtn = document.createElement("button");
                thumbBtn.type = "button";
                thumbBtn.className = `product-detail-thumb${index === 0 ? " active" : ""}`;
                thumbBtn.setAttribute("aria-label", `View image ${index + 1} of ${product.title}`);
                const thumbImg = document.createElement("img");
                thumbImg.src = src;
                thumbImg.alt = "";
                thumbBtn.append(thumbImg);
                thumbBtn.addEventListener("click", () => {
                    image.src = src;
                    gallery.querySelectorAll(".product-detail-thumb").forEach((btn) => {
                        btn.classList.toggle("active", btn === thumbBtn);
                    });
                });
                gallery.append(thumbBtn);
            });
            media.append(gallery);
        }

        const info = document.createElement("div");
        info.className = "product-detail-info";
        const category = document.createElement("p");
        category.className = "product-detail-category";
        category.textContent = product.category;
        const title = document.createElement("h3");
        title.textContent = product.title;
        const description = document.createElement("p");
        description.className = "product-detail-description";
        description.textContent = product.description;
        const price = document.createElement("p");
        price.className = "product-detail-price";
        price.textContent = utils.formatProductPrice(product);

        const details = document.createElement("div");
        details.className = "product-detail-grid";
        appendDetail(details, "Brand", product.brand);
        appendDetail(details, "SKU", product.sku);
        appendDetail(details, "Rating", product.rating ? `${product.rating} / 5` : "");
        appendDetail(details, "Availability", product.availabilityStatus ||
            (product.stock !== undefined ? `${product.stock} in stock` : ""));
        appendDetail(details, "Discount", product.discountPercentage
            ? `${product.discountPercentage}%` : "");
        appendDetail(details, "Estimated weight", getEstimatedWeight(product));
        appendDetail(details, "Warranty", product.warrantyInformation);
        appendDetail(details, "Shipping", product.shippingInformation);
        appendDetail(details, "Returns", product.returnPolicy);
        appendDetail(details, "Minimum order", product.minimumOrderQuantity);
        info.append(category, title, description, price, details);

        if (Array.isArray(product.reviews) && product.reviews.length > 0) {
            const reviews = document.createElement("div");
            reviews.className = "product-reviews";
            const heading = document.createElement("h4");
            heading.textContent = "Customer reviews";
            const list = document.createElement("ul");
            product.reviews.slice(0, 3).forEach((review) => {
                const item = document.createElement("li");
                item.textContent = `${review.reviewerName}: ${review.comment} (${review.rating}/5)`;
                list.append(item);
            });
            reviews.append(heading, list);
            info.append(reviews);
        }

        const actions = document.createElement("div");
        actions.className = "product-detail-actions";
        const addButton = document.createElement("button");
        addButton.className = "buy-now-button buy-now-button--accent";
        addButton.type = "button";
        addButton.id = "detail-add-to-cart";
        addButton.textContent = "Add to cart";
        const buyButton = document.createElement("button");
        buyButton.className = "buy-now-button";
        buyButton.type = "button";
        buyButton.id = "buy-now-button";
        buyButton.textContent = "Buy Now";
        actions.append(addButton, buyButton);
        info.append(actions);
        layout.append(media, info);
        elements.productContent.append(layout);
    }

    async function openDetails(product) {
        shop.dialogs.open(elements.productDialog);
        elements.productContent.replaceChildren();
        const loading = document.createElement("p");
        loading.className = "product-detail-status";
        loading.setAttribute("role", "status");
        loading.textContent = "Loading product details...";
        elements.productContent.append(loading);
        try {
            let details = product;
            if (product.id) {
                const response = await fetch(`https://dummyjson.com/products/${product.id}`);
                if (!response.ok) {
                    throw new Error(`Product request failed with status ${response.status}`);
                }
                details = await response.json();
                if (!details || details.id !== product.id) {
                    throw new Error("The product response did not match the selected product");
                }
            }
            renderDetails(details);
        } catch (error) {
            console.error("Unable to load product details:", error);
            elements.productContent.replaceChildren();
            const message = document.createElement("p");
            message.className = "product-detail-status error";
            message.textContent = "Unable to load this product's details. Please try again.";
            elements.productContent.append(message);
        }
    }

    function bindEvents() {
        elements.products.addEventListener("click", (event) => {
            const wishlistBtn = event.target.closest(".wishlist-card-btn");
            if (wishlistBtn) {
                const key = wishlistBtn.dataset.wishlistKey;
                const title = wishlistBtn.dataset.productTitle || "Item";
                if (typeof shop.toggleWishlistItem === "function") {
                    shop.toggleWishlistItem(key, title);
                }
                return;
            }

            const clearWishlistBtn = event.target.closest("#clear-wishlist-filter");
            if (clearWishlistBtn && typeof shop.setWishlistFilter === "function") {
                shop.setWishlistFilter(false);
                return;
            }

            const button = event.target.closest(".view-product-button, .add-to-cart-button");
            if (button) {
                const product = state.products[Number(button.dataset.productIndex)];
                if (!product) {
                    return;
                }
                if (button.classList.contains("add-to-cart-button")) {
                    shop.cart.add(product);
                } else {
                    openDetails(product);
                }
                return;
            }

            const opener = event.target.closest("[data-open-product-index]");
            if (opener) {
                const product = state.products[Number(opener.dataset.openProductIndex)];
                if (product) {
                    openDetails(product);
                }
            }
        });

        elements.productContent.addEventListener("click", (event) => {
            const button = event.target.closest("button");
            if (!button) {
                return;
            }
            if (button.id === "detail-add-to-cart") {
                shop.cart.add(state.currentProduct);
            } else if (button.id === "buy-now-button") {
                shop.checkout.startWithProducts([state.currentProduct], false);
            }
        });

        elements.closeProductDialog.addEventListener("click", () => {
            elements.productDialog.close();
        });
        elements.productDialog.addEventListener("close", shop.dialogs.syncBodyLock);
    }

    async function load() {
        try {
            const [response, exchangeResponse] = await Promise.all([
                fetch("https://dummyjson.com/products?limit=0"),
                fetch("https://open.er-api.com/v6/latest/USD")
            ]);
            if (!response.ok) {
                throw new Error(`Product request failed with status ${response.status}`);
            }
            if (!exchangeResponse.ok) {
                throw new Error(`Exchange rate request failed with status ${exchangeResponse.status}`);
            }
            const [data, exchangeData] = await Promise.all([
                response.json(),
                exchangeResponse.json()
            ]);
            if (!Array.isArray(data.products)) {
                throw new Error("The product response has an unexpected format");
            }
            if (exchangeData.result !== "success" ||
                !exchangeData.rates ||
                !Number.isFinite(exchangeData.rates.INR) ||
                exchangeData.rates.INR <= 0) {
                throw new Error("The USD to INR exchange rate is unavailable");
            }
            state.products = [
                ...data.products,
                {
                    category: "watches",
                    title: "Graff diamond Hallucination",
                    description: "Aukat Hain toh Lekar Dikhao",
                    thumbnail: "./assets/floral-luxury-watch.png",
                    priceLabel: "₹509 crore",
                    priceInRupees: 5090000000,
                    rating: 5
                }
            ];
            state.exchangeRate = exchangeData.rates.INR;
            render(state.category);
        } catch (error) {
            console.error("Unable to load products:", error);
            if (elements.productsCount) {
                elements.productsCount.textContent = "Catalog unavailable";
            }
            elements.products.replaceChildren();
            const message = document.createElement("p");
            message.className = "products-status";
            message.textContent = "Unable to load products or the latest INR exchange rate. Please try again later.";
            elements.products.append(message);
        }
    }

    shop.products = { render, renderDetails, openDetails, load, bindEvents };
})();
