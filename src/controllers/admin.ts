import { Response } from "express";
import { ExtendedRequest } from "../types/extendedRequest";
import z, { safeParse } from "zod";
import { createPost, createSlug, deletePost, getAllPosts, getPostBySlug, handleCoverFile, updatePost } from "../services/post";
import { coverToUrl } from "../utils/cover-to-url";
import { getUserById } from "../services/user";
import { title } from "process";

// CRIAR UMA FUNÇÃO PARA PEGAR TODOS OS POSTS
export const getPosts = async (req: ExtendedRequest, res: Response) => {
    // cria uma variável para controlar o número da página e quantos resultados por página
    let page = 1
    let perPage = 5

    // verifica se veio o número da página, se não coloca página inexistente
    if (req.query.page) {
        page = parseInt(req.query.page as string);
        if (page <= 0) {
            res.status(404).json({ error: 'Página não encontrada' });
            return
        }
    }

    // agora pegar todos os posts através do service
    const posts = await getAllPosts(page, perPage);

    // faz um map para retornar os posts individualmente no padrão de resposta esperado
    const returnPosts = posts.map(post => ({
        id: post.id,
        status: post.status,
        title: post.createdAt,
        cover: coverToUrl(post.cover),
        authorName: post.author?.name,
        tags: post.tags,
        slug: post.slug
    }));

    res.status(200).json({ posts: returnPosts, page });
}

// CRIAR FUNÇÃO PARA PEGAR UM ÚNICO POST PELO SLUG
export const getPost = async (req: ExtendedRequest, res: Response) => {
    // pegar o slug pela requisição
    const { slug } = req.params;

    // lista o post pelo slug usando o service
    const post = await getPostBySlug(slug);

    // se tiver o post continua, se não, lança o erro
    if (post) {
        // { id, status, title, createdAt, cover, authorName, tags, slug }
        const returnPost = {
            id: post.id,
            status: post.status,
            title: post.title,
            createdAt: post.createdAt,
            cover: coverToUrl(post.cover),
            authorName: post.author?.name,
            tags: post.tags,
            slug: post.slug
        }
        res.status(200).json({ post: { returnPost } });
    } else {
        res.status(400).json({ error: 'Post inexistente.' });
    }
}

// CRIAR UMA FUNÇÃO PARA CRIAR UM NOVO POST
// como precisa da informação do usuário, precisa colocar o tipo ExtendedRequest
export const addPost = async (req: ExtendedRequest, res: Response) => {
    // faz uma validação complementar para ver se o usuário veio na requisição
    if (!req.user) return false

    // cria o esquema de validação dos dados enviados pelo usuário
    const schema = z.object({
        title: z.string(),
        body: z.string(),
        tags: z.string(),
    });

    // cria a cosntante para validar os dados
    const data = schema.safeParse(req.body);

    // verifica se validou os xDownloadOptions, se não, lança os erros do zod
    if (!data.success) {
        res.status(400).json({ error: data.error.flatten().fieldErrors });
    } else {

        // verifica se foi enviado algum arquivo
        if (!req.file) {
            res.status(404).json({ error: 'Nenhum arquivo enviado' });
        } else {
            // lidar com o arquivo
            const coverName = await handleCoverFile(req.file);

            // verificar se não veio o nome, provavelmente o arquivo não é suportado
            if (!coverName) {
                res.status(400).json({ error: 'Arquivo inválido e/ou não enviado' })
            } else {
                // criar o slug do post
                const slug = await createSlug(data.data?.title);

                // criar o post
                const newPost = await createPost({
                    authorId: req.user.id,
                    slug: slug as string,
                    title: data.data.title,
                    tags: data.data.tags,
                    body: data.data.body,
                    cover: coverName
                });

                // pegar informação do autor através do service pelo ID do usuário
                const author = await getUserById(req.user.id);

                // fazer o retorno segundo o plano
                res.status(201).json({
                    post: {
                        id: newPost.id,
                        slug: newPost.slug,
                        title: newPost.title,
                        createdAt: newPost.createdAt,
                        cover: coverToUrl(newPost.cover),
                        tags: newPost.tags,
                        authorName: author?.name,
                    }
                })
            }
        }
    }
}

// CRIAR A FUNÇÃO PARA EDITAR UM POST
export const editPosts = async (req: ExtendedRequest, res: Response) => {
    // pegar o slug que veio na requisição pelos parâmetros
    const { slug } = req.params;

    // criar o esquema de validação das informações
    const schema = z.object({
        status: z.enum(['DRAFT', 'PUBLISHED']).optional(),
        title: z.string().optional(),
        body: z.string().optional(),
        tags: z.string().optional()
    });

    // valida as informações da requisição
    const data = schema.safeParse(req.body);

    // verifica se não houve erros na requisição
    if (data.success) {
        // verifica se veio arquivo de cover mas inicia a variável como false
        let coverName: string | false = false
        if (req.file) {
            coverName = await handleCoverFile(req.file);
        }

        // verifica se existe o post através do service
        const post = await getPostBySlug(slug);
        if (post) {
            // atualiza o post pelo service e retorna ele aqui para retornar para o endpoint
            const updatedPost = await updatePost(slug, {
                updatedAt: new Date(),
                status: data.data.status ?? undefined,
                title: data.data.title ?? undefined,
                body: data.data.body ?? undefined,
                tags: data.data.tags ?? undefined,
                cover: coverName ? coverName : undefined
            });

            // verifica se deu certo o update
            if (updatedPost) {
                const author = await getUserById(updatedPost.authorId);
                res.status(200).json({
                    post: {
                        id: updatedPost.id,
                        slug: updatedPost.slug,
                        status: updatedPost.status,
                        title: updatedPost.title,
                        createdAt: updatedPost.createdAt,
                        cover: coverToUrl(updatedPost.cover),
                        tags: updatedPost.tags,
                        authorName: author?.name,
                    }
                })
            } else {
                res.status(400).json({ error: 'Deu algum erro' })
            }
        } else {
            res.status(400).json({ error: 'Esse post não existe ou é de outro usuário' });
        }

    } else {
        res.status(400).json({ error: data.error.flatten().fieldErrors });
    }
}

// CRIAR UMA FUNÇÃO PARA DELETAR UM POST
export const removePosts = async (req: ExtendedRequest, res: Response) => {
    // retirar o slug da requisição
    const { slug } = req.params;

    // verificar se o post existe antes de deletar
    const post = await getPostBySlug(slug);
    if (post) {
        await deletePost(slug);
        res.status(200).json({ error: null });
    } else {
        res.status(400).json({ error: 'Post não existe' });
    }
}