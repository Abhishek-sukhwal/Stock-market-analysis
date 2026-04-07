const API_KEY = "YOUR_FMP_API_KEY";
const BASE_URL = "https://financialmodelingprep.com/stable";
let stockChart = null;
let currentStock = null;

document.addEventListener("DOMContentLoaded", () => {
    showFormMessageFromQuery();
    setupStockSearch();
    setupWatchlist();
});

function showFormMessageFromQuery() {
    const messageBox = document.getElementById("formMessage");

    if (!messageBox) {
        return;
    }

    const params = new URLSearchParams(window.location.search);
    const success = params.get("success");
    const error = params.get("error");

    if (success) {
        messageBox.textContent = decodeURIComponent(success);
        messageBox.classList.remove("hidden", "error");
        messageBox.classList.add("success");
    } else if (error) {
        messageBox.textContent = decodeURIComponent(error);
        messageBox.classList.remove("hidden", "success");
        messageBox.classList.add("error");
    }
}

function setupStockSearch() {
    const stockForm = document.getElementById("stockForm");

    if (!stockForm) {
        return;
    }

    stockForm.addEventListener("submit", async (event) => {
        event.preventDefault();

        const stockSymbolInput = document.getElementById("stockSymbol");
        const symbol = stockSymbolInput.value.trim().toUpperCase();

        if (!symbol) {
            showStockMessage("Please enter a stock symbol.", "error");
            return;
        }

        await fetchStockData(symbol);
    });

    const addWatchlistBtn = document.getElementById("addWatchlistBtn");

    if (addWatchlistBtn) {
        addWatchlistBtn.addEventListener("click", () => {
            if (!currentStock) {
                showStockMessage("Search for a stock before adding it to your watchlist.", "error");
                return;
            }

            addToWatchlist(currentStock.symbol);
        });
    }
}

async function fetchStockData(symbol) {
    const resultBox = document.getElementById("stockResult");

    if (!API_KEY || API_KEY === "YOUR_FMP_API_KEY") {
        showStockMessage("Add your Financial Modeling Prep API key in script.js before searching for live stock data.", "error");
        return;
    }

    showStockMessage("Loading stock data...", "success");
    resultBox.classList.add("hidden");

    try {
        const quoteUrl = `${BASE_URL}/quote?symbol=${encodeURIComponent(symbol)}&apikey=${encodeURIComponent(API_KEY)}`;
        const historyUrl = `${BASE_URL}/historical-price-eod/light?symbol=${encodeURIComponent(symbol)}&apikey=${encodeURIComponent(API_KEY)}`;

        const quoteResponse = await fetch(quoteUrl);
        const quoteData = await parseApiResponse(quoteResponse);

        if (!Array.isArray(quoteData) || quoteData.length === 0) {
            throw new Error("Stock not found. Please enter a valid symbol.");
        }

        const stock = quoteData[0];
        currentStock = stock;

        renderStockResult(stock);
        showStockMessage(`Showing latest result for ${stock.symbol}.`, "success");

        try {
            const historyResponse = await fetch(historyUrl);
            const historyData = await parseApiResponse(historyResponse);
            renderChart(historyData);
        } catch (chartError) {
            renderChart([]);
            showStockMessage(`Showing latest result for ${stock.symbol}. Chart data is unavailable right now.`, "success");
        }
    } catch (error) {
        showStockMessage(error.message || "Something went wrong while fetching stock data.", "error");
    }
}

async function parseApiResponse(response) {
    const contentType = response.headers.get("content-type") || "";
    const isJson = contentType.includes("application/json");
    const payload = isJson ? await response.json() : await response.text();

    if (response.ok) {
        return payload;
    }

    if (response.status === 403) {
        throw new Error("Invalid or missing API key. Update script.js with your Financial Modeling Prep API key.");
    }

    if (response.status === 429) {
        throw new Error("API rate limit reached. Please wait a moment and try again.");
    }

    if (typeof payload === "string" && payload.trim()) {
        throw new Error(payload);
    }

    throw new Error("Unable to connect to the stock API right now.");
}

function renderStockResult(stock) {
    const resultBox = document.getElementById("stockResult");
    document.getElementById("companyName").textContent = stock.name || "Company Name Not Available";
    document.getElementById("symbolText").textContent = stock.symbol || "-";
    document.getElementById("stockPrice").textContent = formatCurrency(stock.price);
    document.getElementById("stockChange").textContent = `${formatSignedNumber(stock.change)} (${formatSignedPercent(stock.changesPercentage)})`;
    document.getElementById("previousClose").textContent = formatCurrency(stock.previousClose);
    resultBox.classList.remove("hidden");
}

function renderChart(historyData) {
    const chartCanvas = document.getElementById("stockChart");

    if (!chartCanvas || typeof Chart === "undefined") {
        return;
    }

    const ctx = chartCanvas.getContext("2d");
    const historyArray = Array.isArray(historyData) ? historyData.slice(0, 7).reverse() : [];
    const labels = historyArray.map((item) => item.date || "");
    const prices = historyArray.map((item) => item.close || 0);

    if (stockChart) {
        stockChart.destroy();
    }

    stockChart = new Chart(ctx, {
        type: "line",
        data: {
            labels,
            datasets: [
                {
                    label: "Closing Price",
                    data: prices,
                    borderColor: "#20c997",
                    backgroundColor: "rgba(32, 201, 151, 0.15)",
                    borderWidth: 3,
                    fill: true,
                    tension: 0.35
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    labels: {
                        color: "#f6f8fb"
                    }
                }
            },
            scales: {
                x: {
                    ticks: {
                        color: "#b7c3d1"
                    },
                    grid: {
                        color: "rgba(255,255,255,0.08)"
                    }
                },
                y: {
                    ticks: {
                        color: "#b7c3d1",
                        callback: (value) => `$${value}`
                    },
                    grid: {
                        color: "rgba(255,255,255,0.08)"
                    }
                }
            }
        }
    });
}

function showStockMessage(message, type) {
    const messageBox = document.getElementById("stockMessage");

    if (!messageBox) {
        return;
    }

    messageBox.textContent = message;
    messageBox.classList.remove("hidden", "success", "error");
    messageBox.classList.add(type);
}

function setupWatchlist() {
    const watchlistContainer = document.getElementById("watchlistItems");

    if (!watchlistContainer) {
        return;
    }

    renderWatchlist();
}

function getWatchlist() {
    return JSON.parse(localStorage.getItem("marketPulseWatchlist") || "[]");
}

function saveWatchlist(list) {
    localStorage.setItem("marketPulseWatchlist", JSON.stringify(list));
}

function addToWatchlist(symbol) {
    const watchlist = getWatchlist();

    if (watchlist.includes(symbol)) {
        showStockMessage(`${symbol} is already in your watchlist.`, "error");
        return;
    }

    watchlist.push(symbol);
    saveWatchlist(watchlist);
    renderWatchlist();
    showStockMessage(`${symbol} added to your watchlist.`, "success");
}

function removeFromWatchlist(symbol) {
    const updatedList = getWatchlist().filter((item) => item !== symbol);
    saveWatchlist(updatedList);
    renderWatchlist();
}

function renderWatchlist() {
    const watchlistContainer = document.getElementById("watchlistItems");
    const emptyState = document.getElementById("watchlistEmpty");

    if (!watchlistContainer || !emptyState) {
        return;
    }

    const watchlist = getWatchlist();
    watchlistContainer.innerHTML = "";

    if (watchlist.length === 0) {
        emptyState.classList.remove("hidden");
        return;
    }

    emptyState.classList.add("hidden");

    watchlist.forEach((symbol) => {
        const item = document.createElement("li");
        item.className = "watchlist-item";
        item.innerHTML = `
            <strong>${symbol}</strong>
            <div class="watchlist-actions">
                <button class="tiny-btn" type="button" data-symbol="${symbol}" data-action="view">View</button>
                <button class="tiny-btn remove" type="button" data-symbol="${symbol}" data-action="remove">Remove</button>
            </div>
        `;
        watchlistContainer.appendChild(item);
    });

    watchlistContainer.querySelectorAll("button").forEach((button) => {
        button.addEventListener("click", async () => {
            const symbol = button.dataset.symbol;

            if (button.dataset.action === "view") {
                document.getElementById("stockSymbol").value = symbol;
                await fetchStockData(symbol);
            } else {
                removeFromWatchlist(symbol);
            }
        });
    });
}

function formatCurrency(value) {
    if (value === null || value === undefined || Number.isNaN(Number(value))) {
        return "-";
    }

    return new Intl.NumberFormat("en-US", {
        style: "currency",
        currency: "USD"
    }).format(Number(value));
}

function formatSignedNumber(value) {
    if (value === null || value === undefined || Number.isNaN(Number(value))) {
        return "-";
    }

    const number = Number(value);
    return `${number >= 0 ? "+" : ""}${number.toFixed(2)}`;
}

function formatSignedPercent(value) {
    if (value === null || value === undefined || Number.isNaN(Number(value))) {
        return "-";
    }

    const number = Number(value);
    return `${number >= 0 ? "+" : ""}${number.toFixed(2)}%`;
}
