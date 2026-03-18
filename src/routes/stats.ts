import express, { Router, Request, Response } from 'express';
const router: Router = express.Router();

/* 统计报告页 */
router.get('/', (req: Request, res: Response) => {
  res.render('stats', { title: '统计报告' });
});

export default router;
