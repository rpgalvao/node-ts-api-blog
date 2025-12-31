import jwt from 'jsonwebtoken';

export const createJWT = (payload: any) => {
    return jwt.sign(payload, process.env.JWT_KEY as string);
}

export const readJWT = (token: string) => {
    try {
        return jwt.verify(token, process.env.JWT_KEY as string);
    } catch (error) {
        return false;
    }
}