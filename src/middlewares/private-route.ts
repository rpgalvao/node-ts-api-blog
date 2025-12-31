import { Request, Response, NextFunction } from "express";
import { verifyRequest } from "../services/auth";
import { ExtendedRequest } from "../types/extendedRequest";

export const privateRoute = async (req: ExtendedRequest, res: Response, next: NextFunction) => {
    // pega o usuário logado através de um service
    const user = await verifyRequest(req);

    // se não existir usuário, lança o erro 401
    if (!user) {
        res.status(401).json({ error: 'Acesso negado!' });
    } else {
        // enviar o usuário na requisição, porém para isso é necessário alterar o tipo do Request na pasta de types
        req.user = user;

        next();
    }
}