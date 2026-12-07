// Hook de monitoramento / verificação de integridade de encoding
routerAdd('GET', '/backend/v1/custom-check-encoding', (c) => {
  try {
    const balCount = new DynamicModel({ total: 0 })
    $app
      .db()
      .newQuery(
        "SELECT count(*) as total FROM balancetes WHERE descricao LIKE '%\ufffd%' OR linha_bp LIKE '%\ufffd%' OR linha_dre LIKE '%\ufffd%'",
      )
      .one(balCount)

    const depCount = new DynamicModel({ total: 0 })
    $app
      .db()
      .newQuery(
        "SELECT count(*) as total FROM depara WHERE descricao LIKE '%\ufffd%' OR linha_bp LIKE '%\ufffd%' OR linha_dre LIKE '%\ufffd%' OR observacao LIKE '%\ufffd%'",
      )
      .one(depCount)

    return c.json(200, {
      status: 'ok',
      balancetesComCorrompido: balCount.total,
      deparaComCorrompido: depCount.total,
    })
  } catch (err) {
    return c.json(200, {
      status: 'error',
      erro: String(err),
    })
  }
})
