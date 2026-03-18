// Timeline visualization using Chart.js
class TimelineChart {
  constructor(ctx, data) {
    this.ctx = ctx;
    this.data = data;
    this.chart = null;
  }

  init() {
    const labels = this.data.map(item => item.label);
    const values = this.data.map(item => item.value);

    this.chart = new Chart(this.ctx, {
      type: 'bar',
      data: {
        labels: labels,
        datasets: [{
          label: '使用次数',
          data: values,
          backgroundColor: [
            'rgba(52, 152, 219, 0.6)',
            'rgba(46, 204, 113, 0.6)',
            'rgba(241, 196, 15, 0.6)',
            'rgba(231, 76, 60, 0.6)'
          ],
          borderColor: [
            'rgba(52, 152, 219, 1)',
            'rgba(46, 204, 113, 1)',
            'rgba(241, 196, 15, 1)',
            'rgba(231, 76, 60, 1)'
          ],
          borderWidth: 1
        }]
      },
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
            beginAtZero: true,
            ticks: {
              precision: 0
            }
          }
        }
      }
    });
  }

  update(data) {
    if (this.chart) {
      this.chart.data.labels = data.map(item => item.label);
      this.chart.data.datasets[0].data = data.map(item => item.value);
      this.chart.update();
    }
  }
}

// Initialize timeline on page load
document.addEventListener('DOMContentLoaded', () => {
  const ctx = document.getElementById('timelineChart');
  if (ctx) {
    const timelineData = [
      { label: '入库', value: 100 },
      { label: '分配', value: 85 },
      { label: '手术', value: 72 },
      { label: '随访', value: 65 }
    ];
    const chart = new TimelineChart(ctx, timelineData);
    chart.init();
  }
});

// Expand timeline item detail
function showTimelineDetail(event) {
  const item = event.currentTarget;
  const content = item.querySelector('.timeline-content');
  const details = content.querySelector('.details');

  if (details) {
    details.classList.toggle('d-none');
  }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
  module.exports = TimelineChart;
}
