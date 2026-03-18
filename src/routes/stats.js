const express = require('express');
const router = express.Router();
const suppliesApi = require('../api/supplies');

/* 统计报告页 */
router.get('/', (req, res) => {
  res.render('stats', { title: '统计报告' });
});

/* API: 获取科室统计 */
router.get('/api/stats/departments', (req, res) => {
  try {
    const stats = suppliesApi.getDepartmentStatistics();
    res.json({ success: true, data: stats });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/* API: 获取热门排名 */
router.get('/api/stats/rankings', (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 10;
    const rankings = suppliesApi.getPopularSupplies(limit);
    res.json({ success: true, data: rankings });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/* API: 获取故事风格列表 */
router.get('/api/stats/styles', (req, res) => {
  try {
    const styles = suppliesApi.getStoryStyles();
    res.json({ success: true, data: styles });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;
