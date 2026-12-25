/* Noticias: datos del calendario económico. Sin nada de pantalla: lo usan Sesión (app.js), el inicio de la app y las pruebas.
   Dos fuentes:
     ff  ForexFactory, por la función de Netlify: horario y estimado de la semana en curso, sin resultados.
     bq  biquote.io: resultados, días pasados y semanas próximas. Sin clave; no se le manda nada del usuario.
   Reglas: null es "no hay valor", nunca cero. Un resultado solo se une a un evento si no hay duda de que es el mismo.
   Guarda suite_noticias_v1 (todo) y suite_cal_v1 (lo importante, con el formato de siempre, para Hoy y la calculadora). */
(function (global) {
    'use strict';
    const MIN = 60000, HORA = 3600000, DIA = 86400000;
    const Tz = () => global.TzUtils || require('./tz-utils.js');
    const PAISES = ['US', 'EU', 'DE', 'FR', 'IT', 'ES', 'GB', 'JP', 'CH', 'CA', 'AU', 'NZ', 'CN'];
    const MONEDAS = ['USD', 'EUR', 'GBP', 'JPY', 'CHF', 'CAD', 'AUD', 'NZD', 'CNY'];
    const PAIS_DE = { USD: 'US', EUR: 'EU', GBP: 'GB', JPY: 'JP', CHF: 'CH', CAD: 'CA', AUD: 'AU', NZD: 'NZ', CNY: 'CN' };
    const NOMBRE_PAIS = {
        es: { US: 'EE. UU.', EU: 'Eurozona', DE: 'Alemania', FR: 'Francia', IT: 'Italia', ES: 'España', GB: 'Reino Unido', JP: 'Japón', CH: 'Suiza', CA: 'Canadá', AU: 'Australia', NZ: 'Nueva Zelanda', CN: 'China' },
        en: { US: 'US', EU: 'Eurozone', DE: 'Germany', FR: 'France', IT: 'Italy', ES: 'Spain', GB: 'UK', JP: 'Japan', CH: 'Switzerland', CA: 'Canada', AU: 'Australia', NZ: 'New Zealand', CN: 'China' }
    };

    /* ── Tabla de indicadores ──
       [id, expresión sobre el nombre base en inglés de las dos fuentes, español, sentido, guía]
       sentido: 1 = más alto es mejor, -1 = más bajo es mejor, 0 = no se juzga (inflación, tasas, reservas de petróleo y todo lo dudoso).
       El nombre base va en minúsculas y sin periodo (m/m), fase (final, flash) ni país. */
    const TABLA = [
        // precios
        ['ipc', 'cpi|inflation rate', 'IPC', 0, 'cpi'],
        ['ipc-sub', 'core cpi|core inflation rate', 'IPC subyacente', 0, 'cpi'],
        ['ipc-tokio', 'tokyo cpi', 'IPC de Tokio', 0],
        ['ipc-tokio-sub', 'tokyo core cpi', 'IPC subyacente de Tokio', 0],
        ['ipc-tokio-sub2', 'tokyo cpi excl\\. food and energy', 'IPC de Tokio sin alimentos ni energía', 0],
        ['ipc-sin', 'cpi excl\\. food and energy', 'IPC sin alimentos ni energía', 0],
        ['ipc-tabaco', 'cpi excl\\. tobacco|cpi foi excl\\. tobacco', 'IPC sin tabaco', 0],
        ['ipc-crudos', 'cpi excl\\. energy and unprocessed food', 'IPC sin energía ni alimentos frescos', 0],
        ['ipc-sa', 'cpi s\\.a\\.', 'IPC, desestacionalizado', 0],
        ['ipc-tokio-sa', 'tokyo cpi s\\.a\\.', 'IPC de Tokio, desestacionalizado', 0],
        ['ipc-mediano', 'median cpi', 'IPC mediano', 0],
        ['ipc-recortado', 'trimmed cpi|trimmed mean cpi', 'IPC de media recortada', 0],
        ['ipc-comun', 'common cpi', 'IPC común', 0],
        ['ipc-boj-rec', 'boj trimmed mean core cpi', 'IPC de media recortada del BoJ', 0],
        ['ipc-boj', 'boj core cpi', 'IPC subyacente del BoJ', 0],
        ['ipc-boj-med', 'boj weighted median core cpi', 'IPC mediano del BoJ', 0],
        ['ipca', 'hicp', 'IPC armonizado', 0],
        ['ipc-serv', 'services inflation|cpi services', 'IPC de servicios', 0],
        ['rpi', 'retail price index|rpi', 'Índice de precios al por menor (RPI)', 0],
        ['precios-brc', 'brc shop price (index|inflation)', 'Precios en tiendas BRC', 0],
        ['pce', 'pce price index', 'PCE', 0, 'pce'],
        ['pce-sub', 'core pce price index', 'PCE subyacente', 0, 'pce'],
        ['pce-dallas', 'dallas fed trimmed mean pce inflation rate', 'PCE de media recortada de la Fed de Dallas', 0],
        ['ipp', 'ppi', 'IPP', 0, 'ppi'],
        ['ipp-sub', 'core ppi', 'IPP subyacente', 0, 'ppi'],
        ['ipp-salida', 'ppi output', 'IPP, precios de venta', 0],
        ['ipp-salida-sub', 'ppi core output', 'IPP subyacente, precios de venta', 0],
        ['ipp-entrada', 'ppi input', 'IPP, precios de compra', 0],
        ['ipp-serv', 'boj corporate services price index|sppi', 'Precios de servicios a empresas', 0],
        ['ippi', 'ippi', 'Precios de productos industriales', 0],
        ['rmpi', 'rmpi', 'Precios de materias primas', 0],
        ['mayorista', 'wholesale price index|wpi', 'Precios al por mayor', 0],
        ['importacion-p', 'import price index|import prices', 'Precios de importación', 0],
        ['importacion-p-sin', 'import price index excl\\. petroleum', 'Precios de importación sin petróleo', 0],
        ['exportacion-p', 'export price index|export prices', 'Precios de exportación', 0],
        ['pib-deflactor', 'gdp price index', 'Precios del PIB', 0],
        ['exp-inflacion', 'consumer price expectations|mi inflation expectations|inflation expectations|dmp 1y cpi expectations', 'Expectativas de inflación', 0],
        ['exp-inflacion-um', '(uom|michigan) inflation expectations', 'Expectativas de inflación, Univ. de Míchigan', 0],
        ['exp-inflacion-um5', 'michigan 5-year inflation expectations|uom 5-year inflation expectations', 'Expectativas de inflación a 5 años, Univ. de Míchigan', 0],
        ['exp-venta', 'industry selling price expectations|dmp 3m output price expectations', 'Expectativas de precios de venta', 0],
        ['alimentos', 'food price index', 'Precios de los alimentos', 0],
        ['lacteos', 'gdt price index', 'Subasta de lácteos GDT', 0],
        ['materias-rba', 'rba index of commodity prices|commodity prices', 'Precios de materias primas', 0],
        // crecimiento y actividad
        ['pib', 'gdp|gdp growth rate|gdp annual change', 'PIB', 1],
        ['pib-ventas', 'gdp sales', 'Ventas finales del PIB', 1],
        ['pib-gasto', 'gdp expenditures', 'PIB por gasto', 1],
        ['pce-real', 'real pce', 'Consumo real', 1],
        ['beneficios', 'corporate profits', 'Beneficios de las empresas', 1],
        ['prod-ind', '(fed )?industrial production', 'Producción industrial', 1],
        ['prod-man', '(fed )?manufacturing production', 'Producción manufacturera', 1],
        ['prod-ind-1', 'industrial production forecast 1-month ahead', 'Producción industrial prevista a 1 mes', 1],
        ['prod-ind-2', 'industrial production forecast 2-month ahead', 'Producción industrial prevista a 2 meses', 1],
        ['capacidad', '(fed )?capacity utilization( rate)?', 'Uso de la capacidad industrial', 1],
        ['terciario', 'tertiary industry activity( index)?', 'Actividad del sector servicios', 1],
        ['duraderos', 'durable goods orders', 'Pedidos de bienes duraderos', 1],
        ['duraderos-sub', 'core durable goods orders', 'Pedidos de bienes duraderos sin transporte', 1],
        ['duraderos-def', 'durable goods orders excl\\. defense', 'Pedidos de bienes duraderos sin defensa', 1],
        ['capital', 'nondefense capital goods orders excl\\. aircraft', 'Pedidos de bienes de capital', 1],
        ['capital-envios', 'nondefense capital goods shipments excl\\. aircraft', 'Envíos de bienes de capital', 1],
        ['pedidos', 'factory orders', 'Pedidos de fábrica', 1],
        ['pedidos-sin', 'factory orders excl\\. transportation', 'Pedidos de fábrica sin transporte', 1],
        ['maquinaria', 'core machinery orders', 'Pedidos de maquinaria', 1],
        ['construccion', 'construction (spending|output|orders)', 'Construcción', 1],
        ['ventas-man', 'manufacturing sales|industrial sales', 'Ventas de la industria', 1],
        ['inversion-fija', 'fixed asset investment', 'Inversión en activos fijos', 1],
        ['inversion-emp', 'business investment', 'Inversión de las empresas', 1],
        ['beneficio-ind', 'industrial profits?', 'Beneficios industriales', 1],
        ['actividad-chi', 'chicago fed national activity index', 'Actividad nacional, Fed de Chicago', 1],
        ['adelantado', '(cb )?leading (economic )?index', 'Indicador adelantado', 1],
        ['coincidente', 'coincident index', 'Indicador coincidente', 1],
        ['inventarios', 'business inventories', 'Inventarios de las empresas', 0],
        ['inventarios-may', 'wholesale inventories', 'Inventarios mayoristas', 0],
        ['inventarios-min', 'retail inventories', 'Inventarios minoristas', 0],
        ['inventarios-min-sin', 'retail inventories excl\\. autos', 'Inventarios minoristas sin autos', 0],
        // encuestas
        ['ism-man', 'ism manufacturing pmi', 'ISM manufacturero', 1, 'ism_mfg'],
        ['ism-serv', 'ism (services|non-manufacturing) pmi', 'ISM de servicios', 1, 'ism_svc'],
        ['ism-man-precios', 'ism manufacturing prices( paid)?', 'ISM manufacturero, precios', 0],
        ['ism-serv-precios', 'ism (services|non-manufacturing) prices( paid)?', 'ISM de servicios, precios', 0],
        ['ism-man-empleo', 'ism manufacturing employment', 'ISM manufacturero, empleo', 1],
        ['ism-serv-empleo', 'ism (services|non-manufacturing) employment', 'ISM de servicios, empleo', 1],
        ['pmi-man', '(s&p global |au jibun bank |procure\\.ch )?manufacturing pmi', 'PMI manufacturero', 1],
        ['pmi-serv', '(s&p global |au jibun bank )?services pmi|non-manufacturing pmi', 'PMI de servicios', 1],
        ['pmi-comp', '(s&p global |au jibun bank )?composite pmi', 'PMI compuesto', 1],
        ['pmi-cons', '(s&p global )?construction pmi', 'PMI de la construcción', 1],
        ['caixin-man', '(caixin|ratingdog) manufacturing pmi', 'PMI manufacturero, encuesta privada', 1],
        ['caixin-serv', '(caixin|ratingdog) services pmi', 'PMI de servicios, encuesta privada', 1],
        ['caixin-comp', '(caixin|ratingdog) composite pmi', 'PMI compuesto, encuesta privada', 1],
        ['pmi-chicago', 'chicago pmi|mni chicago business barometer', 'PMI de Chicago', 1],
        ['ivey', 'ivey pmi', 'PMI Ivey', 1],
        ['ivey-nsa', 'ivey pmi n\\.s\\.a\\.', 'PMI Ivey, sin desestacionalizar', 1],
        ['empire', '(ny fed )?empire state manufacturing index', 'Índice Empire State', 1],
        ['filadelfia', 'philly fed manufacturing index|philadelphia fed manufacturing index', 'Índice de la Fed de Filadelfia', 1],
        ['filadelfia-emp', 'philadelphia fed employment', 'Fed de Filadelfia, empleo', 1],
        ['filadelfia-cond', 'philadelphia fed business conditions', 'Fed de Filadelfia, condiciones previstas', 1],
        ['filadelfia-pre', 'philadelphia fed prices paid', 'Fed de Filadelfia, precios', 0],
        ['filadelfia-ped', 'philadelphia fed new orders', 'Fed de Filadelfia, pedidos', 1],
        ['filadelfia-inv', 'philadelphia fed capex index', 'Fed de Filadelfia, inversión', 1],
        ['richmond', 'richmond (fed )?manufacturing index', 'Índice manufacturero de Richmond', 1],
        ['richmond-env', 'richmond fed manufacturing shipments', 'Fed de Richmond, envíos', 1],
        ['richmond-serv', 'richmond fed services revenues', 'Fed de Richmond, servicios', 1],
        ['kansas', 'kansas city fed manufacturing composite index', 'Índice manufacturero de Kansas City', 1],
        ['kansas-prod', 'kansas city fed manufacturing production', 'Fed de Kansas City, producción', 1],
        ['dallas', 'dallas fed manufacturing (index|business index)', 'Índice manufacturero de Dallas', 1],
        ['dallas-ing', 'dallas fed services revenues', 'Fed de Dallas, ingresos de servicios', 1],
        ['dallas-serv', 'dallas fed services business activity', 'Fed de Dallas, actividad de servicios', 1],
        ['ifo', '(german )?ifo business climate', 'Clima empresarial Ifo', 1],
        ['ifo-exp', 'ifo business expectations', 'Expectativas Ifo', 1],
        ['ifo-act', 'ifo current business situation', 'Situación actual Ifo', 1],
        ['zew', 'zew economic sentiment( indicator)?', 'Confianza económica ZEW', 1],
        ['zew-act', 'zew economic situation', 'Situación actual ZEW', 1],
        ['kof', 'kof economic barometer', 'Barómetro económico KOF', 1],
        ['suiza-exp', '(credit suisse|ubs) economic expectations', 'Expectativas económicas de Suiza', 1],
        ['sentix', 'sentix investor confidence', 'Confianza del inversor Sentix', 1],
        ['sentimiento', 'economic sentiment indicator', 'Sentimiento económico', 1],
        ['clima-emp', 'business climate( indicator)?|(anz )?business confidence', 'Confianza empresarial', 1],
        ['conf-ind', 'industrial confidence indicator', 'Confianza industrial', 1],
        ['conf-serv', 'services sentiment indicator', 'Confianza en servicios', 1],
        ['anz', 'anz activity outlook', 'Perspectivas de actividad ANZ', 1],
        ['cbi-pedidos', 'cbi industrial (trends orders|order expectations)', 'Pedidos industriales CBI', 1],
        ['cbi-ventas', 'cbi (distributive trades|realized sales)', 'Ventas minoristas CBI', 1],
        ['conf-cb', 'cb consumer confidence( index)?', 'Confianza del consumidor', 1],
        ['conf-gfk', 'gfk consumer (climate|confidence)', 'Confianza del consumidor GfK', 1],
        ['conf-cons', '(westpac mcdermott miller |westpac )?consumer (confidence|sentiment)( index)?', 'Confianza del consumidor', 1],
        ['um', '(uom|michigan) consumer sentiment', 'Confianza del consumidor, Univ. de Míchigan', 1],
        ['um-exp', 'michigan consumer expectations', 'Expectativas del consumidor, Univ. de Míchigan', 1],
        ['um-act', 'michigan current conditions', 'Situación actual, Univ. de Míchigan', 1],
        // consumo
        ['ventas', 'retail sales', 'Ventas minoristas', 1, 'retail'],
        ['ventas-sub', 'core retail sales', 'Ventas minoristas subyacentes', 1, 'retail'],
        ['ventas-ctrl', 'retail control', 'Ventas minoristas, grupo de control', 1],
        ['ventas-sin', 'retail sales excl\\. autos and gas', 'Ventas minoristas sin autos ni gasolina', 1],
        ['ventas-sin-gb', 'retail sales ex fuel', 'Ventas minoristas sin combustible', 1],
        ['ventas-grandes', "large retailer's sales", 'Ventas de grandes comercios', 1],
        ['ventas-mayor', 'wholesale (sales|trade)', 'Ventas mayoristas', 1],
        ['gasto', '(personal|consumer|household) spending', 'Gasto de los consumidores', 1],
        ['ingreso', 'personal income', 'Ingresos personales', 1],
        ['autos', 'new car (registrations|sales)', 'Ventas de autos nuevos', 1],
        ['autos-prod', 'car production', 'Producción de autos', 1],
        // empleo
        ['nfp', 'non-?farm (employment change|payrolls)', 'Nóminas no agrícolas', 1, 'nfp'],
        ['nfp-privado', 'private nonfarm payrolls', 'Nóminas del sector privado', 1],
        ['nfp-publico', 'government payrolls', 'Nóminas del sector público', 1],
        ['nfp-man', 'manufacturing payrolls', 'Nóminas de la industria', 1],
        ['adp', 'adp non-?farm employment change', 'Empleo privado ADP', 1],
        ['adp-sem', 'adp weekly employment change', 'Empleo privado ADP, semanal', 1],
        ['paro', 'unemployment rate', 'Tasa de desempleo', -1],
        ['paro-u6', 'u6 unemployment rate', 'Tasa de desempleo U6', -1],
        ['peticiones', 'unemployment claims|initial jobless claims', 'Peticiones de desempleo', -1, 'jobless'],
        ['peticiones-cont', 'continuing jobless claims', 'Peticiones continuas de desempleo', -1],
        ['peticiones-4', 'initial jobless claims 4-week average', 'Peticiones de desempleo, media de 4 semanas', -1],
        ['paro-n', 'unemployment( change)?|jobseekers total|claimant count change', 'Desempleados', -1],
        ['paro-nsa', 'unemployment n\\.s\\.a\\.', 'Desempleados, sin desestacionalizar', -1],
        ['empleo', 'employment change|hmrc payrolls change', 'Variación del empleo', 1],
        ['empleo-completo', 'full-time employment change', 'Empleo a tiempo completo', 1],
        ['vacantes', 'jolts job openings', 'Vacantes de empleo JOLTS', 1],
        ['ofertas', 'jobs to applicants ratio', 'Ofertas de empleo por solicitante', 1],
        ['participacion', 'participation rate', 'Tasa de participación laboral', 0],
        ['salario-h', 'average hourly earnings', 'Salario medio por hora', 0],
        ['horas', 'average weekly hours', 'Horas trabajadas por semana', 0],
        ['salario', 'average earnings (index|incl\\. bonus)|labor cash earnings|average cash earnings', 'Salarios', 0],
        ['salario-sin', 'average earnings excl\\. bonus', 'Salarios sin extras', 0],
        ['salario-real', 'real wage', 'Salario real', 0],
        ['coste-lab', 'employment cost index|labou?r cost index|wage costs|unit labor costs', 'Coste laboral', 0],
        ['extras', 'overtime pay', 'Pago de horas extra', 0],
        // vivienda
        ['vivienda-nueva', 'new home sales', 'Ventas de viviendas nuevas', 1],
        ['vivienda-usada', 'existing home sales', 'Ventas de viviendas usadas', 1],
        ['vivienda-pend', 'pending home sales( index)?', 'Ventas pendientes de viviendas', 1],
        ['vivienda-inicio', '(cmhc |annualized )?housing starts', 'Inicio de viviendas', 1],
        ['permisos', 'building permits|building (approvals|consents)', 'Permisos de construcción', 1],
        ['nahb', 'nahb housing market index', 'Confianza de los constructores NAHB', 1],
        ['vivienda-precio', 'hpi|nhpi', 'Precio de la vivienda', 0],
        ['case-shiller', 's&p/cs (hpi composite-20|composite-20 hpi)( n\\.s\\.a\\.)?', 'Precio de la vivienda S&P Case-Shiller', 0],
        ['case-shiller-sa', 's&p/cs hpi composite-20 s\\.a\\.', 'Precio de la vivienda S&P Case-Shiller, desestacionalizado', 0],
        ['vivienda-nationwide', 'nationwide (housing prices|hpi)', 'Precio de la vivienda Nationwide', 0],
        ['vivienda-lloyds', 'lloyds house price index|halifax hpi', 'Precio de la vivienda Lloyds', 0],
        ['hipotecas-imp', 'mortgage lending', 'Crédito hipotecario', 0],
        ['hipotecas-gb', 'mortgage approvals', 'Hipotecas aprobadas', 1],
        // exterior y cuentas
        ['balanza', 'trade balance', 'Balanza comercial', 0],
        ['balanza-bienes', 'goods trade balance', 'Balanza comercial de bienes', 0],
        ['balanza-aj', 'adjusted trade balance', 'Balanza comercial ajustada', 0],
        ['balanza-nsa', 'trade balance n\\.s\\.a\\.', 'Balanza comercial, sin desestacionalizar', 0],
        ['balanza-12', 'trade balance 12-months', 'Balanza comercial, 12 meses', 0],
        ['corriente', 'current account', 'Cuenta corriente', 0],
        ['corriente-nsa', 'current account n\\.s\\.a\\.', 'Cuenta corriente, sin desestacionalizar', 0],
        ['corriente-12', 'current account 12-months', 'Cuenta corriente, 12 meses', 0],
        ['corriente-pib', 'current account - gdp ratio', 'Cuenta corriente sobre el PIB', 0],
        ['exporta', 'exports', 'Exportaciones', 0],
        ['importa', 'imports', 'Importaciones', 0],
        ['presupuesto', '(federal )?budget balance', 'Balance presupuestario', 0],
        ['deuda-gb', 'public sector net borrowing( ex banks)?', 'Endeudamiento del sector público', 0],
        ['tic', 'tic (net )?long-term (purchases|transactions)', 'Compras de activos de EE. UU. a largo plazo', 0],
        ['reservas', 'foreign (currency|exchange) reserves|international reserves|official reserve assets', 'Reservas de divisas', 0],
        ['ied', 'foreign direct investment', 'Inversión extranjera directa', 1],
        ['bonos-ext', 'foreign bond investment', 'Inversión en bonos extranjeros', 0],
        ['acciones-ext', 'foreign investment in japan stocks', 'Inversión extranjera en bolsa japonesa', 0],
        ['valores-ext', 'foreign securities purchases', 'Compras extranjeras de valores', 0],
        // bancos centrales y dinero
        ['tipos', 'federal funds rate|(fed|ecb|boe|boj|boc|rba|rbnz|snb) interest rate decision|(boj|snb) policy rate|official bank rate|main refinancing rate|overnight rate|cash rate|official cash rate', 'Decisión de tasas', 0, 'fomc'],
        ['tipos-dep', 'ecb deposit facility rate decision', 'Tasa de depósito del BCE', 0],
        ['tipos-marg', 'ecb marginal lending facility rate decision', 'Tasa marginal de crédito del BCE', 0],
        ['comunicado', '(fomc|ecb|boj|boc|rba|rbnz|snb|boe)( monetary)?( policy)?( rate)? statement|monetary policy statement|rate statement|snb monetary policy assessment', 'Comunicado de política monetaria', 0, 'fomc'],
        ['rueda', '(fomc|ecb|boj|boc|rba|rbnz|snb|boe)( monetary policy)? press conference', 'Rueda de prensa del banco central', 0, 'fomc'],
        ['actas', '(fomc|mpc|boj|ecb|rba)( meeting| monetary policy meeting)?( minutes)|monetary policy (meeting )?(minutes|accounts)', 'Actas de política monetaria', 0],
        ['proyecciones', 'fomc economic projections', 'Proyecciones económicas de la Fed', 0, 'fomc'],
        ['opiniones', '(boj )?summary of opinions|boc summary of deliberations', 'Resumen de opiniones del banco central', 0],
        ['votos-bajar', 'boe mpc vote cut', 'BoE, votos para bajar', 0],
        ['votos-subir', 'boe mpc vote hike', 'BoE, votos para subir', 0],
        ['votos-igual', 'boe mpc vote unchanged', 'BoE, votos para mantener', 0],
        ['boletin', 'snb quarterly bulletin|(german )?(buba|bbk) monthly report|ecb economic bulletin', 'Boletín del banco central', 0],
        ['rueda-china', 'nbs press conference on economic situation', 'Rueda de prensa sobre la economía de China', 0],
        ['cred-hogares', 'ecb households loans', 'Crédito a los hogares', 0],
        ['cred-empresas', 'ecb non-financial corporations loans', 'Crédito a las empresas', 0],
        ['tarjetas', '(rbnz )?credit card spending', 'Gasto con tarjeta', 1],
        ['beige', 'beige book', 'Libro Beige', 0],
        ['m2', '(pbc )?m2 money (stock|supply)', 'Masa monetaria M2', 0],
        ['m3', '(ecb )?m3 money supply', 'Masa monetaria M3', 0],
        ['m4', '(m4 )money supply', 'Masa monetaria M4', 0],
        ['base', '(boj )?monetary base', 'Base monetaria', 0],
        ['prestamos', '(pbc )?new loans|(ecb )?private (sector )?loans|(rba )?private sector credit', 'Crédito nuevo', 0],
        ['consumo-cred', '(boe )?consumer credit', 'Crédito al consumo', 0],
        ['lpr1', '1-y loan prime rate', 'Tasa preferencial a 1 año', 0],
        ['lpr5', '5-y loan prime rate', 'Tasa preferencial a 5 años', 0],
        // energía
        ['crudo', 'crude oil inventories|eia crude oil stocks change', 'Reservas de petróleo', 0],
        ['crudo-cushing', 'eia cushing crude oil stocks change', 'Reservas de petróleo en Cushing', 0],
        ['gasolina', 'eia gasoline stocks change', 'Reservas de gasolina', 0],
        ['destilados', 'eia distillates stocks change', 'Reservas de destilados', 0],
        ['gas', 'natural gas storage|eia natural gas storage change', 'Reservas de gas natural', 0],
        ['pozos-pet', 'baker hughes us oil rig count', 'Pozos de petróleo activos', 0],
        ['pozos', 'baker hughes us total rig count', 'Pozos activos, total', 0],
        ['cumbre', 'eu leaders summit', 'Cumbre de líderes de la UE', 0]
    ].map(f => ({ id: f[0], re: new RegExp('^(?:' + f[1] + ')$'), es: f[2], sentido: f[3], guia: f[4] || '' }));
    const POR_ID = {};
    TABLA.forEach(f => { POR_ID[f.id] = f; });
    // Salen cada semana: el festivo mueve la fecha y las fuentes no siempre se enteran a la vez.
    const SEMANALES = new Set(['peticiones', 'peticiones-cont', 'crudo', 'gas']);

    const FESTIVOS = {
        'christmas day': 'Navidad', 'boxing day': 'San Esteban', "saint stephen's day": 'San Esteban', "new year's day": 'Año Nuevo',
        "day after new year's day": 'Segundo día del año', 'epiphany': 'Reyes', 'good friday': 'Viernes Santo', 'easter monday': 'Lunes de Pascua',
        'labour day': 'Día del Trabajo', 'labor day': 'Día del Trabajo', 'independence day': 'Día de la Independencia', 'thanksgiving day': 'Acción de Gracias',
        'memorial day': 'Memorial Day', 'juneteenth': 'Juneteenth', "presidents' day": 'Día de los Presidentes', 'martin luther king jr. day': 'Día de Martin Luther King',
        'coming of age day': 'Día de la Mayoría de Edad'
    };

    const PERIODOS = { m: ['mensual', 'm/m'], a: ['interanual', 'y/y'], t: ['trimestral', 'q/q'], '3m': ['3 meses, interanual', '3m/y'], ytd: ['acumulado del año', 'YTD'] };
    const FASES = { final: ['final', 'final'], prev: ['preliminar', 'preliminary'], avance: ['avance', 'advance'], rev: ['revisado', 'revised'] };

    // "German Prelim CPI m/m" → {pais:'DE', base:'cpi', per:'m', fase:'prev', id:'ipc', …}
    function reconocer(titulo, pais) {
        let s = ' ' + String(titulo).toLowerCase().replace(/[’`]/g, "'").replace(/\s+/g, ' ').trim() + ' ', per = '', fase = '';
        const pre = /^ (german|french|italian|spanish) /.exec(s);
        if (pre && pais === 'EU') { pais = { german: 'DE', french: 'FR', italian: 'IT', spanish: 'ES' }[pre[1]]; s = s.slice(pre[0].length - 1); }
        for (const [re, p] of [[/ \(3mo\/yr\) | 3m\/y /, '3m'], [/ ytd y\/y | ytd\/y | ytd /, 'ytd'], [/ m\/m | mom /, 'm'], [/ y\/y | yoy /, 'a'], [/ q\/q | qoq /, 't']]) {
            if (re.test(s)) { per = p; s = s.replace(re, ' '); break; }
        }
        for (const [re, f] of [[/ final /, 'final'], [/ (prelim|preliminary|flash estimate|flash) /, 'prev'], [/ advance /, 'avance'], [/ (revised|second estimate) /, 'rev']]) {
            if (re.test(s)) { fase = f; s = s.replace(re, ' '); break; }
        }
        const base = s.replace(/\s+/g, ' ').trim();
        const r = { pais, base, per, fase, id: '', es: '', sentido: 0, guia: '' };
        const d = /^(.*?)\b([a-z'.-]+) (?:speaks|speech|testifies|testimony)$/.exec(base);
        if (d) {
            const apellido = d[2].charAt(0).toUpperCase() + d[2].slice(1), b = /\b(fed|fomc|ecb|boe|mpc|boj|boc|rba|rbnz|snb|treasury|bundesbank)\b/.exec(d[1]);
            const banco = b && { fed: 'Fed', fomc: 'Fed', ecb: 'BCE', boe: 'BoE', mpc: 'BoE', boj: 'BoJ', boc: 'BoC', rba: 'RBA', rbnz: 'RBNZ', snb: 'SNB', treasury: 'Tesoro', bundesbank: 'Bundesbank' }[b[1]];
            r.id = 'discurso-' + slug(d[2]);
            r.es = 'Discurso de ' + apellido + (banco ? ' (' + banco + ')' : '');
            return r;
        }
        const f = TABLA.find(x => x.re.test(base));
        if (f) { r.id = f.id; r.es = f.es; r.sentido = f.sentido; if (pais === 'US') r.guia = f.guia; return r; }
        r.id = slug(base);
        // Series con muchas variantes: el nombre se arma con la parte que cambia
        const c = /^cftc (.+) non-commercial net positions$/.exec(base), a = /^(\d+)-(week|month|year) (bill|note|bond|tips|jgb|btf|oat|bonos|obligacion|gilt) auction$/.exec(base);
        if (c) { const oro = { gold: 'oro', 'crude oil': 'petróleo', silver: 'plata', copper: 'cobre', 'natural gas': 'gas natural', aluminium: 'aluminio', corn: 'maíz', soybeans: 'soja', wheat: 'trigo' }; r.es = 'Posiciones netas en ' + (oro[c[1]] || c[1].toUpperCase().replace('NASDAQ', 'Nasdaq')); }
        else if (a) r.es = 'Subasta de deuda a ' + a[1] + ' ' + { week: 'semanas', month: 'meses', year: 'años' }[a[2]] + (a[3] === 'tips' ? ' (TIPS)' : '');
        return r;
    }
    function slug(s) { return String(s).toLowerCase().normalize('NFD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60); }

    /* ── Validación de lo que llega de fuera ── */
    const FECHA = /^\d{4}-\d\d-\d\dT\d\d:\d\d(:\d\d(\.\d+)?)?(Z|[+-]\d\d:\d\d)$/;
    function fecha(x) { const ms = typeof x === 'string' && FECHA.test(x) ? Date.parse(x) : NaN; return Number.isFinite(ms) && ms > 1.5e12 && ms < 4e12 ? ms : NaN; }
    function texto(x, n) { return typeof x === 'string' ? x.replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, n) : ''; }
    function numero(x) { return typeof x === 'number' && Number.isFinite(x) && Math.abs(x) < 1e15 ? x : null; }
    const IMP = { none: 0, low: 1, medium: 2, high: 3 }, MULT = { thousands: 'K', millions: 'M', billions: 'B', trillions: 'T' };

    // Fila de biquote → fila propia (se omite lo que no hay), o null si no es de fiar.
    function filaBQ(r) {
        if (!r || typeof r !== 'object') return null;
        const ms = fecha(r.time), n = texto(r.name, 140), pais = PAISES.includes(r.countryCode) ? r.countryCode : '';
        if (!Number.isFinite(ms) || !n || !pais || !Object.prototype.hasOwnProperty.call(IMP, r.importance)) return null;
        const clave = x => (typeof x === 'string' && /^[\w:.-]{1,80}$/.test(x) ? x : ''), id = clave(r.id), ev = clave(r.eventId);
        if (!id || !ev) return null;
        const f = { id, ev, ms, p: pais, n, i: IMP[r.importance] };
        if (r.type === 'holiday' || r.type === 'event') f.t = r.type;
        if (r.timeMode === 'date' || r.timeMode === 'tentative') f.h = r.timeMode;
        if (typeof r.unit === 'string' && r.unit !== 'none') f.u = r.unit === 'currency' && r.currency === 'USD' ? 'usd' : texto(r.unit, 20);
        if (Object.prototype.hasOwnProperty.call(MULT, r.multiplier)) f.x = MULT[r.multiplier];
        f.d = Number.isInteger(r.digits) && r.digits >= 0 && r.digits <= 3 ? r.digits : 2;
        for (const [k, c] of [['a', 'actual'], ['e', 'forecast'], ['v', 'previous'], ['r', 'revisedPrevious']]) { const v = numero(r[c]); if (v !== null) f[k] = v; }
        return f;
    }
    // Evento de la función (ForexFactory). `c` = texto de la fecha, que es la clave de los recordatorios de siempre.
    function filaFF(e) {
        if (!e || typeof e !== 'object') return null;
        const ms = fecha(e.date), n = texto(e.title, 140), m = MONEDAS.includes(e.currency) ? e.currency : '', i = { High: 3, Medium: 2, Low: 1 }[e.impact];
        if (!Number.isFinite(ms) || !n || !m || !i) return null;
        const f = { ms, c: e.date, n, m, i };
        const est = texto(e.forecast, 24), prev = texto(e.previous, 24), act = texto(e.actual, 24);
        if (est) f.e = est; if (prev) f.v = prev; if (act) f.a = act;
        return f;
    }

    /* ── Números y unidades ── */
    const POT = { '': 1, K: 1e3, M: 1e6, B: 1e9, T: 1e12 }, BAJA = { T: 'B', B: 'M', M: 'K', K: '' };
    // "−20.1B" → {v:-20.1, x:'B', pct:false, d:1}; null si no es un número suelto
    function leer(t) {
        const m = /^([+\-\u2212]?)\$?(\d{1,3}(?:,\d{3})+|\d+)(\.\d+)?\s*([%KMBT]?)$/i.exec(String(t || '').trim());
        if (!m) return null;
        const v = parseFloat(m[2].replace(/,/g, '') + (m[3] || '')), s = m[4].toUpperCase();
        return { v: m[1] && m[1] !== '+' ? -v : v, x: s === '%' ? '' : s, pct: s === '%', d: m[3] ? m[3].length - 1 : 0 };
    }
    function cifra(v, d) {
        const p = Math.pow(10, d), a = Math.round(+(Math.abs(v) * p).toPrecision(13)) / p;
        return { neg: v < 0 && a > 0, t: a.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d }) };
    }
    // Escala común de un evento: si todo es menor que 1 (0.562 millones) baja un escalón (562K).
    function escala(e, mas) {
        const ff = [e.estFF, e.prevFF].map(t => t && enUnidades(t, e)).map(x => (x ? x.v : null));
        const vs = [e.act, e.est, e.prev, e.rev].concat(ff, mas || []).filter(v => v !== null && v !== undefined), max = Math.max(0, ...vs.map(Math.abs));
        return e.mult && max > 0 && max < 1 ? { k: 1000, x: BAJA[e.mult], d: Math.max(0, e.dig - 3) } : { k: 1, x: e.mult || '', d: e.dig };
    }
    function formato(v, e, esc) {
        if (v === null || v === undefined) return '';
        esc = esc || escala(e);
        const c = cifra(v * esc.k, esc.d);
        return (c.neg ? '\u2212' : '') + (e.unidad === 'usd' ? '$' : '') + c.t + esc.x + (e.unidad === 'percent' ? '%' : '');
    }
    // Texto de ForexFactory con el signo y el símbolo de las demás cifras de la fila
    function formatoFF(t, e) {
        const n = leer(t);
        if (!n) return String(t || '').replace(/^-/, '\u2212');
        const c = cifra(n.v, n.d);
        return (c.neg ? '\u2212' : '') + (e.unidad === 'usd' && !n.pct ? '$' : '') + c.t + n.x + (n.pct ? '%' : '');
    }
    // Valor de un texto de ForexFactory en las unidades del evento, con su precisión; null si no son comparables
    function enUnidades(t, e) {
        const n = leer(t);
        if (!n || n.pct !== (e.unidad === 'percent')) return null;
        const k = POT[n.x] / POT[e.mult || ''];
        return { v: n.v * k, prec: Math.pow(10, -n.d) * k };
    }

    /* Textos de un evento: {act, est, prev, antes}. `antes` = el anterior sin revisar, solo si se revisó. */
    function valores(e) {
        const esc = escala(e), revisado = e.rev !== null && e.prev !== null && e.rev !== e.prev;
        const prev = e.rev !== null ? e.rev : e.prev;
        return {
            act: e.act !== null ? formato(e.act, e, esc) : e.actFF ? formatoFF(e.actFF, e) : '',
            est: e.estFF ? formatoFF(e.estFF, e) : formato(e.est, e, esc),
            prev: prev !== null ? formato(prev, e, esc) : e.prevFF ? formatoFF(e.prevFF, e) : '',
            antes: revisado ? formato(e.prev, e, esc) : ''
        };
    }

    /* Resultado contra lo esperado: null si falta algo. {lado:1|0|-1, juicio:1|0|-1|null, dif:'0.9', puntos}
       juicio null = no se juzga. Se compara con el estimado que se ve, y con la precisión del menos preciso. */
    function veredicto(e) {
        let act = e.act, est = e.est, prec = Math.pow(10, -e.dig);
        if (act === null && e.actFF) { const a = enUnidades(e.actFF, e); if (a) { act = a.v; prec = Math.max(prec, a.prec); } }
        if (e.estFF) { const f = enUnidades(e.estFF, e); if (!f) return null; est = f.v; prec = Math.max(prec, f.prec); }
        if (act === null || est === null) return null;
        const dif = act - est, igual = Math.abs(dif) < prec * 0.4999;
        const lado = igual ? 0 : dif > 0 ? 1 : -1, puntos = e.unidad === 'percent' || (!e.unidad && !e.mult);
        const sola = { act: Math.abs(dif), unidad: puntos ? '' : e.unidad, mult: e.mult, dig: e.dig };
        return { lado, juicio: e.sentido ? lado * e.sentido : igual ? 0 : null, dif: igual ? '' : formato(sola.act, sola), puntos };
    }

    /* ── Unión de las dos fuentes ── */
    function base(rec, ms, imp) {
        return {
            ms, moneda: '', pais: rec.pais, imp, id: rec.id, per: rec.per, fase: rec.fase, es: rec.es, sentido: rec.sentido, guia: rec.guia, nombre: '', tipo: 'indicator', hora: 'exact',
            eventId: '', nombreBQ: '', nombreFF: '', fechaFF: '', msBQ: 0, act: null, est: null, prev: null, rev: null, estFF: '', prevFF: '', actFF: '', unidad: '', mult: '', dig: 1, fuente: ''
        };
    }
    const MONEDA_DE = { US: 'USD', GB: 'GBP', JP: 'JPY', CH: 'CHF', CA: 'CAD', AU: 'AUD', NZ: 'NZD', CN: 'CNY' };
    function deBQ(f) {
        const rec = f.t === 'holiday' ? { pais: f.p, id: 'festivo-' + slug(f.n), per: '', fase: '', es: FESTIVOS[f.n.toLowerCase()] || '', sentido: 0, guia: '' } : reconocer(f.n, f.p);
        const e = base(rec, f.ms, f.i);
        const v = k => (k in f ? f[k] : null);
        Object.assign(e, { moneda: MONEDA_DE[f.p] || 'EUR', nombre: f.n, nombreBQ: f.n, eventId: f.ev, msBQ: f.ms, tipo: f.t || 'indicator', hora: f.h || 'exact', act: v('a'), est: v('e'), prev: v('v'), rev: v('r'), unidad: f.u || '', mult: f.x || '', dig: f.d, fuente: 'b' });
        return e;
    }
    function deFF(f) {
        const rec = reconocer(f.n, PAIS_DE[f.m]), e = base(rec, f.ms, f.i);
        Object.assign(e, { moneda: f.m, nombre: f.n, nombreFF: f.n, fechaFF: f.c, estFF: f.e || '', prevFF: f.v || '', actFF: f.a || '', fuente: 'f' });
        const n = leer(f.v || f.e || f.a);
        if (n) { e.unidad = n.pct ? 'percent' : ''; e.mult = n.x; e.dig = Math.min(3, n.d); }
        if (rec.id.startsWith('discurso-') || (!f.e && !f.v)) e.tipo = 'event';
        return e;
    }
    const serie = e => e.pais + '|' + e.id + '|' + e.per;
    function mismoAnterior(f, b) {
        const x = f.prevFF && enUnidades(f.prevFF, b);
        return !!x && [b.prev, b.rev].some(v => v !== null && Math.abs(v - x.v) < Math.max(x.prec, Math.pow(10, -b.dig)) * 0.51);
    }
    // ¿Las dos cifras son de la misma clase? Un porcentaje no se une a un número de personas.
    function mismaUnidad(f, b) {
        const n = leer(f.prevFF || f.estFF);
        return !n || !b.unidad && !b.mult || n.pct === (b.unidad === 'percent');
    }
    function unir(bqs, ffs, oficiales) {
        const B = [], vistos = new Set(), porSerie = new Map();
        for (const f of bqs) { if (vistos.has(f.id)) continue; vistos.add(f.id); const e = deBQ(f); B.push(e); if (e.tipo !== 'holiday') { const k = serie(e); (porSerie.get(k) || porSerie.set(k, []).get(k)).push(e); } }
        const F = ffs.map(deFF), porF = new Map();
        F.forEach(f => { const k = serie(f); (porF.get(k) || porF.set(k, []).get(k)).push(f); });
        const usados = new Set(), out = [];
        for (const f of F) {
            const k = serie(f), cand = (porSerie.get(k) || []).filter(b => !usados.has(b) && mismaUnidad(f, b)), hermanos = porF.get(k);
            const cerca = (b, x, h) => Math.abs(b.ms - x.ms) <= h;
            let c = cand.filter(b => b.hora === 'exact' ? cerca(b, f, 90 * MIN) : cerca(b, f, 14 * HORA)), otraFecha = false;
            if (c.length > 1) { const p = c.filter(b => mismoAnterior(f, b)); c = p.length === 1 ? p : []; }
            else if (!c.length && SEMANALES.has(f.id)) {
                // Mismo dato con la fecha movida por un festivo: solo si es el único de esos días y traen el mismo anterior.
                const s = cand.filter(b => cerca(b, f, 36 * HORA) && !hermanos.some(h => h !== f && cerca(b, h, 36 * HORA)));
                if (s.length === 1 && mismoAnterior(f, s[0])) { c = s; otraFecha = true; }
            }
            const b = c.length === 1 && (otraFecha || !hermanos.some(h => h !== f && cerca(c[0], h, 90 * MIN) && !mismoAnterior(f, c[0]))) ? c[0] : null;
            if (!b) { out.push(f); continue; }
            usados.add(b);
            // Mismo dato y hora, pero otro valor anterior: las fuentes no miden igual (signo, revisión). Se queda entero el de biquote.
            if (f.prevFF && (b.prev !== null || b.rev !== null) && !mismoAnterior(f, b)) { b.imp = Math.max(b.imp, f.imp); b.fase = b.fase || f.fase; b.fechaFF = f.fechaFF; b.nombreFF = f.nombreFF; out.push(b); continue; }
            if (!b.unidad && !b.mult && f.unidad) b.unidad = f.unidad;
            out.push(Object.assign(b, { ms: f.ms, hora: 'exact', imp: Math.max(b.imp, f.imp), fase: f.fase || b.fase, nombre: f.nombreFF, nombreFF: f.nombreFF, fechaFF: f.fechaFF, estFF: f.estFF, prevFF: f.prevFF, actFF: f.actFF, fuente: 'bf', otraFecha }));
        }
        B.forEach(b => { if (!usados.has(b)) out.push(b); });
        // Fechas oficiales de los datos clave que no trae ninguna fuente. Con `habitual`, esa semana el dato sale otro día:
        // una fila que solo trae biquote, puesta en el día de siempre, pasa al oficial.
        for (const o of oficiales || []) {
            const f = TABLA.find(x => (o.guia ? x.guia === o.guia : x.id === o.id)), margen = (o.guia === 'jobless' ? 3 : 6) * DIA;
            const mio = e => (o.guia ? e.guia === o.guia : e.pais === 'US' && e.id === o.id);
            const suyo = e => mio(e) || (o.guia === 'jobless' && e.pais === 'US' && e.id.startsWith('peticiones')); // las tres series salen juntas
            if (o.habitual) out.filter(e => suyo(e) && e.fuente === 'b' && Math.abs(e.ms - o.habitual) < 12 * HORA).forEach(e => {
                if (out.some(x => x !== e && x.pais === 'US' && x.id === e.id && x.per === e.per && Math.abs(x.ms - o.ms) < 12 * HORA)) out.splice(out.indexOf(e), 1); // ya está en su día
                else { e.ms = o.ms; e.otraFecha = true; }
            });
            if (!f || out.some(e => mio(e) && Math.abs(e.ms - o.ms) < margen)) continue;
            const e = base({ pais: 'US', id: f.id, per: '', fase: '', es: f.es, sentido: f.sentido, guia: f.guia }, o.ms, o.imp);
            out.push(Object.assign(e, { moneda: 'USD', nombre: o.nombre, fuente: 'o', tipo: 'indicator' }));
        }
        const claves = new Set();
        for (const e of out) {
            let k = e.moneda + '@' + new Date(e.ms).toISOString() + '#' + (MONEDA_DE[e.pais] || e.pais === 'EU' ? '' : e.pais.toLowerCase() + '-') + e.id + (e.per ? '-' + e.per : '');
            if (claves.has(k)) k += '~' + slug(e.eventId || e.nombre);
            for (let i = 2; claves.has(k); i++) k += '~' + i;
            claves.add(e.clave = k);
        }
        // El nivel de un índice (IPC 337.196) va detrás de su mensual y su interanual, que son los que se siguen
        const dato = e => e.pais + '|' + e.id + '|' + e.ms + '|' + e.imp, conPeriodo = new Set(out.filter(e => e.per).map(dato));
        out.forEach(e => { e.turno = !e.per && !e.unidad && !e.mult && conPeriodo.has(dato(e)) ? e.clave + '-~' : e.clave; });
        return out.sort(orden);
    }
    // A la misma hora, primero lo más importante, y entre iguales lo que explica la guía.
    function orden(a, b) { return a.ms - b.ms || b.imp - a.imp || (b.guia ? 1 : 0) - (a.guia ? 1 : 0) || (b.nombreFF ? 1 : 0) - (a.nombreFF ? 1 : 0) || (a.turno < b.turno ? -1 : 1); }

    // ¿La fuente suele publicar cifra? Discursos, actas y subastas no la traen.
    function subasta(e) { return /auction$/i.test(e.nombre); }
    function conResultado(e) { return e.fuente.includes('b') && e.tipo === 'indicator' && !subasta(e); }
    function publicado(e) { return e.act !== null || !!e.actFF; }

    function titulo(e, en) { return en ? e.nombre : e.es || e.nombre; }
    // "mensual", "trimestral, final"; en inglés el nombre ya lo lleva
    function coletilla(e) { return e.es ? [e.per && PERIODOS[e.per][0], e.fase && FASES[e.fase][0]].filter(Boolean).join(', ') : ''; }
    function tituloCompleto(e, en) { const c = en ? '' : coletilla(e); return titulo(e, en) + (c ? ', ' + c : ''); }

    /* ── Días en la zona elegida ── */
    const RANGOS = ['ayer', 'hoy', 'manana', 'semana', 'proxima'];
    function diaDe(ms, tz) { const p = Tz().getZonedParts(ms, tz); return { year: p.year, month: p.month, day: p.day }; }
    function claveDia(d) { return d.year + '-' + String(d.month).padStart(2, '0') + '-' + String(d.day).padStart(2, '0'); }
    function inicio(d, tz) {
        let ms = Tz().zonedTimeToUtc({ ...d, hour: 0, minute: 0, second: 0 }, tz).getTime();
        for (let i = 0; i < 12 && diaDe(ms, tz).day !== d.day; i++) ms += 15 * MIN; // zonas donde el cambio de hora se come las 00:00
        return ms;
    }
    // Días {year,month,day} de un botón. Las semanas van de lunes a domingo.
    function diasDe(rango, now, tz) {
        const mas = Tz().addDaysYMD, hoy = diaDe(now, tz), lunes = -((new Date(Date.UTC(hoy.year, hoy.month - 1, hoy.day)).getUTCDay() + 6) % 7);
        const [a, n] = { ayer: [-1, 1], hoy: [0, 1], manana: [1, 1], semana: [lunes, 7], proxima: [lunes + 7, 7] }[rango];
        return Array.from({ length: n }, (_, i) => mas(hoy, a + i));
    }
    // Eventos por día: [{dia, clave, ms, festivos, eventos}]. Un festivo es un día de calendario, no un instante.
    function porDias(eventos, dias, tz) {
        const m = new Map(dias.map(d => [claveDia(d), { dia: d, clave: claveDia(d), ms: inicio(d, tz), festivos: [], eventos: [] }]));
        const vistos = new Set();
        for (const e of eventos) {
            const soloFecha = e.hora === 'date', g = m.get(soloFecha ? new Date(e.ms).toISOString().slice(0, 10) : claveDia(diaDe(e.ms, tz)));
            if (!g) continue;
            if (e.tipo !== 'holiday') { g.eventos.push(e); continue; }
            const k = g.clave + e.pais; // un país puede traer el mismo festivo dos veces
            if (!vistos.has(k)) { vistos.add(k); g.festivos.push(e); }
        }
        return [...m.values()];
    }

    /* ── Filtros ── {imp:[3,2], mon:['USD'] o 'todas'} */
    const FILTRO = { imp: [3, 2], mon: ['USD'] };
    function leerFiltro(guardado, viejo) {
        try {
            const f = JSON.parse(guardado);
            const imp = f.imp.filter(x => x === 1 || x === 2 || x === 3), mon = f.mon === 'todas' ? 'todas' : f.mon.filter(x => MONEDAS.includes(x));
            return { imp: [...new Set(imp)].sort((a, b) => b - a), mon };
        } catch (e) { return { imp: [3, 2], mon: viejo === 'all' ? 'todas' : ['USD'] }; }
    }
    function pasa(e, f) { return (f.mon === 'todas' || f.mon.includes(e.moneda)) && (e.tipo === 'holiday' || f.imp.includes(Math.max(1, e.imp))); }

    /* ── Descarga y copia guardada ── */
    const CLAVE = 'suite_noticias_v1', CAL = 'suite_cal_v1', TTL = 10 * MIN, TTL_PROXIMA = 60 * MIN, ESPERA = 12000, MAX = 500, SOLAPE = 14 * HORA;
    const API = 'https://biquote.io/api/calendar';
    const iso = ms => new Date(ms).toISOString().replace('.000', '');
    // Lunes 00:00 UTC de la semana de `ms`: así se guardan las semanas, sin depender de la zona elegida
    function lunesUTC(ms) { const d = Math.floor(ms / DIA); return (d - ((d + 3) % 7)) * DIA; }

    /* env: {fetch, almacen, ahora(), zona(), urlFF(), oficiales(a,b), alCambiar()} */
    function crear(env) {
        const est = { ff: { at: 0, ok: 0, ev: [] }, sem: {}, hist: {} }, fuente = { ff: { error: false, fallos: 0, prox: 0 }, bq: { error: false, fallos: 0, prox: 0 } };
        let cargando = null, unidos = null, sondeos = {}, guardadoFalla = false;
        const guardar = (k, v) => { try { env.almacen.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
        const leerJSON = k => { try { return JSON.parse(env.almacen.getItem(k)); } catch (e) { return null; } };
        const cambio = () => { unidos = null; };

        function cargarGuardado() {
            const g = leerJSON(CLAVE), ahora = env.ahora(), hora = x => (Number.isFinite(x) && x > 0 && x <= ahora + MIN ? x : 0);
            const F = x => (Array.isArray(x) ? x : []).filter(f => f && Number.isFinite(f.ms) && typeof f.n === 'string');
            if (g && g.v === 1) {
                if (g.ff && hora(g.ff.at) && g.ff.at >= est.ff.at) { // lo guardado nunca pisa algo más nuevo que acaba de llegar
                    est.ff.at = g.ff.at; est.ff.ok = hora(g.ff.ok); est.ff.ev = F(g.ff.ev).filter(f => MONEDAS.includes(f.m)); }
                for (const k of Object.keys(g.sem || {})) if (hora(g.sem[k].at) && !(est.sem[k] && est.sem[k].at > g.sem[k].at)) est.sem[k] = { at: g.sem[k].at, ev: F(g.sem[k].ev).filter(f => PAISES.includes(f.p)) };
                for (const k of Object.keys(g.hist || {})) if (hora(g.hist[k].at)) est.hist[k] = { at: g.hist[k].at, ev: F(g.hist[k].ev) };
            } else {
                // Primera vez con esta versión: vale lo que guardó la anterior, que venía solo de ForexFactory
                const c = leerJSON(CAL);
                if (c && hora(c.at) && Array.isArray(c.events)) { est.ff.at = c.at; est.ff.ev = c.events.map(filaFF).filter(Boolean); }
            }
            cambio();
        }
        // Hoy, Sesión y la calculadora pueden estar guardando a la vez: gana lo más nuevo de cada parte.
        function guardarTodo() {
            const g = leerJSON(CLAVE);
            if (g && g.v === 1) {
                if (g.ff && g.ff.at > est.ff.at && g.ff.at <= env.ahora()) { est.ff.at = g.ff.at; est.ff.ok = g.ff.ok <= env.ahora() ? g.ff.ok : 0; est.ff.ev = (g.ff.ev || []).filter(f => f && Number.isFinite(f.ms) && typeof f.n === 'string' && MONEDAS.includes(f.m)); }
                for (const k of Object.keys(g.sem || {})) if (g.sem[k].at <= env.ahora() && (!est.sem[k] || g.sem[k].at > est.sem[k].at)) est.sem[k] = { at: g.sem[k].at, ev: (g.sem[k].ev || []).filter(f => f && Number.isFinite(f.ms) && typeof f.n === 'string' && PAISES.includes(f.p)) };
            }
            const corte = lunesUTC(env.ahora()) - 7 * DIA;
            if (Object.keys(est.sem).some(k => +k > corte)) for (const k of Object.keys(est.sem)) if (+k < corte) delete est.sem[k];
            const hs = Object.keys(est.hist).sort((a, b) => est.hist[b].at - est.hist[a].at);
            hs.slice(25).forEach(k => delete est.hist[k]);
            guardadoFalla = !guardar(CLAVE, { v: 1, ff: est.ff, sem: est.sem, hist: est.hist });
            cambio();
            if (atDatos()) guardar(CAL, { at: atDatos(), events: paraOtros() });
        }
        function atBQ() { const s = est.sem[lunesUTC(env.ahora())]; return s ? s.at : 0; }
        function atDatos() { return Math.max(est.ff.at, atBQ()); }

        // Las semanas se guardan con unas horas de solape: ahí valen las filas de la que se descargó más tarde.
        // Una descarga más nueva solo quita filas de su propia semana: en el solape, quien no trae un dato no demuestra que ya no exista.
        // Va delante la más nueva: si un dato cambió de semana, `unir` se queda con su primera copia
        function filasBQ() {
            const l = Object.keys(est.sem).map(k => ({ a: +k - SOLAPE, b: +k + 7 * DIA + SOLAPE, at: est.sem[k].at, ev: est.sem[k].ev })).sort((x, y) => y.at - x.at);
            return [].concat(...l.map(s => s.ev.filter(f => !l.some(o => o.at > s.at && o.ev.length && f.ms >= o.a + SOLAPE && f.ms < o.b - SOLAPE))));
        }
        function eventos() {
            if (unidos) return unidos;
            const bq = filasBQ(), a = lunesUTC(env.ahora()) - DIA;
            return unidos = unir(bq, est.ff.ev, atDatos() && env.oficiales ? env.oficiales(a, a + 24 * DIA) : []);
        }
        // Lo de impacto alto y medio, con los nombres de campo de siempre. `titulo` (en español) es nuevo y opcional.
        function paraOtros() {
            const a = lunesUTC(env.ahora()) - DIA, nivel = { 3: 'High', 2: 'Medium' }, g = s => s.replace(/\u2212/g, '-');
            return eventos().filter(e => e.imp >= 2 && e.hora !== 'date' && e.tipo !== 'holiday' && e.ms >= a).map(e => {
                const v = valores(e);
                return { title: e.nombre, titulo: tituloCompleto(e), currency: e.moneda, date: e.fechaFF || iso(e.ms), impact: nivel[e.imp], forecast: g(v.est), previous: g(v.prev), actual: g(v.act) };
            });
        }

        async function pedir(url) {
            const c = new AbortController(), r = setTimeout(() => c.abort(), ESPERA);
            try {
                const res = await env.fetch(url, { cache: 'no-store', credentials: 'omit', referrerPolicy: 'no-referrer', signal: c.signal });
                if (!res.ok) throw new Error('http ' + res.status);
                return await res.json();
            } finally { clearTimeout(r); }
        }
        async function pedirBQ(a, b, paises, nivel) {
            const j = await pedir(API + '?from=' + encodeURIComponent(iso(a)) + '&to=' + encodeURIComponent(iso(b)) + '&countries=' + (paises || PAISES).join(',') + '&limit=' + MAX);
            if (!Array.isArray(j)) throw new Error('respuesta rara');
            if (j.length >= MAX && b - a > DIA && (nivel || 0) < 3) { // llegó cortada: por mitades
                const m = a + Math.round((b - a) / 2 / HORA) * HORA, [x, y] = await Promise.all([pedirBQ(a, m, paises, (nivel || 0) + 1), pedirBQ(m, b, paises, (nivel || 0) + 1)]);
                return x.concat(y);
            }
            const f = j.map(filaBQ).filter(Boolean);
            if (j.length && !f.length) throw new Error('respuesta rara');
            return f;
        }
        async function traerFF() {
            const d = await pedir(env.urlFF());
            if (!d || !Array.isArray(d.events)) throw new Error('sin eventos');
            const ev = d.events.map(filaFF).filter(Boolean), hora = Date.parse(d.updated), fin = env.ahora();
            if (d.events.length && !ev.length) throw new Error('respuesta rara');
            // Solo trae la semana en curso (de domingo a sábado, hora de Nueva York): los días anteriores se conservan 10 días.
            const ms0 = ev.length ? Math.min(...ev.map(e => e.ms)) : fin, d0 = diaDe(ms0, 'America/New_York');
            const domingo = inicio(Tz().addDaysYMD(d0, -new Date(Date.UTC(d0.year, d0.month - 1, d0.day)).getUTCDay()), 'America/New_York');
            est.ff.ev = est.ff.ev.filter(e => e.ms < domingo && e.ms > fin - 10 * DIA).concat(ev);
            est.ff.at = hora <= fin ? hora : fin;
        }
        async function traerSemana(k) {
            const ev = await pedirBQ(k - SOLAPE, k + 7 * DIA + SOLAPE);
            if (!ev.length && est.sem[k] && est.sem[k].ev.length) throw new Error('vacía');
            est.sem[k] = { at: env.ahora(), ev };
        }
        function resultado(f, r) {
            const malo = r.some(x => x.status === 'rejected'), bueno = r.some(x => x.status === 'fulfilled');
            f.error = malo; f.fallos = malo ? f.fallos + 1 : 0;
            f.prox = malo ? env.ahora() + Math.min(TTL, 30000 * Math.pow(2, f.fallos - 1)) : 0;
            return bueno;
        }
        // Trae lo que haya caducado. true = llegó algo nuevo. Con `forzar`, todo.
        function cargar(forzar) {
            if (cargando) return cargando;
            const t = env.ahora(), lunes = lunesUTC(t), semanas = [lunes, lunes + 7 * DIA];
            if (t - lunes < 2 * DIA || t - lunes > 6.4 * DIA) semanas.push(t - lunes < 2 * DIA ? lunes - 7 * DIA : lunes + 14 * DIA); // "Ayer" en lunes, y zonas donde ya es lunes
            const toca = (at, ttl, f) => forzar || (t - at >= ttl && t >= f.prox);
            const pf = toca(est.ff.ok, TTL, fuente.ff), ks = semanas.filter(k => toca(est.sem[k] ? est.sem[k].at : 0, k === lunes ? TTL : TTL_PROXIMA, fuente.bq));
            if (!pf && !ks.length) return Promise.resolve(false);
            return cargando = (async () => {
                try {
                    const [a, b] = await Promise.all([
                        pf ? Promise.allSettled([traerFF()]) : [],
                        ks.length ? Promise.allSettled(ks.map(traerSemana)) : []]);
                    const x = pf && resultado(fuente.ff, a), y = ks.length > 0 && resultado(fuente.bq, b);
                    if (x) est.ff.ok = env.ahora();
                    if (x || y) guardarTodo();
                    return !!(x || y);
                } finally { cargando = null; if (env.alCambiar) env.alCambiar(); }
            })();
        }

        /* Sondeo tras publicarse: cada 30 s los primeros 10 min, cada 2 hasta la media hora, cada 5 hasta la hora. */
        const paso = edad => (edad < 10 * MIN ? 30000 : edad < 30 * MIN ? 2 * MIN : 5 * MIN);
        function pendientes(interesa) { const t = env.ahora(); return eventos().filter(e => e.ms <= t && t - e.ms < HORA && !publicado(e) && conResultado(e) && !e.otraFecha && interesa(e)); }
        // Milisegundos hasta la próxima consulta (o hasta la próxima publicación); null si no hay nada que esperar
        function proximoSondeo(interesa) {
            const t = env.ahora(), p = pendientes(interesa).map(e => Math.max(0, (sondeos[e.clave] || 0) + paso(t - e.ms) - t));
            const n = eventos().find(e => e.ms > t && conResultado(e) && interesa(e));
            if (n) p.push(n.ms - t + 5000);
            return p.length ? Math.min(...p) : null;
        }
        async function sondear(interesa) {
            const t = env.ahora(), p = pendientes(interesa).filter(e => (sondeos[e.clave] || 0) + paso(t - e.ms) <= t + 500);
            if (!p.length) return false;
            p.forEach(e => { sondeos[e.clave] = t; });
            let hay = false;
            try {
                const ev = await pedirBQ(Math.min(...p.map(e => e.msBQ)) - MIN, Math.max(...p.map(e => e.msBQ)) + MIN, [...new Set(p.map(e => e.pais))]);
                const nuevos = new Map(ev.map(f => [f.id, f]));
                for (const k of Object.keys(est.sem)) est.sem[k].ev = est.sem[k].ev.map(f => { const n = nuevos.get(f.id); if (!n) return f; if ('a' in n && !('a' in f)) hay = true; return 'a' in f && !('a' in n) ? f : n; });
                if (hay) guardarTodo();
            } catch (e) { /* se vuelve a intentar en el siguiente turno */ }
            if (hay && env.alCambiar) env.alCambiar();
            return hay;
        }

        // Resultados anteriores de un indicador, del más viejo al más nuevo: [{ms, v}]
        async function historia(e) {
            if (!conResultado(e)) return [];
            const k = e.eventId, g = est.hist[k], t = env.ahora(), dar = f => {
                const l = (f || []).filter(x => x.ev === k && 'a' in x && x.ms < e.msBQ - HORA).sort((a, b) => a.ms - b.ms).map(x => ({ ms: x.ms, v: x.a }));
                if (e.act !== null) l.push({ ms: e.ms, v: e.act });
                return l.slice(-6);
            };
            const fresca = g && t - g.at < 12 * HORA && !g.ev.some(x => !('a' in x) && x.ms < t - 5 * MIN && x.ms > g.at - 5 * MIN);
            if (fresca) return dar(g.ev);
            try {
                const j = await pedir(API + '/' + encodeURIComponent(k) + '/history');
                if (!Array.isArray(j)) throw new Error('respuesta rara');
                est.hist[k] = { at: t, ev: j.slice(0, 60).map(filaBQ).filter(Boolean) };
                guardarTodo();
                return dar(est.hist[k].ev);
            } catch (x) { if (g) return dar(g.ev); throw x; }
        }

        return {
            cargarGuardado, cargar, eventos, sondear, proximoSondeo, pendientes, historia, paraOtros,
            estado: () => ({ cargando: !!cargando, hay: atDatos() > 0, at: atDatos(), ff: { at: est.ff.at, error: fuente.ff.error }, bq: { at: atBQ(), error: fuente.bq.error }, sinGuardar: guardadoFalla }),
            tiene: k => !!est.sem[k], otraVez: () => { fuente.ff.prox = fuente.bq.prox = 0; }, refrescar: cambio
        };
    }

    const api = {
        crear, unir, reconocer, filaBQ, filaFF, leer, formato, formatoFF, escala, valores, veredicto, enUnidades, subasta, conResultado, publicado, titulo, coletilla, tituloCompleto,
        RANGOS, diasDe, porDias, lunesUTC, leerFiltro, pasa, FILTRO, MONEDAS, PAISES, NOMBRE_PAIS, TABLA, TTL
    };
    global.Noticias = api;
    if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
