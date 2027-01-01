# Checklist de produção — O Melhor Preço

## Dependências externas ainda necessárias
- Projeto Supabase (URL e chave anon/publishable).
- Configuração de autenticação por e-mail; Google OAuth é opcional e exige credenciais OAuth e URLs de callback.
- Domínio e provedor de hospedagem.
- Imagens de produto e banners com direitos de uso confirmados.
- URLs de afiliado reais, revisadas pelo administrador.
- APIs oficiais/autorizadas de marketplaces, se a importação e sincronização de preço forem habilitadas.

## Estado do código
- [x] Fundação React + TypeScript + Vite.
- [x] Homepage premium responsiva.
- [x] Busca local sobre dados demonstrativos.
- [x] Filtro de categoria demonstrativo.
- [x] Favoritos locais no navegador.
- [x] Cópia de código demonstrativo para clipboard.
- [x] Aviso de transparência sobre afiliados.
- [x] Exemplo de variáveis de ambiente.
- [x] Migration SQL inicial com entidades e políticas RLS.
- [ ] Migration aplicada a um projeto Supabase real.
- [ ] Autenticação e gestão de sessão integradas à UI.
- [ ] CRUD administrativo persistido.
- [ ] Redirecionamento e analytics reais.
- [ ] Importação por URL/CSV.
- [ ] SEO dinâmico, sitemap e dados estruturados.
- [ ] Testes end-to-end e auditoria de acessibilidade.
- [ ] Deploy.

## Criar o primeiro administrador
Depois de criar a conta pela autenticação do Supabase, obtenha o UUID do usuário no painel Authentication > Users. Execute no SQL Editor como proprietário do projeto:

```sql
insert into public.user_roles(user_id, role)
values ('UUID-DO-USUARIO', 'admin')
on conflict (user_id, role) do nothing;
```

Não permita que usuários definam seu próprio papel. Não coloque a chave service_role no frontend.

## Nota sobre dados de demonstração
O catálogo atual usa conteúdo ilustrativo e os cupons têm códigos fictícios. Remova/substitua esses registros antes de ativar o tráfego real. Não existe sincronização automática de preço nem dados de vendas neste projeto nesta fase.
