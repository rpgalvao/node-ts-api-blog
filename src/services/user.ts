import { prisma } from "../libs/prisma";
import bcrypt from 'bcryptjs';

// criar um tipo para o usuário
type UserProps = {
    name: string;
    email: string;
    password: string;
}

export const createUser = async ({ name, email, password }: UserProps) => {
    // deixar o email sempre em minúsculo
    email = email.toLowerCase();

    // verificar se não existe usuário com o e-mail informado
    const user = await prisma.user.findFirst({
        where: { email }
    });

    // se achar alguma coisa, retorna falso pois não pode ter 2 usuários com o mesmo e-mail
    if (user) return false;

    // se não tem usuário, podemos criar, mas primeiro criptografar a senha usando o bcrypt
    const newPassword = bcrypt.hashSync(password);

    // agora salva tudo no BD usando o prisma e já retornando o usuário
    return await prisma.user.create({
        data: {
            name,
            email,
            password: newPassword
        }
    });
}
// criar a tipagem para os dados recebidos
type LoginProps = {
    email: string;
    password: string;
}

export const findUser = async ({ email, password }: LoginProps) => {
    // verificar se o usuário existe no DB
    const user = await prisma.user.findFirst({
        where: { email }
    });

    // se não existe retorna falso
    if (!user) return false;

    // verifica se a senha está correta, se não, retorna falso
    if (!bcrypt.compareSync(password, user.password)) return false;

    // se chegou até aqui, está tudo correto
    return user;
}

export const getUserById = async (id: number) => {
    return await prisma.user.findFirst({
        where: { id },
        select: {
            id: true,
            name: true,
            email: true,
            status: true
        }
    });
}