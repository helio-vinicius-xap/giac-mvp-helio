// Modelos dos Anexos I–V do Plano de Amostragem (fonte: Anexos_Plano_de_Amostragem_Modelos,
// com base no Plano_de_Amostragem_Processo_Racoes e no Manual TF-Autocontroles IN 04/2007).
// Consumidos pelo PaAnexoPdfModal (visualização + régua de assinaturas execução + RT/RE + RQ).

export interface PaAnexoSecao {
  titulo: string
  paragrafos?: string[]
  tabela?: { colunas: string[]; linhas: (string | number)[][] }
}

export interface PaAnexoDef {
  id: string
  sigla: string
  titulo: string
  descricaoCurta: string
  secoes: PaAnexoSecao[]
}

export const PA_ANEXOS: PaAnexoDef[] = [
  {
    id: 'pa-anexo-i',
    sigla: 'Anexo I',
    titulo: 'Fluxograma e Mapa de Perigos por Etapa',
    descricaoCurta:
      'Etapa E1 a E10 + transversais, com perigos físico-químico-biológicos e parâmetros de amostragem.',
    secoes: [
      {
        titulo: '1. Identificação do documento',
        paragrafos: [
          'Documento: Anexo I do Plano de Amostragem — Fluxograma e mapa de perigos por etapa.',
          'Elaboração: Controle de Qualidade. Aprovação: Responsável Técnico (RT/RE) e verificação do RQ, conforme hierarquia do autocontrole (IN 04/2007, item 7).',
          'Revisão: mínima anual, ou sempre que houver alteração de processo, fornecedor, linha, equipamento, produto ou norma.',
        ],
      },
      {
        titulo: '2. Etapas do fluxograma e perigos identificados',
        tabela: {
          colunas: [
            'Etapa',
            'Perigo identificado',
            'Parâmetro a amostrar',
            'Frequência de referência',
          ],
          linhas: [
            [
              'E1 Recebimento',
              'Resíduos de carga anterior / matérias estranhas',
              'Inspeção veicular + lote MP',
              'Por lote',
            ],
            [
              'E2 Inspeção MP',
              'Micotoxinas (milho, DDGS, farelo, polpa cítrica)',
              'Micotoxinas — IN 110/2020',
              'Por lote',
            ],
            [
              'E2 Inspeção MP',
              'Metais tóxicos (fontes minerais e fosfatos)',
              'Metais — IN 110/2020',
              'Por lote / trimestral',
            ],
            [
              'E2 Inspeção MP',
              'Salmonella spp. (farelos e farinhas de origem animal)',
              'Salmonella — 5 amostras de 25 g',
              'Por lote',
            ],
            [
              'E3 Armazenamento',
              'Proliferação fúngica / pragas',
              'Umidade + inspeção de armazenagem',
              'Semanal',
            ],
            [
              'E6 Moagem',
              'Granulometria fora de especificação / contaminação física',
              'Granulometria peneira padrão',
              'Diária',
            ],
            [
              'E7 Mistura',
              'Homogeneidade insuficiente (CV > 5%)',
              'NaCl ou marcador (CV ≤ 5%)',
              'Mensal',
            ],
            [
              'E8 Tratamento térmico',
              'Sobrevivência microbiana (tempo x temperatura)',
              'Temp., pressão vapor e retenção',
              'Por batelada',
            ],
            [
              'E9 Resfriamento/Envase',
              'Condensação, recontaminação e troca de rótulo',
              'Temp. produto + conferência rótulo',
              'Por batelada',
            ],
            [
              'E10 Expedição',
              'Carga anterior incompatível / troca de destino',
              'Inspeção veicular + romaneio',
              'Por expedição',
            ],
            [
              'Transversal — Água',
              'Água não potável (Portaria MS 888/2021)',
              'Cloro residual + potabilidade',
              'Diária cloro / semestral completa',
            ],
            [
              'Transversal — Limpeza de linha',
              'Carryover de aditivo com restrição de espécie',
              'Verificação analítica do flush',
              'Após cada troca',
            ],
          ],
        },
      },
      {
        titulo: '3. Regra de amostragem',
        paragrafos: [
          'Amostragem em produto ensacado: √N (raiz quadrada do número de sacas do lote), com mínimo de 5 incrementos e máximo de 20, conforme item 8 do plano e Manual TF de autocontroles.',
          'Amostragem a granel: mínimo de 10 incrementos por lote; massa de cerca de 1 kg para físico-química e 200 g em frasco estéril para microbiologia.',
          'Toda colheita segue a cadeia de custódia da ficha do Anexo V (identificação, lacre, transporte e recebimento no laboratório).',
        ],
      },
    ],
  },
  {
    id: 'pa-anexo-ii',
    sigla: 'Anexo II',
    titulo: 'Matriz de Risco Detalhada',
    descricaoCurta:
      'Severidade x probabilidade por perigo, com classe de risco e frequência derivada (prudência sanitária).',
    secoes: [
      {
        titulo: '1. Critério de pontuação',
        paragrafos: [
          'Severidade: ALTA (3) — risco à saúde animal/pública; MÉDIA (2) — desvio de garantia; BAIXA (1) — aspecto.',
          'Probabilidade: ALTA (3); MÉDIA (2); BAIXA (1). Classe = S x P: ≥ 6 ALTO; 3–4 MÉDIO; ≤ 2 BAIXO.',
          'Regra de prudência: severidade ALTA com probabilidade MÉDIA é sempre RISCO ALTO (verificação por lote ou mensal).',
        ],
      },
      {
        titulo: '2. Matriz de risco por perigo',
        tabela: {
          colunas: ['Perigo', 'Sev.', 'Prob.', 'SxP', 'Classe', 'Frequência'],
          linhas: [
            ['Micotoxinas em milho/DDGS', 'ALTA', 'ALTA', '9', 'ALTO', 'Por lote'],
            [
              'Metais tóxicos em fontes minerais',
              'ALTA',
              'MÉDIA',
              '6',
              'ALTO (prudência)',
              'Por lote / mensal',
            ],
            ['Salmonella em farelos', 'ALTA', 'MÉDIA', '6', 'ALTO (prudência)', 'Por lote'],
            [
              'Monensina em ração de equinos',
              'ALTA',
              'MÉDIA',
              '6',
              'ALTO (prudência)',
              'Sequenciamento + flush',
            ],
            ['Água não potável', 'ALTA', 'BAIXA', '3', 'MÉDIO', 'Trimestral'],
            ['Homogeneidade de mistura (CV)', 'MÉDIA', 'MÉDIA', '4', 'MÉDIO', 'Mensal'],
            ['Granulometria', 'BAIXA', 'MÉDIA', '2', 'BAIXO', 'Diária (controle de processo)'],
            ['Embalagens e rótulos', 'BAIXA', 'BAIXA', '1', 'BAIXO', 'Controle documental'],
          ],
        },
      },
      {
        titulo: '3. Revisão',
        paragrafos: [
          'A matriz é revista ao menos uma vez ao ano, ou após desvio crítico, mudança de fornecedor, fórmula, linha ou norma aplicável.',
        ],
      },
    ],
  },
  {
    id: 'pa-anexo-iii',
    sigla: 'Anexo III',
    titulo: 'Grade de Sensibilidade e Sequenciamento de Produção',
    descricaoCurta:
      'Espécies sensíveis, produtos restritos e ordem de sequenciamento com limpeza de linha validada.',
    secoes: [
      {
        titulo: '1. Grade de sensibilidade',
        tabela: {
          colunas: ['Aditivo / perigo', 'Espécie sensível', 'Critério', 'Ação'],
          linhas: [
            [
              'Monensina sódica',
              'Equinos',
              'Vedada produção após batida com o aditivo, sem flush validado',
              'Sequenciar + limpeza de linha com verificação analítica',
            ],
            [
              'Monensina sódica',
              'Suínos',
              'Indicação de uso não autorizada',
              'Restrição de uso — não apenas sequenciamento',
            ],
            ['Nicarbazina', 'Aves poedeiras', 'Efeito sobre produção de ovos', 'Sequenciar'],
            [
              'Zinco, manganês e cobre traço',
              'Categorias com limite de inclusão',
              'Risco de excesso por carryover',
              'Sequenciar de maior para menor inclusão',
            ],
          ],
        },
      },
      {
        titulo: '2. Regra de sequenciamento',
        paragrafos: [
          'Produzir do produto mais restritivo para o menos restritivo; última batida do dia com o aditivo de maior risco é seguida de flush (material de arraste quantificado e descartado).',
          'Registro de sequenciamento com data e hora (pa_sequenciamentos) e registro de limpeza de linha com destinação do material (pa_limpezas_linha).',
        ],
      },
      {
        titulo: '3. Verificação',
        tabela: {
          colunas: ['Verificação', 'Método', 'Frequência', 'Critério de aceitação'],
          linhas: [
            [
              'Flush após troca de produto restrito',
              'Teste kit / laboratório',
              'Após cada troca',
              'Abaixo do limite de quantificação',
            ],
            [
              'Registro de sequenciamento',
              'Conferência documental',
              'Diária',
              '100% das batidas registradas',
            ],
          ],
        },
      },
    ],
  },
  {
    id: 'pa-anexo-iv',
    sigla: 'Anexo IV',
    titulo: 'Resumo Executivo das Frequências e Programação Anual',
    descricaoCurta:
      'Frequências por perigo/matriz consolidadas e calendário de verificações do ano.',
    secoes: [
      {
        titulo: '1. Resumo de frequências por grupo de matriz',
        tabela: {
          colunas: ['Grupo de matriz', 'Classe', 'Frequência', 'Parâmetros-chave'],
          linhas: [
            ['Grãos, farelos e coprodutos', 'ALTO', 'Por lote', 'Micotoxinas, umidade, Salmonella'],
            [
              'Fontes minerais, fosfatos, calcário e sal',
              'MÉDIO',
              'Por lote / trimestral',
              'Metais tóxicos, fluoreto',
            ],
            [
              'Aditivos, premixes e núcleos',
              'ALTO',
              'Por lote',
              'Identidade, teor de princípio ativo',
            ],
            ['Óleos e gorduras', 'MÉDIO', 'Trimestral', 'Índice de peróxido, umidade'],
            [
              'Produto intermediário e acabado',
              'ALTO',
              'Por lote / mensal',
              'Rótulo, garantias, micotoxinas, Salmonella',
            ],
            [
              'Água',
              'MÉDIO',
              'Diária cloro / semestral potabilidade',
              'Cloro residual, potabilidade (Port. 888/2021)',
            ],
            ['Superfícies e higienização', 'MÉDIO', 'Mensal', 'Swabs microbiológicos'],
            [
              'Embalagens, rótulos e apoio',
              'BAIXO',
              'Controle documental',
              'Conferência por recebimento',
            ],
            ['Controle de pragas', 'MÉDIO', 'Mensal', 'Mapa de infestação'],
            [
              'Amostras de retenção',
              'BAIXO',
              'Conforme prazo de validade',
              'Integridade e identificação',
            ],
          ],
        },
      },
      {
        titulo: '2. Indicadores de verificação do plano',
        paragrafos: [
          'Aderência (colheitas executadas / programadas): meta ≥ 95%.',
          'Conformidade por perigo e etapa: meta ≥ 98%.',
          'Rastreabilidade completa: até 4 horas (Decreto 12.031/2024).',
          'Homogeneidade de mistura: CV ≤ 5%.',
        ],
      },
      {
        titulo: '3. Programação anual',
        paragrafos: [
          'Cada plano de amostragem cadastrado no módulo gera automaticamente a rotina correspondente no cronograma de Rotinas e Programação (código PA-01), com a periodicidade definida no plano (por lote/diária, semanal ou mensal).',
          'O Controle de Qualidade executa a colheita pela ficha do Anexo V e registra o laudo com avaliação crítica; laudo reprovado bloqueia o lote na Rastreabilidade e abre Não Conformidade.',
        ],
      },
    ],
  },
  {
    id: 'pa-anexo-v',
    sigla: 'Anexo V',
    titulo: 'Ficha de Colheita e Cadeia de Custódia',
    descricaoCurta:
      'Ficha de campo: incremental, identificação da amostra, lacres, transporte e recebimento do laboratório.',
    secoes: [
      {
        titulo: '1. Identificação da colheita',
        tabela: {
          colunas: ['Campo', 'Preenchimento'],
          linhas: [
            ['Nº da ficha', 'PA-______ (gerado automaticamente)'],
            ['Plano de amostragem vinculado', 'Código e nome do plano'],
            ['Produto / matriz', 'Nome e (quando aplicável) lote interno'],
            ['Lote do fornecedor', 'Conforme romaneio / nota fiscal'],
            ['Data / hora / turno da colheita', ''],
            ['Ponto de colheita', 'E1 a E10, silo, batelada, expedição...'],
            ['Tipo de amostra', 'Simples / Composta / Testemunha (triplicata)'],
            ['Responsável pela colheita', 'Nome e assinatura'],
          ],
        },
      },
      {
        titulo: '2. Cadeia de custódia',
        paragrafos: [
          'Incrementos: √N sacas (mínimo 5, máximo 20) ou 10 incrementos a granel; homogeneização e quarteamento da amostra composta.',
          'Identificação do frasco: produto, lote, ponto, data, hora e responsável; amostra acondicionada e lacrada.',
          'Transporte ao laboratório (Rede Nacional de Laboratórios Agropecuários ou credenciado) com controle de temperatura e lacre íntegro.',
          'Recebimento no laboratório: hora, nome de quem recebeu, condição da amostra e lacre.',
        ],
      },
      {
        titulo: '3. Laudo e avaliação crítica',
        paragrafos: [
          'Laboratório, método analítico e resultado comparado ao limite do plano; conclusão (Conforme / Não conforme) e classificação do desvio (Crítico / Maior / Menor).',
          'Laudo não conforme: bloqueio do lote, abertura de Não Conformidade, ação sobre produto e processo, e medida preventiva com responsável e prazo.',
        ],
      },
    ],
  },
]
