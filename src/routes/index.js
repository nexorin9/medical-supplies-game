const express = require('express');
const router = express.Router();

/* 首页 */
router.get('/', (req, res) => {
  res.render('index', { title: '耗材人生模拟游戏 - 首页' });
});

module.exports = router;
