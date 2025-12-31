import { Request } from "express";
import { User } from "../../generated/prisma/client";

// criar um tipo de user sem a senha, usando a função Omit do TS
type UserWithoutPassword = Omit<User, 'password'>

// criar um tipo extendendo o Request do express
export type ExtendedRequest = Request & {
    user?: UserWithoutPassword
}