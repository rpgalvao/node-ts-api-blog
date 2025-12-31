import { Router } from 'express';
import * as AdminController from '../controllers/main';

export const mainRouter = Router();

mainRouter.get('/ping', (req, res) => {
    res.json({ pong: true });
});

mainRouter.get('/posts', AdminController.getAllPosts);
mainRouter.get('/posts/:slug', AdminController.getPost);
mainRouter.get('/posts/:slug/related', AdminController.getRelatedPost);