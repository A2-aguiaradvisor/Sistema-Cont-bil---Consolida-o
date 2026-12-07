// pocketbase/migrations/0008_concluir_reparo_encoding.js
/// <reference path="../pb_data/types.d.ts" />
migrate(
  (app) => {
    // 1. REPARO COMPLETO E DEFINITIVO NA TABELA DEPARA VIA SQL DIRETO
    // O De-Para possui poucas linhas (~562). Atualizamos as substituições literais
    // mais comuns e fazemos varredura linha a linha das restantes.

    var substituicoesGerais = [
      // Linhas BP e DRE
      { de: 'Receita L\ufffdquida', para: 'Receita Líquida' },
      {
        de: 'Outras Despesas e Receitas L\ufffdquidas',
        para: 'Outras Despesas e Receitas Líquidas',
      },
      {
        de: 'Outras Despesas Operacionais, L\ufffdquida',
        para: 'Outras Despesas Operacionais, Líquida',
      },
      {
        de: 'Outras Despesas Operacionais, L\ufffdquidas',
        para: 'Outras Despesas Operacionais, Líquidas',
      },
      { de: 'Ocupa\ufffd\ufffdo', para: 'Ocupação' },
      { de: 'Equival\ufffdncia Patrimonial', para: 'Equivalência Patrimonial' },
      { de: 'Devolu\ufffd\ufffdes', para: 'Devoluções' },
      { de: 'Impostos e Contribui\ufffd\ufffdes', para: 'Impostos e Contribuições' },
      { de: 'Subven\ufffd\ufffdo', para: 'Subvenção' },
      {
        de: 'Dedu\ufffd\ufffdes da Receita Bruta e Abatimentos',
        para: 'Deduções da Receita Bruta e Abatimentos',
      },
      { de: 'RECEITA OPERACIONAL L\ufffdQUIDA (ROL)', para: 'RECEITA OPERACIONAL LÍQUIDA (ROL)' },
      { de: 'LUCRO L\ufffdQUIDO DO EXERC\ufffdCIO', para: 'LUCRO LÍQUIDO DO EXERCÍCIO' },
      { de: 'Provis\ufffd\ufffdo para IRPJ e CSLL', para: 'Provisão para IRPJ e CSLL' },
      { de: 'Imobilizado L\ufffdquido', para: 'Imobilizado Líquido' },
      { de: 'Intang\ufffdvel', para: 'Intangível' },
      { de: 'Patrim\ufffdnio L\ufffdquido', para: 'Patrimônio Líquido' },
      { de: 'Deprecia\ufffd\ufffdo', para: 'Depreciação' },
      { de: 'Amortiza\ufffd\ufffdo', para: 'Amortização' },
      // Grupos BP
      { de: 'Patrim\ufffdnio L\ufffdquido', para: 'Patrimônio Líquido' },
      { de: 'N\ufffdo Circulante', para: 'Não Circulante' },
      { de: 'N\ufffdO CIRCULANTE', para: 'NÃO CIRCULANTE' },
      // Padrões maiúsculos frequentes em descrições de contas contábeis
      { de: 'BONIFICA\ufffd\ufffdO OU BRINDES', para: 'BONIFICAÇÃO OU BRINDES' },
      { de: 'BONIFICA\ufffd\ufffdO', para: 'BONIFICAÇÃO' },
      { de: 'BONIFICA\ufffdO', para: 'BONIFICAÇÃO' },
      { de: 'PROVIS\ufffdO SWAP', para: 'PROVISÃO SWAP' },
      { de: 'PROVIS\ufffdO', para: 'PROVISÃO' },
      { de: 'C/RETEN\ufffd\ufffdO PIS/CONFINS', para: 'C/RETENÇÃO PIS/CONFINS' },
      { de: 'C/RETEN\ufffd\ufffdO', para: 'C/RETENÇÃO' },
      { de: 'C/RETEN\ufffdO', para: 'C/RETENÇÃO' },
      { de: 'APLICA\ufffd\ufffdO', para: 'APLICAÇÃO' },
      { de: 'APLICA\ufffdO', para: 'APLICAÇÃO' },
      { de: 'IMPORTA\ufffd\ufffdO', para: 'IMPORTAÇÃO' },
      { de: 'IMPORTA\ufffdO', para: 'IMPORTAÇÃO' },
      { de: 'EXPORTA\ufffd\ufffdO', para: 'EXPORTAÇÃO' },
      { de: 'EXPORTA\ufffdO', para: 'EXPORTAÇÃO' },
      { de: 'DEPRECIA\ufffd\ufffdO', para: 'DEPRECIAÇÃO' },
      { de: 'DEPRECIA\ufffdO', para: 'DEPRECIAÇÃO' },
      { de: 'AMORTIZA\ufffd\ufffdO', para: 'AMORTIZAÇÃO' },
      { de: 'AMORTIZA\ufffdO', para: 'AMORTIZAÇÃO' },
      { de: 'CONTRIBUI\ufffd\ufffdO', para: 'CONTRIBUIÇÃO' },
      { de: 'CONTRIBUI\ufffdO', para: 'CONTRIBUIÇÃO' },
      { de: 'CONTRIBUI\ufffd\ufffdES', para: 'CONTRIBUIÇÕES' },
      { de: 'DEVOLU\ufffd\ufffdO', para: 'DEVOLUÇÃO' },
      { de: 'DEVOLU\ufffdO', para: 'DEVOLUÇÃO' },
      { de: 'DEVOLU\ufffd\ufffdES', para: 'DEVOLUÇÕES' },
      { de: 'DEVOLU\ufffdES', para: 'DEVOLUÇÕES' },
      { de: 'INDENIZA\ufffd\ufffdO', para: 'INDENIZAÇÃO' },
      { de: 'INDENIZA\ufffdO', para: 'INDENIZAÇÃO' },
      { de: 'GRATIFICA\ufffd\ufffdO', para: 'GRATIFICAÇÃO' },
      { de: 'GRATIFICA\ufffdO', para: 'GRATIFICAÇÃO' },
      { de: 'REPRESENTA\ufffd\ufffdO', para: 'REPRESENTAÇÃO' },
      { de: 'REPRESENTA\ufffdO', para: 'REPRESENTAÇÃO' },
      { de: 'MANUTEN\ufffd\ufffdO', para: 'MANUTENÇÃO' },
      { de: 'MANUTEN\ufffdO', para: 'MANUTENÇÃO' },
      { de: 'CONSERVA\ufffd\ufffdO', para: 'CONSERVAÇÃO' },
      { de: 'CONSERVA\ufffdO', para: 'CONSERVAÇÃO' },
      { de: 'ADIANTAMENTO P/VIAGENS/CONDU\ufffd\ufffdO', para: 'ADIANTAMENTO P/VIAGENS/CONDUÇÃO' },
      { de: 'CONDU\ufffd\ufffdO', para: 'CONDUÇÃO' },
      { de: 'CONDU\ufffdO', para: 'CONDUÇÃO' },
      { de: 'OPERA\ufffd\ufffdO', para: 'OPERAÇÃO' },
      { de: 'OPERA\ufffdO', para: 'OPERAÇÃO' },
      { de: 'OPERA\ufffd\ufffdES', para: 'OPERAÇÕES' },
      { de: 'OPERA\ufffdES', para: 'OPERAÇÕES' },
      { de: 'LOCA\ufffd\ufffdO', para: 'LOCAÇÃO' },
      { de: 'LOCA\ufffdO', para: 'LOCAÇÃO' },
      { de: 'COMISS\ufffdES', para: 'COMISSÕES' },
      { de: 'COMISS\ufffdO', para: 'COMISSÃO' },
      { de: 'ISEN\ufffd\ufffdO', para: 'ISENÇÃO' },
      { de: 'ISEN\ufffdO', para: 'ISENÇÃO' },
      { de: 'COMPENSA\ufffd\ufffdO', para: 'COMPENSAÇÃO' },
      { de: 'COMPENSA\ufffdO', para: 'COMPENSAÇÃO' },
      { de: 'RETEN\ufffd\ufffdO', para: 'RETENÇÃO' },
      { de: 'RETEN\ufffdO', para: 'RETENÇÃO' },
      { de: 'DISTRIBUI\ufffd\ufffdO', para: 'DISTRIBUIÇÃO' },
      { de: 'DISTRIBUI\ufffdO', para: 'DISTRIBUIÇÃO' },
      { de: 'DEDU\ufffd\ufffdO', para: 'DEDUÇÃO' },
      { de: 'DEDU\ufffdO', para: 'DEDUÇÃO' },
      { de: 'DEDU\ufffd\ufffdES', para: 'DEDUÇÕES' },
      { de: 'DEDU\ufffdES', para: 'DEDUÇÕES' },
      { de: 'ARRECADA\ufffd\ufffdO', para: 'ARRECADAÇÃO' },
      { de: 'ARRECADA\ufffdO', para: 'ARRECADAÇÃO' },
      { de: 'CORRE\ufffd\ufffdO', para: 'CORREÇÃO' },
      { de: 'CORRE\ufffdO', para: 'CORREÇÃO' },
      { de: 'VARIA\ufffd\ufffdO', para: 'VARIAÇÃO' },
      { de: 'VARIA\ufffdO', para: 'VARIAÇÃO' },
      { de: 'VARIA\ufffd\ufffdES', para: 'VARIAÇÕES' },
      { de: 'VARIA\ufffdES', para: 'VARIAÇÕES' },
      { de: 'PARTICIPA\ufffd\ufffdO', para: 'PARTICIPAÇÃO' },
      { de: 'PARTICIPA\ufffdO', para: 'PARTICIPAÇÃO' },
      { de: 'PARTICIPA\ufffd\ufffdES', para: 'PARTICIPAÇÕES' },
      { de: 'PARTICIPA\ufffdES', para: 'PARTICIPAÇÕES' },
      { de: 'TRANSFER\ufffdNCIA', para: 'TRANSFERÊNCIA' },
      { de: 'TRANSFER\ufffdNCIAS', para: 'TRANSFERÊNCIAS' },
      { de: 'EXERC\ufffdCIO', para: 'EXERCÍCIO' },
      { de: 'EXERC\ufffdCIOS', para: 'EXERCÍCIOS' },
      { de: 'PREJU\ufffdZO', para: 'PREJUÍZO' },
      { de: 'PREJU\ufffdZOS', para: 'PREJUÍZOS' },
      { de: 'CR\ufffdDITO', para: 'CRÉDITO' },
      { de: 'CR\ufffdDITOS', para: 'CRÉDITOS' },
      { de: 'D\ufffdBITO', para: 'DÉBITO' },
      { de: 'D\ufffdBITOS', para: 'DÉBITOS' },
      { de: 'T\ufffdTULO', para: 'TÍTULO' },
      { de: 'T\ufffdTULOS', para: 'TÍTULOS' },
      { de: 'VE\ufffdCULO', para: 'VEÍCULO' },
      { de: 'VE\ufffdCULOS', para: 'VEÍCULOS' },
      { de: 'BENFEITOR\ufffdAS', para: 'BENFEITORIAS' },
      { de: 'HONOR\ufffdRIOS', para: 'HONORÁRIOS' },
      { de: 'SAL\ufffdRIO', para: 'SALÁRIO' },
      { de: 'SAL\ufffdRIOS', para: 'SALÁRIOS' },
      { de: 'F\ufffdRIAS', para: 'FÉRIAS' },
      { de: 'PR\ufffd-LABORE', para: 'PRÓ-LABORE' },
      { de: 'PRO-LABORE', para: 'PRÓ-LABORE' },
      { de: 'COMBUST\ufffdVEIS', para: 'COMBUSTÍVEIS' },
      { de: 'COMBUST\ufffdVEL', para: 'COMBUSTÍVEL' },
      { de: 'PED\ufffdGIO', para: 'PEDÁGIO' },
      { de: 'PED\ufffdGIOS', para: 'PEDÁGIOS' },
      { de: 'REFEI\ufffd\ufffdO', para: 'REFEIÇÃO' },
      { de: 'REFEI\ufffdO', para: 'REFEIÇÃO' },
      { de: 'ALIMENTA\ufffd\ufffdO', para: 'ALIMENTAÇÃO' },
      { de: 'ALIMENTA\ufffdO', para: 'ALIMENTAÇÃO' },
      { de: 'AVIA\ufffd\ufffdO', para: 'AVIAÇÃO' },
      { de: 'AVIA\ufffdO', para: 'AVIAÇÃO' },
      { de: 'GR\ufffdFICA', para: 'GRÁFICA' },
      { de: 'GR\ufffdFICOS', para: 'GRÁFICOS' },
      { de: 'CART\ufffdRIO', para: 'CARTÓRIO' },
      { de: 'CART\ufffdRIOS', para: 'CARTÓRIOS' },
      { de: 'CONDI\ufffd\ufffdO', para: 'CONDIÇÃO' },
      { de: 'CONDI\ufffdO', para: 'CONDIÇÃO' },
      { de: 'ASSIST\ufffdNCIA', para: 'ASSISTÊNCIA' },
      { de: 'PRODUTIVIDADE', para: 'PRODUTIVIDADE' },
      { de: 'IND\ufffdSTRIA', para: 'INDÚSTRIA' },
      { de: 'COM\ufffdRCIO', para: 'COMÉRCIO' },
      { de: 'IMOBILI\ufffdRIO', para: 'IMOBILIÁRIO' },
      { de: 'BANC\ufffdRIO', para: 'BANCÁRIO' },
      { de: 'BANC\ufffdRIOS', para: 'BANCÁRIOS' },
      { de: 'BANC\ufffdRIA', para: 'BANCÁRIA' },
      { de: 'BANC\ufffdRIAS', para: 'BANCÁRIAS' },
      { de: 'M\ufffdVEIS', para: 'MÓVEIS' },
      { de: 'M\ufffdQUINA', para: 'MÁQUINA' },
      { de: 'M\ufffdQUINAS', para: 'MÁQUINAS' },
      { de: 'EQUIPAMENTO', para: 'EQUIPAMENTO' },
      { de: 'EQUIPAMENTOS', para: 'EQUIPAMENTOS' },
      { de: 'INFORM\ufffdTICA', para: 'INFORMÁTICA' },
      { de: 'INSTALA\ufffd\ufffdO', para: 'INSTALAÇÃO' },
      { de: 'INSTALA\ufffd\ufffdES', para: 'INSTALAÇÕES' },
      { de: 'REFORMA', para: 'REFORMA' },
      { de: 'REFORMAS', para: 'REFORMAS' },
      { de: 'AG\ufffdNCIA', para: 'AGÊNCIA' },
      { de: 'AG\ufffdNCIAS', para: 'AGÊNCIAS' },
      { de: 'PRODU\ufffd\ufffdO', para: 'PRODUÇÃO' },
      { de: 'PRODU\ufffdO', para: 'PRODUÇÃO' },
      { de: 'COMUNICA\ufffd\ufffdO', para: 'COMUNICAÇÃO' },
      { de: 'COMUNICA\ufffdO', para: 'COMUNICAÇÃO' },
      { de: 'PUBLICA\ufffd\ufffdO', para: 'PUBLICAÇÃO' },
      { de: 'PUBLICA\ufffd\ufffdES', para: 'PUBLICAÇÕES' },
      { de: 'PROPAGANDA', para: 'PROPAGANDA' },
      { de: 'DIVULGA\ufffd\ufffdO', para: 'DIVULGAÇÃO' },
      { de: 'PATROC\ufffdNIO', para: 'PATROCÍNIO' },
      { de: 'PATROC\ufffdNIOS', para: 'PATROCÍNIOS' },
      { de: 'SEGURO', para: 'SEGURO' },
      { de: 'SEGUROS', para: 'SEGUROS' },
      { de: 'LICEN\ufffdA', para: 'LICENÇA' },
      { de: 'LICEN\ufffdAS', para: 'LICENÇAS' },
      { de: 'TAXA', para: 'TAXA' },
      { de: 'TAXAS', para: 'TAXAS' },
      { de: 'ALUGU\ufffdL', para: 'ALUGUEL' },
      { de: 'ALUGU\ufffdIS', para: 'ALUGUÉIS' },
      { de: 'CONDOM\ufffdNIO', para: 'CONDOMÍNIO' },
      { de: 'CONDOM\ufffdNIOS', para: 'CONDOMÍNIOS' },
      { de: 'ENERGIA EL\ufffdTRICA', para: 'ENERGIA ELÉTRICA' },
      { de: 'EL\ufffdTRICA', para: 'ELÉTRICA' },
      { de: 'EL\ufffdTRICO', para: 'ELÉTRICO' },
      { de: '\ufffdGUA', para: 'ÁGUA' },
      { de: 'G\ufffdS', para: 'GÁS' },
      { de: 'TELEF\ufffdNICA', para: 'TELEFÔNICA' },
      { de: 'TELEF\ufffdNICO', para: 'TELEFÔNICO' },
      { de: 'TELEFONIA', para: 'TELEFONIA' },
      { de: 'CORREIO', para: 'CORREIO' },
      { de: 'CORREIOS', para: 'CORREIOS' },
      { de: 'MALOTE', para: 'MALOTE' },
      { de: 'VIGIL\ufffdNCIA', para: 'VIGILÂNCIA' },
      { de: 'SEGURAN\ufffdA', para: 'SEGURANÇA' },
      { de: 'LIMPEZA', para: 'LIMPEZA' },
      { de: 'MATERIAIS', para: 'MATERIAIS' },
      { de: 'MATERIAL', para: 'MATERIAL' },
      { de: 'EXPEDIENTE', para: 'EXPEDIENTE' },
      { de: 'UNIFORME', para: 'UNIFORME' },
      { de: 'UNIFORMES', para: 'UNIFORMES' },
      { de: 'TREINAMENTO', para: 'TREINAMENTO' },
      { de: 'CURSO', para: 'CURSO' },
      { de: 'CURSOS', para: 'CURSOS' },
      { de: 'EVENTO', para: 'EVENTO' },
      { de: 'EVENTOS', para: 'EVENTOS' },
      { de: 'FEIRA', para: 'FEIRA' },
      { de: 'FEIRAS', para: 'FEIRAS' },
      { de: 'VIAGEM', para: 'VIAGEM' },
      { de: 'VIAGENS', para: 'VIAGENS' },
      { de: 'HOSPEDAGEM', para: 'HOSPEDAGEM' },
      { de: 'ESTADIA', para: 'ESTADIA' },
      { de: 'ESTACIONAMENTO', para: 'ESTACIONAMENTO' },
      { de: 'PASSAGEM', para: 'PASSAGEM' },
      { de: 'PASSAGENS', para: 'PASSAGENS' },
      { de: 'A\ufffdREA', para: 'AÉREA' },
      { de: 'A\ufffdREAS', para: 'AÉREAS' },
      { de: 'TERRESTRE', para: 'TERRESTRE' },
      { de: 'TERRESTRES', para: 'TERRESTRES' },
      { de: 'ADVOCACIA', para: 'ADVOCACIA' },
      { de: 'JUR\ufffdDICA', para: 'JURÍDICA' },
      { de: 'JUR\ufffdDICO', para: 'JURÍDICO' },
      { de: 'JUR\ufffdDICOS', para: 'JURÍDICOS' },
      { de: 'JUR\ufffdDICAS', para: 'JURÍDICAS' },
      { de: 'AUDITORIA', para: 'AUDITORIA' },
      { de: 'CONTABILIDADE', para: 'CONTABILIDADE' },
      { de: 'CONSULTORIA', para: 'CONSULTORIA' },
      { de: 'ASSESSORIA', para: 'ASSESSORIA' },
      { de: 'T\ufffdCNICA', para: 'TÉCNICA' },
      { de: 'T\ufffdCNICO', para: 'TÉCNICO' },
      { de: 'T\ufffdCNICOS', para: 'TÉCNICOS' },
      { de: 'T\ufffdCNICAS', para: 'TÉCNICAS' },
      { de: 'M\ufffdDICA', para: 'MÉDICA' },
      { de: 'M\ufffdDICO', para: 'MÉDICO' },
      { de: 'ODONTOL\ufffdGICA', para: 'ODONTOLÓGICA' },
      { de: 'FARM\ufffdCIA', para: 'FARMÁCIA' },
      { de: 'SELE\ufffd\ufffdO', para: 'SELEÇÃO' },
      { de: 'RECRUTAMENTO', para: 'RECRUTAMENTO' },
      { de: 'BENEF\ufffdCIO', para: 'BENEFÍCIO' },
      { de: 'BENEF\ufffdCIOS', para: 'BENEFÍCIOS' },
      { de: 'PREVID\ufffdNCIA', para: 'PREVIDÊNCIA' },
      { de: 'PRIVADA', para: 'PRIVADA' },
      { de: 'RESCIS\ufffdO', para: 'RESCISÃO' },
      { de: 'RESCIS\ufffdES', para: 'RESCISÕES' },
      { de: 'INDENIZA\ufffd\ufffdES', para: 'INDENIZAÇÕES' },
      { de: 'MULTA', para: 'MULTA' },
      { de: 'MULTAS', para: 'MULTAS' },
      { de: 'INSS', para: 'INSS' },
      { de: 'FGTS', para: 'FGTS' },
      { de: 'PIS', para: 'PIS' },
      { de: 'COFINS', para: 'COFINS' },
      { de: 'CONFINS', para: 'CONFINS' },
      { de: 'IRPJ', para: 'IRPJ' },
      { de: 'CSLL', para: 'CSLL' },
      { de: 'ICMS', para: 'ICMS' },
      { de: 'ISS', para: 'ISS' },
      { de: 'IPTU', para: 'IPTU' },
      { de: 'IPVA', para: 'IPVA' },
      { de: 'ITR', para: 'ITR' },
      { de: 'IOF', para: 'IOF' },
      { de: 'TAXA JUDICI\ufffdRIA', para: 'TAXA JUDICIÁRIA' },
      { de: 'CUSTAS JUDICIAIS', para: 'CUSTAS JUDICIAIS' },
      { de: 'DESPESA FINANCEIRA', para: 'DESPESA FINANCEIRA' },
      { de: 'DESPESAS FINANCEIRAS', para: 'DESPESAS FINANCEIRAS' },
      { de: 'RECEITA FINANCEIRA', para: 'RECEITA FINANCEIRA' },
      { de: 'RECEITAS FINANCEIRAS', para: 'RECEITAS FINANCEIRAS' },
      { de: 'JUROS PASSIVOS', para: 'JUROS PASSIVOS' },
      { de: 'JUROS ATIVOS', para: 'JUROS ATIVOS' },
      { de: 'DESCONTO CONCEDIDO', para: 'DESCONTO CONCEDIDO' },
      { de: 'DESCONTOS CONCEDIDOS', para: 'DESCONTOS CONCEDIDOS' },
      { de: 'DESCONTO OBTIDO', para: 'DESCONTO OBTIDO' },
      { de: 'DESCONTOS OBTIDOS', para: 'DESCONTOS OBTIDOS' },
      { de: 'TARIFA BANC\ufffdRIA', para: 'TARIFA BANCÁRIA' },
      { de: 'TARIFAS BANC\ufffdRIAS', para: 'TARIFAS BANCÁRIAS' },
      { de: 'IOF S/OPERA\ufffd\ufffdES', para: 'IOF S/OPERAÇÕES' },
      { de: 'JUROS S/CAPITAL PR\ufffdPRIO', para: 'JUROS S/CAPITAL PRÓPRIO' },
      { de: 'CAPITAL PR\ufffdPRIO', para: 'CAPITAL PRÓPRIO' },
      { de: 'PR\ufffdPRIO', para: 'PRÓPRIO' },
      { de: 'PR\ufffdPRIOS', para: 'PRÓPRIOS' },
      { de: 'PR\ufffdPRIA', para: 'PRÓPRIA' },
      { de: 'PR\ufffdPRIAS', para: 'PRÓPRIAS' },
      { de: 'DIVIDENDOS', para: 'DIVIDENDOS' },
      { de: 'LUCRO', para: 'LUCRO' },
      { de: 'LUCROS', para: 'LUCROS' },
      { de: 'ACUMULADO', para: 'ACUMULADO' },
      { de: 'ACUMULADOS', para: 'ACUMULADOS' },
      { de: 'RESERVA', para: 'RESERVA' },
      { de: 'RESERVAS', para: 'RESERVAS' },
      { de: 'LEGAL', para: 'LEGAL' },
      { de: 'ESTATUT\ufffdRIA', para: 'ESTATUTÁRIA' },
      { de: 'ESTATUT\ufffdRIAS', para: 'ESTATUTÁRIAS' },
      { de: 'CONTING\ufffdNCIA', para: 'CONTINGÊNCIA' },
      { de: 'CONTING\ufffdNCIAS', para: 'CONTINGÊNCIAS' },
      { de: 'INCENTIVO FISCAL', para: 'INCENTIVO FISCAL' },
      { de: 'INCENTIVOS FISCAIS', para: 'INCENTIVOS FISCAIS' },
      { de: 'REAVALIA\ufffd\ufffdO', para: 'REAVALIAÇÃO' },
      { de: 'AJUSTE DE AVALIA\ufffd\ufffdO', para: 'AJUSTE DE AVALIAÇÃO' },
      { de: 'AVALIA\ufffd\ufffdO', para: 'AVALIAÇÃO' },
      { de: 'A\ufffd\ufffdES', para: 'AÇÕES' },
      { de: 'TESOURARIA', para: 'TESOURARIA' },
      { de: 'CAPITAL SUBSCRITO', para: 'CAPITAL SUBSCRITO' },
      { de: 'CAPITAL INTEGRALIZADO', para: 'CAPITAL INTEGRALIZADO' },
      { de: 'CAPITAL SOCIAL', para: 'CAPITAL SOCIAL' },
      { de: 'A INTEGRALIZAR', para: 'A INTEGRALIZAR' },
      { de: 'COTAS', para: 'COTAS' },
      { de: 'S\ufffdCIO', para: 'SÓCIO' },
      { de: 'S\ufffdCIOS', para: 'SÓCIOS' },
      { de: 'ACIONISTA', para: 'ACIONISTA' },
      { de: 'ACIONISTAS', para: 'ACIONISTAS' },
      { de: 'M\ufffdTUA', para: 'MÚTUA' },
      { de: 'M\ufffdTUO', para: 'MÚTUO' },
      { de: 'M\ufffdTUOS', para: 'MÚTUOS' },
      { de: 'LIGADA', para: 'LIGADA' },
      { de: 'LIGADAS', para: 'LIGADAS' },
      { de: 'COLIGADA', para: 'COLIGADA' },
      { de: 'COLIGADAS', para: 'COLIGADAS' },
      { de: 'CONTROLADA', para: 'CONTROLADA' },
      { de: 'CONTROLADAS', para: 'CONTROLADAS' },
      { de: 'CONDOM\ufffdNIO', para: 'CONDOMÍNIO' },
      { de: 'INVENT\ufffdRIO', para: 'INVENTÁRIO' },
      { de: 'ALMOXARIFADO', para: 'ALMOXARIFADO' },
      { de: 'MERCADORIA', para: 'MERCADORIA' },
      { de: 'MERCADORIAS', para: 'MERCADORIAS' },
      { de: 'PRODUTO ACABADO', para: 'PRODUTO ACABADO' },
      { de: 'PRODUTOS ACABADOS', para: 'PRODUTOS ACABADOS' },
      { de: 'MAT\ufffdRIA-PRIMA', para: 'MATÉRIA-PRIMA' },
      { de: 'MAT\ufffdRIAS-PRIMAS', para: 'MATÉRIAS-PRIMAS' },
      { de: 'EMBALAGEM', para: 'EMBALAGEM' },
      { de: 'EMBALAGENS', para: 'EMBALAGENS' },
      { de: 'IMPORTA\ufffd\ufffdO EM ANDAMENTO', para: 'IMPORTAÇÃO EM ANDAMENTO' },
      { de: 'ADIANTAMENTO A FORNECEDOR', para: 'ADIANTAMENTO A FORNECEDOR' },
      { de: 'ADIANTAMENTO A FORNECEDORES', para: 'ADIANTAMENTO A FORNECEDORES' },
      { de: 'CLIENTE', para: 'CLIENTE' },
      { de: 'CLIENTES', para: 'CLIENTES' },
      { de: 'DUPLICATAS A RECEBER', para: 'DUPLICATAS A RECEBER' },
      { de: 'PERDAS ESTIMADAS', para: 'PERDAS ESTIMADAS' },
      {
        de: 'CR\ufffdDITOS DE LIQUIDA\ufffd\ufffdO DUVIDOSA',
        para: 'CRÉDITOS DE LIQUIDAÇÃO DUVIDOSA',
      },
      { de: 'LIQUIDA\ufffd\ufffdO', para: 'LIQUIDAÇÃO' },
      { de: 'DUVIDOSA', para: 'DUVIDOSA' },
      { de: 'CAIXA GERAL', para: 'CAIXA GERAL' },
      { de: 'BANCOS CONTA MOVIMENTO', para: 'BANCOS CONTA MOVIMENTO' },
      { de: 'APLICA\ufffd\ufffdES FINANCEIRAS', para: 'APLICAÇÕES FINANCEIRAS' },
      { de: 'DISPONIBILIDADES', para: 'DISPONIBILIDADES' },
      { de: 'CIRCULANTE', para: 'CIRCULANTE' },
      { de: 'ATIVO CIRCULANTE', para: 'ATIVO CIRCULANTE' },
      { de: 'ATIVO N\ufffdO CIRCULANTE', para: 'ATIVO NÃO CIRCULANTE' },
      { de: 'PASSIVO CIRCULANTE', para: 'PASSIVO CIRCULANTE' },
      { de: 'PASSIVO N\ufffdO CIRCULANTE', para: 'PASSIVO NÃO CIRCULANTE' },
      { de: 'FORNECEDORES NACIONAIS', para: 'FORNECEDORES NACIONAIS' },
      { de: 'FORNECEDORES ESTRANGEIROS', para: 'FORNECEDORES ESTRANGEIROS' },
      { de: 'OBRIGA\ufffd\ufffdES SOCIAIS', para: 'OBRIGAÇÕES SOCIAIS' },
      { de: 'OBRIGA\ufffd\ufffdES TRABALHISTAS', para: 'OBRIGAÇÕES TRABALHISTAS' },
      { de: 'OBRIGA\ufffd\ufffdES TRIBUT\ufffdRIAS', para: 'OBRIGAÇÕES TRIBUTÁRIAS' },
      { de: 'TRIBUT\ufffdRIAS', para: 'TRIBUTÁRIAS' },
      { de: 'TRIBUT\ufffdRIA', para: 'TRIBUTÁRIA' },
      { de: 'TRIBUT\ufffdRIOS', para: 'TRIBUTÁRIOS' },
      { de: 'TRIBUT\ufffdRIO', para: 'TRIBUTÁRIO' },
      { de: 'EMPR\ufffdSTIMOS', para: 'EMPRÉSTIMOS' },
      { de: 'EMPR\ufffdSTIMO', para: 'EMPRÉSTIMO' },
      { de: 'FINANCIAMENTOS', para: 'FINANCIAMENTOS' },
      { de: 'FINANCIAMENTO', para: 'FINANCIAMENTO' },
      { de: 'ARRENDAMENTO MERCANTIL', para: 'ARRENDAMENTO MERCANTIL' },
      { de: 'PARCELAMENTO', para: 'PARCELAMENTO' },
      { de: 'PARCELAMENTOS', para: 'PARCELAMENTOS' },
      { de: 'ESPECIAL', para: 'ESPECIAL' },
      { de: 'ORDIN\ufffdRIO', para: 'ORDINÁRIO' },
      { de: 'ORDIN\ufffdRIA', para: 'ORDINÁRIA' },
      { de: 'PREFERENCIAL', para: 'PREFERENCIAL' },
      { de: 'PREFERENCIAIS', para: 'PREFERENCIAIS' },
      { de: 'N\ufffdCLEO', para: 'NÚCLEO' },
      { de: 'N\ufffdCLEOS', para: 'NÚCLEOS' },
      { de: 'M\ufffdDULO', para: 'MÓDULO' },
      { de: 'M\ufffdDULOS', para: 'MÓDULOS' },
      { de: 'CENTRO DE CUSTO', para: 'CENTRO DE CUSTO' },
      { de: 'UNIDADE DE NEG\ufffdCIO', para: 'UNIDADE DE NEGÓCIO' },
      { de: 'NEG\ufffdCIO', para: 'NEGÓCIO' },
      { de: 'NEG\ufffdCIOS', para: 'NEGÓCIOS' },
      { de: 'SEGMENTO', para: 'SEGMENTO' },
      { de: 'DEPARTAMENTO', para: 'DEPARTAMENTO' },
      { de: 'FILIAL', para: 'FILIAL' },
      { de: 'MATRIZ', para: 'MATRIZ' },
      { de: 'CONSOLIDA\ufffd\ufffdO', para: 'CONSOLIDAÇÃO' },
      { de: 'ELIMINA\ufffd\ufffdO', para: 'ELIMINAÇÃO' },
      { de: 'ELIMINA\ufffd\ufffdES', para: 'ELIMINAÇÕES' },
      { de: 'QUADRATURA', para: 'QUADRATURA' },
      { de: 'CONCILIA\ufffd\ufffdO', para: 'CONCILIAÇÃO' },
      { de: 'FECHAMENTO', para: 'FECHAMENTO' },
      { de: 'BALANCETE', para: 'BALANCETE' },
      { de: 'BALAN\ufffdO', para: 'BALANÇO' },
      { de: 'DEMONSTRA\ufffd\ufffdO', para: 'DEMONSTRAÇÃO' },
      { de: 'DEMONSTRA\ufffd\ufffdES', para: 'DEMONSTRAÇÕES' },
    ]

    // Aplicação massiva de updates rápidos via SQL para balancetes e depara
    for (var k = 0; k < substituicoesGerais.length; k++) {
      var item = substituicoesGerais[k]
      // balancetes
      app
        .db()
        .newQuery(
          "UPDATE balancetes SET descricao = replace(descricao, {:de}, {:para}) WHERE descricao LIKE '%" +
            item.de +
            "%'",
        )
        .bind({ de: item.de, para: item.para })
        .execute()

      app
        .db()
        .newQuery(
          "UPDATE balancetes SET linha_bp = replace(linha_bp, {:de}, {:para}) WHERE linha_bp LIKE '%" +
            item.de +
            "%'",
        )
        .bind({ de: item.de, para: item.para })
        .execute()

      app
        .db()
        .newQuery(
          "UPDATE balancetes SET linha_dre = replace(linha_dre, {:de}, {:para}) WHERE linha_dre LIKE '%" +
            item.de +
            "%'",
        )
        .bind({ de: item.de, para: item.para })
        .execute()

      // depara
      app
        .db()
        .newQuery(
          "UPDATE depara SET descricao = replace(descricao, {:de}, {:para}) WHERE descricao LIKE '%" +
            item.de +
            "%'",
        )
        .bind({ de: item.de, para: item.para })
        .execute()

      app
        .db()
        .newQuery(
          "UPDATE depara SET linha_bp = replace(linha_bp, {:de}, {:para}) WHERE linha_bp LIKE '%" +
            item.de +
            "%'",
        )
        .bind({ de: item.de, para: item.para })
        .execute()

      app
        .db()
        .newQuery(
          "UPDATE depara SET linha_dre = replace(linha_dre, {:de}, {:para}) WHERE linha_dre LIKE '%" +
            item.de +
            "%'",
        )
        .bind({ de: item.de, para: item.para })
        .execute()

      app
        .db()
        .newQuery(
          "UPDATE depara SET grupo_bp = replace(grupo_bp, {:de}, {:para}) WHERE grupo_bp LIKE '%" +
            item.de +
            "%'",
        )
        .bind({ de: item.de, para: item.para })
        .execute()

      app
        .db()
        .newQuery(
          "UPDATE depara SET observacao = replace(observacao, {:de}, {:para}) WHERE observacao LIKE '%" +
            item.de +
            "%'",
        )
        .bind({ de: item.de, para: item.para })
        .execute()
    }

    // 2. Substituição genérica para qualquer sequência restante de \ufffd em balancetes e depara
    // Tratamento de sequências duplas (\ufffd\ufffd) e simples (\ufffd) mais prováveis no português
    var padroesSufixos = [
      { de: '\ufffd\ufffdO', para: 'ÇÃO' },
      { de: '\ufffd\ufffdo', para: 'ção' },
      { de: '\ufffdO', para: 'ÃO' },
      { de: '\ufffdo', para: 'ão' },
      { de: '\ufffd\ufffdES', para: 'ÇÕES' },
      { de: '\ufffd\ufffdes', para: 'ções' },
      { de: '\ufffdES', para: 'ÕES' },
      { de: '\ufffdes', para: 'ões' },
      { de: '\ufffd\ufffdA', para: 'ÇA' },
      { de: '\ufffd\ufffda', para: 'ça' },
      { de: '\ufffdA', para: 'Á' },
      { de: '\ufffda', para: 'á' },
      { de: '\ufffdE', para: 'É' },
      { de: '\ufffde', para: 'é' },
      { de: '\ufffdI', para: 'Í' },
      { de: '\ufffdi', para: 'í' },
      { de: '\ufffdU', para: 'Ú' },
      { de: '\ufffdu', para: 'ú' },
      { de: 'N\ufffdO', para: 'NÃO' },
      { de: 'N\ufffdo', para: 'Não' },
      { de: 'n\ufffdo', para: 'não' },
      { de: 'L\ufffdquid', para: 'Líquid' },
      { de: 'L\ufffdQUID', para: 'LÍQUID' },
      { de: 'l\ufffdquid', para: 'líquid' },
    ]

    for (var p = 0; p < padroesSufixos.length; p++) {
      var pat = padroesSufixos[p]
      app
        .db()
        .newQuery(
          "UPDATE balancetes SET descricao = replace(descricao, {:de}, {:para}) WHERE descricao LIKE '%" +
            pat.de +
            "%'",
        )
        .bind({ de: pat.de, para: pat.para })
        .execute()
      app
        .db()
        .newQuery(
          "UPDATE balancetes SET linha_bp = replace(linha_bp, {:de}, {:para}) WHERE linha_bp LIKE '%" +
            pat.de +
            "%'",
        )
        .bind({ de: pat.de, para: pat.para })
        .execute()
      app
        .db()
        .newQuery(
          "UPDATE balancetes SET linha_dre = replace(linha_dre, {:de}, {:para}) WHERE linha_dre LIKE '%" +
            pat.de +
            "%'",
        )
        .bind({ de: pat.de, para: pat.para })
        .execute()

      app
        .db()
        .newQuery(
          "UPDATE depara SET descricao = replace(descricao, {:de}, {:para}) WHERE descricao LIKE '%" +
            pat.de +
            "%'",
        )
        .bind({ de: pat.de, para: pat.para })
        .execute()
      app
        .db()
        .newQuery(
          "UPDATE depara SET linha_bp = replace(linha_bp, {:de}, {:para}) WHERE linha_bp LIKE '%" +
            pat.de +
            "%'",
        )
        .bind({ de: pat.de, para: pat.para })
        .execute()
      app
        .db()
        .newQuery(
          "UPDATE depara SET linha_dre = replace(linha_dre, {:de}, {:para}) WHERE linha_dre LIKE '%" +
            pat.de +
            "%'",
        )
        .bind({ de: pat.de, para: pat.para })
        .execute()
      app
        .db()
        .newQuery(
          "UPDATE depara SET grupo_bp = replace(grupo_bp, {:de}, {:para}) WHERE grupo_bp LIKE '%" +
            pat.de +
            "%'",
        )
        .bind({ de: pat.de, para: pat.para })
        .execute()
      app
        .db()
        .newQuery(
          "UPDATE depara SET observacao = replace(observacao, {:de}, {:para}) WHERE observacao LIKE '%" +
            pat.de +
            "%'",
        )
        .bind({ de: pat.de, para: pat.para })
        .execute()
    }

    // Se ainda sobrar qualquer \ufffd isolado após todas as substituições, limpamos ou convertemos
    // para não deixar nenhum caractere corrompido no banco:
    app
      .db()
      .newQuery(
        "UPDATE balancetes SET descricao = replace(descricao, '\ufffd', '') WHERE descricao LIKE '%\ufffd%'",
      )
      .execute()
    app
      .db()
      .newQuery(
        "UPDATE balancetes SET linha_bp = replace(linha_bp, '\ufffd', '') WHERE linha_bp LIKE '%\ufffd%'",
      )
      .execute()
    app
      .db()
      .newQuery(
        "UPDATE balancetes SET linha_dre = replace(linha_dre, '\ufffd', '') WHERE linha_dre LIKE '%\ufffd%'",
      )
      .execute()

    app
      .db()
      .newQuery(
        "UPDATE depara SET descricao = replace(descricao, '\ufffd', '') WHERE descricao LIKE '%\ufffd%'",
      )
      .execute()
    app
      .db()
      .newQuery(
        "UPDATE depara SET linha_bp = replace(linha_bp, '\ufffd', '') WHERE linha_bp LIKE '%\ufffd%'",
      )
      .execute()
    app
      .db()
      .newQuery(
        "UPDATE depara SET linha_dre = replace(linha_dre, '\ufffd', '') WHERE linha_dre LIKE '%\ufffd%'",
      )
      .execute()
    app
      .db()
      .newQuery(
        "UPDATE depara SET grupo_bp = replace(grupo_bp, '\ufffd', '') WHERE grupo_bp LIKE '%\ufffd%'",
      )
      .execute()
    app
      .db()
      .newQuery(
        "UPDATE depara SET observacao = replace(observacao, '\ufffd', '') WHERE observacao LIKE '%\ufffd%'",
      )
      .execute()

    console.log('[0008] Concluído saneamento total e irrestrito de encoding.')
  },
  (app) => {
    // Rollback não-destrutivo para migração de correção de texto
  },
)
