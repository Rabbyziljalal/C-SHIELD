/* ==========================================================================
   C-SHIELD Charts
   Chart.js data visualizations for research results
   ========================================================================== */

const CShieldCharts = (() => {
  const chartInstances = {};

  const colors = {
    primary: '#22D3EE',
    secondary: '#3B82F6',
    success: '#10B981',
    warning: '#F59E0B',
    danger: '#EF4444',
    info: '#6366F1'
  };

  const destroyChart = (canvasId) => {
    if (chartInstances[canvasId]) {
      chartInstances[canvasId].destroy();
      chartInstances[canvasId] = null;
    }
  };

  const getCommonOptions = (title) => ({
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        position: 'top',
        labels: { color: '#94A3B8', font: { family: 'Inter' } }
      },
      title: {
        display: true,
        text: title,
        color: '#F8FAFC',
        font: { family: 'Space Grotesk', size: 16, weight: 'bold' }
      }
    },
    elements: { point: { radius: 4 } }
  });

  const renderDatasetDistribution = (canvasId) => {
    destroyChart(canvasId);
    const ctx = document.getElementById(canvasId);
    if (!ctx) return;
    chartInstances[canvasId] = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: ['Juliet', 'Big-Vul', 'Draper VDISC'],
        datasets: [
          {
            label: 'Non-Vulnerable / Good',
            data: [912, 24459, 1191955],
            backgroundColor: colors.success,
            borderRadius: 4
          },
          {
            label: 'Vulnerable / Bad',
            data: [912, 2134, 47679],
            backgroundColor: colors.danger,
            borderRadius: 4
          }
        ]
      },
      options: {
        ...getCommonOptions('Dataset Class Distribution'),
        scales: {
          x: { ticks: { color: '#94A3B8' }, grid: { color: 'rgba(148, 163, 184, 0.1)' } },
          y: { ticks: { color: '#94A3B8' }, grid: { color: 'rgba(148, 163, 184, 0.1)' }, title: { display: true, text: 'Number of Functions', color: '#94A3B8' } }
        }
      }
    });
  };

  const renderDatasetSize = (canvasId) => {
    destroyChart(canvasId);
    const ctx = document.getElementById(canvasId);
    if (!ctx) return;
    chartInstances[canvasId] = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: ['Juliet', 'Big-Vul', 'Draper VDISC'],
        datasets: [{
          label: 'Total Samples',
          data: [1824, 26593, 1239634],
          backgroundColor: [colors.primary, colors.secondary, colors.info],
          borderRadius: 4
        }]
      },
      options: {
        ...getCommonOptions('Dataset Size Comparison'),
        scales: {
          x: { ticks: { color: '#94A3B8' }, grid: { color: 'rgba(148, 163, 184, 0.1)' } },
          y: { ticks: { color: '#94A3B8' }, grid: { color: 'rgba(148, 163, 184, 0.1)' }, title: { display: true, text: 'Number of Functions', color: '#94A3B8' } }
        }
      }
    });
  };

  const renderIndomainF1 = (canvasId) => {
    destroyChart(canvasId);
    const ctx = document.getElementById(canvasId);
    if (!ctx) return;
    chartInstances[canvasId] = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: ['LR', 'RF', 'ET', 'XGB'],
        datasets: [
          {
            label: 'Big-Vul F1',
            data: [0.2960, 0.2453, 0.2488, 0.2568],
            backgroundColor: colors.primary
          },
          {
            label: 'Draper F1',
            data: [0.3943, 0.4554, 0.4636, 0.3249],
            backgroundColor: colors.secondary
          }
        ]
      },
      options: {
        ...getCommonOptions('In-Domain F1 Score Comparison (Original 25-Feature Experiment)'),
        scales: {
          x: { ticks: { color: '#94A3B8' }, grid: { color: 'rgba(148, 163, 184, 0.1)' } },
          y: { ticks: { color: '#94A3B8' }, grid: { color: 'rgba(148, 163, 184, 0.1)' }, title: { display: true, text: 'F1 Score', color: '#94A3B8' }, min: 0, max: 0.6 }
        }
      }
    });
  };

  const renderCrossDataset = (canvasId) => {
    destroyChart(canvasId);
    const ctx = document.getElementById(canvasId);
    if (!ctx) return;
    chartInstances[canvasId] = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: ['Big-Vul → Draper', 'Draper → Big-Vul'],
        datasets: [
          {
            label: 'Source-Threshold F1',
            data: [0.2404, 0.2811],
            backgroundColor: colors.primary
          },
          {
            label: 'In-Domain Reference F1',
            data: [0.2960, 0.3943],
            backgroundColor: colors.success
          }
        ]
      },
      options: {
        ...getCommonOptions('Cross-Dataset Transfer: Source-Threshold vs In-Domain Reference'),
        scales: {
          x: { ticks: { color: '#94A3B8' }, grid: { color: 'rgba(148, 163, 184, 0.1)' } },
          y: { ticks: { color: '#94A3B8' }, grid: { color: 'rgba(148, 163, 184, 0.1)' }, title: { display: true, text: 'F1 Score', color: '#94A3B8' }, min: 0, max: 0.5 }
        }
      }
    });
  };

  const renderBoundsfeatAblation = (canvasId) => {
    destroyChart(canvasId);
    const ctx = document.getElementById(canvasId);
    if (!ctx) return;
    chartInstances[canvasId] = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: ['25 Features', '25 + B13', 'BoundsFeat Only'],
        datasets: [{
          label: 'Draper F1 (XGBoost)',
          data: [0.3249, 0.4775, 0.4088],
          backgroundColor: colors.primary,
          borderRadius: 4
        }]
      },
      options: {
        ...getCommonOptions('BoundsFeat Ablation — Draper Dataset (Unified Re-evaluation)'),
        scales: {
          x: { ticks: { color: '#94A3B8' }, grid: { color: 'rgba(148, 163, 184, 0.1)' } },
          y: { ticks: { color: '#94A3B8' }, grid: { color: 'rgba(148, 163, 184, 0.1)' }, title: { display: true, text: 'F1 Score', color: '#94A3B8' }, min: 0, max: 0.6 }
        }
      }
    });
  };

  const renderCodebertComparison = (canvasId) => {
    destroyChart(canvasId);
    const ctx = document.getElementById(canvasId);
    if (!ctx) return;
    chartInstances[canvasId] = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: ['Best Classical (Big-Vul)', 'CodeBERT (Big-Vul)', 'Best Classical (Draper)', 'CodeBERT (Draper)'],
        datasets: [{
          label: 'F1 Score',
          data: [0.2960, 0.6266, 0.4636, 0.5144],
          backgroundColor: [colors.warning, colors.primary, colors.warning, colors.secondary],
          borderRadius: 4
        }]
      },
      options: {
        ...getCommonOptions('CodeBERT vs Lightweight Feature-Based Models'),
        scales: {
          x: { ticks: { color: '#94A3B8' }, grid: { color: 'rgba(148, 163, 184, 0.1)' } },
          y: { ticks: { color: '#94A3B8' }, grid: { color: 'rgba(148, 163, 184, 0.1)' }, title: { display: true, text: 'F1 Score', color: '#94A3B8' }, min: 0, max: 0.8 }
        }
      }
    });
  };

  const initCharts = () => {};

  return {
    init: initCharts,
    renderDatasetDistribution,
    renderDatasetSize,
    renderIndomainF1,
    renderCrossDataset,
    renderBoundsfeatAblation,
    renderCodebertComparison,
    destroyChart
  };
})();
