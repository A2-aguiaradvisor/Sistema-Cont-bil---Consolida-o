//
// Hook de diagnóstico TEMPORÁRIO: GET {backend}/api/diag-csv-head
// Baixa os 2 CSVs do Modelo ABC e devolve os primeiros bytes em várias
// codificações, para confirmar qual decodificação a migração 0005 deve usar.
//
routerAdd(
  'GET',
  '/diag-csv-head',
  (e) => {
    var urls = {
      depara:
        'https://dagtlwojkqyivnjgveda.supabase.co/storage/v1/object/public/message-attachments/1a7168f1-da38-41b7-afb4-96471c0e0400/de-para-8760f.csv',
      balancete:
        'https://dagtlwojkqyivnjgveda.supabase.co/storage/v1/object/public/message-attachments/1a7168f1-da38-41b7-afb4-96471c0e0400/balancete-8d6fe.csv',
    }

    var out = {}
    for (var chave in urls) {
      var res = $http.send({ url: urls[chave], method: 'GET' })
      var raw = String(res.raw || '')
      // primeiros 400 caracteres, escapados para leitura segura no JSON
      var escape = function (s) {
        var o = ''
        for (var i = 0; i < s.length; i++) {
          var c = s.charCodeAt(i)
          if (c === 10) o += '\\n'
          else if (c === 13) o += '\\r'
          else if (c < 32 || c > 126) o += '\\u' + ('000' + c.toString(16)).slice(-4)
          else o += s.charAt(i)
        }
        return o
      }
      out[chave] = {
        statusCode: res.statusCode,
        rawLen: raw.length,
        bodyLen: String(res.body || '').length,
        rawHead: escape(raw.slice(0, 400)),
        bodyHead: escape(String(res.body || '').slice(0, 400)),
      }
    }
    return e.json(200, out)
  },
  null,
)
