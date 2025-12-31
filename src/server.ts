import express, { urlencoded } from 'express';
import cors from 'cors';
import helmet from 'helmet';
import dotenv from 'dotenv';
import { mainRouter } from './routes/main';
import { authRouter } from './routes/auth';
import { adminRouter } from './routes/admin';

dotenv.config();
const server = express();
const port = process.env.PORT;

server.use(helmet());
server.use(cors());
server.use(urlencoded({ extended: true }));
server.use(express.json());
server.use(express.static('public'));

server.use('/api', mainRouter);
server.use('/api/auth', authRouter);
server.use('/api/admin', adminRouter);

server.listen(port, () => {
    console.log(`Servidor rodando em http://localhost:${port}`);
})