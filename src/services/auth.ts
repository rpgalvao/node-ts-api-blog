import { Request } from "express";
import { User } from "../../generated/prisma/client";
import { createJWT, readJWT } from "../libs/jwt";
import { prisma } from "../libs/prisma";
import { PayloadType } from "../types/payloadType";
import { getUserById } from "./user";

// parar gerar o token será usado uma lib específica que cuida somente dos tokens jwt
export const createToken = (user: User) => {
    return createJWT(user.id);
}

// função para verificar a validade da requisição pelo token gerado e retornar o usuário logado
export const verifyRequest = async (req: Request) => {
    // verifica se veio o header de autorização
    const { authorization } = req.headers;

    // se foi enviado, vamos tratar. se não retorna falso
    if (authorization) {
        // pegar o token fazendo um split na palavra Bearer
        const token = authorization.split('Bearer ')[1];

        // verifica se existe o token e, se existir, compara para ver se é válido através de uma função na lib jwt
        if (token) {
            const payload = readJWT(token);

            //se existir o payload, o token está correto e possui um id nesse token. Podemos pegar o usuário
            if (payload) {
                const userId = (payload as PayloadType).id;
                const user = await getUserById(userId);
                if (user) return user;
            }
        }
    }

    return false
}