// Stats visualization
document.addEventListener('DOMContentLoaded', () => {
  // Department chart
  const deptCtx = document.getElementById('deptChart');
  if (deptCtx) {
    new Chart(deptCtx, {
      type: 'doughnut',
      data: {
        labels: ['心内科', '骨科', '普外科', '心外科', '手术室'],
        datasets: [{
          data: [25, 20, 15, 10, 30],
          backgroundColor: [
            '#3498db',
            '#2ecc71',
            '#f1c40f',
            '#e74c3c',
            '#9b59b6'
          ]
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            position: 'bottom'
          }
        }
      }
    });
  }

  // Load stats data
  async function loadStats() {
    try {
      const response = await fetch('/api/stats/departments');
      if (response.ok) {
        const data = await response.json();
        console.log('Stats loaded:', data);
      }
    } catch (error) {
      console.error('Failed to load stats:', error);
    }
  }

  loadStats();
});
