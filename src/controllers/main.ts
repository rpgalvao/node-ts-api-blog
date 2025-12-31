import { RequestHandler } from "express";
import { getAllPublishedPosts, getPostBySlug, getPostsWithSameTags, getPublishedPostBySlug } from "../services/post";
import { coverToUrl } from "../utils/cover-to-url";
import { getUserById } from "../services/user";

// CRIAR FUNÇÃO PARA PEGAR TODOS OS POSTS PUBLICADOS
export const getAllPosts: RequestHandler = async (req, res) => {
    // declarar as variáveis de página e posts por página
    let page = 1;
    let perPage = 5;

    //pega o núemro da página pela query string
    page = parseInt(req.query.page as string);

    //verifica se o número da página está correto
    if (page <= 0) {
        res.status(400).json({ error: 'Página inexistente' });
    }

    // lista os posts pelo service, filtrando apenas pelos publicados
    const posts = await getAllPublishedPosts(page, perPage);

    // verifica se existe post e monta a saída para exibir para o usuário
    if (posts.length > 0) {
        // faz um map para retornar os posts individualmente no padrão de resposta esperado
        const returnPosts = posts.map(post => ({
            id: post.id,
            title: post.title,
            createdAt: post.createdAt,
            cover: coverToUrl(post.cover),
            authorName: post.author?.name,
            tags: post.tags,
            slug: post.slug
        }));

        res.status(200).json({ posts: returnPosts, page });
    } else {
        res.status(404).json({ error: 'Nenhum post encontrado' });
    }
}

// CRIAR FUNÇÃO PARA PEGAR APENAS UM POST PUBLICADO
export const getPost: RequestHandler = async (req, res) => {
    // pegar o slug que veio pela requisição
    const { slug } = req.params;

    // pegar o post publicado pelo slug e ver se existe. se não, lançar o erro
    if (slug) {
        const post = await getPublishedPostBySlug(slug as string);

        // pega o autor do post
        const author = await getUserById(post?.authorId ?? 0);

        //verifica se o post existe e retona o post de acordo com o planejado
        if (post) {
            const returnPost = {
                id: post.id,
                title: post.title,
                createdAt: post.createdAt,
                cover: coverToUrl(post.cover),
                authorName: author?.name,
                tags: post.tags,
                body: post.body,
                slug: post.slug
            }
            res.status(200).json({ post: returnPost });
        } else {
            res.status(404).json({ error: 'O post informado não existe' });
        }
    } else {
        res.status(400).json({ error: 'Dados incorretos' });
    }
}

// FUNÇÃO PARA PEGAR OS POSTS COM AS MESMAS TAGS, OU SEJA, RELACIONADOS
export const getRelatedPost: RequestHandler = async (req, res) => {
    //pegar o slug da requisição
    const { slug } = req.params;

    // usar o service para pegar os posts relacionados
    const posts = await getPostsWithSameTags(slug);

    // verifica se tem os posts e depois retorna eles
    if (posts.length > 0) {
        const returnPosts = posts.map(post => ({
            id: post.id,
            title: post.title,
            createdAt: post.createdAt,
            cover: coverToUrl(post.cover),
            authorName: post.author?.name,
            tags: post.tags,
            slug: post.slug
        }));
        res.status(200).json({ posts: returnPosts });
    } else {
        res.status(404).json({ error: 'Não foram encontrados posts relacionados' });
    }
}