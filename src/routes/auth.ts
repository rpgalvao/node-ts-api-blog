import { Router } from "express";
import * as AuthController from '../controllers/auth';
import { privateRoute } from "../middlewares/private-route";

export const authRouter = Router();

authRouter.post('/signup', AuthController.signup);
authRouter.post('/signin', AuthController.signin);
authRouter.post('/validate', privateRoute, AuthController.validate);