const billAmount = document.getElementById("billAmount");
const customTip = document.getElementById("customTip");
const people = document.getElementById("people");
const currency = document.getElementById("currency");
const roundUp = document.getElementById("roundUp");
const resetBtn = document.getElementById("resetBtn");

const tipButtons = document.querySelectorAll(".tip-btn");

const totalPerPerson = document.getElementById("totalPerPerson");
const tipPerPerson = document.getElementById("tipPerPerson");
const billPerPerson = document.getElementById("billPerPerson");
const groupTotal = document.getElementById("groupTotal");
const tipLabel = document.getElementById("tipLabel");
const billSymbol = document.getElementById("billSymbol");

// Currency symbols
const symbols = {
    USD: "$",
    INR: "₹",
    EUR: "€",
    GBP: "£"
};

// Exchange rate variables
let exchangeRate = 1;
let rateCache = { USD: 1 };
let requestNumber = 0;

// Create exchange status message
const exchangeStatus = document.createElement("p");
exchangeStatus.style.fontSize = "12px";
exchangeStatus.style.marginTop = "10px";
exchangeStatus.style.color = "#159bc9";

document.querySelector(".settings").after(exchangeStatus);  


// Format currency
function formatMoney(amount) {
    return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: currency.value
    }).format(amount);
}

// Fetch exchange rate from Frankfurter API
async function convertCurrency() {

    const selectedCurrency = currency.value;
    const currentRequest = ++requestNumber;

    if (selectedCurrency === "USD") {
        exchangeRate = 1;
        exchangeStatus.textContent = "Base currency: USD";
        calculateBill();
        return;
    }

    // Use cached rate if already fetched
    if (rateCache[selectedCurrency]) {
        exchangeRate = rateCache[selectedCurrency];
        exchangeStatus.textContent =
            "Exchange rate loaded successfully.";
        calculateBill();
        return;
    }

    exchangeStatus.textContent = "Fetching exchange rate...";

    try {
        const response = await fetch(
            `https://api.frankfurter.dev/v2/rate/USD/${selectedCurrency}`
        );

        if (!response.ok) {
            throw new Error("Unable to fetch exchange rate");
        }

        const data = await response.json();

        // Ignore old requests if the user changes currency again
        if (currentRequest !== requestNumber) return;

        exchangeRate = data.rate;
        rateCache[selectedCurrency] = data.rate;

        exchangeStatus.textContent =
            `1 USD = ${data.rate} ${selectedCurrency}`;

        calculateBill();

    } catch (error) {

        if (currentRequest !== requestNumber) return;

        exchangeRate = null;
        exchangeStatus.textContent =
            "Currency conversion failed. Please try again.";

        calculateBill();

        console.error(error);
    }
}


// Main calculation function
function calculateBill() {

    if (exchangeRate === null) {
        totalPerPerson.textContent = "—";
        tipPerPerson.textContent = "—";
        billPerPerson.textContent = "—";
        groupTotal.textContent = "—";
        return;
    }

    let bill = Number(billAmount.value);
    let tip = Number(customTip.value);
    let numberOfPeople = Number(people.value);

    if (!Number.isFinite(bill) || bill < 0) bill = 0;
    if (!Number.isFinite(tip) || tip < 0) tip = 0;

    if (!Number.isInteger(numberOfPeople) || numberOfPeople < 1) {
        numberOfPeople = 1;
    }

    // Convert USD bill into selected currency
    bill = bill * exchangeRate;

    // Calculate tip
    let tipAmount = bill * (tip / 100);

    // Calculate total
    let totalBill = bill + tipAmount;

    // Split between people
    let billEach = bill / numberOfPeople;
    let tipEach = tipAmount / numberOfPeople;
    let totalEach = totalBill / numberOfPeople;

    // Round up option
    if (roundUp.checked) {
        totalEach = Math.ceil(totalEach);
    }

    let finalGroupTotal = totalEach * numberOfPeople;

    // Display results
    totalPerPerson.textContent = formatMoney(totalEach);
    tipPerPerson.textContent = formatMoney(tipEach);
    billPerPerson.textContent = formatMoney(billEach);
    groupTotal.textContent = formatMoney(finalGroupTotal);

    tipLabel.textContent = tip + "% tip";

    billSymbol.textContent = symbols[currency.value];
}


// Preset tip buttons
tipButtons.forEach(function(button) {

    button.addEventListener("click", function() {

        tipButtons.forEach(function(btn) {
            btn.classList.remove("active");
        });

        button.classList.add("active");

        customTip.value = button.dataset.tip;

        calculateBill();
    });

});


// Custom tip
customTip.addEventListener("input", function() {

    tipButtons.forEach(function(button) {
        button.classList.remove("active");
    });

    calculateBill();
});


// Live calculations
billAmount.addEventListener("input", calculateBill);
people.addEventListener("input", calculateBill);
roundUp.addEventListener("change", calculateBill);


// Fetch new rate when currency changes
currency.addEventListener("change", convertCurrency);


// Reset all fields
resetBtn.addEventListener("click", function() {

    billAmount.value = 12;
    customTip.value = 2;
    people.value = 2;

    currency.value = "USD";
    roundUp.checked = false;

    tipButtons.forEach(function(button) {
        button.classList.remove("active");
    });

    convertCurrency();
});


// Run when page loads
convertCurrency();
