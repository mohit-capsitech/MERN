window.Shop = (() => {
    const elements = {
        products: document.getElementById("products"),
        categoryLinks: document.querySelectorAll("[data-category]"),
        categoryToggle: document.getElementById("category-toggle"),
        categoryMenu: document.getElementById("category-menu"),
        likeToggle: document.getElementById("like-toggle"),
        wishlistCount: document.getElementById("wishlist-count"),
        themeToggle: document.getElementById("theme-toggle"),
        themeLabel: document.getElementById("theme-label"),
        cartToggle: document.getElementById("cart-toggle"),
        cartCount: document.getElementById("cart-count"),
        cartDialog: document.getElementById("cart-dialog"),
        cartContent: document.getElementById("cart-content"),
        cartFeedback: document.getElementById("cart-feedback"),
        closeCartDialog: document.getElementById("close-cart-dialog"),
        productDialog: document.getElementById("product-dialog"),
        productContent: document.getElementById("product-detail-content"),
        closeProductDialog: document.getElementById("close-product-dialog"),
        searchInput: document.getElementById("product-search"),
        searchClear: document.getElementById("search-clear"),
        searchKbd: document.getElementById("search-kbd"),
        productSort: document.getElementById("product-sort"),
        productsCount: document.getElementById("products-count"),
        viewGrid: document.getElementById("view-grid"),
        viewList: document.getElementById("view-list"),
        activeFilters: document.getElementById("active-filters"),
        scrollTopFab: document.getElementById("scroll-top-fab"),
        mobileWishlistBtn: document.getElementById("mobile-wishlist-btn"),
        mobileWishlistCount: document.getElementById("mobile-wishlist-count"),
        mobileCartBtn: document.getElementById("mobile-cart-btn"),
        mobileCartCount: document.getElementById("mobile-cart-count"),
        mobileThemeBtn: document.getElementById("mobile-theme-btn"),
        signinToggle: document.getElementById("signin-toggle"),
        signinLabel: document.getElementById("signin-label"),
        signinDialog: document.getElementById("signin-dialog"),
        closeSigninDialog: document.getElementById("close-signin-dialog"),
        cancelSigninDialog: document.getElementById("cancel-signin-dialog"),
        signinForm: document.getElementById("signin-form"),
        spotlightViewBtn: document.getElementById("spotlight-view-btn"),
        newsletterForm: document.getElementById("newsletter-form"),
        heading: document.querySelector(".heading h1"),
        headingDescription: document.querySelector(".heading p")
    };

    const state = {
        products: [],
        exchangeRate: null,
        category: "all",
        categoryLabel: "All",
        search: "",
        sort: "featured",
        view: "grid",
        wishlistOnly: false,
        wishlist: [],
        cartItems: [],
        currentProduct: null
    };

    const priceFormatter = new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 0
    });

    function formatRupeeAmount(amount) {
        if (!Number.isFinite(amount)) {
            throw new Error("A valid INR amount is required");
        }
        if (amount >= 10000000) {
            const crores = new Intl.NumberFormat("en-IN", {
                maximumFractionDigits: 2
            }).format(amount / 10000000);
            return `₹${crores} crore`;
        }
        return priceFormatter.format(amount);
    }

    function getUnitPrice(product) {
        if (Number.isFinite(product.priceInRupees)) {
            return product.priceInRupees;
        }
        if (Number.isFinite(product.price) && Number.isFinite(state.exchangeRate)) {
            return product.price * state.exchangeRate;
        }
        throw new Error(`The price for ${product.title} is unavailable`);
    }

    function formatProductPrice(product) {
        return product.priceLabel || formatRupeeAmount(getUnitPrice(product));
    }

    function syncDialogBodyLock() {
        document.body.classList.toggle(
            "product-dialog-open",
            elements.productDialog.open ||
            elements.cartDialog.open ||
            Boolean(elements.signinDialog && elements.signinDialog.open)
        );
    }

    function openDialog(dialog) {
        dialog.showModal();
        syncDialogBodyLock();
    }

    function getProductKey(product) {
        return product.id !== undefined && product.id !== null
            ? `product-${product.id}`
            : `custom-${product.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
    }

    return {
        elements,
        state,
        utils: { formatRupeeAmount, getUnitPrice, formatProductPrice, getProductKey },
        dialogs: { open: openDialog, syncBodyLock: syncDialogBodyLock }
    };
})();
