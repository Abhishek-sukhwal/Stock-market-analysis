<?php
session_start();

if (!isset($_SESSION['user_id'])) {
    header("Location: login.html?error=Please login first");
    exit();
}
?>
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Dashboard | MarketPulse</title>
    <link rel="preconnect" href="https://fonts.googleapis.com">
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
    <link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;700&family=DM+Sans:wght@400;500;700&display=swap" rel="stylesheet">
    <link rel="stylesheet" href="style.css">
</head>
<body class="dashboard-page">
    <header class="site-header dashboard-header">
        <div class="container nav-wrap">
            <div>
                <a href="dashboard.php" class="brand">MarketPulse</a>
                <p class="welcome-text">Welcome, <?php echo htmlspecialchars($_SESSION['user_email']); ?></p>
            </div>
            <div class="header-actions">
                <a href="index.html" class="btn btn-secondary">Home</a>
                <a href="logout.php" class="btn btn-primary">Logout</a>
            </div>
        </div>
    </header>

    <main class="dashboard-main">
        <div class="container dashboard-grid">
            <section class="glass-card search-panel">
                <div class="section-heading">
                    <span class="eyebrow">Live Stock Search</span>
                    <h1>Search a stock symbol</h1>
                    <p>Enter a stock symbol like `AAPL`, `MSFT`, `TSLA`, or `GOOGL` to view the latest market details.</p>
                </div>

                <form id="stockForm" class="stock-form">
                    <input type="text" id="stockSymbol" placeholder="Enter stock symbol" maxlength="10" required>
                    <button type="submit" class="btn btn-primary">Search</button>
                </form>

                <p class="api-note">Update the API key in <code>script.js</code> before using live requests in production.</p>
                <div id="stockMessage" class="form-message hidden"></div>

                <div id="stockResult" class="stock-result hidden">
                    <div class="result-top">
                        <div>
                            <p class="result-label">Company</p>
                            <h2 id="companyName">-</h2>
                        </div>
                        <button id="addWatchlistBtn" class="btn btn-secondary" type="button">Add to Watchlist</button>
                    </div>

                    <div class="price-grid">
                        <div class="price-card">
                            <span>Symbol</span>
                            <strong id="symbolText">-</strong>
                        </div>
                        <div class="price-card">
                            <span>Price</span>
                            <strong id="stockPrice">-</strong>
                        </div>
                        <div class="price-card">
                            <span>Change</span>
                            <strong id="stockChange">-</strong>
                        </div>
                        <div class="price-card">
                            <span>Previous Close</span>
                            <strong id="previousClose">-</strong>
                        </div>
                    </div>
                </div>
            </section>

            <aside class="dashboard-side">
                <section class="glass-card chart-panel">
                    <div class="section-heading compact">
                        <span class="eyebrow">Price Chart</span>
                        <h2>Recent closing trend</h2>
                    </div>
                    <canvas id="stockChart" height="220"></canvas>
                </section>

                <section class="glass-card watchlist-panel">
                    <div class="section-heading compact">
                        <span class="eyebrow">Watchlist</span>
                        <h2>Saved symbols</h2>
                    </div>
                    <ul id="watchlistItems" class="watchlist-items"></ul>
                    <p id="watchlistEmpty" class="muted">No stocks saved yet. Search and add one to your watchlist.</p>
                </section>
            </aside>
        </div>
    </main>

    <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
    <script src="script.js"></script>
</body>
</html>
