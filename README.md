# O Melhor Preço

Projeto de plataforma brasileira de descoberta de ofertas e links de afiliados. Interface em pt-BR, identidade premium em carvão e dourado.

## Estado atual

A primeira entrega implementa a fundação visual da homepage responsiva: navegação, hero, categorias, busca local no catálogo demonstrativo, favoritos no navegador, cards de produtos, cupons demonstrativos, marketplaces, newsletter informativa e rodapé com aviso de afiliados.

**Importante:** catálogo e cupons são ilustrativos. Não representam preços, descontos, cupons válidos ou links de afiliado reais. Login, painel administrativo, banco de dados, analytics e importações ainda não estão implementados. A interface não registra cliques de produção.

## Requisitos

- Node.js 20+
- npm

## Desenvolvimento local

```bash
npm install
cp .env.example .env.local
npm run dev
```

O projeto roda sem Supabase nesta fase. As variáveis serão usadas quando o backend for ativado.

## Scripts

- `npm run dev` — servidor Vite
- `npm run build` — verificação TypeScript e build de produção
- `npm run preview` — prévia do build
- `npm run typecheck` — verificação TypeScript

## Stack

React, TypeScript, Vite, Lucide, Framer Motion, React Router, Recharts e Supabase JS preparado para integração.

## Próximas etapas

1. Criar projeto Supabase e configurar URL/chave pública em `.env.local`.
2. Criar migrations e políticas RLS para produtos, categorias, marketplaces, cupons, banners, perfis, papéis, favoritos e cliques.
3. Implementar autorização administrativa validada no banco.
4. Substituir catálogo demonstrativo por consultas reais e CRUD administrativo.
5. Criar redirecionamento seguro com registro de cliques.
6. Implementar autenticação por e-mail e Google após configurar o provedor.
7. Implementar importação por URL/CSV somente com fontes e APIs autorizadas.
8. Adicionar testes, SEO dinâmico, sitemap e deploy.

## Lovable e GitHub

O README inicial apontava para um projeto Lovable associado ao repositório. A sincronização depende das configurações dessa integração; confira o editor Lovable após cada commit.

## Segurança

Nunca inclua segredos, tokens privados ou chaves service-role no frontend. Dados demonstrativos devem ser substituídos antes do lançamento. Links de afiliados, preços e validade de cupons precisam ser revisados antes da publicação.

## Imagens

As imagens remotas de demonstração são referências visuais externas do Unsplash. Verifique direitos, estabilidade e disponibilidade, substituindo-as por imagens autorizadas antes da produção.
