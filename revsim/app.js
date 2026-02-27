/**
 * Subscription Revenue Simulator — UI Logic
 */

(function () {
  const CHART_COLORS = {
    primary: '#22c55e',
    secondary: '#3b82f6',
    tertiary: '#f59e0b',
    muted: '#6b7280',
    grid: '#2d2d35',
  };

  let revenueChart = null;
  let arrChart = null;
  let customersChart = null;
  let projection = [];
  let scenarios = [];

  function getInputs() {
    return {
      price: parseFloat(document.getElementById('price').value) || 29,
      churnPct: parseFloat(document.getElementById('churn').value) || 5,
      adSpend: parseFloat(document.getElementById('adSpend').value) || 5000,
      growthRatePct: parseFloat(document.getElementById('growthRate').value) || 10,
      initialCustomers: parseInt(document.getElementById('initialCustomers').value, 10) || 100,
      cac: parseFloat(document.getElementById('cac').value) || 150,
    };
  }

  function runSimulation() {
    const inputs = getInputs();
    projection = MODEL.project12Months({
      price: inputs.price,
      churnPct: inputs.churnPct,
      adSpend: inputs.adSpend,
      growthRatePct: inputs.growthRatePct,
      initialCustomers: inputs.initialCustomers,
      cac: inputs.cac,
    });

    const ltv = MODEL.ltv(inputs.price, inputs.churnPct);
    const ltvCac = MODEL.ltvToCac(ltv, inputs.cac);
    const arr12 = MODEL.arrAtMonth12(projection);
    const payback = MODEL.cacPaybackMonths(inputs.price, inputs.cac);

    document.getElementById('ltv').textContent = MODEL.formatCurrency(ltv);
    document.getElementById('ltvCac').textContent =
      ltvCac === Infinity ? '—' : ltvCac.toFixed(1) + 'x';
    document.getElementById('arr12').textContent = MODEL.formatCurrency(arr12);
    document.getElementById('payback').textContent = MODEL.formatMonths(payback);

    updateCharts(projection);
  }

  function updateCharts(data) {
    const labels = data.map((d) => `M${d.month}`);
    const mrrData = data.map((d) => d.mrr);
    const arrData = data.map((d) => d.arr);
    const customersData = data.map((d) => d.customers);

    if (revenueChart) revenueChart.destroy();
    revenueChart = new Chart(document.getElementById('revenueChart'), {
      type: 'bar',
      data: {
        labels,
        datasets: [
          {
            label: 'MRR',
            data: mrrData,
            backgroundColor: CHART_COLORS.primary + '80',
            borderColor: CHART_COLORS.primary,
            borderWidth: 1,
          },
        ],
      },
      options: chartOptions('MRR ($)', true),
    });

    if (arrChart) arrChart.destroy();
    arrChart = new Chart(document.getElementById('arrChart'), {
      type: 'line',
      data: {
        labels,
        datasets: [
          {
            label: 'ARR',
            data: arrData,
            borderColor: CHART_COLORS.secondary,
            backgroundColor: CHART_COLORS.secondary + '20',
            fill: true,
            tension: 0.3,
          },
        ],
      },
      options: chartOptions('ARR ($)', false),
    });

    if (customersChart) customersChart.destroy();
    customersChart = new Chart(document.getElementById('customersChart'), {
      type: 'line',
      data: {
        labels,
        datasets: [
          {
            label: 'Customers',
            data: customersData,
            borderColor: CHART_COLORS.tertiary,
            backgroundColor: CHART_COLORS.tertiary + '20',
            fill: true,
            tension: 0.3,
          },
        ],
      },
      options: chartOptions('Customers', false),
    });
  }

  function chartOptions(yAxisLabel, bar) {
    return {
      responsive: true,
      maintainAspectRatio: true,
      plugins: {
        legend: { display: false },
      },
      scales: {
        x: {
          grid: { color: CHART_COLORS.grid },
          ticks: { color: CHART_COLORS.muted, maxRotation: 0 },
        },
        y: {
          grid: { color: CHART_COLORS.grid },
          ticks: {
            color: CHART_COLORS.muted,
            callback: (v) =>
              v >= 1e6 ? (v / 1e6).toFixed(1) + 'M' : v >= 1e3 ? (v / 1e3).toFixed(0) + 'K' : v,
          },
        },
      },
    };
  }

  function addScenario() {
    const inputs = getInputs();
    const name =
      `$${inputs.price} · ${inputs.churnPct}% churn · $${inputs.adSpend} ads · ${inputs.growthRatePct}% growth`;
    const proj = MODEL.project12Months(inputs);
    const arr12 = MODEL.arrAtMonth12(proj);
    scenarios.push({ name, arr12, proj, inputs });
    renderScenarios();
  }

  function removeScenario(index) {
    scenarios.splice(index, 1);
    renderScenarios();
  }

  function renderScenarios() {
    const container = document.getElementById('scenariosList');
    const panel = document.getElementById('scenariosPanel');
    if (scenarios.length === 0) {
      container.innerHTML = '';
      panel.style.display = 'none';
      return;
    }
    panel.style.display = 'block';
    container.innerHTML = scenarios
      .map(
        (s, i) =>
          `<div class="scenario-item">
            <span class="label">${escapeHtml(s.name)}</span>
            <span class="arr">${MODEL.formatCurrency(s.arr12)} ARR</span>
            <button type="button" data-index="${i}">Remove</button>
          </div>`
      )
      .join('');
    container.querySelectorAll('button').forEach((btn) => {
      btn.addEventListener('click', () => removeScenario(parseInt(btn.dataset.index, 10)));
    });
  }

  function escapeHtml(s) {
    const div = document.createElement('div');
    div.textContent = s;
    return div.innerHTML;
  }

  function exportCsv() {
    if (projection.length === 0) {
      alert('Run a simulation first.');
      return;
    }
    const headers = ['Month', 'Customers', 'MRR', 'ARR', 'New Customers', 'Churned', 'Cumulative Ad Spend'];
    const rows = projection.map((d) =>
      [d.month, d.customers, d.mrr, d.arr, d.newCustomers, d.churned, d.cumulativeAdSpend].join(',')
    );
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'revenue-projection.csv';
    a.click();
    URL.revokeObjectURL(url);
  }

  document.getElementById('runSimulation').addEventListener('click', runSimulation);
  document.getElementById('addScenario').addEventListener('click', addScenario);
  document.getElementById('exportCsv').addEventListener('click', exportCsv);

  // Run on load
  runSimulation();
})();
