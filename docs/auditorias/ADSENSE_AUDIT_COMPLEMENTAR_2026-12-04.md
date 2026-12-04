# Auditoria complementar do Rádio FM Online — 04/12/2026

Escopo: validação local do repositório `E:\GIT\fm`, leitura pública disponível da home e da política de privacidade, análise documental de uma amostra de fontes de streams, checagem de 197 URLs de áudio, build, auditorias automatizadas, testes, lint e Playwright. Esta auditoria não confirma configurações da conta AdSense, Search Console, permissões dos titulares, Web Vitals de campo ou comportamento em aparelhos físicos. A decisão de aprovação é do Google.

## Resultado executivo

- A home, as fichas e as páginas editoriais são pré-renderizadas. O build produziu 277 HTMLs, 104 URLs no sitemap e 172 páginas com `noindex`; a auditoria do site não apontou erros.
- A CMP publicitária não pôde ser confirmada no código nem no painel. O consentimento visível local controla apenas estatísticas. A tag AdSense carrega na home de modo independente dessa escolha; isso não prova, por si só, qual mensagem ou sinal de consentimento está configurado na conta.
- Nenhum dos 197 streams tem autorização de uso publicitário comprovada no repositório. Fontes oficiais documentam endpoints da Radio France e da Antena 1, mas isso não equivale a autorização de agregação/monetização. Termos da SomaFM limitam os links diretos a uso pessoal e indicam bloqueio de uso não autorizado.
- Uma checagem pontual encontrou 187 respostas sem erro e 10 falhas: três HTTP 404, duas expirações de certificado, dois timeouts e três falhas de conexão/socket. Uma resposta 404 é evidência para abrir pendência de revisão; as demais falhas podem ser transitórias. Nenhuma URL foi alterada automaticamente.
- A verificação visual automatizada sem overflow passou em mobile e desktop. O teste Playwright completo, que também aguarda o player tocar, ficou bloqueado após os dois testes chegarem à etapa de layout; não foi possível concluir a validação do player nessa execução. Não houve teste em aparelho físico nem medição de Core Web Vitals.

## Achados e correções locais

### CMP e AdSense

`src/components/PrivacyControls.jsx` rotula o controle como estatísticas e esclarece que preferências de anúncios são geridas separadamente. Analytics só é carregado após escolha afirmativa. `src/components/AdSenseLoader.jsx` carrega a biblioteca do AdSense na home e não consulta essa escolha. Não foi encontrada integração CMP/TCF nem configuração explícita de Consent Mode no repositório. O estado real das mensagens em AdSense → Privacidade e mensagens não é verificável daqui.

**Ação externa necessária:** conferir no painel do AdSense a mensagem CMP publicada, a compatibilidade/certificação aplicável por região e os sinais entregues no fluxo real. Não criar credenciais ou assumir consentimento por causa do banner estatístico local. A política de privacidade em produção consultada ainda descreve início automático de métricas quando o aviso estatístico está desativado; publicar e conferir a versão local atualizada antes de solicitar análise: https://radiofmonline.com.br/privacy-policy.html.

### Origem e direitos de streams

Criado `admin/stream-rights.json` como registro administrativo local, fora de `public/`, com origem, URL, host, fonte documental, estado de autorização e nota de revisão para cada uma das 197 fichas. O arquivo não oferece tela CRUD; a arquitetura do projeto não tem administração de catálogo. Foi incluído `npm run audit:stream-rights`, que verifica cobertura, divergência de URL e consistência dos estados.

Estados documentados: 190 origens ainda não revisadas; 2 endpoints cuja rota aparece em documentação oficial Radio France; 2 players oficiais Antena 1 sem confirmação do endpoint exato; 1 página institucional EBC que confirma estação, mas não o endpoint; 1 diretório oficial Radio Paradise sem correspondência exata; 1 fonte secundária para Tropical FM. Autorização: 194 não verificada, 2 exigem permissão segundo a FAQ da API Radio France, 1 restrita por termos publicados da SomaFM; 0 autorizadas documentalmente.

Fontes primárias consultadas: [Radio France — documentação de marcas e streams](https://developers.radiofrance.fr/doc/tutorial-by-example/list-brands), [Radio France — FAQ de uso da API](https://developers.radiofrance.fr/doc/faq), [SomaFM — links diretos e termos de uso](https://somafm.com/groovesalad/directstreamlinks.html), [Antena 1 — player oficial](https://www.antena1.com.br/ouvir-radio-online), [EBC — Nacional FM Brasília](https://radios.ebc.com.br/nacionalfmbrasilia/), [Radio Paradise — diretório de streams](https://beta.radioparadise.com/rp3.php?file=links&name=Listen). A FAQ Radio France diz que a Open API não autoriza agregação de streams para rádio ao vivo/podcast e aponta o player web autônomo. Os termos da SomaFM declaram uso individual/pessoal dos links diretos. Esses achados são registrados como restrição/necessidade de permissão, sem alteração do player.

**Ação do responsável:** obter licença/anuência que cubra incorporação em diretório e monetização, ou suspender/direcionar ao player oficial quando aplicável. Completar a revisão registro a registro; a disponibilidade técnica não é licença.

### Conteúdo editorial

Foram inspecionadas as perguntas frequentes da home, guia e site e os guias existentes. Há sobreposição temática entre perguntas de consumo de dados, disponibilidade de stream e uso da frequência na home e no guia, mas as respostas têm contextos distintos e não foi encontrada duplicação literal que justifique remoção automática. Os guias consultados têm passos práticos e fontes ao final. Nenhum texto foi reescrito nesta rodada para evitar substituição por conteúdo genérico ou perda de referências.

Pendência editorial: revisar periodicamente os artigos de Novidades datados de 2026 e manter a distinção entre notícia atual e arquivo; conferir a validade dos links de fontes antes de cada atualização.

### Qualidade cadastral e disponibilidade

A checagem em `2026-12-04` apontou:

| Rádio | Resultado técnico | Próxima ação |
| --- | --- | --- |
| Tropical FM SP | HTTP 404 | Confirmar endereço oficial atual com a emissora. |
| Imperial FM Imperatriz | HTTP 404 | Confirmar endereço oficial atual com a emissora. |
| Sousa 104 FM | HTTP 404 | Confirmar endereço oficial atual com a emissora. |
| SulAmérica Paradiso RJ | Timeout | Repetir em outra data e conferir player oficial. |
| Antena 1 BH e Campinas | Falha de socket | Repetir checagem; comparar com player oficial sem inferir URL substituta. |
| CBN Amazônia Rio Branco, Manaus e Macapá | Certificado expirado | Validar TLS/endpoint com o distribuidor e a emissora. |
| Rádio Gazeta FM Maceió | Timeout | Repetir checagem e consultar site oficial. |

Uma falha isolada não confirma que o cadastro está errado. Frequências, nomes, localidades e URLs oficiais não foram trocados nesta rodada sem fonte confirmatória. As demais inconsistências apontadas em auditorias anteriores continuam pendentes de conferência documental.

### SEO, publicação e rastreamento

`npm run build` concluiu; `npm run audit:site` confirmou 277 HTMLs, 104 URLs no sitemap, 172 `noindex`, seis artigos de curiosidades e zero erros locais. `npm run audit:stream-rights` cobriu as 197 rádios sem divergências. A pré-renderização produz páginas acessíveis como HTML estático localmente.

`robots.txt`, `sitemap.xml` e `ads.txt` estão no diretório `public/`, mas uma consulta direta de status HTTP em produção não pôde ser concluída nesta execução. O mesmo se aplica à validação como Googlebot, canonical e indexação publicada no Search Console. A home pública abre e apresenta conteúdo editorial, mas a política pública observada permanece incompatível com o comportamento local mais recente. É necessário publicar a correção e conferir rotas, status e canônicos no domínio real.

### UX, velocidade e anúncios

Playwright confirmou ausência de overflow na home e em `/relaxar` a 390×844 e 1365×900. O teste tentou também tocar uma rádio e conferir conflito de anúncios; essa parte não concluiu, então não é apresentada como validada. Os slots manuais seguem vazios; formatos automáticos dependem do painel e não podem ser inspecionados localmente. A bundle principal minificada está em aproximadamente 939 kB (287 kB gzip), acima do aviso de 500 kB do bundler. Isso merece medição de campo, mas não constitui prova de falha em Core Web Vitals.

**Ação externa:** verificar em aparelhos iOS/Android e desktop o player fixo, os formatos automáticos/âncora, a distância visual dos controles e os CWV no PageSpeed Insights/Search Console após a publicação.

## Verificações executadas

- `npm run build`: passou; bundle principal gera aviso por exceder 500 kB.
- `npm run audit:site`: passou, zero erros; 277 HTMLs, 104 no sitemap, 172 `noindex`.
- `npm run audit:stream-rights`: passou, 197/197 registros, zero divergências.
- `npm test`: 43 passaram, 1 verificação de rede foi ignorada por desenho.
- `npm run lint`: passou.
- `npm run check:streams`: 187 sem erro, 10 com erro/timeout/TLS; status atualizado localmente, sem alteração de URL.
- Playwright mobile/desktop: layout sem overflow passou; etapa de interação e reprodução do player não foi concluída.

## Checklist para antes da solicitação ao AdSense

- [ ] No painel AdSense, publicar/verificar CMP apropriada às regiões atendidas e validar os sinais; manter escolha de estatísticas separada.
- [ ] Atualizar a Política de Privacidade em produção e conferir que corresponde às tags realmente ativas.
- [ ] Registrar evidência de autorização para cada origem de stream, incluindo monetização; resolver os três 404 e repetir falhas transitórias.
- [ ] Decidir, com o responsável, sobre streams com termos que restringem agregação e sobre ativos de marca/logotipo.
- [ ] Publicar a versão revisada e confirmar `robots.txt`, sitemap, `ads.txt`, status 200, canonical, meta robots e HTML das fichas como Googlebot.
- [ ] Conferir no Search Console a indexação efetiva e erros de rastreamento; esta auditoria só valida o build local.
- [ ] Concluir teste real de reprodução e navegação em celulares e desktop; medir CWV de campo e testar anúncios automáticos junto ao player.
- [ ] Atualizar notícias antigas e revisar fontes, frequências, cidades e links oficiais sem presumir correção.

Cumprir este checklist reduz riscos observáveis, mas não garante aprovação. O Google avalia o site publicado e sua própria conta/configuração.
