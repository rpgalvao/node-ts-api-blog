import { RequestHandler, Response } from "express";
import z from "zod";
import { createUser, findUser } from "../services/user";
import { createToken } from "../services/auth";
import { ExtendedRequest } from "../types/extendedRequest";

export const signup: RequestHandler = async (req, res) => {
    // Validar os dados enviados na requisição, usando o Zod
    const schema = z.object({
        name: z.string(),
        email: z.email(),
        password: z.string().min(5)
    });

    // pegar os dados da requisição
    const data = schema.safeParse(req.body);

    // verificar se foi validado as informações
    if (!data.success) {
        res.json({ error: data.error.flatten().fieldErrors });
        return;
    }

    // se cehgou até aqui é porque está tudo certo. Agora cria o usuário usando um service
    const newUser = await createUser(data.data);

    // verifica se criou o usuário e se não criou, direciona para erro.
    if (!newUser) {
        res.status(400).json({ error: 'Erro ao criar o usuário' });
    } else {
        const token = createToken(newUser)
        res.status(201).json({
            user: {
                id: newUser.id,
                name: newUser.name,
                email: newUser.email
            },
            token
        })
    }
}

export const signin: RequestHandler = async (req, res) => {
    // validar os dados do usuário
    const schema = z.object({
        email: z.email(),
        password: z.string().min(5)
    });

    // comparar os dados enviados com o schema montado
    const data = schema.safeParse(req.body);

    // verificar se os dados estão corretos
    if (!data.success) {
        res.status(400).json({ error: data.error.flatten().fieldErrors })
    } else {
        // fazer o login através do service
        const user = await findUser(data.data);

        // verifica se o usuário existe. se não coloca o erro
        if (!user) {
            res.status(401).json({ error: 'Acesso negado' })
        } else {
            // gerar o token do usuário logado
            const token = createToken(user)

            // fazer o retorno dos dados
            res.status(200).json({
                user: {
                    id: user.id,
                    name: user.name,
                    email: user.email
                },
                token
            })
        }
    }
}

export const validate = async (req: ExtendedRequest, res: Response) => {
    // basta retornar o usuário da requisição, pois foi tudo validado no privateRoute
    res.json({ user: req.user });
}