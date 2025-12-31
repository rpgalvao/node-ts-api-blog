import { Router } from "express";
import * as AdminController from '../controllers/admin';
import { privateRoute } from "../middlewares/private-route";
import { upload } from "../libs/multer";

export const adminRouter = Router();

adminRouter.get('/posts', privateRoute, AdminController.getPosts);
adminRouter.get('/posts/:slug', privateRoute, AdminController.getPost);
adminRouter.post('/posts', privateRoute, upload.single('cover'), AdminController.addPost);
adminRouter.put('/posts/:slug', privateRoute, upload.single('cover'), AdminController.editPosts);
adminRouter.delete('/posts/:slug', privateRoute, AdminController.removePosts);