# Plano de preparação para análise do AdSense

Atualizado em 3 de dezembro de 2026. Este documento acompanha a implementação do site; não promete aprovação. A decisão é do Google após rastrear a versão publicada.

## Alterações feitas nesta revisão

- Removida das páginas públicas a frase que mencionava ferramenta de produção editorial; a metodologia agora descreve fontes, critérios e limites sem atribuir apuração ou escuta que não ocorreu.
- Incluída uma matéria de 2 de dezembro de 2026 sobre a Retrospectiva Spotify 2026, com rankings brasileiros, distinção entre streaming e execução em rádio e link para a fonte primária.
- Datas de publicação e dados estruturados da notícia nova usam 02/12/2026; artigos anteriores preservam suas datas originais.
- A área de Novidades identifica matérias por data e período sem apresentar fatos de setembro como novidades atuais.
- O ranking Billboard de 14/09/2026 foi identificado como arquivo histórico, não como classificação atual.
- Integrados textos específicos para os 17 estados restantes pedidos pelo proprietário, baseados nas cidades e categorias realmente presentes no catálogo; generalizações sem suporte sobre audiência, predominância estadual e estabilidade foram removidas. Os dados de cobertura do catálogo são explicitamente delimitados ao diretório.
- Completados os editoriais das dez capitais prioritárias (São Paulo, Rio de Janeiro, Belo Horizonte, Curitiba, Porto Alegre, Salvador, Recife, Brasília, Goiânia e Fortaleza), com referências oficiais nas páginas e links de retorno para o estado.
- As páginas da home mantêm blocos manuais com slots vazios e código de conexão AdSense ativo. Os anúncios manuais só aparecem com IDs configurados. Os blocos somem enquanto o player fixo está aberto, e os filtros de busca/seleção continuam em `noindex`.

## Auditoria do inventário editorial

Última contagem local: 197 rádios; 30 perfis editoriais associados; 14 orientações próprias de escuta; 23 cidades com lista de pelo menos três estações; dez cidades com editorial completo e fontes, liberadas para indexação. Fichas sem perfil e cidades sem editorial permanecem fora do índice. Seis artigos de Curiosidades e os guias têm estrutura em seções e referências; as cinco matérias que já existiam em Novidades citam fontes, mas cobrem acontecimentos entre junho e setembro de 2026 e devem ser avaliadas como arquivo, não como cobertura atual.

## Plano de execução

### 1. Conteúdo e indexação

- [x] Conferir HTML pré-renderizado, destinos internos, canonical, sitemap e `noindex` por auditoria automatizada.
- [x] Manter `noindex,follow` nas buscas, seleções por query, páginas vazias, fichas sem perfil editorial, roadmap e páginas sem conteúdo suficiente.
- [ ] Confirmar no Search Console se URLs excluídas do sitemap ainda aparecem indexadas; pedir remoção apenas quando necessário e depois de verificar o `noindex` publicado.
- [ ] Revisar cada matéria antiga com suas fontes antes de manter a página indexável. Corrigir fatos somente quando a fonte confirmar; manter datas originais e retirar afirmações de atualidade não verificadas.
- [x] Identificar os rankings manuais da Billboard como arquivo de 14/09/2026, sem chamada de “topo atual”. Atualizar com outra edição apenas após conferir posições e metodologia em fonte atual.
- [ ] Expandir perfis das estações e editoriais das cidades prioritárias somente após pesquisa em fonte oficial ou documento público. Até então, manter fichas sem perfil e cidades pendentes em `noindex`.
- [ ] Verificar páginas de estado para garantir que a lista esteja acompanhada por resumo factual útil e que estados com poucos registros não sejam indexados.
- [ ] Confirmar no site publicado que todas as páginas do sitemap retornam conteúdo HTML útil, sem erro, placeholder ou lista isolada.

### 2. Direitos de terceiros e transparência

- [x] Informar nas páginas institucionais que o portal é diretório independente e que o áudio é fornecido por emissoras/distribuidores externos.
- [x] Fornecer contato visível (`heliordf@hotmail.com`) e fluxo para corrigir/remover referência.
- [ ] Revisar individualmente termos de uso dos streams, logotipos e marcas. Uma política de remoção não prova licença ou autorização de retransmissão; obter confirmação dos titulares quando necessária.
- [ ] Monitorar solicitações recebidas, registrar URL e decisão e remover/corrigir rapidamente quando a solicitação for válida.

### 3. Privacidade e anúncios

- [x] A política descreve cookies e tecnologias de publicidade de terceiros, personalização, configurações do Google e `localStorage`.
- [ ] Confirmar no painel qual CMP certificada será usada e configurar as mensagens exigidas para as regiões aplicáveis. O banner local de estatísticas não é uma CMP de publicidade.
- [ ] Verificar se a política descreve com precisão a versão publicada da CMP, analytics, AdSense, cookies, retenção e contato. Não declarar que um controle cobre consentimento publicitário se ele só controla estatísticas próprias.
- [ ] Na conta AdSense, manter anúncios automáticos/formatos de sobreposição desligados ou excluir áreas e páginas em que possam interferir com o player. Desativar anúncios âncora na borda inferior enquanto o player fixo ocupa essa borda.
- [ ] Depois da aprovação, criar unidades manuais, inserir IDs e inspecionar visualmente os anúncios servidos em celular e desktop. Preservar pelo menos 32 px de distância entre blocos e controles/listas interativas; evitar anúncios junto a botões de reprodução.
- [ ] Conferir `ads.txt`, cliente publisher, propriedade do domínio e status “Ready” no painel após publicar.

### 4. Revisão final antes de pedir análise

- [ ] Publicar primeiro as alterações editoriais e institucionais.
- [ ] Abrir manualmente a home, Sobre, Privacidade, Termos, Direitos autorais, Contato, Novidades, Curiosidades, os guias e uma amostra de cada tipo de ficha em celular e desktop.
- [ ] Conferir links externos, datas, fonte citada, `noindex`, canonical, sitemap, rodapé e ausência de erros/rotas vazias.
- [ ] Testar player, busca, filtros, preferências e distância visual dos blocos de anúncio; validar consentimento na CMP em região apropriada.
- [ ] Confirmar que o código/meta de conexão do AdSense está presente na página publicada e que o rastreador do Google consegue acessar o site sem bloqueios.
- [ ] Solicitar revisão no painel somente depois que a versão publicada representar o estado final pretendido.

## Verificações executadas nesta revisão

- `npm run build` — concluído; pré-renderizou a home, 265 páginas diretas e 404. Vite reportou aviso de chunk JavaScript acima de 500 kB.
- `npm run audit:site` — 274 páginas HTML, 102 URLs no sitemap, 171 páginas `noindex`, zero erros estruturais.
- `npm run audit:content` — confirmou os totais acima; também lista emissoras sem perfil/fonte e cidades pendentes.
- A auditoria local não confirma a correção de todas as afirmações factuais, a disponibilidade de cada link externo, o resultado visual em dispositivos reais, consentimento publicitário em produção ou aprovação do AdSense.
- Consulta de produção em 3 de dezembro de 2026: a home pública ainda diverge desta árvore local (inclui 23 links de cidades e a apresentação anterior do catálogo). Portanto, as correções locais desta revisão ainda não estão publicadas; confirme o deploy antes de pedir análise. A ferramenta de navegação não conseguiu abrir `/novidades`, `/privacidade`, `/ads.txt` ou `/sitemap.xml`, então esses recursos ainda precisam ser conferidos diretamente ou por navegador/terminal após o deploy.
