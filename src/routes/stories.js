const express = require('express');
const router = express.Router();
const suppliesApi = require('../api/supplies');

/* 耗材故事页 */
router.get('/', (req, res) => {
  res.render('stories', { title: '耗材故事' });
});

/* API: 获取耗材列表 */
router.get('/api/supplies', (req, res) => {
  try {
    const list = suppliesApi.getSuppliesList();
    res.json({ success: true, data: list });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/* API: 获取耗材详情 */
router.get('/api/supplies/:id', (req, res) => {
  try {
    const { id } = req.params;
    const style = req.query.style || 'standard';
    const detail = suppliesApi.getSuppliesDetail(id, style);

    if (!detail) {
      return res.status(404).json({ success: false, error: '耗材未找到' });
    }

    res.json({ success: true, data: detail });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

module.exports = router;
