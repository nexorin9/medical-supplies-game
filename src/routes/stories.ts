import express, { Router, Request, Response } from 'express';
const router: Router = express.Router();

/* 耗材故事页 */
router.get('/', (req: Request, res: Response) => {
  res.render('stories', { title: '耗材故事' });
});

export default router;
