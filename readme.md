# 📝 Blog API - Node.js + TypeScript

Esta é uma API RESTful completa para gerenciamento de um blog, desenvolvida com **Node.js** e **TypeScript**. A aplicação oferece suporte a autenticação JWT, controle de posts, paginação e upload de imagens.

## 🛠 Tecnologias e Ferramentas

-   **Node.js** & **TypeScript**
-   **Express** (Framework Web)
-   **JWT** (JSON Web Token para Autenticação)
-   **Multer** (Gerenciamento de Upload de arquivos/FormData)
-   **Prisma/Sequelize** (Sugestão de ORM para o Schema)

---

## 🗄 Estrutura do Banco de Dados

### Post

| Campo       | Tipo       | Detalhes                                  |
| :---------- | :--------- | :---------------------------------------- |
| `id`        | `Int`      | Primary Key, Auto-increment               |
| `slug`      | `String`   | URL amigável                              |
| `status`    | `Enum`     | `PUBLISHED` ou `DRAFT` (Default: `DRAFT`) |
| `title`     | `String`   | Título do post                            |
| `body`      | `Text`     | Conteúdo da postagem                      |
| `cover`     | `String`   | Caminho/URL da imagem de capa             |
| `tags`      | `String`   | Lista de tags relacionadas                |
| `authorId`  | `Int`      | Chave estrangeira (User)                  |
| `createdAt` | `DateTime` | Data de criação (Default: now)            |
| `updatedAt` | `DateTime` | Data de atualização (Opcional)            |

### User

| Campo      | Tipo      | Detalhes                      |
| :--------- | :-------- | :---------------------------- |
| `id`       | `Int`     | Primary Key, Auto-increment   |
| `status`   | `Boolean` | Ativo/Inativo (Default: true) |
| `name`     | `String`  | Nome do usuário               |
| `email`    | `String`  | Único                         |
| `password` | `String`  | Hash da senha                 |

---

## 🚀 Endpoints da API

### 📢 Posts Públicos

-   **GET** `/posts?page=1`
    -   Lista posts publicados com paginação.
-   **GET** `/posts/:slug`
    -   Detalhes de um post específico através do slug.
-   **GET** `/posts/:related`
    -   Lista posts com tags similares ao post atual.

### 🔐 Autenticação

-   **POST** `/auth/signup`
    -   Registro de novo usuário. Retorna `user` e `token`.
-   **POST** `/auth/signin`
    -   Login de usuário existente. Retorna `user` e `token`.
-   **POST** `/auth/validate`
    -   Valida o token JWT enviado no Header `Authorization: Bearer {token}`.

### 👨‍💻 Administração (Protegido por Token)

_Requer Header: `Authorization: Bearer <token>`_

-   **GET** `/admin/posts`
    -   Lista apenas os posts pertencentes ao usuário logado.
-   **GET** `/admin/posts/:slug`
    -   Detalhes de um post específico do administrador.
-   **POST** `/admin/posts`
    -   Cria um novo post. Aceita `multipart/form-data` para envio da imagem (`cover`).
-   **PUT** `/admin/posts/:slug`
    -   Edita um post existente. Aceita `multipart/form-data`.
-   **DELETE** `/admin/posts/:slug`
    -   Remove permanentemente um post.

---
