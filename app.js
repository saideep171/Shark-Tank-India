// Dashboard data
const dashboardData = {
  sharks: [
    { name: "Peyush Bansal", participation: 28.62, deals: 45, investment: 35, completion: 54, sectors: ["Tech", "Consumer"] },
    { name: "Aman Gupta", participation: 25.1, deals: 39, investment: 42, completion: 48, sectors: ["Consumer", "Fashion"] },
    { name: "Namita Thapar", participation: 22.8, deals: 36, investment: 38, completion: 59, sectors: ["Pharma", "Health"] },
    { name: "Anupam Mittal", participation: 18.21, deals: 28, investment: 52, completion: 29, sectors: ["Tech", "D2C"] },
    { name: "Vineeta Singh", participation: 15.7, deals: 25, investment: 48, completion: 52, sectors: ["Beauty", "Fashion"] }
  ],
  genderData: [
    { category: "Women-Only", percentage: 15, success: 62 },
    { category: "Mixed", percentage: 49, success: 58 },
    { category: "Male-Only", percentage: 36, success: 41 }
  ],
  seasons: [
    { season: "Season 1", pitches: 117, success: 40, rate: 34, valuation: 8.6 },
    { season: "Season 2", pitches: 165, success: 102, rate: 62, valuation: 24.3 },
    { season: "Season 3", pitches: 95, success: 65, rate: 68, valuation: 32.4 }
  ]
};

let charts = {};
let currentFilters = {
  season: 'all',
  industry: 'all',
  shark: 'all'
};

// Initialize dashboard
document.addEventListener('DOMContentLoaded', function() {
  // Ensure loading overlay is hidden on page load
  hideLoadingOverlay();
  
  initializeCharts();
  bindEventListeners();
  setupInteractivity();
  
  // Show welcome notification
  setTimeout(() => {
    showNotification('Dashboard Ready', 'Shark Tank India analytics loaded successfully');
  }, 500);
});

// Initialize all charts
function initializeCharts() {
  // Delay chart creation to ensure DOM is ready
  setTimeout(() => {
    createSharkChart();
    createGenderChart();
  }, 100);
}

// Create shark participation donut chart
function createSharkChart() {
  const ctx = document.getElementById('sharkChart');
  if (!ctx) {
    console.warn('Shark chart canvas not found');
    return;
  }

  const colors = ['#1FB8CD', '#FFC185', '#B4413C', '#ECEBD5', '#5D878F'];
  
  try {
    charts.shark = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: dashboardData.sharks.map(s => s.name.split(' ')[0]),
        datasets: [{
          data: dashboardData.sharks.map(s => s.participation),
          backgroundColor: colors,
          borderWidth: 2,
          borderColor: '#ffffff',
          hoverBorderWidth: 3,
          hoverBorderColor: '#ffffff'
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom',
            labels: {
              padding: 15,
              font: {
                size: 11
              },
              generateLabels: function(chart) {
                const data = chart.data;
                return data.labels.map((label, i) => ({
                  text: `${label} (${data.datasets[0].data[i].toFixed(1)}%)`,
                  fillStyle: data.datasets[0].backgroundColor[i],
                  strokeStyle: data.datasets[0].borderColor,
                  lineWidth: data.datasets[0].borderWidth,
                  index: i
                }));
              }
            }
          },
          tooltip: {
            callbacks: {
              label: function(context) {
                const shark = dashboardData.sharks[context.dataIndex];
                return [
                  `${shark.name}: ${context.parsed.toFixed(1)}%`,
                  `${shark.deals} deals • ${shark.completion}% completion`,
                  `Avg: ₹${shark.investment}L • ${shark.sectors.join(', ')}`
                ];
              }
            }
          }
        },
        onHover: (event, activeElements) => {
          if (activeElements.length > 0) {
            const index = activeElements[0].index;
            updateSharkDetails(index);
          }
        },
        onClick: (event, activeElements) => {
          if (activeElements.length > 0) {
            const index = activeElements[0].index;
            selectShark(index);
          }
        }
      }
    });
    console.log('Shark chart created successfully');
  } catch (error) {
    console.error('Error creating shark chart:', error);
  }
}

// Create gender diversity chart
function createGenderChart() {
  const ctx = document.getElementById('genderCanvas');
  if (!ctx) {
    console.warn('Gender chart canvas not found');
    return;
  }

  try {
    charts.gender = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: dashboardData.genderData.map(g => g.category),
        datasets: [{
          label: 'Team Distribution',
          data: dashboardData.genderData.map(g => g.percentage),
          backgroundColor: ['#FFC185', '#1FB8CD', '#B4413C'],
          borderRadius: 4,
          borderSkipped: false
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            display: false
          },
          tooltip: {
            callbacks: {
              label: function(context) {
                const item = dashboardData.genderData[context.dataIndex];
                return [
                  `${item.category}: ${item.percentage}%`,
                  `Success Rate: ${item.success}%`
                ];
              }
            }
          }
        },
        scales: {
          y: {
            beginAtZero: true,
            max: 60,
            grid: {
              display: false
            },
            ticks: {
              font: {
                size: 10
              }
            }
          },
          x: {
            grid: {
              display: false
            },
            ticks: {
              font: {
                size: 9
              }
            }
          }
        }
      }
    });
    console.log('Gender chart created successfully');
  } catch (error) {
    console.error('Error creating gender chart:', error);
  }
}

// Update shark details display
function updateSharkDetails(index) {
  const shark = dashboardData.sharks[index];
  const detailsElement = document.getElementById('sharkDetails');
  
  if (detailsElement) {
    detailsElement.innerHTML = `
      <div class="selected-shark">
        <span class="shark-name">${shark.name}</span>
        <span class="shark-stats">${shark.deals} deals • ${shark.completion}% completion</span>
      </div>
    `;
  }
}

// Select shark for detailed view
function selectShark(index) {
  const shark = dashboardData.sharks[index];
  showNotification(`Selected: ${shark.name}`, `${shark.deals} deals, ₹${shark.investment}L avg investment`);
}

// Bind event listeners
function bindEventListeners() {
  // Season filter
  const seasonFilter = document.getElementById('seasonFilter');
  if (seasonFilter) {
    seasonFilter.addEventListener('change', handleSeasonFilter);
  }
  
  // Refresh button - Fixed to show loading modal
  const refreshBtn = document.getElementById('refreshBtn');
  if (refreshBtn) {
    refreshBtn.addEventListener('click', function(event) {
      event.preventDefault();
      handleRefresh();
    });
  }
  
  // Export button
  const exportBtn = document.getElementById('exportBtn');
  if (exportBtn) {
    exportBtn.addEventListener('click', function(event) {
      event.preventDefault();
      handleExport();
    });
  }
  
  // Filter buttons
  const industryFilter = document.getElementById('industryFilter');
  if (industryFilter) {
    industryFilter.addEventListener('click', function(event) {
      event.preventDefault();
      showFilterModal('industry');
    });
  }
  
  const seasonTrend = document.getElementById('seasonTrend');
  if (seasonTrend) {
    seasonTrend.addEventListener('click', function(event) {
      event.preventDefault();
      showSeasonDrilldown();
    });
  }
  
  const sharkFilter = document.getElementById('sharkFilter');
  if (sharkFilter) {
    sharkFilter.addEventListener('click', function(event) {
      event.preventDefault();
      showFilterModal('shark');
    });
  }
  
  const geoFilter = document.getElementById('geoFilter');
  if (geoFilter) {
    geoFilter.addEventListener('click', function(event) {
      event.preventDefault();
      showFilterModal('geographic');
    });
  }
  
  // Modal controls
  const modalClose = document.getElementById('modalClose');
  if (modalClose) {
    modalClose.addEventListener('click', hideFilterModal);
  }
  
  const resetFilters = document.getElementById('resetFilters');
  if (resetFilters) {
    resetFilters.addEventListener('click', resetAllFilters);
  }
  
  const applyFilters = document.getElementById('applyFilters');
  if (applyFilters) {
    applyFilters.addEventListener('click', applyFiltersHandler);
  }
  
  // Close modal on background click
  const filterModal = document.getElementById('filterModal');
  if (filterModal) {
    filterModal.addEventListener('click', function(e) {
      if (e.target === this) {
        hideFilterModal();
      }
    });
  }
}

// Handle season filter change
function handleSeasonFilter(event) {
  const season = event.target.value;
  currentFilters.season = season;
  updateDashboardData(season);
  showNotification('Filter Applied', `Showing data for ${season === 'all' ? 'all seasons' : season}`);
}

// Handle refresh button - Fixed implementation
function handleRefresh() {
  console.log('Refresh button clicked');
  showLoadingOverlay();
  
  setTimeout(() => {
    // Simulate data refresh
    updateCharts();
    hideLoadingOverlay();
    showNotification('Dashboard Updated', 'Data refreshed successfully');
  }, 1500);
}

// Handle export functionality
function handleExport() {
  showNotification('Export Started', 'Generating dashboard report...');
  
  setTimeout(() => {
    // Simulate export process
    const exportData = {
      timestamp: new Date().toLocaleString(),
      filters: currentFilters,
      summary: {
        totalPitches: 282,
        successRate: 48,
        topIndustry: 'Pharmaceutical',
        leadingShark: 'Peyush Bansal'
      }
    };
    
    showNotification('Export Complete', 'Dashboard report ready for download');
    console.log('Export Data:', exportData);
  }, 2000);
}

// Show filter modal
function showFilterModal(type) {
  const modal = document.getElementById('filterModal');
  if (modal) {
    modal.classList.remove('hidden');
    
    // Update modal title based on type
    const title = modal.querySelector('h3');
    if (title) {
      const titles = {
        industry: 'Industry Filters',
        shark: 'Shark Analysis',
        geographic: 'Geographic Filters'
      };
      title.textContent = titles[type] || 'Advanced Filters';
    }
  }
}

// Hide filter modal
function hideFilterModal() {
  const modal = document.getElementById('filterModal');
  if (modal) {
    modal.classList.add('hidden');
  }
}

// Show season drill-down
function showSeasonDrilldown() {
  const seasonData = dashboardData.seasons.map(s => 
    `${s.season}: ${s.success}/${s.pitches} deals (${s.rate}% success)`
  ).join('\n');
  
  showNotification('Season Performance', seasonData);
}

// Reset all filters
function resetAllFilters() {
  currentFilters = {
    season: 'all',
    industry: 'all',
    shark: 'all'
  };
  
  // Reset form elements
  const seasonFilter = document.getElementById('seasonFilter');
  if (seasonFilter) seasonFilter.value = 'all';
  
  const industrySelect = document.getElementById('industrySelect');
  if (industrySelect) industrySelect.value = '';
  
  const sharkSelect = document.getElementById('sharkSelect');
  if (sharkSelect) sharkSelect.value = '';
  
  const minDeal = document.getElementById('minDeal');
  if (minDeal) minDeal.value = '';
  
  const maxDeal = document.getElementById('maxDeal');
  if (maxDeal) maxDeal.value = '';
  
  updateDashboardData('all');
  showNotification('Filters Reset', 'All filters have been cleared');
}

// Apply filters from modal - Fixed function name
function applyFiltersHandler() {
  const industrySelect = document.getElementById('industrySelect');
  const sharkSelect = document.getElementById('sharkSelect');
  const minDeal = document.getElementById('minDeal');
  const maxDeal = document.getElementById('maxDeal');
  
  const industry = industrySelect ? industrySelect.value || 'all' : 'all';
  const shark = sharkSelect ? sharkSelect.value || 'all' : 'all';
  const minDealValue = minDeal ? minDeal.value : '';
  const maxDealValue = maxDeal ? maxDeal.value : '';
  
  currentFilters.industry = industry;
  currentFilters.shark = shark;
  
  updateDashboardData(currentFilters.season);
  hideFilterModal();
  
  const filterSummary = [];
  if (industry !== 'all') filterSummary.push(`Industry: ${industry}`);
  if (shark !== 'all') filterSummary.push(`Shark: ${shark}`);
  if (minDealValue || maxDealValue) filterSummary.push(`Deal range: ${minDealValue || 0}-${maxDealValue || '∞'}`);
  
  showNotification('Filters Applied', filterSummary.join(', ') || 'All filters cleared');
}

// Update dashboard data based on filters
function updateDashboardData(season) {
  // Simulate data filtering and update
  const seasonData = {
    'season1': { pitches: 117, success: 34, investment: '12.5 Cr' },
    'season2': { pitches: 165, success: 62, investment: '22.8 Cr' },
    'season3': { pitches: 95, success: 68, investment: '18.2 Cr' },
    'all': { pitches: 282, success: 48, investment: '40+ Cr' }
  };
  
  const data = seasonData[season] || seasonData.all;
  
  // Update KPI cards
  updateKPICard('Total Pitches', data.pitches);
  updateKPICard('Success Rate', `${data.success}%`);
  updateKPICard('Total Investment', `₹${data.investment}`);
}

// Update individual KPI card
function updateKPICard(label, value) {
  const cards = document.querySelectorAll('.kpi-card');
  cards.forEach(card => {
    const labelElement = card.querySelector('.kpi-label');
    const valueElement = card.querySelector('.kpi-value');
    
    if (labelElement && labelElement.textContent === label) {
      valueElement.textContent = value;
      // Add update animation
      valueElement.style.transform = 'scale(1.1)';
      valueElement.style.transition = 'transform 0.2s ease';
      setTimeout(() => {
        valueElement.style.transform = 'scale(1)';
      }, 200);
    }
  });
}

// Update charts with new data
function updateCharts() {
  if (charts.shark) {
    charts.shark.update();
  }
  if (charts.gender) {
    charts.gender.update();
  }
}

// Setup additional interactivity
function setupInteractivity() {
  // Add hover effects to chart panels
  const chartPanels = document.querySelectorAll('.chart-panel');
  chartPanels.forEach(panel => {
    panel.addEventListener('mouseenter', function() {
      this.style.transform = 'translateY(-2px)';
      this.style.transition = 'all 0.2s ease';
      this.style.boxShadow = 'var(--shadow-lg)';
    });
    
    panel.addEventListener('mouseleave', function() {
      this.style.transform = 'translateY(0)';
      this.style.boxShadow = 'var(--shadow-md)';
    });
  });
  
  // Add click effects to insight cards
  const insightCards = document.querySelectorAll('.insight-card');
  insightCards.forEach(card => {
    card.addEventListener('click', function() {
      const title = this.querySelector('h4');
      if (title) {
        showNotification('Insight Selected', `Viewing details for: ${title.textContent}`);
      }
    });
  });
  
  // Initialize completion meter animation
  setTimeout(() => {
    const meterFill = document.querySelector('.meter-fill');
    if (meterFill) {
      meterFill.style.width = '42.5%';
    }
  }, 500);
}

// Show loading overlay - Fixed implementation
function showLoadingOverlay() {
  const overlay = document.getElementById('loadingOverlay');
  console.log('Showing loading overlay', overlay);
  if (overlay) {
    overlay.classList.remove('hidden');
    overlay.style.display = 'flex';
    overlay.style.opacity = '1';
    overlay.style.visibility = 'visible';
  }
}

// Hide loading overlay - Fixed implementation
function hideLoadingOverlay() {
  const overlay = document.getElementById('loadingOverlay');
  console.log('Hiding loading overlay', overlay);
  if (overlay) {
    overlay.classList.add('hidden');
    overlay.style.display = 'none';
    overlay.style.opacity = '0';
    overlay.style.visibility = 'hidden';
  }
}

// Show notification (simple toast-like notification)
function showNotification(title, message) {
  // Create notification element
  const notification = document.createElement('div');
  notification.className = 'notification';
  notification.innerHTML = `
    <div class="notification-content">
      <strong>${title}</strong>
      <p>${message}</p>
    </div>
  `;
  
  // Add notification styles if not already present
  if (!document.querySelector('.notification-styles')) {
    const style = document.createElement('style');
    style.className = 'notification-styles';
    style.textContent = `
      .notification {
        position: fixed;
        top: 20px;
        right: 20px;
        background: var(--color-surface);
        border: 1px solid var(--color-card-border);
        border-radius: var(--radius-base);
        padding: var(--space-16);
        box-shadow: var(--shadow-lg);
        z-index: 1001;
        max-width: 300px;
        opacity: 0;
        transform: translateX(100%);
        transition: all var(--duration-normal) var(--ease-standard);
      }
      
      .notification.show {
        opacity: 1;
        transform: translateX(0);
      }
      
      .notification-content strong {
        display: block;
        color: var(--color-text);
        margin-bottom: var(--space-4);
      }
      
      .notification-content p {
        color: var(--color-text-secondary);
        font-size: var(--font-size-sm);
        margin: 0;
      }
    `;
    document.head.appendChild(style);
  }
  
  // Add to page and show
  document.body.appendChild(notification);
  
  setTimeout(() => {
    notification.classList.add('show');
  }, 100);
  
  // Remove after delay
  setTimeout(() => {
    notification.classList.remove('show');
    setTimeout(() => {
      if (notification.parentNode) {
        notification.parentNode.removeChild(notification);
      }
    }, 300);
  }, 3000);
}

// Keyboard shortcuts
document.addEventListener('keydown', function(e) {
  // Ctrl/Cmd + R for refresh
  if ((e.ctrlKey || e.metaKey) && e.key === 'r') {
    e.preventDefault();
    handleRefresh();
  }
  
  // Ctrl/Cmd + E for export
  if ((e.ctrlKey || e.metaKey) && e.key === 'e') {
    e.preventDefault();
    handleExport();
  }
  
  // Escape to close modal
  if (e.key === 'Escape') {
    hideFilterModal();
  }
});

// Handle chart responsiveness
window.addEventListener('resize', function() {
  Object.values(charts).forEach(chart => {
    if (chart && typeof chart.resize === 'function') {
      chart.resize();
    }
  });
});

// Handle page visibility change to ensure loading overlay is hidden
document.addEventListener('visibilitychange', function() {
  if (!document.hidden) {
    // Ensure loading overlay is hidden when page becomes visible
    setTimeout(() => {
      hideLoadingOverlay();
    }, 100);
  }
});

// Initialize charts after Chart.js is loaded
window.addEventListener('load', function() {
  if (typeof Chart !== 'undefined') {
    console.log('Chart.js loaded successfully');
    initializeCharts();
  } else {
    console.error('Chart.js not loaded');
  }
});