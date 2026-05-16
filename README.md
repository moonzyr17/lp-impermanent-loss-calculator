# LP Impermanent Loss Calculator

DeFi liquidity provider tool untuk menghitung **impermanent loss**, perbandingan **HODL vs LP**, **break-even fee**, dan simulasi perubahan harga token.

![HTML](https://img.shields.io/badge/HTML-Static-orange) ![JavaScript](https://img.shields.io/badge/JavaScript-Vanilla-yellow) ![Chart.js](https://img.shields.io/badge/Chart.js-Visualization-blue) ![License](https://img.shields.io/badge/License-MIT-green)

## 🚀 Demo

Live via GitHub Pages:

**https://moonzyr17.github.io/lp-impermanent-loss-calculator/**

## ✨ Fitur

- Hitung **Impermanent Loss** untuk pool AMM 50/50
- Bandingkan **HODL Value vs LP Value vs LP + Fees**
- Hitung **break-even fee** agar LP tidak kalah dari HODL
- Risk badge: Low / Medium / High IL Risk
- Simulasi kurva IL berdasarkan pergerakan harga
- UI responsive, dark mode, dan chart interaktif
- 100% static — tidak butuh backend/API key

## 🧮 Formula

Untuk pool 50/50 constant product AMM:

```text
IL = (2 * sqrt(r) / (1 + r)) - 1
```

Di mana `r` adalah perubahan harga relatif token terhadap harga awal.

## 🛠️ Cara Run Lokal

```bash
git clone https://github.com/moonzyr17/lp-impermanent-loss-calculator.git
cd lp-impermanent-loss-calculator
python3 -m http.server 8080
```

Buka:

```text
http://localhost:8080
```

## 📁 Struktur

```text
.
├── index.html
├── assets/
│   ├── app.js
│   └── style.css
└── README.md
```

## ⚠️ Disclaimer

Tool ini hanya untuk edukasi dan simulasi. Hasil perhitungan tidak termasuk slippage, concentrated liquidity, range position, pool imbalance, gas fee, atau smart contract risk.

## License

MIT License
