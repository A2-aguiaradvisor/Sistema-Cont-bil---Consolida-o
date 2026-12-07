// 0007 — Correção de encoding (mojibake / caracteres quebrados) nas coleções depara e balancetes
//
// Na migração 0005, o arquivo CSV baixado continha textos em Latin-1 / Windows-1252 que sofreram
// substituição por caractere de reposição Unicode U+FFFD ('') durante a leitura de bytes,
// afetando campos textuais como descricao, linha_bp, linha_dre, grupo_bp e observacao.
//
// Esta migração repara esses textos de forma idempotente e segura:
// 1. Aplica um dicionário canônico contábil das linhas de BP, DRE e grupos do Modelo ABC.
// 2. Aplica regras sistemáticas para termos comuns do plano de contas brasileiro
//    (ex.: 'BONIFICAO' -> 'BONIFICAÇÃO', 'Lquida' -> 'Líquida', 'PROVISO' -> 'PROVISÃO').
// 3. Executa em depara e balancetes de forma otimizada via SQL com named parameters ou UPDATEs direcionados.
// 4. Garante idempotência: se nenhum registro tiver '', nada é alterado.

function repararTexto(str) {
  if (!str) return str
  var s = String(str)
  if (s.indexOf('\ufffd') === -1) return s

  // 1. Mapeamento exato de linhas BP / DRE / Grupos canônicos
  var mapaExato = {
    'Receita L\ufffdquida': 'Receita Líquida',
    'Outras Despesas e Receitas L\ufffdquidas': 'Outras Despesas e Receitas Líquidas',
    'Outras Despesas Operacionais, L\ufffdquida': 'Outras Despesas Operacionais, Líquida',
    'Outras Despesas Operacionais, L\ufffdquidas': 'Outras Despesas Operacionais, Líquidas',
    'Ocupa\ufffd\ufffdo': 'Ocupação',
    'Equival\ufffdncia Patrimonial': 'Equivalência Patrimonial',
    'Devolu\ufffd\ufffdes': 'Devoluções',
    'Impostos e Contribui\ufffd\ufffdes': 'Impostos e Contribuições',
    'Subven\ufffd\ufffdo': 'Subvenção',
    'SUBVEN\ufffd\ufffdO': 'SUBVENÇÃO',
    'VARIA\ufffd\ufffdO CAMBIAL ATIVA': 'VARIAÇÃO CAMBIAL ATIVA',
    'VARIA\ufffd\ufffdO CAMBIAL PASSIVA': 'VARIAÇÃO CAMBIAL PASSIVA',
    'PROVIS\ufffdO SWAP': 'PROVISÃO SWAP',
    'Imobilizado L\ufffdquido': 'Imobilizado Líquido',
    'Intang\ufffdvel': 'Intangível',
    'Patrim\ufffdnio L\ufffdquido': 'Patrimônio Líquido',
    'Dedu\ufffd\ufffdes da Receita Bruta e Abatimentos': 'Deduções da Receita Bruta e Abatimentos',
    'RECEITA OPERACIONAL L\ufffdQUIDA (ROL)': 'RECEITA OPERACIONAL LÍQUIDA (ROL)',
    'LUCRO L\ufffdQUIDO DO EXERC\ufffdCIO': 'LUCRO LÍQUIDO DO EXERCÍCIO',
    'Provis\ufffd\ufffdo para IRPJ e CSLL': 'Provisão para IRPJ e CSLL',
    'Provis\ufffd\ufffdo': 'Provisão',
    'PROVIS\ufffd\ufffdO': 'PROVISÃO',
  }

  if (mapaExato[s]) return mapaExato[s]

  // 2. Substituições contextuais mais frequentes em contabilidade brasileira
  // Maiúsculas:
  s = s.replace(/BONIFICA\ufffd\ufffdO/g, 'BONIFICAÇÃO')
  s = s.replace(/BONIFICA\ufffdO/g, 'BONIFICAÇÃO')
  s = s.replace(/C\/RETEN\ufffd\ufffdO/g, 'C/RETENÇÃO')
  s = s.replace(/C\/RETEN\ufffdO/g, 'C/RETENÇÃO')
  s = s.replace(/RETEN\ufffd\ufffdO/g, 'RETENÇÃO')
  s = s.replace(/RETEN\ufffdO/g, 'RETENÇÃO')
  s = s.replace(/PROVIS\ufffd\ufffdO/g, 'PROVISÃO')
  s = s.replace(/PROVIS\ufffdO/g, 'PROVISÃO')
  s = s.replace(/SUBVEN\ufffd\ufffdO/g, 'SUBVENÇÃO')
  s = s.replace(/SUBVEN\ufffdO/g, 'SUBVENÇÃO')
  s = s.replace(/VARIA\ufffd\ufffdO/g, 'VARIAÇÃO')
  s = s.replace(/VARIA\ufffdO/g, 'VARIAÇÃO')
  s = s.replace(/N\ufffdO/g, 'NÃO')
  s = s.replace(/SERVI\ufffdOS/g, 'SERVIÇOS')
  s = s.replace(/SERVI\ufffdO/g, 'SERVIÇO')
  s = s.replace(/OPERA\ufffd\ufffdES/g, 'OPERAÇÕES')
  s = s.replace(/OPERA\ufffd\ufffdO/g, 'OPERAÇÃO')
  s = s.replace(/DEPRECIA\ufffd\ufffdO/g, 'DEPRECIAÇÃO')
  s = s.replace(/AMORTIZA\ufffd\ufffdO/g, 'AMORTIZAÇÃO')
  s = s.replace(/APLICA\ufffd\ufffdO/g, 'APLICAÇÃO')
  s = s.replace(/APLICA\ufffd\ufffdES/g, 'APLICAÇÕES')
  s = s.replace(/CONCILIA\ufffd\ufffdO/g, 'CONCILIAÇÃO')
  s = s.replace(/INTEGRALIZA\ufffd\ufffdO/g, 'INTEGRALIZAÇÃO')
  s = s.replace(/PARTICIPA\ufffd\ufffdO/g, 'PARTICIPAÇÃO')
  s = s.replace(/PARTICIPA\ufffd\ufffdES/g, 'PARTICIPAÇÕES')
  s = s.replace(/EXPORTA\ufffd\ufffdO/g, 'EXPORTAÇÃO')
  s = s.replace(/IMPORTA\ufffd\ufffdO/g, 'IMPORTAÇÃO')
  s = s.replace(/COMPENSA\ufffd\ufffdO/g, 'COMPENSAÇÃO')
  s = s.replace(/TRIBUTA\ufffd\ufffdO/g, 'TRIBUTAÇÃO')
  s = s.replace(/DISTRIBUI\ufffd\ufffdO/g, 'DISTRIBUIÇÃO')
  s = s.replace(/RESTITUI\ufffd\ufffdO/g, 'RESTITUIÇÃO')
  s = s.replace(/CORRE\ufffd\ufffdO/g, 'CORREÇÃO')
  s = s.replace(/ATUALIZA\ufffd\ufffdO/g, 'ATUALIZAÇÃO')
  s = s.replace(/MANUTEN\ufffd\ufffdO/g, 'MANUTENÇÃO')
  s = s.replace(/CONTRIBUI\ufffd\ufffdO/g, 'CONTRIBUIÇÃO')
  s = s.replace(/CONTRIBUI\ufffd\ufffdES/g, 'CONTRIBUIÇÕES')
  s = s.replace(/OBRIGA\ufffd\ufffdES/g, 'OBRIGAÇÕES')
  s = s.replace(/AQUISI\ufffd\ufffdO/g, 'AQUISIÇÃO')
  s = s.replace(/LOCA\ufffd\ufffdO/g, 'LOCAÇÃO')
  s = s.replace(/COMISS\ufffdES/g, 'COMISSÕES')
  s = s.replace(/COMISS\ufffdO/g, 'COMISSÃO')
  s = s.replace(/RESCIS\ufffdES/g, 'RESCISÕES')
  s = s.replace(/RESCIS\ufffdO/g, 'RESCISÃO')
  s = s.replace(/L\ufffdQUIDA/g, 'LÍQUIDA')
  s = s.replace(/L\ufffdQUIDO/g, 'LÍQUIDO')
  s = s.replace(/L\ufffdQUIDOS/g, 'LÍQUIDOS')
  s = s.replace(/L\ufffdQUIDAS/g, 'LÍQUIDAS')
  s = s.replace(/CR\ufffdDITO/g, 'CRÉDITO')
  s = s.replace(/CR\ufffdDITOS/g, 'CRÉDITOS')
  s = s.replace(/D\ufffdBITO/g, 'DÉBITO')
  s = s.replace(/D\ufffdBITOS/g, 'DÉBITOS')
  s = s.replace(/EXERC\ufffdCIO/g, 'EXERCÍCIO')
  s = s.replace(/M\ufffdTUO/g, 'MÚTUO')
  s = s.replace(/M\ufffdTUOS/g, 'MÚTUOS')
  s = s.replace(/SAL\ufffdRIO/g, 'SALÁRIO')
  s = s.replace(/SAL\ufffdRIOS/g, 'SALÁRIOS')
  s = s.replace(/HONOR\ufffdRIOS/g, 'HONORÁRIOS')
  s = s.replace(/F\ufffdRIAS/g, 'FÉRIAS')
  s = s.replace(/PR\ufffdMIO/g, 'PRÊMIO')
  s = s.replace(/PR\ufffdMIOS/g, 'PRÊMIOS')
  s = s.replace(/INSS\/FGTS\s+A\s+RECOLHER/g, 'INSS/FGTS A RECOLHER')

  // Minúsculas / Title Case:
  s = s.replace(/L\ufffdquida/g, 'Líquida')
  s = s.replace(/l\ufffdquida/g, 'líquida')
  s = s.replace(/L\ufffdquido/g, 'Líquido')
  s = s.replace(/l\ufffdquido/g, 'líquido')
  s = s.replace(/L\ufffdquidos/g, 'Líquidos')
  s = s.replace(/l\ufffdquidos/g, 'líquidos')
  s = s.replace(/L\ufffdquidas/g, 'Líquidas')
  s = s.replace(/l\ufffdquidas/g, 'líquidas')
  s = s.replace(/Ocupa\ufffd\ufffdo/g, 'Ocupação')
  s = s.replace(/ocupa\ufffd\ufffdo/g, 'ocupação')
  s = s.replace(/Ocupa\ufffdO/g, 'Ocupação')
  s = s.replace(/Ocupa\ufffdo/g, 'Ocupação')
  s = s.replace(/Devolu\ufffd\ufffdes/g, 'Devoluções')
  s = s.replace(/devolu\ufffd\ufffdes/g, 'devoluções')
  s = s.replace(/Devolu\ufffdes/g, 'Devoluções')
  s = s.replace(/Equival\ufffdncia/g, 'Equivalência')
  s = s.replace(/equival\ufffdncia/g, 'equivalência')
  s = s.replace(/Subven\ufffd\ufffdo/g, 'Subvenção')
  s = s.replace(/subven\ufffd\ufffdo/g, 'subvenção')
  s = s.replace(/Varia\ufffd\ufffdo/g, 'Variação')
  s = s.replace(/varia\ufffd\ufffdo/g, 'variação')
  s = s.replace(/Varia\ufffd\ufffdes/g, 'Variações')
  s = s.replace(/varia\ufffd\ufffdes/g, 'variações')
  s = s.replace(/Provis\ufffd\ufffdo/g, 'Provisão')
  s = s.replace(/provis\ufffd\ufffdo/g, 'provisão')
  s = s.replace(/Provis\ufffd\ufffdes/g, 'Provisões')
  s = s.replace(/provis\ufffd\ufffdes/g, 'provisões')
  s = s.replace(/Provis\ufffdo/g, 'Provisão')
  s = s.replace(/Provis\ufffdes/g, 'Provisões')
  s = s.replace(/Dedu\ufffd\ufffdes/g, 'Deduções')
  s = s.replace(/dedu\ufffd\ufffdes/g, 'deduções')
  s = s.replace(/Contribui\ufffd\ufffdo/g, 'Contribuição')
  s = s.replace(/contribui\ufffd\ufffdo/g, 'contribuição')
  s = s.replace(/Contribui\ufffd\ufffdes/g, 'Contribuições')
  s = s.replace(/contribui\ufffd\ufffdes/g, 'contribuições')
  s = s.replace(/Tributa\ufffd\ufffdo/g, 'Tributação')
  s = s.replace(/tributa\ufffd\ufffdo/g, 'tributação')
  s = s.replace(/Obriga\ufffd\ufffdes/g, 'Obrigações')
  s = s.replace(/obriga\ufffd\ufffdes/g, 'obrigações')
  s = s.replace(/Participa\ufffd\ufffdo/g, 'Participação')
  s = s.replace(/participa\ufffd\ufffdo/g, 'participação')
  s = s.replace(/Participa\ufffd\ufffdes/g, 'Participações')
  s = s.replace(/participa\ufffd\ufffdes/g, 'participações')
  s = s.replace(/Opera\ufffd\ufffdo/g, 'Operação')
  s = s.replace(/opera\ufffd\ufffdo/g, 'operação')
  s = s.replace(/Opera\ufffd\ufffdes/g, 'Operações')
  s = s.replace(/opera\ufffd\ufffdes/g, 'operações')
  s = s.replace(/Patrim\ufffdnio/g, 'Patrimônio')
  s = s.replace(/patrim\ufffdnio/g, 'patrimônio')
  s = s.replace(/Exerc\ufffdcio/g, 'Exercício')
  s = s.replace(/exerc\ufffdcio/g, 'exercício')
  s = s.replace(/Cr\ufffddito/g, 'Crédito')
  s = s.replace(/cr\ufffddito/g, 'crédito')
  s = s.replace(/Cr\ufffdditos/g, 'Créditos')
  s = s.replace(/cr\ufffdditos/g, 'créditos')
  s = s.replace(/D\ufffdbito/g, 'Débito')
  s = s.replace(/d\ufffdbito/g, 'débito')
  s = s.replace(/D\ufffdbitos/g, 'Débitos')
  s = s.replace(/d\ufffdbitos/g, 'débitos')
  s = s.replace(/Sal\ufffdrio/g, 'Salário')
  s = s.replace(/sal\ufffdrio/g, 'salário')
  s = s.replace(/Sal\ufffdrios/g, 'Salários')
  s = s.replace(/sal\ufffdrios/g, 'salários')
  s = s.replace(/Honor\ufffdrios/g, 'Honorários')
  s = s.replace(/honor\ufffdrios/g, 'honorários')
  s = s.replace(/F\ufffdrias/g, 'Férias')
  s = s.replace(/f\ufffdrias/g, 'férias')
  s = s.replace(/Pr\ufffdmio/g, 'Prêmio')
  s = s.replace(/pr\ufffdmio/g, 'prêmio')
  s = s.replace(/Pr\ufffdmios/g, 'Prêmios')
  s = s.replace(/pr\ufffdmios/g, 'prêmios')
  s = s.replace(/M\ufffdtuo/g, 'Mútuo')
  s = s.replace(/m\ufffdtuo/g, 'mútuo')
  s = s.replace(/M\ufffdtuos/g, 'Mútuos')
  s = s.replace(/m\ufffdtuos/g, 'mútuos')
  s = s.replace(/Intang\ufffdvel/g, 'Intangível')
  s = s.replace(/intang\ufffdvel/g, 'intangível')
  s = s.replace(/Imobiliza\ufffd\ufffdo/g, 'Imobilizado')
  s = s.replace(/n\ufffdo/g, 'não')
  s = s.replace(/N\ufffdo/g, 'Não')
  s = s.replace(/Servi\ufffdos/g, 'Serviços')
  s = s.replace(/servi\ufffdos/g, 'serviços')
  s = s.replace(/Servi\ufffdo/g, 'Serviço')
  s = s.replace(/servi\ufffdo/g, 'serviço')

  // 3. Heurísticas finais para resíduos que contenham ''
  // 3a. Duplo caractere 'O' ou 'o' -> 'ÇÃO' / 'ção'
  s = s.replace(/\ufffd\ufffdO/g, 'ÇÃO')
  s = s.replace(/\ufffd\ufffdo/g, 'ção')
  s = s.replace(/\ufffd\ufffdES/g, 'ÇÕES')
  s = s.replace(/\ufffd\ufffdes/g, 'ções')
  s = s.replace(/\ufffd\ufffdA/g, 'CIA')
  s = s.replace(/\ufffd\ufffda/g, 'cia')

  // 3b. Caractere único ''
  // Se antes tem vogal e depois O/o (ex: SO / so) -> Ã / ã
  s = s.replace(/([A-Z])\ufffdO/g, function (m, p1) {
    if (p1 === 'S' || p1 === 'N' || p1 === 'V') return p1 + 'ÃO'
    return p1 + 'ÃO'
  })
  s = s.replace(/([a-z])\ufffdo/g, function (m, p1) {
    if (p1 === 's' || p1 === 'n' || p1 === 'v') return p1 + 'ão'
    return p1 + 'ão'
  })

  // Se entre consoantes e seguido de 'quid' (ex: Lquid) -> í / Í
  s = s.replace(/L\ufffdqu/gi, function (m) {
    return m.charAt(0) === 'L' ? 'Líqu' : 'líqu'
  })

  return s
}

migrate(
  (app) => {
    console.log('[0007] Iniciando reparo de encoding (mojibake) nas coleções...')

    // 1. REPARO NA COLEÇÃO DEPARA
    // depara tem ~562 registros. Buscamos todos e atualizamos os campos textuais com ''.
    var depCol = app.findCollectionByNameOrId('depara')
    var deparaRecs = app.findRecordsByFilter(depCol, '', 'conta', 10000, 0)
    var totalDepReparados = 0

    for (var i = 0; i < deparaRecs.length; i++) {
      var r = deparaRecs[i]
      var alterado = false

      var d = r.getString('descricao')
      if (d.indexOf('\ufffd') >= 0) {
        r.set('descricao', repararTexto(d))
        alterado = true
      }

      var lb = r.getString('linha_bp')
      if (lb.indexOf('\ufffd') >= 0) {
        r.set('linha_bp', repararTexto(lb))
        alterado = true
      }

      var ld = r.getString('linha_dre')
      if (ld.indexOf('\ufffd') >= 0) {
        r.set('linha_dre', repararTexto(ld))
        alterado = true
      }

      var gb = r.getString('grupo_bp')
      if (gb.indexOf('\ufffd') >= 0) {
        r.set('grupo_bp', repararTexto(gb))
        alterado = true
      }

      var obs = r.getString('observacao')
      if (obs.indexOf('\ufffd') >= 0) {
        r.set('observacao', repararTexto(obs))
        alterado = true
      }

      if (alterado) {
        app.save(r)
        totalDepReparados++
      }
    }
    console.log('[0007] De-Para corrigido: ' + totalDepReparados + ' registros alterados.')

    // 2. REPARO NA COLEÇÃO BALANCETES
    // balancetes tem ~24,6 mil linhas.
    // Fazemos primeiro a correção via SQL direto com as substituições canônicas mais rápidas
    // para linha_bp e linha_dre (que vêm de um vocabulário restrito e conhecido):
    var substituicoesLinhas = [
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
    ]

    for (var s = 0; s < substituicoesLinhas.length; s++) {
      var sub = substituicoesLinhas[s]
      app
        .db()
        .newQuery('UPDATE balancetes SET linha_bp = {:para} WHERE linha_bp = {:de}')
        .bind({ de: sub.de, para: sub.para })
        .execute()
      app
        .db()
        .newQuery('UPDATE balancetes SET linha_dre = {:para} WHERE linha_dre = {:de}')
        .bind({ de: sub.de, para: sub.para })
        .execute()
    }

    // Para `descricao` e quaisquer resíduos em `linha_bp` e `linha_dre`,
    // carregamos todos os registros com '' (geralmente algumas centenas a poucos milhares)
    // e salvamos os valores corrigidos.
    var balCol = app.findCollectionByNameOrId('balancetes')
    var balAfetados = app.findRecordsByFilter(
      balCol,
      "descricao ~ '\ufffd' || linha_bp ~ '\ufffd' || linha_dre ~ '\ufffd'",
      '',
      100000,
      0,
    )
    console.log('[0007] Balancetes restantes com caractere corrompido: ' + balAfetados.length)

    var totalBalReparados = 0
    for (var b = 0; b < balAfetados.length; b++) {
      var rb = balAfetados[b]
      var altB = false

      var descB = rb.getString('descricao')
      if (descB.indexOf('\ufffd') >= 0) {
        rb.set('descricao', repararTexto(descB))
        altB = true
      }

      var lbB = rb.getString('linha_bp')
      if (lbB.indexOf('\ufffd') >= 0) {
        rb.set('linha_bp', repararTexto(lbB))
        altB = true
      }

      var ldB = rb.getString('linha_dre')
      if (ldB.indexOf('\ufffd') >= 0) {
        rb.set('linha_dre', repararTexto(ldB))
        altB = true
      }

      if (altB) {
        app.save(rb)
        totalBalReparados++
      }
    }
    console.log('[0007] Balancetes corrigidos individualmente: ' + totalBalReparados)

    // 3. Atualização direta caso algum resíduo ainda tenha sobrado via LIKE
    // (caso SQLite interprete coringa no filter de PocketBase de forma restrita)
    app
      .db()
      .newQuery(
        "UPDATE balancetes SET descricao = replace(descricao, '\ufffd\ufffdO', 'ÇÃO') WHERE descricao LIKE '%\ufffd\ufffdO%'",
      )
      .execute()
    app
      .db()
      .newQuery(
        "UPDATE balancetes SET descricao = replace(descricao, '\ufffdO', 'ÃO') WHERE descricao LIKE '%\ufffdO%'",
      )
      .execute()
    app
      .db()
      .newQuery(
        "UPDATE balancetes SET descricao = replace(descricao, 'L\ufffdquid', 'Líquid') WHERE descricao LIKE '%L\ufffdquid%'",
      )
      .execute()
    app
      .db()
      .newQuery(
        "UPDATE balancetes SET descricao = replace(descricao, 'PROVIS\ufffdO', 'PROVISÃO') WHERE descricao LIKE '%PROVIS\ufffdO%'",
      )
      .execute()
    app
      .db()
      .newQuery(
        "UPDATE balancetes SET descricao = replace(descricao, 'BONIFICA\ufffd\ufffdO', 'BONIFICAÇÃO') WHERE descricao LIKE '%BONIFICA\ufffd\ufffdO%'",
      )
      .execute()
    app
      .db()
      .newQuery(
        "UPDATE balancetes SET descricao = replace(descricao, 'C/RETEN\ufffd\ufffdO', 'C/RETENÇÃO') WHERE descricao LIKE '%C/RETEN\ufffd\ufffdO%'",
      )
      .execute()

    console.log('[0007] Reparo de encoding concluído com sucesso.')
  },
  (app) => {
    // Operação de reparo idempotente de dados de texto: rollback não-destrutivo
  },
)
