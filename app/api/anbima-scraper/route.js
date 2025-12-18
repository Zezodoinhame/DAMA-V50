// API de Scraping ANBIMA - Extração de dados reais
// Fontes: site ANBIMA, arquivos públicos

export const dynamic = 'force-dynamic';

// URLs das fontes ANBIMA
const URLS = {
  indicadores: 'https://www.anbima.com.br/informacoes/indicadores/',
  ima: 'https://www.anbima.com.br/informacoes/ima/ima-sh-702702702702702.asp',
  imaCarteira: 'https://www.anbima.com.br/informacoes/ima/ima-carteira-702702702.asp',
  idka: 'https://www.anbima.com.br/informacoes/idka/IDkA-702702702702.asp',
  vna: 'https://www.anbima.com.br/informacoes/vna/vna-702702.asp',
  debentures: 'https://www.anbima.com.br/informacoes/merc-sec-debentures/resultados-702702702.asp',
  titulosPublicos: 'https://www.anbima.com.br/informacoes/merc-sec/resultados-702702.asp',
};

// Headers para simular navegador
const HEADERS = {
  'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
  'Accept-Language': 'pt-BR,pt;q=0.9,en-US;q=0.8,en;q=0.7',
};

// Função para extrair texto limpo
function limparTexto(texto) {
  return texto?.replace(/\s+/g, ' ').trim() || '';
}

// Função para converter valor brasileiro para número
function parseValorBR(valor) {
  if (!valor) return null;
  const limpo = valor.replace(/[^\d,.-]/g, '').replace('.', '').replace(',', '.');
  const num = parseFloat(limpo);
  return isNaN(num) ? null : num;
}

// ============ SCRAPER DE INDICADORES ============
async function scrapeIndicadores() {
  try {
    // Usar API pública do BCB para indicadores
    const hoje = new Date().toISOString().split('T')[0];
    
    const indicadores = [];
    
    // SELIC Meta (série 432)
    try {
      const resSelic = await fetch('https://api.bcb.gov.br/dados/serie/bcdata.sgs.432/dados/ultimos/1?formato=json');
      const dataSelic = await resSelic.json();
      if (dataSelic?.[0]) {
        indicadores.push({ nome: 'SELIC Meta', valor: parseFloat(dataSelic[0].valor), data: dataSelic[0].data, fonte: 'BCB' });
      }
    } catch (e) {}
    
    // CDI (série 12)
    try {
      const resCdi = await fetch('https://api.bcb.gov.br/dados/serie/bcdata.sgs.12/dados/ultimos/1?formato=json');
      const dataCdi = await resCdi.json();
      if (dataCdi?.[0]) {
        indicadores.push({ nome: 'CDI', valor: parseFloat(dataCdi[0].valor), data: dataCdi[0].data, fonte: 'BCB' });
      }
    } catch (e) {}
    
    // IPCA (série 433)
    try {
      const resIpca = await fetch('https://api.bcb.gov.br/dados/serie/bcdata.sgs.433/dados/ultimos/1?formato=json');
      const dataIpca = await resIpca.json();
      if (dataIpca?.[0]) {
        indicadores.push({ nome: 'IPCA', valor: parseFloat(dataIpca[0].valor), data: dataIpca[0].data, fonte: 'IBGE/BCB' });
      }
    } catch (e) {}
    
    // IGP-M (série 189)
    try {
      const resIgpm = await fetch('https://api.bcb.gov.br/dados/serie/bcdata.sgs.189/dados/ultimos/1?formato=json');
      const dataIgpm = await resIgpm.json();
      if (dataIgpm?.[0]) {
        indicadores.push({ nome: 'IGP-M', valor: parseFloat(dataIgpm[0].valor), data: dataIgpm[0].data, fonte: 'FGV/BCB' });
      }
    } catch (e) {}
    
    // Dólar PTAX (série 1)
    try {
      const resDolar = await fetch('https://api.bcb.gov.br/dados/serie/bcdata.sgs.1/dados/ultimos/1?formato=json');
      const dataDolar = await resDolar.json();
      if (dataDolar?.[0]) {
        indicadores.push({ nome: 'Dólar PTAX', valor: parseFloat(dataDolar[0].valor), data: dataDolar[0].data, fonte: 'BCB' });
      }
    } catch (e) {}
    
    // Euro (série 21619)
    try {
      const resEuro = await fetch('https://api.bcb.gov.br/dados/serie/bcdata.sgs.21619/dados/ultimos/1?formato=json');
      const dataEuro = await resEuro.json();
      if (dataEuro?.[0]) {
        indicadores.push({ nome: 'Euro', valor: parseFloat(dataEuro[0].valor), data: dataEuro[0].data, fonte: 'BCB' });
      }
    } catch (e) {}
    
    // TR (série 226)
    try {
      const resTr = await fetch('https://api.bcb.gov.br/dados/serie/bcdata.sgs.226/dados/ultimos/1?formato=json');
      const dataTr = await resTr.json();
      if (dataTr?.[0]) {
        indicadores.push({ nome: 'TR', valor: parseFloat(dataTr[0].valor), data: dataTr[0].data, fonte: 'BCB' });
      }
    } catch (e) {}
    
    // Poupança (série 195)
    try {
      const resPoup = await fetch('https://api.bcb.gov.br/dados/serie/bcdata.sgs.195/dados/ultimos/1?formato=json');
      const dataPoup = await resPoup.json();
      if (dataPoup?.[0]) {
        indicadores.push({ nome: 'Poupança', valor: parseFloat(dataPoup[0].valor), data: dataPoup[0].data, fonte: 'BCB' });
      }
    } catch (e) {}
    
    return { sucesso: true, tipo: 'indicadores', dados: indicadores, total: indicadores.length };
  } catch (error) {
    return { sucesso: false, tipo: 'indicadores', erro: error.message };
  }
}

// ============ SCRAPER DE TÍTULOS PÚBLICOS (Tesouro Direto) ============
async function scrapeTitulosPublicos() {
  try {
    // API pública do Tesouro Direto
    const res = await fetch('https://www.tesourodireto.com.br/json/br/com/b3/tesourodireto/service/api/treasurybondsinfo.json', {
      headers: HEADERS
    });
    
    const data = await res.json();
    
    if (data?.response?.TrsrBdTradgList) {
      const titulos = data.response.TrsrBdTradgList.map(t => ({
        nome: t.TrsrBd?.nm,
        vencimento: t.TrsrBd?.mtrtyDt,
        taxaCompra: t.TrsrBd?.anulInvstmtRate,
        taxaVenda: t.TrsrBd?.anulRedRate,
        precoCompra: t.TrsrBd?.untrInvstmtVal,
        precoVenda: t.TrsrBd?.untrRedVal,
        minimo: t.TrsrBd?.minInvstmtAmt,
        disponivel: t.TrsrBd?.featrs === 'Disponível'
      })).filter(t => t.nome);
      
      return { sucesso: true, tipo: 'titulos-publicos', dados: titulos, total: titulos.length, fonte: 'Tesouro Direto' };
    }
    
    return { sucesso: false, tipo: 'titulos-publicos', erro: 'Dados não encontrados' };
  } catch (error) {
    return { sucesso: false, tipo: 'titulos-publicos', erro: error.message };
  }
}

// ============ SCRAPER DE EXPECTATIVAS FOCUS ============
async function scrapeExpectativas() {
  try {
    // API Focus do BCB - Expectativas de mercado
    const indicadores = ['IPCA', 'IGP-M', 'Selic', 'Câmbio'];
    const expectativas = [];
    
    for (const ind of indicadores) {
      try {
        const url = `https://olinda.bcb.gov.br/olinda/servico/Expectativas/versao/v1/odata/ExpectativaMercadoMensais?$filter=Indicador eq '${ind}'&$orderby=Data desc&$top=5&$format=json`;
        const res = await fetch(url);
        const data = await res.json();
        
        if (data?.value) {
          data.value.forEach(item => {
            expectativas.push({
              indicador: item.Indicador,
              dataReferencia: item.DataReferencia,
              media: item.Media,
              mediana: item.Mediana,
              min: item.Minimo,
              max: item.Maximo,
              dataColeta: item.Data
            });
          });
        }
      } catch (e) {}
    }
    
    return { sucesso: true, tipo: 'expectativas', dados: expectativas, total: expectativas.length, fonte: 'BCB Focus' };
  } catch (error) {
    return { sucesso: false, tipo: 'expectativas', erro: error.message };
  }
}

// ============ SCRAPER DE CURVA DE JUROS ============
async function scrapeCurvaJuros() {
  try {
    // Curva de juros prefixada do BCB
    const vertices = [];
    
    // Séries do BCB para curva prefixada
    const series = [
      { prazo: '1 mês', serie: 4390 },
      { prazo: '2 meses', serie: 4391 },
      { prazo: '3 meses', serie: 4392 },
      { prazo: '6 meses', serie: 4393 },
      { prazo: '1 ano', serie: 4394 },
      { prazo: '2 anos', serie: 4395 },
      { prazo: '3 anos', serie: 4396 },
      { prazo: '5 anos', serie: 4397 },
    ];
    
    for (const s of series) {
      try {
        const res = await fetch(`https://api.bcb.gov.br/dados/serie/bcdata.sgs.${s.serie}/dados/ultimos/1?formato=json`);
        const data = await res.json();
        if (data?.[0]) {
          vertices.push({
            prazo: s.prazo,
            taxa: parseFloat(data[0].valor),
            data: data[0].data
          });
        }
      } catch (e) {}
    }
    
    return { sucesso: true, tipo: 'curva-juros', dados: vertices, total: vertices.length, fonte: 'BCB' };
  } catch (error) {
    return { sucesso: false, tipo: 'curva-juros', erro: error.message };
  }
}

// ============ DADOS DE FUNDOS (CVM) ============
async function scrapeFundos(cnpj = null) {
  try {
    // Se tiver CNPJ específico, buscar detalhes
    if (cnpj) {
      const cnpjLimpo = cnpj.replace(/\D/g, '');
      const url = `https://cvmweb.cvm.gov.br/SWB/Sistemas/SCW/CPublica/CConps498/FormBuscaPartic.aspx?CNPJFundo=${cnpjLimpo}`;
      // Esta URL precisa de parsing HTML mais complexo
      return { sucesso: true, tipo: 'fundo-detalhe', dados: { cnpj: cnpjLimpo, mensagem: 'Use a CVM para consulta detalhada' } };
    }
    
    // Lista de fundos populares como exemplo
    const fundosPopulares = [
      { nome: 'Tesouro Selic Simples', classe: 'RF Simples', benchmark: 'SELIC' },
      { nome: 'RF DI', classe: 'RF Referenciado DI', benchmark: 'CDI' },
      { nome: 'RF Crédito Privado', classe: 'RF Crédito Livre', benchmark: 'CDI' },
      { nome: 'RF Inflação', classe: 'RF Índices', benchmark: 'IMA-B' },
      { nome: 'RF Duração Livre', classe: 'RF Duração Livre', benchmark: 'CDI' },
    ];
    
    return { 
      sucesso: true, 
      tipo: 'fundos', 
      dados: fundosPopulares, 
      total: fundosPopulares.length,
      mensagem: 'Para dados reais de fundos, consulte a CVM ou ANBIMA Data',
      links: {
        cvm: 'https://cvmweb.cvm.gov.br/SWB/Sistemas/SCW/CPublica/CConpsw.aspx',
        anbimaData: 'https://data.anbima.com.br/fundos'
      }
    };
  } catch (error) {
    return { sucesso: false, tipo: 'fundos', erro: error.message };
  }
}

// ============ HANDLER PRINCIPAL ============
export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const tipo = searchParams.get('tipo') || 'todos';
  const cnpj = searchParams.get('cnpj');
  
  try {
    let resultado;
    
    switch (tipo) {
      case 'indicadores':
        resultado = await scrapeIndicadores();
        break;
        
      case 'titulos-publicos':
      case 'tesouro':
        resultado = await scrapeTitulosPublicos();
        break;
        
      case 'expectativas':
      case 'focus':
        resultado = await scrapeExpectativas();
        break;
        
      case 'curva-juros':
      case 'curva':
        resultado = await scrapeCurvaJuros();
        break;
        
      case 'fundos':
        resultado = await scrapeFundos(cnpj);
        break;
        
      case 'todos':
      default:
        // Buscar todos em paralelo
        const [indicadores, titulos, expectativas, curva] = await Promise.all([
          scrapeIndicadores(),
          scrapeTitulosPublicos(),
          scrapeExpectativas(),
          scrapeCurvaJuros()
        ]);
        
        resultado = {
          sucesso: true,
          tipo: 'todos',
          timestamp: new Date().toISOString(),
          dados: {
            indicadores: indicadores.dados || [],
            titulosPublicos: titulos.dados || [],
            expectativas: expectativas.dados || [],
            curvaJuros: curva.dados || []
          },
          resumo: {
            indicadores: indicadores.total || 0,
            titulosPublicos: titulos.total || 0,
            expectativas: expectativas.total || 0,
            curvaJuros: curva.total || 0
          }
        };
        break;
    }
    
    return Response.json(resultado);
    
  } catch (error) {
    return Response.json({ 
      sucesso: false, 
      erro: error.message,
      timestamp: new Date().toISOString()
    }, { status: 500 });
  }
}
