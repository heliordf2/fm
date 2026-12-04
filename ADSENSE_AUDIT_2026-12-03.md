# Auditoria técnica e editorial para AdSense — 03/12/2026

Escopo: revisão da árvore local em `E:\GIT\fm`, com build, auditorias do repositório, testes e lint. A revisão não confirma configurações da conta AdSense, Search Console, permissões de terceiros, Core Web Vitals ou comportamento da publicação em aparelhos físicos. A aprovação cabe ao Google.

## Diagnóstico priorizado

| Prioridade | Problema / evidência | Impacto potencial | Correção ou próximo passo |
| --- | --- | --- | --- |
| Crítica | O player usa links de streams e marcas/logotipos de emissoras terceiras. Termos, atribuição e canal de remoção não provam licença ou autorização comercial. | Risco de direitos de terceiros e de monetização de conteúdo sem autorização. | Rever os termos de cada provedor e a origem dos ativos. Obter autorização quando necessária ou direcionar ao player oficial. Não presumir permissão por uma URL pública ou API acessível. |
| Alta | A tag do AdSense é carregada na home por `src/components/AdSenseLoader.jsx`, independentemente da escolha estatística. O repositório não configura uma CMP publicitária; a janela local em `src/components/PrivacyControls.jsx` controla apenas estatísticas. | Consentimento de anúncios depende da mensagem e dos sinais configurados no produto AdSense. Sem confirmação da mensagem na conta, não se pode atestar o controle de solicitações ou anúncios por região. O banner estatístico não atende a esse papel. | Criar/publicar a mensagem aplicável em **AdSense → Privacidade e mensagens**, configurar as escolhas e sinais de Consent Mode, e confirmar o fluxo no site. Para anúncios personalizados no EEE, Reino Unido e Suíça, usar CMP certificada pelo Google integrada ao TCF. Não implementar um diálogo próprio fingindo ser CMP. |
| Alta | `README.md` e `.env.example` descreviam uma variável de ativação que o carregador não usa. A coleta estatística antes podia ser liberada ao ocultar o banner. | Documentação divergia do comportamento; uma configuração podia iniciar Analytics sem escolha afirmativa. | Removida a antiga variável. Analytics, Vercel Analytics e medição própria agora só iniciam após permitir estatísticas; a política local foi alinhada. A tag AdSense continua independente desse controle. |
| Alta | O inventário local tem 197 rádios, 30 perfis editoriais e 14 orientações de escuta específicas. Fichas sem perfil recebem `noindex`; 10 cidades estão prontas para indexação editorial e 13 aguardam texto próprio. | Diretório pode continuar parecendo superficial se páginas pouco informativas forem indexadas ou monetizadas. | Manter as regras atuais de indexação e ampliar fichas/cidades somente com pesquisa verificável e conteúdo realmente útil. O `noindex` não garante exclusão da avaliação geral de qualidade do AdSense. |
| Média | O build gera 277 páginas HTML, das quais 104 estão no sitemap e 172 têm `noindex`. `public/robots.txt` permite rastreamento e aponta para o sitemap. | A estratégia técnica está estruturada localmente, mas rastreamento e indexação efetivos dependem de publicação e Search Console. | Após publicar, inspecionar amostras e páginas excluídas no Search Console; confirmar sitemap, canônicos, status HTTP e renderização. |
| Média | A tag publicitária existe na home, mas `AD_SLOTS.top` e `AD_SLOTS.bottom` em `src/config/adsense.js` estão vazios. Anúncios automáticos podem depender das opções da conta. | A aparência real e a proximidade de anúncios não podem ser determinadas apenas pelo código local. Player fixo inferior pode conflitar com formatos âncora. | No painel, desativar âncoras na borda ocupada pelo player e excluir posicionamentos que prejudiquem controles ou filtros. Validar anúncios servidos em mobile e desktop após ativação. A margem CSS atual dos slots manuais é de 2rem, mas isso não controla os formatos automáticos. |
| Média | `npm run build` alerta que o chunk principal minificado excede 500 kB. | Pode afetar carregamento, especialmente em conexões móveis; não prova falha de Core Web Vitals. | Medir LCP, INP e CLS em produção. Só dividir bundles depois de identificar o custo real e verificar que a alteração melhora a experiência. |
| Média | A política pública em produção ainda descreve Analytics automático quando a mensagem estatística está desativada; a versão local corrigida ainda não foi publicada. | O texto público contradiz o código local e pode informar incorretamente o visitante. | Publicar a versão local de `public/privacy-policy.html` e conferir o conteúdo publicado. O acesso web usado nesta auditoria mostrou a política desatualizada. |
| Baixa | Foram identificados textos com mojibake em `scripts/prerender-seo.mjs` e `src/hooks/useAudioPlayer.js`, além de sequências inválidas no `README.md`. | Caracteres quebrados em páginas pré-renderizadas, mensagens de erro ou documentação. | Corrigidos os textos detectados; foi incluído teste que valida UTF-8 e procura sequências comuns de mojibake nos arquivos relevantes. A varredura local final encontrou 140 arquivos de texto válidos e nenhum marcador. |

## Arquitetura observada

- Frontend em React 19 e Vite 8; o build usa uma etapa de pré-renderização, não renderização SSR dinâmica.
- Rotas e conteúdo direto são construídos por `scripts/prerender-seo.mjs`. O repositório mantém fichas, textos editoriais, estados/cidades/gêneros e artigos em módulos locais sob `src/data/`.
- A navegação da rádio usa caminhos próprios do catálogo. URLs antigas com `?radio=...` continuam tratadas na home e recebem `noindex`; redirecionamentos legados ficam em `vercel.json`.
- APIs serverless em `api/` recebem eventos analíticos, contagem agregada de escolhas e pedidos técnicos. `api/radio-stream.js` contém proxy restrito a origens/caminhos de stream configurados.
- Páginas institucionais estão em `public/`; o contato oferece e-mail e WhatsApp, além de instruções para incluir ou atualizar emissoras.
- SEO usa canonical, metadados e schemas nas rotas pré-renderizadas. `public/robots.txt`, `public/sitemap.xml` e `ads.txt` existem na árvore local.

## Alterações feitas nesta auditoria

- `src/utils/privacy.js`: removido o modo que ocultava a escolha estatística e liberava coleta automática.
- `public/privacy-policy.html`: atualizadas a escolha afirmativa para estatísticas, a descrição do `localStorage`, a data e o funcionamento local da tag AdSense.
- `README.md` e `.env.example`: removidas instruções/variáveis que não correspondem à implementação do carregador.
- `scripts/prerender-seo.mjs`, `src/hooks/useAudioPlayer.js` e `README.md`: corrigidos caracteres inválidos.
- `src/App.jsx`: filtros iniciais para a seleção legada de rádio agora são calculados no primeiro render, sem atualização síncrona de estado em efeito.
- `api/radio-stream.js`: importado `Buffer` explicitamente do módulo Node.
- `test/projectIntegration.test.js`: incluída verificação de UTF-8 e texto corrompido.

## Checklist de conclusão

| Requisito | Estado local | Observação |
| --- | --- | --- |
| Home com explicação, guia e FAQ | Atendido | HTML pré-renderizado; também foi observado no snapshot público atual. |
| Fichas próprias e metadados | Parcialmente atendido | Rotas e HTML existem; somente 30 perfis editoriais próprios estão associados a 197 rádios. Fichas sem perfil ficam `noindex`. |
| Estados/cidades/gêneros sem indexar listas vazias | Parcialmente atendido | Sitemap/auditoria local passaram; 13 cidades permanecem sem editorial e excluídas da indexação. |
| Páginas institucionais e contatos | Atendido localmente | Contato por e-mail e WhatsApp; publicação precisa ser conferida após deploy. |
| Privacidade alinhada ao Analytics | Atendido localmente | Consentimento estatístico é separado e exige aceite afirmativo. Política atualizada apenas na árvore local. |
| CMP e sinais de anúncios | Pendente externo | Configuração da conta AdSense não está disponível neste repositório nem foi verificada. O banner estatístico não é CMP de anúncios. |
| Permissões de streams e marcas | Pendente externo | Nenhum documento de autorização foi encontrado/verificado nesta auditoria. |
| Canonical, sitemap, robots e ads.txt | Atendido localmente | `audit:site` não apontou erros. A publicação e o Search Console não foram validados. |
| UTF-8 | Atendido localmente | Varredura de 140 arquivos sem bytes UTF-8 inválidos ou marcadores comuns de mojibake após correção. |
| Layout real de anúncios em dispositivos | Pendente externo | Slots manuais vazios; anúncios automáticos e dispositivos físicos não foram inspecionados. |

## Validações executadas

- `npm run build` — passou; 104 URLs no sitemap e 268 páginas diretas mais home e 404 pré-renderizadas. Vite emitiu aviso de chunk principal acima de 500 kB.
- `npm run audit:site` — 277 HTMLs, 104 URLs no sitemap, 172 páginas `noindex`, zero erros.
- `npm run audit:content` — 197 rádios; 30 perfis; 14 orientações de escuta; 13 cidades aguardando editorial. NPR News não tem frequência, o que pode ser esperado para rádio exclusivamente online. Espírito Santo tem uma estação e não passa o limite de indexação de listagens.
- `npm test` — 42 testes passaram e um teste de rede dos streams foi ignorado pela suíte padrão.
- `npm run lint` — passou depois de corrigir dois erros existentes: `Buffer` sem import no proxy e `setState` síncrono em efeito na home.
- `npm run test:playwright -- playwright/layout-mobile.spec.js` — dois testes passaram em Chromium (viewports emulados de 390×844 e 1365×900); isso não substitui teste em aparelhos físicos.
- A abertura web da home mostrou o texto editorial e FAQ. A política pública ainda estava desatualizada. A ferramenta web não conseguiu ler diretamente `ads.txt`, sitemap ou uma ficha individual; isso não é evidência de que essas URLs retornem erro.

## Dependências externas e próximas ações

1. No painel AdSense, confirmar o domínio e a tag, criar e publicar a mensagem de regulamentos europeus para os países/idiomas aplicáveis, habilitar os sinais necessários e verificar o link de revogação. Google documenta os [requisitos de CMP certificada e TCF](https://support.google.com/adsense/answer/13554116?hl=pt-BR), [mensagens europeias](https://support.google.com/adsense/answer/10960768?hl=pt-BR) e [revogação de consentimento](https://support.google.com/adsense/answer/10959060?hl=pt-BR).
2. Conferir no painel se anúncios automáticos ou anúncios âncora estão ativos; testar as opções para desligar âncoras e posicionamentos próximos ao player.
3. Publicar as alterações locais, confirmar a nova Política de Privacidade e testar a mensagem de consentimento em regiões de teste apropriadas. A página pública atual ainda não contém essas correções.
4. No Search Console, validar o sitemap e inspecionar URLs indexáveis e `noindex`; medir Core Web Vitals em dispositivos reais.
5. Confirmar com titulares/provedores permissões de uso comercial de áudio e ativos de marca. A política de remoção continua importante, mas não substitui autorização.
6. Completar perfis e editoriais de cidades apenas com fontes confiáveis; manter `noindex` enquanto a página não entregar informação local própria.
