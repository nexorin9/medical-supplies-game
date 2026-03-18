import express, { Application, Request, Response, NextFunction } from 'express';
import path from 'path';

const app: Application = express();
const PORT = process.env.PORT || 3000;

// 配置静态资源目录
app.use(express.static(path.join(__dirname, '../public')));

// 配置 Pug 模板引擎
app.set('view engine', 'pug');
app.set('views', path.join(__dirname, '../views'));

// 导入路由
import indexRouter from './routes/index';
import storiesRouter from './routes/stories';
import statsRouter from './routes/stats';

// 路由
app.use('/', indexRouter);
app.use('/stories', storiesRouter);
app.use('/stats', statsRouter);

// 404 处理
app.use((req: Request, res: Response) => {
  res.status(404).render('404', { title: '404 - 页面未找到' });
});

// 错误处理
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  console.error('Error:', err.message);
  res.status(500).render('500', { title: '500 - 服务器错误' });
});

// 启动服务器
app.listen(PORT, () => {
  console.log(`服务器运行在 http://localhost:${PORT}`);
});

export default app;
