import express, { Router, Request, Response } from 'express';
const router: Router = express.Router();

/* 首页 */
router.get('/', (req: Request, res: Response) => {
  res.render('index', { title: '耗材人生模拟游戏 - 首页' });
});

export default router;
