# G-TV para Cloudflare Workers — v1.5.9

## Conteúdo: cinco arquivos
Essenciais: worker.mjs, wrangler.toml, package.json.
Opcionais: test.mjs (testes), README.md (este guia).
O logo JPEG está embutido no worker.mjs: não é preciso enviar imagem separada.

## Publicação pelo celular
1. Envie os arquivos na raiz do repositório gtv-workers, substituindo os atuais. Não envie apenas o ZIP e não copie o package-lock.json antigo.
2. No painel Cloudflare, em Workers & Pages, o Worker já está importado do repositório e o deploy é automático a cada push na branch principal.
3. Nome do Worker: gtv-workers, igual ao name no wrangler.toml. Branch: a principal do repositório.
4. Raiz: pasta com wrangler.toml. Build command: vazio. Deploy command: npx wrangler deploy.
5. Publique e acompanhe os logs. Não é necessário instalar Wrangler no Termux: o deploy automático executa o comando remotamente.
6. PUBLIC_URL é opcional: o Worker utiliza por padrão a origem da requisição HTTPS.
7. Teste a URL gerada com /health, /manifest.json e /logo.jpeg.
8. Teste /catalog/tv/cam4.json e /catalog/tv/stripchat.json.
9. Instale a URL completa de /manifest.json no Stremio/Nuvio e teste imagens e reprodução. Quem já tinha a versão antiga instalada só precisa atualizar o addon no Stremio, sem reinstalar.

Documentação oficial: https://developers.cloudflare.com/workers/ci-cd/builds/

## Testes e limites
Sintaxe conferida com Node. 66 verificações locais com respostas simuladas passaram. Não foram executados benchmark do limite de CPU gratuito nem teste de reprodução na TV.
O Worker usa nodejs_compat para Buffer e node:crypto. Os sites podem bloquear IPs da Cloudflare. Os termos dos provedores ainda precisam ser verificados para esse uso.

## Tráfego
CAM4 entrega URL HLS direta. Stripchat busca e reescreve playlists e mantém segmentos apontando ao CDN de origem: não há proxy de segmentos neste código. Imagens CAM4 e fallbacks de imagens Stripchat podem passar pelo Worker.
Cache do catálogo é apenas em memória por instância, não persistente nem global.

## Alterações da v1.5.9
O Chaturbate saiu do addon a pedido do Dudu (problemas constantes: token de uso único, bloqueio por IP e lentidão). Dois catálogos globais só de homens, com Gênero = filtro por país com bandeiras: Cam4 (235 países) e Stripchat (89 opções, com Caribenho, Centro-americano e 🇺🇳 Indefinido). Bio do modelo na tela de detalhes nos dois catálogos. O código do Chaturbate continua guardado no repositório Express (gtv), fora do Worker.

## Alterações da v1.5.2
Porte fiel do addon Express v1.5.2 para um único worker.mjs. Três catálogos globais só de homens, com Gênero = filtro por país: Cam4 (235 países), Stripchat (89 opções, com Caribenho, Centro-americano e Indefinido) e Chaturbate (54 opções). Bio do modelo na tela de detalhes nos três catálogos. Servidor substituído por handler fetch e roteador mínimo. Logo incorporado com Content-Type JPEG. URLs relativas de playlists resolvidas. Mantida restrição de domínios do proxy. Removida dependência de PUBLIC_URL com hostname e porta concatenada.

## 🤝 Autoria e colaboração

### Dudu Martins

Idealização do G-TV, definição dos requisitos, testes em dispositivos reais e validação dos ajustes.

### Marcos — assistência de IA (Muse)

Porte do addon Express v1.5.2 para Cloudflare Workers, testes simulados e ao vivo, e apoio no diagnóstico dos problemas encontrados.

Os commits com participação do Marcos trazem o trailer `Co-authored-by: Marcos Magnus Martins <365394215+marcos-magnus@users.noreply.github.com>`.

## 📌 Aviso

Projeto independente, sem afiliação oficial com CAM4, Stripchat ou Stremio.

As marcas e os conteúdos pertencem aos respectivos titulares. Utilize o addon respeitando a legislação aplicável e os termos das plataformas envolvidas.
