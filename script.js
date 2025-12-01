// --- DATA BAHAN POKOK ---
const dataPangan = {
    beras: {
        name: "Beras",
        unit: "Per KG",
        image: "beras.webp",
        historyLabels: ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"],
        historyPrices: [0, 0, 0, 17000, 17000, 17000, 17000]
    },
    minyak: {
        name: "Minyak Goreng",
        unit: "Per Liter",
        image: "merek-minyak-goreng-4.jpg",
        historyLabels: ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"],
        historyPrices: [0, 0, 0, 18500, 18500, 18500, 18500]
    },
    telur: {
        name: "Telur Ayam",
        unit: "Per Papan",
        image: "telor.jpg",
        historyLabels: ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu", "Minggu"],
        historyPrices: [0, 0, 0, 28500, 28500, 28500, 28500]
    }
};

let mainChartInstance = null;
let modalChartInstance = null;
const ingredientCharts = {};

// --- RENDER KARTU --- (upgraded visual layout)
function renderCards() {
    const container = document.getElementById('cardContainer');
    container.innerHTML = ''; // reset

    for (const key in dataPangan) {
        const item = dataPangan[key];
        const prices = item.historyPrices;
        const today = prices[prices.length - 1] || 0;
        const yesterday = prices[prices.length - 2] || today || 1;
        const diff = today - yesterday;
        const percent = yesterday ? Math.abs(((diff / yesterday) * 100).toFixed(1)) : '0.0';

        let statusClass = "status-stable";
        let pillText = "Stabil";
        let arrowIcon = "fa-minus";
        if (diff > 0) { statusClass = "status-up"; pillText = `+Rp ${diff.toLocaleString()}`; arrowIcon = "fa-arrow-up"; }
        else if (diff < 0) { statusClass = "status-down"; pillText = `-Rp ${Math.abs(diff).toLocaleString()}`; arrowIcon = "fa-arrow-down"; }

        // add per-item short classname for accents
        const shortKey = key.toLowerCase(); // expects 'beras','minyak','telur'

        container.innerHTML += `
        <div class="col-lg-4 col-md-6 mb-4">
            <div class="price-card ${statusClass} ${shortKey}">
                <div class="product-top">
                    <div class="product-media">
                        <div class="product-bubble">
                            <img src="${item.image}" alt="${item.name}">
                        </div>
                        <div>
                            <div style="font-weight:800;color:#dff3ff">${item.name}</div>
                            <div style="font-size:0.8rem;color:#9fbadf">${item.unit}</div>
                        </div>
                    </div>
                    <button class="btn btn-sm btn-selengkapnya" onclick="openDetailModal('${key}')">
                        <i class="fas fa-search-plus"></i>
                    </button>
                </div>

                <div class="price-body">
                    <div>
                        <div class="price-text">Rp ${today.toLocaleString()}</div>
                        <div class="unit-text">Terakhir: ${item.historyLabels[item.historyLabels.length-1] || ''}</div>
                    </div>

                    <div class="mini-sparkline">
                        <canvas id="mini-${key}" width="130" height="44"></canvas>
                    </div>
                </div>

                <div class="footer-status ${statusClass}">
                    <div>
                        <span class="change-pill"><i class="fas ${arrowIcon}"></i> ${pillText} • ${percent}%</span>
                    </div>
                    <div style="font-size:0.85rem;color:#8faecb">Update: ${new Date().toLocaleDateString('id-ID')}</div>
                </div>
            </div>
        </div>`;
    }

    // initialize small charts after cards inserted
    setTimeout(() => { createMiniCharts(); }, 160);
}

// --- MINI SPARKLINE CHARTS ---
function createMiniCharts() {
    for (const key in dataPangan) {
        const canvas = document.getElementById(`mini-${key}`);
        if (!canvas) continue;
        const item = dataPangan[key];

        // destroy existing if any
        if (ingredientCharts[`mini-${key}`]) ingredientCharts[`mini-${key}`].destroy();

        ingredientCharts[`mini-${key}`] = new Chart(canvas.getContext('2d'), {
            type: 'line',
            data: {
                labels: item.historyLabels,
                datasets: [{
                    data: item.historyPrices,
                    borderWidth: 2,
                    pointRadius: 0,
                    fill: false,
                    tension: 0.35,
                    segment: {
                        borderColor: ctx => ctx.p0.parsed.y < ctx.p1.parsed.y ? '#2ecc71' : '#e74c3c'
                    }
                }]
            },
            options: {
                responsive: false,
                maintainAspectRatio: false,
                plugins: { legend: { display: false } },
                scales: { x: { display: false }, y: { display: false } }
            }
        });
    }
}

// --- MODAL ---
function openDetailModal(key) {
    const item = dataPangan[key];
    const prices = item.historyPrices;

    document.getElementById('modalTitleName').innerText = item.name;
    document.getElementById('modalImage').src = item.image;
    document.getElementById('modalPrice').innerText = "Rp " + prices[prices.length - 1].toLocaleString();
    document.getElementById('modalUnit').innerText = item.unit;

    const diff = prices[prices.length - 1] - prices[prices.length - 2];
    const statusText = diff > 0 ? "Harga NAIK" : diff < 0 ? "Harga TURUN" : "Stabil";
    const bg = diff > 0 ? "bg-danger" : diff < 0 ? "bg-success" : "bg-primary";

    document.getElementById('modalStatus').className = "badge p-2 w-100 " + bg;
    document.getElementById('modalStatus').innerText = statusText;

    // tambah info toko
    document.getElementById('modalAnalysis').innerText = 
        `Perubahan harga: Rp ${diff}. Data diambil dari ${document.getElementById("storeSelector").value}.`;

    const ctx = document.getElementById('modalChartCanvas').getContext('2d');
    if (modalChartInstance) modalChartInstance.destroy();

    modalChartInstance = new Chart(ctx, {
        type: 'line',
        data: { labels: item.historyLabels, datasets: [{
            label: 'Harga',
            data: prices,
            borderColor: '#0084ff',
            backgroundColor: 'rgba(0, 132, 255, 0.2)',
            fill: true,
            tension: 0.4
        }]}
    });

    new bootstrap.Modal(document.getElementById('detailModal')).show();
}

// --- DASHBOARD UTAMA ---
function updateMainGraph() {
    const key = document.getElementById('itemSelector').value;
    const store = document.getElementById('storeSelector').value;

    const item = dataPangan[key];
    const prices = item.historyPrices;
    const today = prices[prices.length - 1];
    const slope = today - prices[prices.length - 2];

    const prediction = today + slope;
    document.getElementById('predictionPrice').innerText =
        `Rp ${prediction.toLocaleString()} (Sumber: ${store})`;

    const ctx = document.getElementById('mainChart').getContext('2d');
    if (mainChartInstance) mainChartInstance.destroy();

    mainChartInstance = new Chart(ctx, {
        type: 'bar',
        data: { labels: item.historyLabels, datasets: [{
            label: item.name,
            data: prices,
            backgroundColor: [
                'rgba(0, 132, 255, 0.7)',
                'rgba(0, 132, 255, 0.75)',
                'rgba(0, 132, 255, 0.8)',
                'rgba(0, 132, 255, 0.85)',
                'rgba(0, 132, 255, 0.9)',
                'rgba(0, 132, 255, 0.95)',
                'rgba(0, 132, 255, 1)'
            ],
            borderColor: '#0084ff',
            borderWidth: 2,
            borderRadius: 10,
            borderSkipped: false
        }]},
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                }
            },
            scales: {
                y: {
                    beginAtZero: false,
                    grid: {
                        color: 'rgba(0, 132, 255, 0.08)'
                    }
                }
            }
        }
    });
}

// --- TABEL ---
function renderTable() {
    const tbody = document.getElementById('summaryTableBody');

    for (const key in dataPangan) {
        const arr = dataPangan[key].historyPrices;

        tbody.innerHTML += `
            <tr>
                <td>${dataPangan[key].name}</td>
                <td>${Math.min(...arr)}</td>
                <td>${Math.max(...arr)}</td>
                <td>${(arr.reduce((a,b)=>a+b) / arr.length).toFixed(0)}</td>
            </tr>`;
    }
}

// --- RENDER INDIVIDUAL CHARTS --- (updated: color rises green, falls red)
function renderIngredientCharts() {
    const container = document.getElementById('chartsContainer');
    
    for (const key in dataPangan) {
        const item = dataPangan[key];
        const prices = item.historyPrices;
        const minPrice = Math.min(...prices);
        const maxPrice = Math.max(...prices);
        const avgPrice = (prices.reduce((a,b)=>a+b) / prices.length).toFixed(0);
        
        const chartId = `chart-${key}`;
        
        container.innerHTML += `
        <div class="col-md-4">
            <div class="chart-card">
                <h5>
                    <i class="fas fa-chart-line"></i> ${item.name}
                </h5>
                <div class="chart-container">
                    <canvas id="${chartId}"></canvas>
                </div>
                <div class="chart-stats">
                    <div class="stat-item">
                        <div class="stat-label">Minimum</div>
                        <div class="stat-value">Rp ${minPrice.toLocaleString()}</div>
                    </div>
                    <div class="stat-item">
                        <div class="stat-label">Maksimum</div>
                        <div class="stat-value">Rp ${maxPrice.toLocaleString()}</div>
                    </div>
                    <div class="stat-item">
                        <div class="stat-label">Rata-rata</div>
                        <div class="stat-value">Rp ${parseInt(avgPrice).toLocaleString()}</div>
                    </div>
                </div>
            </div>
        </div>`;
    }
    
    // Initialize charts after DOM is ready
    setTimeout(() => {
        for (const key in dataPangan) {
            createIngredientChart(key);
        }
    }, 100);
}

function createIngredientChart(key) {
    const item = dataPangan[key];
    const chartId = `chart-${key}`;
    const canvas = document.getElementById(chartId);
    
    if (!canvas) return;
    
    const ctx = canvas.getContext('2d');
    
    if (ingredientCharts[key]) {
        ingredientCharts[key].destroy();
    }
    
    ingredientCharts[key] = new Chart(ctx, {
        type: 'line',
        data: {
            labels: item.historyLabels,
            datasets: [{
                label: item.name,
                data: item.historyPrices,
                borderWidth: 3.5,
                fill: true,
                tension: 0.4,
                backgroundColor: (ctx) => {
                    const g = ctx.chart.ctx.createLinearGradient(0, 0, 0, 320);
                    g.addColorStop(0, 'rgba(46, 204, 113, 0.15)');
                    g.addColorStop(0.5, 'rgba(52, 152, 219, 0.08)');
                    g.addColorStop(1, 'rgba(231, 76, 60, 0.02)');
                    return g;
                },
                segment: {
                    borderColor: ctx => {
                        const current = ctx.p1.parsed.y;
                        const prev = ctx.p0.parsed.y;
                        return current > prev ? '#27ae60' : current < prev ? '#c0392b' : '#3498db';
                    },
                    borderWidth: 3
                },
                pointBackgroundColor: function(ctx) {
                    const i = ctx.dataIndex;
                    if (i === 0) return '#0084ff';
                    const current = item.historyPrices[i];
                    const prev = item.historyPrices[i - 1];
                    if (current > prev) return '#27ae60';
                    if (current < prev) return '#c0392b';
                    return '#3498db';
                },
                pointBorderColor: '#ffffff',
                pointBorderWidth: 2.5,
                pointRadius: 5.5,
                pointHoverRadius: 7
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            interaction: {
                mode: 'index',
                intersect: false
            },
            plugins: {
                legend: { display: false },
                tooltip: {
                    mode: 'index',
                    intersect: false,
                    backgroundColor: 'rgba(0, 0, 0, 0.8)',
                    titleFont: { weight: 'bold', size: 14 },
                    bodyFont: { size: 12 },
                    padding: 12,
                    borderRadius: 8,
                    displayColors: false
                }
            },
            scales: {
                y: {
                    beginAtZero: false,
                    grid: {
                        color: 'rgba(0, 132, 255, 0.08)',
                        lineWidth: 1.2,
                        drawBorder: false
                    },
                    ticks: {
                        color: '#7f8c8d',
                        font: { weight: '600', size: 11 },
                        padding: 8
                    }
                },
                x: {
                    grid: { display: false, drawBorder: false },
                    ticks: {
                        color: '#7f8c8d',
                        font: { weight: '600', size: 11 },
                        padding: 8
                    }
                }
            }
        }
    });
}

// --- PRICE CHANGE NOTIFICATIONS (toasts) ---
function showPriceNotifications() {
    const toastContainer = document.getElementById('toastContainer');
    if (!toastContainer) return;

    for (const key in dataPangan) {
        const item = dataPangan[key];
        const prices = item.historyPrices;
        const diff = prices[prices.length - 1] - prices[prices.length - 2];
        if (diff === 0) continue;

        const toastId = `toast-${key}-${Date.now()}`;
        const color = diff > 0 ? 'bg-success text-white' : 'bg-danger text-white';
        const sign = diff > 0 ? 'Naik' : 'Turun';

        const toastEl = document.createElement('div');
        toastEl.className = `toast ${toastId}`;
        toastEl.setAttribute('role','alert');
        toastEl.setAttribute('aria-live','assertive');
        toastEl.setAttribute('aria-atomic','true');
        toastEl.innerHTML = `
            <div class="toast-header ${color}" style="border-radius:8px 8px 0 0;">
                <strong class="me-auto" style="color:#fff">${item.name}</strong>
                <small style="color:#fff;opacity:0.9">${new Date().toLocaleTimeString()}</small>
                <button type="button" class="btn-close btn-close-white ms-2" data-bs-dismiss="toast"></button>
            </div>
            <div class="toast-body" style="background:#fff;border-radius:0 0 8px 8px;">
                ${sign} Rp ${Math.abs(diff).toLocaleString()} — Harga sekarang Rp ${prices[prices.length-1].toLocaleString()}
            </div>
        `;
        toastContainer.appendChild(toastEl);

        // init bootstrap toast and show, auto dispose after 6s
        const bsToast = new bootstrap.Toast(toastEl, { delay: 6000 });
        bsToast.show();

        // remove from DOM after hidden
        toastEl.addEventListener('hidden.bs.toast', () => toastEl.remove());
    }
}

// --- WELCOME overlay behavior ---
document.addEventListener('DOMContentLoaded', () => {
    renderCards();
    renderIngredientCharts();
    renderTable();
    updateMainGraph();

    showPriceNotifications();

    // enhanced welcome overlay behavior
    const overlay = document.getElementById('welcomeOverlay');
    const enterBtn = document.getElementById('enterBtn');
    if (overlay) {
        setTimeout(() => overlay.classList.add('hidden'), 3500);
        if (enterBtn) {
            enterBtn.addEventListener('click', () => {
                overlay.classList.add('hidden');
            });
        }
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) overlay.classList.add('hidden');
        });
    }
});
