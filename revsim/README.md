# Subscription Revenue Simulator

A SaaS simulation tool for startup founders to understand **churn**, **CAC**, **LTV**, and **ARR** modeling.

## What it does

- **Inputs**: Price, Churn %, Ad Spend, Growth Rate, Starting Customers, CAC
- **Visualizations**: 12‑month revenue projection, ARR growth, customer count
- **Key Metrics**: LTV, LTV:CAC, Month 12 ARR, CAC payback
- **Export**: Download projection as CSV
- **Scenario Comparison**: Save scenarios and compare ARR side‑by‑side

## How to run

Open `index.html` in a browser (local file or via a simple server):

```bash
# Option 1: Open directly
start index.html   # Windows
open index.html    # macOS

# Option 2: Local server (avoids CORS with file://)
npx serve .
# or: python -m http.server 8000
```

## Metrics explained

| Metric | Formula | Target |
|--------|---------|--------|
| **LTV** | Price ÷ Churn % | Higher is better |
| **LTV:CAC** | LTV ÷ CAC | > 3x for healthy SaaS |
| **ARR** | MRR × 12 | Annual run rate |
| **CAC Payback** | CAC ÷ Price | < 12 months ideal |

## Files

- `index.html` — App shell and structure
- `styles.css` — Dark theme styling
- `model.js` — Financial modeling engine
- `app.js` — Charts, UI, CSV export, scenarios
