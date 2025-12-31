import { v4 } from "uuid";
import fs from 'fs/promises';
import { prisma } from "../libs/prisma";
import slug from "slug";
import { Prisma } from "../../generated/prisma/client";

// CRIAR UMA FUNÇÃO PARA BUSCAR UM POST PELO SLUG
export const getPostBySlug = async (slug: string) => {
    return await prisma.post.findUnique({
        where: { slug },
        include: {
            author: {
                select: {
                    name: true
                }
            }
        }
    });
}

// CRIAR UMA FUNÇÃO PARA PEGAR UM POST PUBLICADO PELO SLUG
export const getPublishedPostBySlug = async (slug: string) => {
    return await prisma.post.findUnique({
        where: {
            slug,
            status: 'PUBLISHED',
        }
    });
}

// CRIAR UMA FUNÇÃO PARA PEGAR TODOS OS POSTS COM PAGINAÇÃO CONTROLADA
export const getAllPosts = async (page: number, perPage: number) => {
    if (page <= 0) return [];
    return prisma.post.findMany({
        skip: (page - 1) * perPage,
        take: perPage,
        orderBy: {
            createdAt: 'desc'
        },
        include: {
            author: {
                select: {
                    name: true
                }
            }
        }
    });
}

// CRIAR UMA FUNÇÃO PARA PEGAR TODOS OS POSTS PUBLICADOS COM PAGINAÇÃO CONTROLADA
export const getAllPublishedPosts = async (page: number, perPage: number) => {
    if (page <= 0) return [];
    return prisma.post.findMany({
        where: {
            status: 'PUBLISHED'
        },
        skip: (page - 1) * perPage,
        take: perPage,
        orderBy: {
            createdAt: 'desc'
        },
        include: {
            author: {
                select: {
                    name: true
                }
            }
        }
    });
}

// CRIAR UMA FUNÇÃO PARA PEGAR POSTS COM AS MESMAS TAGS
export const getPostsWithSameTags = async (slug: string) => {
    // vrificar se existe algum post com esse slug
    const post = await prisma.post.findUnique({ where: { slug } });
    if (!post) return [];

    //pegar as tags do post
    const tags = post.tags.split(',');

    // verifica se tem tags, se não, retorna um array vazio
    if (tags.length === 0) return [];

    // pegar os posts relacionados, limitando a 4 posts
    const posts = prisma.post.findMany({
        where: {
            status: 'PUBLISHED',
            slug: { not: slug },
            OR: tags.map(term => ({
                tags: { contains: term, mode: 'insensitive' }
            }))
        },
        include: {
            author: {
                select: {
                    name: true
                }
            }
        },
        orderBy: {
            createdAt: 'desc',
        },
        take: 4
    });

    return posts;
}

// CRIAR UMA FUNÇÃO PARA LIDAR COM UM ARQUIVO RECEBIDO
export const handleCoverFile = async (file: Express.Multer.File) => {
    // criar os mimetypes permitidos
    const allowed = ['image/jpeg', 'image/jpg', 'image/png'];

    // verifica se o arquivo enviado está com os mimetypes corretos
    if (allowed.includes(file.mimetype)) {
        // gerar um novo nome para o arquivo usando a lib uuid através do método v4
        const coverName = `${v4()}.jpg`;

        // monta um try/catch para mover o arquivo para a pasta correta usando a função fs
        try {
            await fs.rename(file.path, `./public/images/covers/${coverName}`);
            return coverName;
        } catch (error) {
            return false
        }
    }

    return false
}

// CRIAR UMA FUNÇÃO PARA GERAR O SLUG DO TÍTULO
export const createSlug = async (title: string) => {
    // transformar o título em slug usando a biblioteca slug
    let newSlug = slug(title);

    // como o slug é um campo único, primeiro de tudo tem que ver se não existe um igual no DB. porém se existir vai precisar 
    // alterar o nome acrescentando p.e. um número depois do título
    let keepTrying = true;
    let count = 1

    // fazer um loop para verificar se existe o slug no DB
    while (keepTrying) {
        const post = await getPostBySlug(newSlug);
        if (!post) {
            keepTrying = false;
        } else {
            newSlug = slug(`${title} ${(++count)}`);
        }

        return newSlug
    }
}

// CRIAR TYPE PARA CRIAÇÃO DE POSTS
type CreatePostProps = {
    authorId: number;
    slug: string
    title: string;
    tags: string;
    body: string;
    cover: string;
}

// FUNÇÃO PARA CRIAR O POST
export const createPost = async (data: CreatePostProps) => {
    return await prisma.post.create({ data });
}

// FUNÇÃO PARA EDITAR O POST
export const updatePost = async (slug: string, data: Prisma.PostUpdateInput) => {
    return prisma.post.update({
        where: { slug },
        data
    });
}

// FUNÇÃO PARA DELETAR UM POST
export const deletePost = async (slug: string) => {
    return prisma.post.delete({ where: { slug } });
}