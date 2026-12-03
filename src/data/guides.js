export const GUIDE_ARTICLES = {
  "/guia/streaming-radio-aac-mp3-hls-dados-moveis": {
    "title": "Como funciona a transmissão de rádio online: AAC, MP3, HLS e consumo de dados",
    "description": "Entenda a diferença entre codecs de áudio e HLS, estime o consumo de dados de um stream e veja como controlar a escuta no celular.",
    "leadParagraphs": [
      "Quando você ouve uma rádio pelo navegador, o áudio chega pela conexão de internet a partir de um servidor da emissora ou de seu distribuidor. Isso é diferente da recepção FM por antena: o streaming pode alcançar ouvintes fora da área terrestre, mas depende da rede, do endereço da transmissão e da compatibilidade do aparelho.",
      "Termos como MP3, AAC e HLS aparecem nesse caminho, mas não significam a mesma coisa. MP3 e AAC são formatos de codificação de áudio; HLS é um protocolo de entrega de mídia pela internet. Entender essa diferença ajuda a interpretar a qualidade, a compatibilidade e o consumo de dados sem presumir que todas as rádios usam a mesma tecnologia."
    ],
    "sources": [
      { "label": "MDN — codecs de áudio e compatibilidade na web", "url": "https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Formats/Audio_codecs" },
      { "label": "MDN — fundamentos de áudio entre navegadores", "url": "https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Audio_and_video_delivery/Cross-browser_audio_basics" },
      { "label": "IETF — RFC 8216, HTTP Live Streaming", "url": "https://datatracker.ietf.org/doc/html/rfc8216" },
      { "label": "Apple Developer — visão geral do HTTP Live Streaming", "url": "https://developer.apple.com/documentation/HTTP-Live-Streaming" },
      { "label": "Android Help — consultar uso de dados móveis", "url": "https://support.google.com/android/answer/14792638?hl=pt-BR" }
    ],
    "nextTitles": [
      "Como testar se uma falha de áudio está no stream, no navegador ou na conexão",
      "O que significam bitrate, sample rate e canais no áudio de uma rádio online",
      "Como ouvir rádio pelo navegador com a tela do celular bloqueada",
      "FM terrestre, rádio online e podcast: diferenças de sinal, atraso e consumo"
    ],
    "sections": [
      {
        "title": "MP3 e AAC: como o áudio é codificado",
        "paragraphs": [
          "MP3 e AAC são codecs com perdas: reduzem o tamanho do áudio descartando parte da informação sonora segundo seus métodos de codificação. O objetivo é tornar a transmissão mais viável em determinada taxa de bits. A qualidade percebida depende do codec, da taxa escolhida, do material de origem, da codificação e do equipamento de escuta.",
          "Não é correto concluir que qualquer AAC soe melhor do que qualquer MP3 apenas pelo nome. Uma comparação justa exigiria conhecer as configurações e ouvir o mesmo material. Além disso, o navegador e o dispositivo precisam aceitar o formato usado pelo stream; a compatibilidade varia. Se uma estação não tocar, consulte a ficha e tente o player oficial da emissora para comparar."
        ]
      },
      {
        "title": "Bitrate e uma estimativa de dados por hora",
        "paragraphs": [
          "Bitrate é a quantidade de bits transmitida por segundo. Mantidas as demais condições, uma taxa mais alta tende a transferir mais dados e pode permitir uma codificação com mais informação, mas não determina sozinha a qualidade percebida. A emissora escolhe os parâmetros do stream e nem sempre os informa ao ouvinte.",
          "Uma estimativa simples usa a conversão de bits para bytes: bitrate em kbps × 0,45 ≈ megabytes decimais por hora. Assim, um fluxo constante de 64 kbps corresponde a aproximadamente 28,8 MB por hora; a 128 kbps, aproximadamente 57,6 MB. Uma hora diária durante 30 dias, a 128 kbps, ficaria perto de 1,73 GB só para o fluxo de áudio.",
          "Esses números são cálculos aproximados, não uma medição de cada rádio. Cabeçalhos, reconexões, variações no fluxo e outros dados carregados pelo site podem alterar o total visto no aparelho. Para conferir seu caso, compare o medidor de dados móveis do sistema antes e depois de um período de escuta."
        ]
      },
      {
        "title": "HLS é uma forma de entrega, não um codec",
        "paragraphs": [
          "HTTP Live Streaming, ou HLS, organiza a entrega de mídia pela web usando playlists e segmentos. Em transmissões configuradas com várias versões de qualidade, um cliente compatível pode alternar entre elas de acordo com a conexão. Essa adaptação depende de o provedor oferecer as variantes e de o player conseguir selecioná-las; nem todo stream HLS tem múltiplas taxas disponíveis.",
          "O áudio dentro de uma entrega HLS ainda precisa estar codificado em um formato compatível, como AAC em implementações comuns. Portanto, dizer que uma rádio usa HLS não informa, por si só, o codec ou o bitrate. Há também streams de áudio que chegam como fluxo contínuo por outros métodos. A ficha ou o player pode não expor esses detalhes."
        ]
      },
      {
        "title": "Compatibilidade depende do navegador e do endereço",
        "paragraphs": [
          "O elemento de áudio da web não garante suporte universal a todos os formatos e protocolos. O resultado depende do navegador, do sistema operacional, do codec e de como o servidor entrega os dados. Por isso, uma transmissão que funciona em um aparelho pode falhar em outro ou exigir o player oficial da estação.",
          "Se o áudio não começar, atualize a página, confira a conexão e teste outra rádio. Se apenas uma estação falhar, o endereço ou a configuração daquele stream pode estar indisponível ou incompatível. Se o problema continuar, abra o site oficial da emissora e informe ao diretório o nome da estação, o horário aproximado, o navegador e o dispositivo usados."
        ]
      },
      {
        "title": "Como controlar o consumo no celular",
        "paragraphs": [
          "O stream precisa continuar sendo recebido enquanto o áudio toca. Favoritar uma estação facilita encontrá-la depois, mas não reduz o tráfego. Para evitar consumo inesperado, encerre a reprodução quando terminar e use Wi-Fi se for ouvir por bastante tempo e seu plano móvel for limitado.",
          "Algumas emissoras oferecem um seletor de qualidade ou canais com bitrates diferentes; quando essa opção existir no player oficial, escolher uma taxa menor costuma reduzir a quantidade de dados transferidos por hora. O catálogo não controla a qualidade do stream de terceiros, então essa alternativa pode não estar disponível nesta página.",
          "O Android e o iOS mostram o uso de dados por aplicativo e por período nas configurações do aparelho; os nomes dos menus variam conforme a versão. Anote a leitura, ouça por um intervalo conhecido e confira novamente. Esse teste prático é mais útil do que aplicar uma média genérica a todas as estações."
        ],
        "items": [
          "Prefira Wi-Fi para sessões longas quando quiser preservar o pacote móvel.",
          "Pare o player ao terminar, inclusive se estiver usando outro aplicativo.",
          "Confira no sistema do celular o consumo atribuído ao navegador.",
          "Use uma opção de bitrate menor apenas quando a própria emissora a oferecer."
        ]
      }
    ]
  },
  "/guia/frequencias-de-radio-fm": {
    "title": "Como identificar uma rádio pela frequência FM",
    "sources": [
      { "label": "Anatel — Resolução nº 789/2026 e faixas de radiodifusão FM", "url": "https://informacoes.anatel.gov.br/legislacao/resolucoes/2026/2157-resolucao-789" }
    ],
    "description": "Entenda como usar frequência, nome e cidade para identificar corretamente uma rádio FM.",
    "lead": "A frequência é uma pista útil para encontrar uma emissora, mas não identifica uma rádio sozinha. O mesmo número pode aparecer em cidades diferentes, por isso a conferência do nome e da localidade evita enganos.",
    "sections": [
      {
        "title": "O que a frequência informa",
        "paragraphs": [
          "A frequência indica o ponto do dial em que a estação transmite na radiodifusão FM. No catálogo, ela aparece junto do nome da rádio e da cidade associada à emissora.",
          "Ao procurar uma estação, use esses três dados em conjunto. Essa combinação é mais confiável do que pesquisar somente por um número como 89,1 ou 100,9."
        ]
      },
      {
        "title": "Por que frequências se repetem",
        "paragraphs": [
          "Uma mesma frequência pode ser utilizada em localidades diferentes porque as áreas de cobertura não são iguais. Por isso, duas rádios de cidades distintas podem compartilhar o mesmo número sem serem a mesma emissora.",
          "Antes de iniciar a transmissão online, confira a ficha da rádio para confirmar a cidade, o estado e o site oficial quando estiver disponível."
        ]
      },
      {
        "title": "Exemplo: você lembra o número, mas não o nome",
        "paragraphs": [
          "Suponha que você se lembre de uma rádio em 100,9 durante uma viagem. Comece pelo estado e pela cidade onde ouviu a transmissão. Depois compare a frequência e o nome nas fichas das emissoras. O número é ilustrativo e não indica uma estação específica.",
          "Se não encontrar, tente a busca pelo nome parcial ou pela cidade. Uma ausência no catálogo não significa que a rádio deixou de existir: a cobertura do diretório é limitada às emissoras cadastradas."
        ]
      },
      {
        "title": "Quando a frequência não resolve a busca",
        "paragraphs": [
          "Rádios exclusivamente online podem não ter frequência de dial. Nesse caso, use a marca e o site oficial para conferir a identidade. Não deduza uma frequência a partir de números presentes no nome.",
          "Ao encontrar informações divergentes, consulte a fonte oficial e envie uma correção com o endereço da página e a cidade. Um stream tocando confirma apenas que aquele endereço entrega áudio naquele momento; não valida sozinho todos os dados da ficha."
        ]
      }
    ]
  },
  "/guia/por-que-radio-online-sai-do-ar": {
    "title": "Por que uma rádio online pode sair do ar?",
    "sources": [
      { "label": "Icecast — componentes de um serviço de streaming", "url": "https://icecast.org/docs/icecast-latest/basic_setup/" },
      { "label": "MDN — compatibilidade e fontes do elemento de áudio", "url": "https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/audio" }
    ],
    "description": "Saiba por que streams de rádio ficam indisponíveis e o que verificar antes de concluir que uma emissora encerrou a transmissão.",
    "lead": "Uma transmissão online depende da infraestrutura da emissora e do fornecedor de streaming. Quando o player não inicia, isso não significa necessariamente que a rádio deixou de existir ou que o problema está no seu aparelho.",
    "sections": [
      {
        "title": "Causas comuns de indisponibilidade",
        "paragraphs": [
          "O endereço do stream pode mudar, o servidor pode passar por manutenção ou o fornecedor pode ter uma falha temporária. Em alguns casos, a emissora também limita o acesso, altera o formato do áudio ou interrompe a transmissão por decisão editorial.",
          "Como o catálogo direciona para streams públicos, a disponibilidade do áudio pode mudar sem aviso prévio."
        ]
      },
      {
        "title": "O que fazer quando o player não inicia",
        "paragraphs": [
          "Atualize a página, confira sua conexão e teste outra rádio. Se outras transmissões funcionarem, o problema provavelmente está no stream específico da emissora.",
          "Também vale consultar o site oficial da rádio. Se o problema persistir, envie uma correção pelo canal de contato para que o link cadastrado possa ser revisado."
        ]
      },
      {
        "title": "Interprete o resultado dos testes",
        "paragraphs": [
          "Se apenas uma rádio falha e o site oficial também não toca, pode existir uma indisponibilidade externa. Se o site oficial toca e o catálogo não, o endereço ou a compatibilidade do stream cadastrado merecem revisão.",
          "Se várias rádios falham apenas em uma rede, compare outra conexão antes de concluir que todos os servidores estão indisponíveis. Esses testes indicam hipóteses; não permitem afirmar a causa exata sem examinar a transmissão."
        ]
      },
      {
        "title": "Falha momentânea não é encerramento da emissora",
        "paragraphs": [
          "Uma verificação de disponibilidade é um retrato de um instante. O servidor pode voltar depois, e restrições de rede podem produzir resultados diferentes entre ouvintes. Evite interpretar um teste isolado como encerramento definitivo.",
          "Para reportar, registre nome, cidade, data, horário aproximado e mensagem de erro. Inclua se outra rádio funcionou no mesmo aparelho e se a transmissão oficial estava acessível. Não é necessário enviar senhas nem dados da sua conta."
        ]
      }
    ]
  },
  "/guia/como-escolher-radio-online": {
    "title": "Como escolher uma rádio online para ouvir",
    "sources": [
      { "label": "Rádio FM Online — critérios de organização do catálogo", "url": "https://radiofmonline.com.br/sobre.html#metodologia" },
      { "label": "Ministério das Comunicações — informações sobre rádio", "url": "https://www.gov.br/secom/pt-br/assuntos/publicidade/meios/radio" }
    ],
    "description": "Use cidade, gênero, frequência e informações da emissora para encontrar uma rádio online adequada ao que você procura.",
    "lead": "Escolher uma rádio online fica mais simples quando você parte do que quer ouvir: uma cidade específica, um estilo musical, notícias ou uma emissora que já conhece. O catálogo organiza esses caminhos para tornar a busca mais objetiva.",
    "sections": [
      {
        "title": "Comece pelo objetivo de escuta",
        "paragraphs": [
          "Se você busca uma emissora local, navegue por estado e cidade. Se procura música ou conteúdo falado sem uma estação definida, as páginas de gênero ajudam a explorar as opções cadastradas.",
          "Quando já souber o nome da rádio, abra a ficha individual para conferir frequência, localidade, classificação e fonte oficial."
        ]
      },
      {
        "title": "Compare dados, não apenas o nome",
        "paragraphs": [
          "Marcas de rádio podem ter praças diferentes, e uma frequência pode se repetir em outras cidades. Compare nome, cidade e categoria antes de tocar no player.",
          "A classificação do catálogo orienta a descoberta, mas a grade atual pertence à emissora. Para confirmar programas e horários, consulte o canal oficial da rádio."
        ]
      },
      {
        "title": "Uma comparação prática em poucos minutos",
        "paragraphs": [
          "Escolha duas ou três estações da mesma cidade ou categoria. Abra suas fichas e confira origem, classificação e fonte oficial. Ouça uma de cada vez para evitar sobreposição de áudio.",
          "Se procura notícias locais, confira se o conteúdo ouvido trata da região desejada. Se procura música, lembre que um intervalo falado não define toda a programação. Consulte a grade oficial quando precisar de um horário específico."
        ]
      },
      {
        "title": "Monte uma seleção que faça sentido para você",
        "paragraphs": [
          "Salve as estações de que gostou como favoritas. Use uma para a programação local e outras para estilos que você costuma ouvir. A seleção é pessoal: a ordem do catálogo não deve ser interpretada como um ranking de audiência.",
          "Se uma estação não aparecer, confira os filtros de estado, gênero e rádios ocultas. Favoritas e preferências são guardadas neste navegador; limpar os dados do site ou usar outro aparelho pode mudar sua seleção."
        ]
      }
    ]
  },
  "/guia/consumo-de-dados-radio-online": {
    "title": "Quanto de internet a rádio online consome?",
    "sources": [
      { "label": "Google Pixel — verificar o uso de dados móveis", "url": "https://support.google.com/pixelphone/answer/2819524" },
      { "label": "Apple — consultar e gerenciar dados celulares", "url": "https://support.apple.com/en-us/109323" }
    ],
    "description": "Estime o consumo por hora e por mês, entenda a taxa do áudio e planeje sua escuta com uma calculadora de dados.",
    "lead": "O consumo depende principalmente da taxa do áudio e do tempo de escuta. Uma transmissão hipotética de 128 kbps usa aproximadamente 57,6 MB por hora só de áudio. Esse número é uma estimativa matemática, não uma medição das rádios do catálogo.",
    "calculator": true,
    "sections": [
      {
        "title": "Como transformar kbps em megabytes",
        "paragraphs": [
          "Kbps significa milhares de bits por segundo. Para chegar a megabytes por hora, multiplicamos a taxa por 1.000 e por 3.600 segundos, dividimos por oito para converter bits em bytes e por um milhão para obter MB. O resultado simplificado é taxa em kbps × 0,45.",
          "Usamos unidades decimais: 1 GB equivale a 1.000 MB. Uma transmissão de 64 kbps representa 28,8 MB por hora; a 128 kbps, 57,6 MB; a 192 kbps, 86,4 MB. Esses cenários não indicam quais taxas uma emissora oferece."
        ]
      },
      {
        "title": "Um exemplo para quem ouve no trajeto",
        "paragraphs": [
          "Imagine 30 minutos na ida e 30 minutos na volta, em 22 dias. São 22 horas de áudio. A 128 kbps, a conta resulta em 1.267,2 MB, cerca de 1,27 GB. Se o trajeto durar o dobro, o consumo de áudio também dobra.",
          "Reserve uma margem para os demais usos do celular. Carregamento da página, imagens e tráfego de rede ficam fora dessa conta; o aplicativo da operadora e as configurações do aparelho ajudam a acompanhar o total efetivo."
        ]
      },
      {
        "title": "Por que o valor real pode ser diferente",
        "paragraphs": [
          "A emissora controla o formato e a taxa do stream. Algumas transmissões variam a taxa ao longo do tempo. A calculadora não inspeciona o áudio e não troca sua qualidade: selecionar 64 kbps aqui apenas altera a simulação.",
          "Para comparar a estimativa com seu uso, anote o consumo do navegador antes e depois de um período conhecido de escuta, evitando outras abas nesse intervalo. O total do navegador pode incluir outros sites; trate essa comparação como aproximação."
        ]
      },
      {
        "title": "Como planejar a escuta sem desperdiçar dados",
        "paragraphs": [
          "Use Wi-Fi quando disponível e interrompa a reprodução ao terminar. Diminuir o volume não reduz a taxa recebida: o áudio continua chegando mesmo quando você não o escuta.",
          "O timer do player ajuda a pausar a rádio após o tempo escolhido. Para encerrar a transmissão no player, use o controle de parar. Salvar uma favorita ou instalar o atalho do site não baixa a programação para ouvir offline."
        ]
      }
    ]
  },
  "/guia/radio-sem-som-no-celular": {
    "title": "Rádio sem som no celular: um diagnóstico passo a passo",
    "description": "Diferencie falhas de áudio, conexão e transmissão com uma sequência de verificações simples no celular.",
    "lead": "Comece identificando o sintoma: o player mostra um erro, fica carregando ou parece tocar sem som? Cada situação pede uma verificação diferente. Faça um teste de cada vez para saber o que resolveu.",
    "sources": [
      {
        "label": "Google Chrome: permissões de som dos sites",
        "url": "https://support.google.com/chrome/answer/114662?hl=pt-BR"
      },
      {
        "label": "MDN: reprodução automática de áudio",
        "url": "https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Autoplay"
      }
    ],
    "sections": [
      {
        "title": "1. Toque em ouvir e confira a saída de áudio",
        "paragraphs": [
          "Toque no botão de reprodução: navegadores podem exigir uma interação antes de iniciar áudio. Aumente o volume de mídia do aparelho e confira o volume do player. O volume de chamadas pode ser um controle separado.",
          "Se o player indica reprodução, mas nada é ouvido, confira se o áudio foi enviado para um fone ou uma caixa Bluetooth. Teste o alto-falante do próprio aparelho. Se outro áudio também estiver mudo, investigue a saída de som antes da estação."
        ]
      },
      {
        "title": "2. Compare duas emissoras na mesma conexão",
        "paragraphs": [
          "Pare a primeira rádio e inicie outra. Se a segunda tocar, a conexão funciona para pelo menos uma transmissão. Isso aponta para um problema específico do primeiro stream ou de sua compatibilidade, mas não prova que a emissora está fora do ar para todos.",
          "Abra o site oficial indicado na ficha da primeira estação. Se ela funciona por lá, informe ao catálogo o nome, a cidade e o erro apresentado: o endereço cadastrado pode precisar de correção."
        ]
      },
      {
        "title": "3. Se todas falham, compare as redes",
        "paragraphs": [
          "Verifique se outras páginas carregam. Se possível, teste outra rede, lembrando que os dados móveis serão consumidos durante a escuta. Uma rede de trabalho ou pública pode limitar transmissões mesmo quando permite navegação.",
          "Confira se o navegador permite som para o site. Os nomes dos menus variam com o sistema e a versão. No Chrome, as permissões do site incluem o controle de som; consulte a ajuda oficial abaixo para o seu aparelho."
        ]
      },
      {
        "title": "4. Se o áudio para ao bloquear a tela",
        "paragraphs": [
          "Observe se a interrupção ocorre apenas depois de bloquear a tela ou trocar de aplicativo. Esse padrão é diferente de uma estação que nunca inicia. Compare mantendo a página aberta por alguns minutos.",
          "A continuidade em segundo plano depende do navegador, do sistema e das restrições de energia. Não há garantia de reprodução contínua em todos os aparelhos. Anote o comportamento e a versão do navegador ao pedir suporte."
        ]
      },
      {
        "title": "O que enviar ao solicitar uma correção",
        "paragraphs": [
          "Informe o nome e a cidade da rádio, horário aproximado, aparelho, navegador, tipo de conexão e mensagem do player. Diga também se outras emissoras funcionam e se o site oficial toca.",
          "Exemplo de relato: “A rádio escolhida fica carregando no celular pelo Wi-Fi às 18h. Outra rádio toca no mesmo navegador, mas a primeira também falha no site oficial.” Esse contexto ajuda a distinguir falha local de indisponibilidade externa."
        ]
      }
    ]
  },
  "/guia/fm-online-ou-radio-tradicional": {
    "title": "Rádio online, FM e podcast: qual usar em cada situação?",
    "sources": [
      { "label": "Anatel — regulamentação das faixas de radiodifusão FM", "url": "https://informacoes.anatel.gov.br/legislacao/resolucoes/2026/2157-resolucao-789" },
      { "label": "MDN — áudio transmitido em páginas web", "url": "https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/audio" },
      { "label": "Ministério das Comunicações — informações sobre rádio", "url": "https://www.gov.br/secom/pt-br/assuntos/publicidade/meios/radio" }
    ],
    "description": "Compare internet, sintonia, programação ao vivo e reprodução sob demanda para escolher como ouvir.",
    "lead": "O site reproduz streams pela internet. A frequência exibida ajuda a identificar a emissora, mas não transforma o navegador em um receptor FM. Entender essa diferença evita esperar escuta offline de um player online.",
    "sections": [
      {
        "title": "FM: recepção pelo dial",
        "paragraphs": [
          "Em um receptor FM, você sintoniza o sinal de rádio disponível na região. A escuta pelo receptor não usa um stream de internet, mas depende da cobertura, da antena e das condições de recepção.",
          "Uma frequência encontrada no catálogo deve ser conferida junto com a cidade. Estar longe da área de cobertura pode impedir a sintonia no aparelho de rádio, mesmo quando a mesma emissora está acessível online."
        ]
      },
      {
        "title": "Online: a estação acompanha sua conexão",
        "paragraphs": [
          "No navegador, o player busca um endereço de áudio mantido pela emissora ou por seu distribuidor. É possível acessar uma estação de outra cidade quando o stream está disponível e não há restrições de acesso.",
          "O caminho digital pode introduzir atraso em relação à transmissão recebida pelo dial. Em jogos ou eventos ao vivo, dois dispositivos podem tocar momentos diferentes. O catálogo não oferece controle para sincronizar esse atraso."
        ]
      },
      {
        "title": "Podcast: escolha de episódio e horário",
        "paragraphs": [
          "Um podcast publicado sob demanda permite escolher um episódio, em vez de acompanhar a sequência que está no ar. Quando o serviço permite baixar episódios, eles podem ser ouvidos depois sem conexão.",
          "Este catálogo é voltado para transmissões ao vivo. Favoritar uma estação guarda sua escolha para encontrá-la novamente; não grava o programa nem oferece episódios anteriores. Para reprises, procure os canais oficiais da emissora."
        ]
      },
      {
        "title": "Três situações para decidir",
        "paragraphs": [
          "Sem internet e dentro da cobertura local: um aparelho com receptor FM pode atender melhor. Longe da sua cidade, com conexão disponível: procure o stream online e confira a ficha da emissora.",
          "Quer ouvir um programa específico depois do horário: consulte se a emissora publica episódios ou gravações oficiais. Para deixar uma programação ao vivo tocando enquanto trabalha, o player online atende, desde que você acompanhe o consumo de dados."
        ]
      },
      {
        "title": "Um cuidado ao comparar a mesma marca",
        "paragraphs": [
          "Uma rede pode ter estações em várias cidades. O nome da marca sozinho não confirma que duas transmissões têm a mesma programação local.",
          "Compare cidade, frequência e site oficial antes de salvar sua favorita. Para confirmar um programa e seu horário, use a grade publicada pela própria emissora, pois ela pode mudar."
        ]
      }
    ]
  }
}
