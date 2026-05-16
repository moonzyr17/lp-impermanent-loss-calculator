const $ = (id) => document.getElementById(id);
let comparisonChart, curveChart;

function money(v) {
  return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 2 }).format(v);
}
function pct(v) {
  return `${v >= 0 ? '+' : ''}${v.toFixed(2)}%`;
}
function num(id) {
  const v = Number($(id).value);
  return Number.isFinite(v) ? v : 0;
}

function calculate() {
  const tokenA = $('tokenA').value || 'Token A';
  const tokenB = $('tokenB').value || 'Token B';
  const initialA = num('initialA');
  const currentA = num('currentA');
  const initialB = num('initialB');
  const currentB = num('currentB');
  const initialCapital = num('initialCapital');
  const fees = num('fees');
  const rangeMin = num('rangeMin');
  const rangeMax = num('rangeMax');

  if ([initialA, currentA, initialB, currentB, initialCapital].some(v => v <= 0)) return;

  // Relative price ratio between token A and B.
  const initialRelative = initialA / initialB;
  const currentRelative = currentA / currentB;
  const r = currentRelative / initialRelative;

  // For a 50/50 constant product pool, LP value relative to initial capital.
  const lpMultiplier = Math.sqrt(r) * (currentB / initialB); // includes token B price movement

  // HODL: half capital in token A, half in token B.
  const hodlMultiplier = 0.5 * (currentA / initialA) + 0.5 * (currentB / initialB);

  const hodlValue = initialCapital * hodlMultiplier;
  const lpValue = initialCapital * lpMultiplier;
  const ilDollar = lpValue - hodlValue;
  const ilPct = (lpValue / hodlValue - 1) * 100;
  const netValue = lpValue + fees;
  const netPnl = netValue - initialCapital;
  const breakEvenFee = Math.max(0, hodlValue - lpValue);
  const feeCoverage = breakEvenFee === 0 ? 100 : Math.min(100, fees / breakEvenFee * 100);

  $('ilValue').textContent = pct(ilPct);
  $('ilDollar').textContent = `${money(ilDollar)} vs HODL`;
  $('hodlValue').textContent = money(hodlValue);
  $('lpValue').textContent = money(lpValue);
  $('netValue').textContent = money(netValue);
  $('netPnl').textContent = `${netPnl >= 0 ? 'Profit' : 'Loss'} ${money(netPnl)} dari modal awal`;

  const absIl = Math.abs(ilPct);
  const riskBadge = $('riskBadge');
  riskBadge.className = 'badge ' + (absIl < 2 ? 'low' : absIl < 8 ? 'medium' : 'high');
  riskBadge.textContent = absIl < 2 ? 'Low IL Risk' : absIl < 8 ? 'Medium IL Risk' : 'High IL Risk';

  const verdict = fees >= breakEvenFee
    ? `Fee earned sudah cukup untuk menutup impermanent loss. Kamu unggul ${money(fees - breakEvenFee)} dibanding HODL.`
    : `Fee earned belum menutup impermanent loss. Butuh tambahan fee sekitar ${money(breakEvenFee - fees)} agar break-even vs HODL.`;

  $('insightBox').innerHTML = `
    <strong>${tokenA}/${tokenB}</strong> bergerak <strong>${pct((r - 1) * 100)}</strong> secara relatif.
    Break-even fee: <strong>${money(breakEvenFee)}</strong> · Fee coverage: <strong>${feeCoverage.toFixed(1)}%</strong>.<br/>
    ${verdict}
  `;

  renderComparison(hodlValue, lpValue, netValue);
  renderCurve(rangeMin, rangeMax, initialCapital, fees, currentB / initialB);
}

function ilFromRatio(r) {
  return (2 * Math.sqrt(r) / (1 + r) - 1) * 100;
}

function renderComparison(hodlValue, lpValue, netValue) {
  const ctx = $('comparisonChart');
  const data = {
    labels: ['HODL Value', 'LP Value', 'LP + Fees'],
    datasets: [{
      data: [hodlValue, lpValue, netValue],
      backgroundColor: ['#4f8cff', '#a78bfa', '#2dd4bf'],
      borderRadius: 12,
      borderSkipped: false,
    }]
  };
  if (comparisonChart) comparisonChart.destroy();
  comparisonChart = new Chart(ctx, {
    type: 'bar',
    data,
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false }, tooltip: { callbacks: { label: (c) => money(c.raw) } } },
      scales: {
        x: { ticks: { color: '#8895b3' }, grid: { display: false } },
        y: { ticks: { color: '#8895b3', callback: (v) => `$${Number(v/1000).toFixed(0)}k` }, grid: { color: 'rgba(255,255,255,.06)' } }
      }
    }
  });
}

function renderCurve(minPct, maxPct, initialCapital, fees) {
  const labels = [];
  const ilData = [];
  const netData = [];
  const start = Math.min(minPct, maxPct);
  const end = Math.max(minPct, maxPct);
  const step = Math.max(5, Math.ceil((end - start) / 28));
  for (let p = start; p <= end; p += step) {
    const r = Math.max(0.01, 1 + p / 100);
    const il = ilFromRatio(r);
    labels.push(`${p}%`);
    ilData.push(il);
    netData.push(il + (fees / initialCapital * 100));
  }
  const ctx = $('curveChart');
  if (curveChart) curveChart.destroy();
  curveChart = new Chart(ctx, {
    type: 'line',
    data: {
      labels,
      datasets: [
        { label: 'Impermanent Loss %', data: ilData, borderColor: '#ef4444', backgroundColor: 'rgba(239,68,68,.08)', fill: true, tension: .35 },
        { label: 'IL + Fee Offset %', data: netData, borderColor: '#2dd4bf', backgroundColor: 'rgba(45,212,191,.05)', fill: false, tension: .35 }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { labels: { color: '#edf2ff' } }, tooltip: { callbacks: { label: (c) => `${c.dataset.label}: ${c.raw.toFixed(2)}%` } } },
      scales: {
        x: { ticks: { color: '#8895b3' }, grid: { color: 'rgba(255,255,255,.04)' } },
        y: { ticks: { color: '#8895b3', callback: (v) => `${v}%` }, grid: { color: 'rgba(255,255,255,.06)' } }
      }
    }
  });
}

function loadPreset() {
  $('tokenA').value = 'SOL';
  $('tokenB').value = 'USDC';
  $('initialA').value = 120;
  $('currentA').value = 180;
  $('initialB').value = 1;
  $('currentB').value = 1;
  $('initialCapital').value = 5000;
  $('fees').value = 210;
  calculate();
}

['tokenA','tokenB','initialA','currentA','initialB','currentB','initialCapital','fees','rangeMin','rangeMax']
  .forEach(id => $(id).addEventListener('input', calculate));
$('presetBtn').addEventListener('click', loadPreset);
$('advancedToggle').addEventListener('click', () => document.querySelector('.advanced').classList.toggle('open'));

calculate();
