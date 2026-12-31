// Centralized application JS

// ============================================================
// Internationalization (ES / EN)
// ============================================================
const translations = {
    es: {
        title: 'Horarios de Mercados Financieros',
        m: {
            sydney: 'Sídney', tokyo: 'Tokio', london: 'Londres', ny: 'Nueva York', nasdaq: 'NASDAQ',
            short: { sydney: 'Sídney', tokyo: 'Tokio', london: 'Londres', ny: 'NY', nasdaq: 'NASDAQ' },
            kz: { asia: 'Asia', london: 'Londres (apertura)', ny: 'Nueva York (AM)', ny_pm: 'Nueva York (tarde)', london_close: 'Cierre de Londres' },
            kz_ny_widget: 'NY mañana', kz_short: { asia: 'Asia', london: 'Londres', ny: 'Nueva York', ny_pm: 'NY tarde', london_close: 'Cierre Londres' },
            and: ' y ',
            closed_by: 'Cerrado por {0}',
            fx_closed: 'Mercado de divisas cerrado',
            kz_one: 'Killzone {0}',
            kz_many: 'Killzones {0}',
            kz_none: 'Fuera de killzone',
            opens: 'Abre {0}',
            closes: 'Cierra {0}',
            until: 'Hasta las {0}',
            until2: 'Hasta las {0} y las {1}',
            next: {
                week: 'Empieza la semana en divisas', sydney: 'Sesión de Oceanía', tokyo: 'Sesión de Asia',
                london: 'Sesión de Europa', ny: 'Solape con Londres',
                end_london: 'Fin del solape con Nueva York', end_ny: 'Baja la liquidez',
                nasdaq: 'Acciones EE. UU.', early: 'Cierre temprano, {0}',
                funding: 'Funding', funding_daily: 'Funding y cierre de vela diaria', funding_note: 'BTC, ETH y las grandes, cada 8 h',
                est: 'est. {0}'
            }
        },
        ui: {
            session: 'Sesión', journal: 'Jornada', site: 'Páginas', sections: 'Secciones', register: 'Registrar operación',
            tabs: { cripto: 'Cripto', forex: 'Forex', acciones: 'Acciones', noticias: 'Noticias' },
            markets: 'Estado de los mercados',
            state: { open: 'abierto', soon: 'abre pronto', closed: 'cerrado' },
            tz_button: 'Cambiar zona horaria, {0}',
            bell_on: 'Notificaciones, activas', bell_off: 'Notificaciones, apagadas',
            phone: 'teléfono', device: 'dispositivo',
            today_at: 'hoy a las {0}', on_at: 'el {0} a las {1}', at: 'a las {0}', today: 'Hoy', tomorrow: 'Mañana',
            close: 'Cerrar', undo: 'Deshacer', saved_alarm: 'Alarma guardada', deleted_alarm: 'Alarma eliminada'
        },
        notice: {
            holiday: 'Divisas y acciones cerradas. Reabren {0}, con {1}. Cripto sigue abierto.',
            holiday_soon: 'Las divisas cierran {0}.',
            weekend_title: 'Fin de semana.',
            weekend: 'Divisas cerradas hasta {0}. Cripto sigue abierto.',
            stocks: 'El NASDAQ no abre hoy. Las divisas siguen abiertas.',
            early: 'El NASDAQ cierra {0}.',
            early_done: 'El NASDAQ cerró {0}.'
        },
        stocks: {
            title: 'Bolsa de EE. UU.',
            open: 'Abierto', closed: 'Cerrado', done: 'Sesión terminada', weekend: 'Cerrado, fin de semana',
            ny_time: 'En Nueva York son las {0}', next_at: '{0} a las {1}. ',
            open_label: 'Apertura', lunch: 'Almuerzo, zona tranquila', close_label: 'Cierre',
            closures: 'Próximos cierres', closes_at: 'Cierra a las {0}'
        },
        forex: { title: 'Sesiones', local_time: 'Hora local', lunch: 'Almuerzo', day: 'Día' },
        status: {
            closed: 'Cerrado',
            closed_holiday: 'Cerrado (Feriado: {0})',
            open: 'Mercado abierto',
            opens_in: 'Abre en {0} min',
            liquidity_limited: 'Liquidez limitada (Feriado)',
            open_high_spreads: 'Mercado abierto (Spreads altos)'
        },
        elapsed: 'Transcurrido',
        early_close: 'Cierre temprano por feriado',
        countdown: { opens_in: 'Abre en {0}', closes_in: 'Cierra en {0}', in: 'En {0}', in_min: 'en {0}' },
        kz: { title: 'Killzones' },
        timeline: {
            title: 'Solapamiento de sesiones',
            slider: 'Recorrer el día',
            now: 'Ahora',
            hint: 'Arrastra la marca para ver otra hora.',
            no_sessions: 'Sin sesiones activas',
            liquidity: 'liquidez {0}',
            key: {
                open: 'Abierta', closed: 'Cerrada', on: 'Activa ahora', off: 'Fuera de hora', killzone: 'Killzone',
                sb: 'Silver Bullet', sb_vol: 'Silver Bullet o hora volátil', overlap: 'Solape'
            }
        },
        crypto: {
            title: 'Cripto',
            liquidity_label: 'Liquidez ahora',
            level: { high: 'Alta', medium_high: 'Media-alta', medium: 'Media', low: 'Baja' },
            level_n: 'Nivel {0} de 4',
            window: {
                golden: 'Golden hour, Londres y Nueva York a la vez',
                ny: 'Sesión de Nueva York',
                asia: 'Sesión de Asia',
                dead: 'Entre sesiones',
                weekend: 'Fin de semana, un nivel menos en todas las ventanas',
                holiday: '{0}: divisas cerradas, puede haber menos volumen',
                holiday_stocks: '{0}: bolsa de EE. UU. cerrada, un nivel menos en todas las ventanas',
                holiday_london: 'Festivo en Londres, un nivel menos en todas las ventanas'
            },
            next_golden: 'Golden hour en {0}',
            closing_golden: 'Quedan {0}',
            best: { title: 'Mejores ventanas', liquidity: 'Liquidez', yours: 'Tu hora', golden: 'Golden hour', ny: 'Sesión de Nueva York', asia: 'Sesión de Asia' },
            clocks: {
                title: 'Relojes',
                funding: 'Funding de perpetuos', funding_note: 'Cada 8 h en BTC, ETH y casi todas las grandes; en otras, cada 4 h o menos',
                daily: 'Cierre de vela diaria',
                cme: 'Futuros de BTC en CME', cme_open: 'Abierto 24/7', cme_closed: 'En pausa',
                cme_next: 'Pausa habitual: {0}', cme_until: 'Mantenimiento de {0}',
                halving: 'Halving de Bitcoin', halving_note: 'Fecha estimada',
                year: '{0} año', years: '{0} años', month: '{0} mes', months: '{0} meses', days: '{0} días'
            }
        },
        news: {
            title: 'Noticias',
            days: 'Días', range: { ayer: 'Ayer', hoy: 'Hoy', manana: 'Mañana', semana: 'Semana', proxima: 'Próxima' }, go_today: 'Ir a hoy',
            currency: 'Moneda', all: 'Todas',
            f: { title: 'Filtros', open: 'Filtros: {0}', impact: 'Impacto', all_cur: 'Todas', n_cur: '{0} monedas', all_imp: 'todo impacto', no_imp: 'sin impacto' },
            as_of: 'de las {0}', as_of_yesterday: 'de ayer {0}', as_of_date: 'del {0}',
            loading: 'Cargando el calendario…',
            error: 'No se pudo cargar el calendario',
            error_hint: 'Revisa tu conexión. La guía de abajo funciona sin internet.',
            offline_ok: 'La guía de abajo funciona sin internet.',
            offline: 'Sin conexión.', stale: 'No se pudo actualizar.', stale_hint: 'Ves los datos guardados {0}.',
            no_bq: 'Sin resultados nuevos.', no_bq_hint: 'biquote no responde. Ves los {0}.', no_bq_never: 'biquote no responde. Solo hay horario y estimados de esta semana.',
            no_ff: 'Falta una fuente.', no_ff_hint: 'ForexFactory no responde. La hora y el estimado son de biquote.',
            retry: 'Reintentar', update: 'Actualizar', updating: 'Actualizando…',
            credit: 'Datos {0}. Fuentes: ForexFactory y biquote.',
            empty: { ayer: 'Sin noticias ayer', hoy: 'Sin noticias hoy', manana: 'Sin noticias mañana', semana: 'Sin noticias esta semana', proxima: 'Sin noticias la próxima semana' },
            empty_hint: 'No hay datos programados con estos filtros.',
            next_is: 'Lo próximo: {0}, {1} a las {2}.', see: { manana: 'Ver mañana', semana: 'Ver la semana', proxima: 'Ver la próxima semana' },
            empty_filter: 'Nada con estos filtros', empty_filter_one: 'Hay 1 noticia de otra moneda o impacto.', empty_filter_many: 'Hay {0} noticias de otras monedas o impactos.', show_all: 'Ver todas',
            missing: 'Sin datos de estos días', missing_hint: 'Se necesita conexión para cargarlos.',
            holiday: 'Festivo, {0}:', all_day: 'Día',
            impact_high: 'Impacto alto', impact_med: 'Impacto medio', impact_low: 'Impacto bajo',
            high: 'Alto', med: 'Medio', low: 'Bajo',
            risk: 'Ventana de riesgo, {0}',
            actual: 'Real', forecast: 'Est.', previous: 'Prev.', estimate: 'Estimado', prev: 'Anterior', no_est: 'Sin estimado',
            revised: 'Revisado, antes {0}',
            waiting: 'Esperando el resultado', no_result: 'Sin resultado', no_result_hint: 'La fuente todavía no lo ha publicado.',
            out: 'Sale {0}',
            vs: { better: 'Mejor de lo esperado', worse: 'Peor de lo esperado', above: 'Por encima de lo esperado', below: 'Por debajo de lo esperado', inline: 'En línea con lo esperado',
                more: '{0} por encima', less: '{0} por debajo', by: 'por {0}', points: '{0} puntos', none: 'No hay un estimado con el que compararlo.' },
            hist: 'Últimos {0} resultados', hist_loading: 'Cargando los resultados anteriores…', hist_error: 'No se pudieron cargar los resultados anteriores.', hist_none: 'La fuente no guarda más resultados de este dato.',
            what: 'Qué es',
            alerts: 'Avisos', has_alert: 'Con aviso',
            al_before: '15 min antes', al_before_hint: 'A las {0}', al_before_web: 'A las {0}, si Sesión está abierta',
            al_result: 'Cuando salga el resultado', al_result_hint: 'Con el real, el estimado y el anterior. También con la app cerrada.', al_result_web: 'En la web avisa mientras Sesión esté a la vista.',
            al_result_no: 'No hay una fuente segura para el resultado de este dato.', al_result_on: 'Te avisaremos cuando salga el resultado',
            src_bf: 'Hora y estimado de ForexFactory. Resultado de biquote.', src_b: 'Datos de biquote.', src_f: 'Datos de ForexFactory, que no da resultados.',
            src_o: 'Fecha según el calendario oficial de este dato. Las fuentes aún no lo traen.', other_date: 'biquote lo pone el {0}: las fuentes no coinciden en la fecha.',
            and_more: '{0} y {1} más',
            soon_body: '{0}. Sale en unos 15 min.',
            notify: 'Avisarme 15 min antes', notify_on: 'Te avisaremos 15 min antes',
            notify_at: 'Te avisamos {0}', notify_off: 'Aviso quitado', notify_denied: 'Este {0} no permite avisos. Actívalos en Ajustes.',
            guide: 'Guía de eventos clave',
            approx: '(aprox.)',
            why: 'En el mercado:',
            none: 'Sin fecha publicada',
            events: {
                fomc: {
                    name: 'FOMC, decisión de tasas',
                    long: 'La Fed anuncia tasas a las 14:00 de Nueva York y el presidente habla 30 minutos después. Hay siete u ocho decisiones al año.',
                    why: 'La mayor volatilidad del mes. Los spreads se abren antes del anuncio.'
                },
                pce: {
                    name: 'PCE',
                    long: 'La medida de inflación que más sigue la Fed. Sale una vez al mes, hacia el final, a las 08:30 de Nueva York.',
                    why: 'Por encima de lo esperado, el mercado descuenta menos recortes y baja el riesgo.'
                },
                retail: {
                    name: 'Ventas minoristas',
                    long: 'Consumo de los hogares en EE. UU. Sale a mediados de mes, a las 08:30 de Nueva York.',
                    why: 'Un dato fuerte sube el dólar, retrasa recortes de tasas y presiona al cripto.'
                },
                ppi: {
                    name: 'IPP (PPI)',
                    long: 'Inflación al productor. Sale a mediados de mes, a las 08:30 de Nueva York.',
                    why: 'Adelanta presiones sobre el IPC.'
                },
                ism_svc: {
                    name: 'ISM de servicios',
                    long: 'Actividad del sector servicios, el mayor de EE. UU. Sale el tercer día hábil del mes (en enero, el cuarto), a las 10:00 de Nueva York.',
                    why: 'Un dato fuerte sostiene el dólar.'
                },
                ism_mfg: {
                    name: 'ISM manufacturero',
                    long: 'Actividad industrial. Más de 50 indica expansión. Sale el primer día hábil del mes (en enero, el segundo), a las 10:00 de Nueva York.',
                    why: 'Mueve dólar e índices; en cripto el efecto llega por el NASDAQ.'
                },
                jobless: {
                    name: 'Peticiones de desempleo',
                    long: 'Solicitudes iniciales de subsidio en EE. UU. Sale los jueves a las 08:30 de Nueva York; en semanas con feriado puede adelantarse.',
                    why: 'Una cifra alta debilita el dólar y suele favorecer a BTC; el efecto dura poco.'
                },
                cpi: {
                    name: 'IPC (CPI)',
                    long: 'Inflación al consumidor. Sale una vez al mes, casi siempre entre los días 10 y 14, a las 08:30 de Nueva York.',
                    why: 'El dato mensual con más impacto en BTC junto con la FOMC. Por encima de lo esperado, BTC suele caer; por debajo, subir.'
                },
                nfp: {
                    name: 'Nóminas no agrícolas (NFP)',
                    long: 'Empleo creado en EE. UU. el mes anterior. Suele salir el primer viernes del mes, a las 08:30 de Nueva York.',
                    why: 'Movimientos rápidos en los primeros 15 minutos, a menudo con barrido en ambos sentidos.'
                },
                cme: {
                    name: 'Vencimiento de CME',
                    long: 'Vencen futuros y opciones de BTC y ETH en el CME, el último viernes del mes a las 16:00 de Londres (casi siempre las 11:00 de Nueva York). Si es feriado en los dos sitios, el día hábil anterior.',
                    why: 'Sube la volatilidad en las horas previas y el precio tiende a los strikes con más contratos. Los trimestrales son los más movidos.'
                }
            },
            disclaimer: 'Las fechas aproximadas siguen la regla habitual de cada dato. Confirma en la lista de arriba.'
        },
        notifs: {
            title: 'Notificaciones',
            master: 'Avisos de mercado',
            permission_default: 'Al activarlos, el {0} te pedirá permiso',
            permission_granted: 'Permiso concedido en este {0}',
            permission_granted_web: 'Permiso concedido. Suenan solo con Sesión abierta',
            permission_denied: 'Tócalo para volver a pedir permiso',
            permission_unsupported: 'Este {0} no puede mostrar avisos',
            blocked: 'Avisos bloqueados.',
            blocked_app: 'Si el teléfono no pregunta, actívalos en Ajustes, Aplicaciones, Trading Suite, Notificaciones.',
            blocked_web: 'Si el navegador no pregunta, actívalos en los ajustes de este sitio, junto a la dirección.',
            macro_title: 'Noticias', macro_hint: '5 min antes',
            day_title: 'A lo largo del día', day_hint: 'al empezar',
            add: 'Añadir alarma',
            also: 'También a las {0} y las {1}',
            approx: 'Fecha aproximada. Sonará cuando se confirme', approx_date: 'hacia el {0}',
            preset: {
                fomc: 'FOMC', nfp: 'Nóminas (NFP)', cpi: 'IPC (CPI)', cme: 'Vencimiento de CME',
                openNasdaq: 'Abre NASDAQ', openNY: 'Abre Nueva York', openLondon: 'Abre Londres',
                openTokyo: 'Abre Tokio', openSydney: 'Abre Sídney', goldenHour: 'Golden hour de cripto',
                kzLondon: 'Killzone Londres (apertura)', kzNy: 'Killzone Nueva York (AM)', kzNyPm: 'Killzone Nueva York (tarde)',
                kzLondonClose: 'Killzone Cierre de Londres', kzAsia: 'Killzone Asia', silverBullet: 'Silver Bullet'
            },
            // Textos de los avisos del sistema
            preset_msg: {
                fomc: 'FOMC en 5 min · Decisión de tasas — máxima volatilidad',
                nfp: 'NFP en 5 min · Datos de empleo US — alta volatilidad',
                cpi: 'CPI en 5 min · Inflación US — atento al BTC',
                cme: 'CME en 5 min · Vencimiento de futuros',
                openNasdaq: 'NASDAQ acaba de abrir',
                openNY: 'New York Forex acaba de abrir',
                openLondon: 'London acaba de abrir — alta liquidez',
                openTokyo: 'Tokyo acaba de abrir',
                openSydney: 'Sydney acaba de abrir',
                goldenHour: 'Golden Hour comienza ahora · London + NY → máxima liquidez cripto',
                kzLondon: 'Killzone de London (apertura) comienza ahora — alta probabilidad',
                kzNy: 'Killzone de Nueva York (AM) comienza ahora — alta probabilidad',
                kzNyPm: 'Killzone de Nueva York (tarde) comienza ahora — alta probabilidad',
                kzLondonClose: 'Killzone del cierre de London comienza ahora',
                kzAsia: 'Killzone de Asia comienza ahora',
                silverBullet: 'Silver Bullet comienza ahora · ventana de 1h de alta precisión'
            },
            fin_lista: { title: 'Abre Trading Suite', body: 'Llevas casi tres meses sin abrirla. Ábrela para seguir recibiendo los avisos de sesiones' },
            form: {
                title_add: 'Nueva alarma', title_edit: 'Editar alarma',
                time: 'Hora', message: 'Mensaje', message_placeholder: 'Ej. revisar posiciones', days: 'Días',
                cancel: 'Cancelar', save: 'Guardar', default_message: '⏰ Alarma', default_name: 'Alarma',
                time_error: 'Escribe la hora.',
                rings: 'Suena {0}. Usa la hora del {1}.', rings_all: 'Sin días marcados, suena todos los días. Usa la hora del {0}.'
            },
            day_short: { 0: 'D', 1: 'L', 2: 'M', 3: 'X', 4: 'J', 5: 'V', 6: 'S' },
            day_min: { 0: 'dom', 1: 'lun', 2: 'mar', 3: 'mié', 4: 'jue', 5: 'vie', 6: 'sáb' },
            day_long: { 0: 'Domingo', 1: 'Lunes', 2: 'Martes', 3: 'Miércoles', 4: 'Jueves', 5: 'Viernes', 6: 'Sábado' },
            mine: 'Tuya, {0}', mine_tz: 'Tuya, {0} del {1}, {2}',
            edit: 'Editar {0}', delete: 'Eliminar {0}', toggle: 'Activar {0}',
            delete_confirm: '¿Eliminar «{0}»?', confirm_yes: 'Eliminar', confirm_no: 'Conservar',
            every_day: 'todos los días', weekdays: 'lun a vie'
        },
        tz_picker: {
            title: 'Zona horaria',
            search: 'Buscar ciudad',
            search_placeholder: 'Madrid, Tokio…',
            use_system: 'Usar la del {0}', differs: 'Ves las horas de {0}, pero tu {1} está en {2}.',
            no_results: 'Ninguna ciudad coincide con «{0}».',
            groups: { americas: 'América', europe: 'Europa', asia: 'Asia', oceania: 'Oceanía', africa: 'África' }
        }
    },
    en: {
        title: 'Market Session Times',
        m: {
            sydney: 'Sydney', tokyo: 'Tokyo', london: 'London', ny: 'New York', nasdaq: 'NASDAQ',
            short: { sydney: 'Sydney', tokyo: 'Tokyo', london: 'London', ny: 'NY', nasdaq: 'NASDAQ' },
            kz: { asia: 'Asia', london: 'London (open)', ny: 'New York (AM)', ny_pm: 'New York (PM)', london_close: 'London close' },
            kz_ny_widget: 'NY AM', kz_short: { asia: 'Asia', london: 'London', ny: 'New York', ny_pm: 'NY PM', london_close: 'London close' },
            and: ' and ',
            closed_by: 'Closed for {0}',
            fx_closed: 'Forex market closed',
            kz_one: '{0} killzone',
            kz_many: '{0} killzones',
            kz_none: 'Outside killzones',
            opens: '{0} opens',
            closes: '{0} closes',
            until: 'Until {0}',
            until2: 'Until {0} and {1}',
            next: {
                week: 'The forex week begins', sydney: 'Oceania session', tokyo: 'Asia session',
                london: 'Europe session', ny: 'Overlap with London',
                end_london: 'End of the overlap with New York', end_ny: 'Liquidity drops',
                nasdaq: 'US stocks', early: 'Early close, {0}',
                funding: 'Funding', funding_daily: 'Funding and daily candle close', funding_note: 'BTC, ETH and large coins, every 8 h',
                est: 'est. {0}'
            }
        },
        ui: {
            session: 'Sessions', journal: 'Journal', site: 'Pages', sections: 'Sections', register: 'Log a trade',
            tabs: { cripto: 'Crypto', forex: 'Forex', acciones: 'Stocks', noticias: 'News' },
            markets: 'Market status',
            state: { open: 'open', soon: 'opening soon', closed: 'closed' },
            tz_button: 'Change time zone, {0}',
            bell_on: 'Notifications, on', bell_off: 'Notifications, off',
            phone: 'phone', device: 'device',
            today_at: 'today at {0}', on_at: 'on {0} at {1}', at: 'at {0}', today: 'Today', tomorrow: 'Tomorrow',
            close: 'Close', undo: 'Undo', saved_alarm: 'Alarm saved', deleted_alarm: 'Alarm deleted'
        },
        notice: {
            holiday: 'Forex and stocks are closed. They reopen {0}, with {1}. Crypto stays open.',
            holiday_soon: 'Forex closes {0}.',
            weekend_title: 'Weekend.',
            weekend: 'Forex is closed and reopens {0}. Crypto stays open.',
            stocks: 'NASDAQ does not open today. Forex stays open.',
            early: 'NASDAQ closes {0}.',
            early_done: 'NASDAQ closed {0}.'
        },
        stocks: {
            title: 'US stock market',
            open: 'Open', closed: 'Closed', done: 'Session over', weekend: 'Closed, weekend',
            ny_time: 'It is {0} in New York', next_at: '{0} at {1}. ',
            open_label: 'Open', lunch: 'Lunch, calm zone', close_label: 'Close',
            closures: 'Upcoming closures', closes_at: 'Closes at {0}'
        },
        forex: { title: 'Sessions', local_time: 'Local time', lunch: 'Lunch', day: 'Day' },
        status: {
            closed: 'Closed',
            closed_holiday: 'Closed (Holiday: {0})',
            open: 'Market open',
            opens_in: 'Opens in {0} min',
            liquidity_limited: 'Limited liquidity (Holiday)',
            open_high_spreads: 'Market open (High spreads)'
        },
        elapsed: 'Elapsed',
        early_close: 'Early close (holiday)',
        countdown: { opens_in: 'Opens in {0}', closes_in: 'Closes in {0}', in: 'In {0}', in_min: 'in {0}' },
        kz: { title: 'Killzones' },
        timeline: {
            title: 'Session overlaps',
            slider: 'Scrub through the day',
            now: 'Now',
            hint: 'Drag the marker to see another time.',
            no_sessions: 'No active sessions',
            liquidity: '{0} liquidity',
            key: {
                open: 'Open', closed: 'Closed', on: 'Active now', off: 'Off hours', killzone: 'Killzone',
                sb: 'Silver Bullet', sb_vol: 'Silver Bullet or volatile hour', overlap: 'Overlap'
            }
        },
        crypto: {
            title: 'Crypto',
            liquidity_label: 'Liquidity now',
            level: { high: 'High', medium_high: 'Medium-high', medium: 'Medium', low: 'Low' },
            level_n: 'Level {0} of 4',
            window: {
                golden: 'Golden hour, London and New York together',
                ny: 'New York session',
                asia: 'Asia session',
                dead: 'Between sessions',
                weekend: 'Weekend, one level lower in every window',
                holiday: '{0}: forex closed, volume may be lower',
                holiday_stocks: '{0}: US stock market closed, one level lower in every window',
                holiday_london: 'London bank holiday, one level lower in every window'
            },
            next_golden: 'Golden hour in {0}',
            closing_golden: '{0} left',
            best: { title: 'Best windows', liquidity: 'Liquidity', yours: 'Your time', golden: 'Golden hour', ny: 'New York session', asia: 'Asia session' },
            clocks: {
                title: 'Clocks',
                funding: 'Perpetuals funding', funding_note: 'Every 8 h for BTC, ETH and most large coins; others, every 4 h or less',
                daily: 'Daily candle close',
                cme: 'BTC futures on CME', cme_open: 'Open 24/7', cme_closed: 'Paused',
                cme_next: 'Usual break: {0}', cme_until: 'Maintenance {0}',
                halving: 'Bitcoin halving', halving_note: 'Estimated date',
                year: '{0} year', years: '{0} years', month: '{0} month', months: '{0} months', days: '{0} days'
            }
        },
        news: {
            title: 'News',
            days: 'Days', range: { ayer: 'Yesterday', hoy: 'Today', manana: 'Tomorrow', semana: 'Week', proxima: 'Next' }, go_today: 'Go to today',
            currency: 'Currency', all: 'All',
            f: { title: 'Filters', open: 'Filters: {0}', impact: 'Impact', all_cur: 'All', n_cur: '{0} currencies', all_imp: 'any impact', no_imp: 'no impact' },
            as_of: 'as of {0}', as_of_yesterday: 'as of yesterday {0}', as_of_date: 'as of {0}',
            loading: 'Loading the calendar…',
            error: 'Could not load the calendar',
            error_hint: 'Check your connection. The guide below works offline.',
            offline_ok: 'The guide below works offline.',
            offline: 'Offline.', stale: 'Could not update.', stale_hint: 'You are seeing the saved data, {0}.',
            no_bq: 'No new results.', no_bq_hint: 'biquote is not responding. You are seeing those {0}.', no_bq_never: 'biquote is not responding. Only this week’s times and estimates are available.',
            no_ff: 'One source is missing.', no_ff_hint: 'ForexFactory is not responding. Times and estimates come from biquote.',
            retry: 'Retry', update: 'Update', updating: 'Updating…',
            credit: 'Data {0}. Sources: ForexFactory and biquote.',
            empty: { ayer: 'No news yesterday', hoy: 'No news today', manana: 'No news tomorrow', semana: 'No news this week', proxima: 'No news next week' },
            empty_hint: 'Nothing is scheduled with these filters.',
            next_is: 'Up next: {0}, {1} at {2}.', see: { manana: 'See tomorrow', semana: 'See the week', proxima: 'See next week' },
            empty_filter: 'Nothing with these filters', empty_filter_one: 'There is 1 item in another currency or impact.', empty_filter_many: 'There are {0} items in other currencies or impacts.', show_all: 'Show all',
            missing: 'No data for these days', missing_hint: 'A connection is needed to load them.',
            holiday: 'Holiday, {0}:', all_day: 'Day',
            impact_high: 'High impact', impact_med: 'Medium impact', impact_low: 'Low impact',
            high: 'High', med: 'Medium', low: 'Low',
            risk: 'Risk window, {0}',
            actual: 'Actual', forecast: 'Est.', previous: 'Prev.', estimate: 'Estimate', prev: 'Previous', no_est: 'No estimate',
            revised: 'Revised, was {0}',
            waiting: 'Waiting for the result', no_result: 'No result', no_result_hint: 'The source has not published it yet.',
            out: 'Due {0}',
            vs: { better: 'Better than expected', worse: 'Worse than expected', above: 'Above expectations', below: 'Below expectations', inline: 'In line with expectations',
                more: '{0} above', less: '{0} below', by: 'by {0}', points: '{0} points', none: 'There is no estimate to compare it with.' },
            hist: 'Last {0} results', hist_loading: 'Loading past results…', hist_error: 'Could not load past results.', hist_none: 'The source keeps no more results for this item.',
            what: 'What it is',
            alerts: 'Alerts', has_alert: 'Alert set',
            al_before: '15 min before', al_before_hint: 'At {0}', al_before_web: 'At {0}, if Sessions is open',
            al_result: 'When the result is out', al_result_hint: 'With actual, estimate and previous. Also with the app closed.', al_result_web: 'On the web it works while Sessions is in view.',
            al_result_no: 'There is no reliable source for this result.', al_result_on: 'We will notify you when the result is out',
            src_bf: 'Time and estimate from ForexFactory. Result from biquote.', src_b: 'Data from biquote.', src_f: 'Data from ForexFactory, which gives no results.',
            src_o: 'Date from the official schedule. The sources do not list it yet.', other_date: 'biquote has it on {0}: the sources disagree on the date.',
            and_more: '{0} and {1} more',
            soon_body: '{0}. Due in about 15 min.',
            notify: 'Notify me 15 min before', notify_on: 'We will notify you 15 min before',
            notify_at: 'We will notify you {0}', notify_off: 'Reminder removed', notify_denied: 'This {0} is blocking notifications. Turn them on in Settings.',
            guide: 'Key events guide',
            approx: '(approx.)',
            why: 'Market impact:',
            none: 'No published date',
            events: {
                fomc: {
                    name: 'FOMC, rate decision',
                    long: 'The Fed announces rates at 14:00 New York time and the chair speaks 30 minutes later. There are seven or eight decisions a year.',
                    why: 'The most volatile moment of the month. Spreads widen before the announcement.'
                },
                pce: {
                    name: 'PCE',
                    long: "The Fed's preferred inflation measure. Monthly, near month end, at 08:30 New York time.",
                    why: 'Above expectations, markets price in fewer cuts and risk appetite falls.'
                },
                retail: {
                    name: 'Retail sales',
                    long: 'US household spending. Mid-month, at 08:30 New York time.',
                    why: 'A strong print lifts the dollar, delays rate cuts and weighs on crypto.'
                },
                ppi: {
                    name: 'PPI',
                    long: 'Producer inflation. Mid-month, at 08:30 New York time.',
                    why: 'An early read on CPI pressure.'
                },
                ism_svc: {
                    name: 'ISM services',
                    long: 'Activity in services, the largest US sector. Third business day of the month (fourth in January), at 10:00 New York time.',
                    why: 'A strong print supports the dollar.'
                },
                ism_mfg: {
                    name: 'ISM manufacturing',
                    long: 'Industrial activity. Above 50 means expansion. First business day of the month (second in January), at 10:00 New York time.',
                    why: 'Moves the dollar and indices; crypto feels it through the NASDAQ.'
                },
                jobless: {
                    name: 'Jobless claims',
                    long: 'Initial US unemployment claims. Thursdays at 08:30 New York time; it can come earlier in holiday weeks.',
                    why: 'A high figure weakens the dollar and tends to favor BTC; the effect is short-lived.'
                },
                cpi: {
                    name: 'CPI',
                    long: 'Consumer inflation. Monthly, almost always between the 10th and the 14th, at 08:30 New York time.',
                    why: 'With the FOMC, the monthly release that moves BTC most. Above expectations BTC tends to fall; below, to rise.'
                },
                nfp: {
                    name: 'Nonfarm payrolls (NFP)',
                    long: 'US jobs created the previous month. Usually the first Friday of the month, at 08:30 New York time.',
                    why: 'Fast moves in the first 15 minutes, often sweeping both sides.'
                },
                cme: {
                    name: 'CME expiry',
                    long: 'BTC and ETH futures and options expire on CME, the last Friday of the month at 16:00 London time (almost always 11:00 in New York). If it is a holiday in both places, the previous business day.',
                    why: 'Volatility rises in the hours before and price drifts to the strikes with most contracts. Quarterly expiries move the most.'
                }
            },
            disclaimer: 'Approximate dates follow the usual rule for each release. Confirm in the calendar.'
        },
        notifs: {
            title: 'Notifications',
            master: 'Market alerts',
            permission_default: 'When you turn them on, the {0} will ask for permission',
            permission_granted: 'Permission granted on this {0}',
            permission_granted_web: 'Permission granted. They ring only while Sessions is open',
            permission_denied: 'Tap to ask for permission again',
            permission_unsupported: 'This {0} cannot show notifications',
            blocked: 'Notifications blocked.',
            blocked_app: 'If the phone does not ask, turn them on in Settings, Apps, Trading Suite, Notifications.',
            blocked_web: 'If the browser does not ask, turn them on in this site’s settings, next to the address.',
            macro_title: 'News', macro_hint: '5 min before',
            day_title: 'Through the day', day_hint: 'when it starts',
            add: 'Add alarm',
            also: 'Also at {0} and {1}',
            approx: 'Approximate date. It will sound once confirmed', approx_date: 'around {0}',
            preset: {
                fomc: 'FOMC', nfp: 'Payrolls (NFP)', cpi: 'CPI', cme: 'CME expiry',
                openNasdaq: 'NASDAQ opens', openNY: 'New York opens', openLondon: 'London opens',
                openTokyo: 'Tokyo opens', openSydney: 'Sydney opens', goldenHour: 'Crypto golden hour',
                kzLondon: 'London killzone (open)', kzNy: 'New York killzone (AM)', kzNyPm: 'New York killzone (PM)',
                kzLondonClose: 'London close killzone', kzAsia: 'Asia killzone', silverBullet: 'Silver Bullet'
            },
            preset_msg: {
                fomc: 'FOMC in 5 min · Rate decision — max volatility',
                nfp: 'NFP in 5 min · US jobs data — high volatility',
                cpi: 'CPI in 5 min · US inflation — watch BTC',
                cme: 'CME in 5 min · Futures expiry',
                openNasdaq: 'NASDAQ just opened',
                openNY: 'New York Forex just opened',
                openLondon: 'London just opened — high liquidity',
                openTokyo: 'Tokyo just opened',
                openSydney: 'Sydney just opened',
                goldenHour: 'Golden Hour starts now · London + NY = max crypto liquidity',
                kzLondon: 'London Open Killzone starts now — high probability',
                kzNy: 'New York AM Killzone starts now — high probability',
                kzNyPm: 'New York (PM) killzone starts now — high probability',
                kzLondonClose: 'London Close Killzone starts now',
                kzAsia: 'Asia Killzone starts now',
                silverBullet: 'Silver Bullet starts now · 1h high-precision window'
            },
            fin_lista: { title: 'Open Trading Suite', body: 'You have not opened it in almost three months. Open it to keep getting session alerts' },
            form: {
                title_add: 'New alarm', title_edit: 'Edit alarm',
                time: 'Time', message: 'Message', message_placeholder: 'e.g. check positions', days: 'Days',
                cancel: 'Cancel', save: 'Save', default_message: '⏰ Alarm', default_name: 'Alarm',
                time_error: 'Enter the time.',
                rings: 'Rings {0}. Uses the {1} time.', rings_all: 'With no days selected, it rings every day. Uses the {0} time.'
            },
            day_short: { 0: 'S', 1: 'M', 2: 'T', 3: 'W', 4: 'T', 5: 'F', 6: 'S' },
            day_min: { 0: 'Sun', 1: 'Mon', 2: 'Tue', 3: 'Wed', 4: 'Thu', 5: 'Fri', 6: 'Sat' },
            day_long: { 0: 'Sunday', 1: 'Monday', 2: 'Tuesday', 3: 'Wednesday', 4: 'Thursday', 5: 'Friday', 6: 'Saturday' },
            mine: 'Yours, {0}', mine_tz: 'Yours, {0} {1} time, {2}',
            edit: 'Edit {0}', delete: 'Delete {0}', toggle: 'Turn on {0}',
            delete_confirm: 'Delete “{0}”?', confirm_yes: 'Delete', confirm_no: 'Keep',
            every_day: 'every day', weekdays: 'Mon to Fri'
        },
        tz_picker: {
            title: 'Time zone',
            search: 'Search city',
            search_placeholder: 'Madrid, Tokyo…',
            use_system: 'Use the {0} time zone', differs: 'You are seeing {0} times, but your {1} is in {2}.',
            no_results: 'No city matches “{0}”.',
            groups: { americas: 'Americas', europe: 'Europe', asia: 'Asia', oceania: 'Oceania', africa: 'Africa' }
        },
        // Textos de los gráficos comunes (en español son los suyos por defecto)
        graf: {
            liq: ['Low', 'Medium', 'Medium-high', 'High'], finde: 'Forex market closed', findeL: 'Forex market closed for the weekend',
            cerradoPor: 'Closed for ', sinKz: 'No killzones today', cierraA: 'Closes at ',
            lLiq: 'Crypto liquidity', lCme: 'CME and funding', lSes: 'Forex sessions', lKz: 'Killzones', lNas: 'NASDAQ', lNews: 'USD news',
            cme: 'CME futures', funding: 'Funding', volatil: 'Volatile', tranquila: 'Calm', findeN: 'Closed for the weekend',
            sinNews: 'No high-impact news today', sinCal: 'No saved calendar', aria24: "Today's sessions over 24 hours",
            ariaT: 'Day board: liquidity, CME, sessions, killzones, NASDAQ and news', ariaL: 'Liquidity by window over 24 hours', ariaN: 'NASDAQ session phases'
        }
    }
};

const SUPPORTED_LANGS = ['es', 'en'];
let currentLang = 'es';

function getNested(obj, path) {
    return path.split('.').reduce((o, k) => {
        if (o && Object.prototype.hasOwnProperty.call(o, k)) return o[k];
        return undefined;
    }, obj);
}

function t(key, params) {
    const val = getNested(translations[currentLang], key) ?? getNested(translations['es'], key) ?? key;
    if (params && Array.isArray(params)) {
        let s = String(val);
        params.forEach((p, i) => { s = s.replace(new RegExp('\\{' + i + '\\}', 'g'), String(p)); });
        return s;
    }
    return val;
}

function detectLanguage() {
    const stored = localStorage.getItem('lang');
    if (stored && SUPPORTED_LANGS.includes(stored)) return stored;
    const nav = (navigator.languages && navigator.languages[0]) || navigator.language || 'es';
    const code = nav.slice(0, 2).toLowerCase();
    return SUPPORTED_LANGS.includes(code) ? code : 'es';
}

function setLanguage(lang) {
    if (!SUPPORTED_LANGS.includes(lang)) lang = 'es';
    currentLang = lang;
    localStorage.setItem('lang', lang);
    document.documentElement.lang = lang;
    // Actualizar también el title del documento (para pestañas / share previews)
    document.title = t('title');
    Suite.idioma = lang;
    Suite.tema.pintarBotones();
    invalidateHolidayCache();
    translatePage();
    if (__seccion) { // con la página ya montada: se rehace en el idioma nuevo
        pintarConsola();
        updateNotifTriggerVisual();
        renderMarkets({ force: true });
        if (Suite.hoja.abierta() === 'notif-modal') refreshNotifModal();
        if (Suite.hoja.abierta() === 'news-filtro-modal') renderFiltros();
    }
    tocaWidgets();
}

function translatePage(root = document) {
    const nodes = root.querySelectorAll('[data-i18n]');
    nodes.forEach(n => {
        const key = n.getAttribute('data-i18n');
        n.textContent = t(key);
    });
    // Atributos title/aria-label localizables
    root.querySelectorAll('[data-i18n-title]').forEach(n => {
        n.setAttribute('title', t(n.getAttribute('data-i18n-title')));
    });
    root.querySelectorAll('[data-i18n-aria-label]').forEach(n => {
        n.setAttribute('aria-label', t(n.getAttribute('data-i18n-aria-label')));
    });
    root.querySelectorAll('[data-i18n-placeholder]').forEach(n => {
        n.setAttribute('placeholder', t(n.getAttribute('data-i18n-placeholder')));
    });
}

// Escapa HTML para inserciones seguras (defensa en profundidad si datos vinieran de fuera)
function escapeHtml(str) {
    return String(str ?? '').replace(/[&<>"']/g, ch => ({
        '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
    }[ch]));
}

// ============================================================
// Datos de mercados
// ============================================================
// `openDays` usa formato Date.getDay() (0=Dom,1=Lun,...6=Sáb)
// `lunch` = receso/lunch lull aproximado: hora local del mercado en que los traders
// institucionales suelen ir a comer y el volumen baja notablemente. No siempre es un
// cierre oficial (excepto Tokyo Stock Exchange que sí cierra; aquí la sesión Forex
// continúa pero el volumen cae). Sídney no tiene: su bolsa no para a mediodía y a esa
// hora no baja el movimiento (coincide con la mañana de Tokio).
const forexMarkets = [
    { id: 'sydney', name: 'Sydney', tz: 'Australia/Sydney',  open: 7, close: 16, icon: 'ph-globe-hemisphere-east',  openDays: [1, 2, 3, 4, 5],
      windows: [] },
    { id: 'tokyo',  name: 'Tokyo',  tz: 'Asia/Tokyo',        open: 9, close: 18, icon: 'ph-currency-jpy',       openDays: [1, 2, 3, 4, 5],
      windows: [{ kind: 'calm', startH: 11, startM: 30, endH: 12, endM: 30, labelKey: 'forex.lunch' }] },
    { id: 'london', name: 'London', tz: 'Europe/London',     open: 8, close: 17, icon: 'ph-currency-gbp',  openDays: [1, 2, 3, 4, 5],
      windows: [{ kind: 'calm', startH: 12, startM: 0, endH: 13, endM: 0, labelKey: 'forex.lunch' }] },
    { id: 'ny',     name: 'New York', tz: 'America/New_York', open: 8, close: 17, icon: 'ph-currency-dollar',   openDays: [1, 2, 3, 4, 5],
      windows: [{ kind: 'calm', startH: 12, startM: 0, endH: 13, endM: 0, labelKey: 'forex.lunch' }] }
];

const stockMarkets = [
    {
        id: 'nasdaq', name: 'NASDAQ', tz: 'America/New_York',
        open: 9, openMin: 30, close: 16, closeMin: 0,
        icon: 'ph-code', openDays: [1, 2, 3, 4, 5],
        // Ventanas internas (para resaltado y para la sección informativa de la card)
        // weekday=1=lunes ... weekday=4=jueves
        windows: [
            { kind: 'volatile', startH: 9,  startM: 30, endH: 10, endM: 30, labelKey: 'nasdaq.high_volatility' },
            { kind: 'calm',     startH: 11, startM: 30, endH: 13, endM: 30, labelKey: 'nasdaq.calm_zone' },
            { kind: 'volatile', startH: 15, startM: 0,  endH: 16, endM: 0,  labelKey: 'nasdaq.high_volatility' }
        ]
    }
];

// ============================================================
// Sistema de feriados — CALCULADO POR AÑO (no más fechas hardcoded)
// ============================================================
// Tipos:
//  - 'fixed':    { type: 'fixed', month, day }
//  - 'nthDow':   { type: 'nthDow', month, weekday, n }  (n = 1..5 ó -1 para "último")
//  - 'goodFriday': { type: 'goodFriday' }  (calculado desde Pascua)
//
// Para feriados de fecha fija que caen en fin de semana, NYSE los observa el
// viernes (sábado) o lunes (domingo). Esa lógica está en `observedDate`.

function nthWeekdayOfMonth(year, month, weekday, n) {
    if (n > 0) {
        const first = new Date(Date.UTC(year, month - 1, 1));
        const firstDow = first.getUTCDay();
        const offset = (weekday - firstDow + 7) % 7;
        return 1 + offset + (n - 1) * 7;
    }
    // n === -1: último weekday del mes
    const lastDay = new Date(Date.UTC(year, month, 0));
    const lastDayNum = lastDay.getUTCDate();
    const lastDow = lastDay.getUTCDay();
    const offset = (lastDow - weekday + 7) % 7;
    return lastDayNum - offset;
}

// Algoritmo de Pascua (Anonymous Gregorian / Meeus)
function easterDate(year) {
    const a = year % 19;
    const b = Math.floor(year / 100);
    const c = year % 100;
    const d = Math.floor(b / 4);
    const e = b % 4;
    const f = Math.floor((b + 8) / 25);
    const g = Math.floor((b - f + 1) / 3);
    const h = (19 * a + b - d - g + 15) % 30;
    const i = Math.floor(c / 4);
    const k = c % 4;
    const L = (32 + 2 * e + 2 * i - h - k) % 7;
    const m = Math.floor((a + 11 * h + 22 * L) / 451);
    const month = Math.floor((h + L - 7 * m + 114) / 31);
    const day = ((h + L - 7 * m + 114) % 31) + 1;
    return { month, day };
}

function goodFridayDate(year) {
    const e = easterDate(year);
    const d = new Date(Date.UTC(year, e.month - 1, e.day));
    d.setUTCDate(d.getUTCDate() - 2);
    return { month: d.getUTCMonth() + 1, day: d.getUTCDate() };
}

// Ajusta una fecha fija a su día observado por NYSE.
// mode = 'both'         (default): Sab → Vie, Dom → Lun (Independence Day, Juneteenth, Christmas, etc.)
// mode = 'sundayOnly':              solo Dom → Lun (New Year's Day)
function observedDate(year, month, day, mode) {
    const d = new Date(Date.UTC(year, month - 1, day));
    const dow = d.getUTCDay();
    if (mode === 'sundayOnly') {
        if (dow === 0) d.setUTCDate(d.getUTCDate() + 1);
    } else {
        if (dow === 6) d.setUTCDate(d.getUTCDate() - 1);
        else if (dow === 0) d.setUTCDate(d.getUTCDate() + 1);
    }
    return { month: d.getUTCMonth() + 1, day: d.getUTCDate() };
}

// Definiciones de feriados (sin year, se calcula por año)
const HOLIDAY_RULES = [
    {
        name: { es: 'Año Nuevo', en: "New Year's Day" },
        rule: { type: 'fixed', month: 1, day: 1 },
        observe: 'sundayOnly', // Sat → no shift (sábado ya es no-trading); Dom → Lun
        flags: { stocksClose: true, forexClose: true }
    },
    {
        name: { es: 'Día de MLK', en: 'MLK Day' },
        corto: { es: 'Martin Luther King', en: 'Martin Luther King Day' },
        rule: { type: 'nthDow', month: 1, weekday: 1, n: 3 },
        flags: { stocksClose: true }
    },
    {
        name: { es: 'Día de los Presidentes', en: 'Presidents Day' },
        rule: { type: 'nthDow', month: 2, weekday: 1, n: 3 },
        flags: { stocksClose: true }
    },
    {
        name: { es: 'Viernes Santo', en: 'Good Friday' },
        rule: { type: 'goodFriday' },
        flags: { stocksClose: true }
    },
    {
        name: { es: 'Memorial Day', en: 'Memorial Day' },
        rule: { type: 'nthDow', month: 5, weekday: 1, n: -1 },
        flags: { stocksClose: true }
    },
    {
        name: { es: 'Juneteenth', en: 'Juneteenth' },
        rule: { type: 'fixed', month: 6, day: 19 },
        observe: true,
        flags: { stocksClose: true }
    },
    {
        name: { es: 'Día de la Independencia EE. UU.', en: 'US Independence Day' },
        rule: { type: 'fixed', month: 7, day: 4 },
        observe: true,
        flags: { stocksClose: true, forexLimited: true }
    },
    {
        name: { es: 'Labor Day', en: 'Labor Day' },
        rule: { type: 'nthDow', month: 9, weekday: 1, n: 1 },
        flags: { stocksClose: true }
    },
    {
        name: { es: 'Acción de Gracias', en: 'Thanksgiving' },
        rule: { type: 'nthDow', month: 11, weekday: 4, n: 4 },
        flags: { stocksClose: true, forexHighSpreads: true }
    },
    {
        // Día después de Thanksgiving: cierre temprano (1 PM ET) — viernes negro
        name: { es: 'Black Friday (cierre temprano)', en: 'Black Friday (early close)' },
        corto: { es: 'Viernes tras Acción de Gracias', en: 'Day after Thanksgiving' },
        rule: { type: 'dayAfterNthDow', month: 11, weekday: 4, n: 4 },
        flags: { stocksClose: false, stocksEarlyClose: { hour: 13, minute: 0 } }
    },
    {
        name: { es: 'Nochebuena', en: 'Christmas Eve' },
        corto: { es: 'Víspera de Navidad', en: 'Christmas Eve' },
        rule: { type: 'fixed', month: 12, day: 24 },
        flags: { stocksClose: false, stocksEarlyClose: { hour: 13, minute: 0 }, forexLimited: true }
    },
    {
        name: { es: 'Navidad', en: 'Christmas' },
        rule: { type: 'fixed', month: 12, day: 25 },
        observe: true,
        flags: { stocksClose: true, forexClose: true }
    },
    {
        name: { es: 'Fin de año', en: "New Year's Eve" },
        rule: { type: 'fixed', month: 12, day: 31 },
        flags: { stocksClose: false, forexLimited: true }
    }
];

function resolveHolidayDate(rule, year) {
    if (rule.type === 'fixed') return { month: rule.month, day: rule.day };
    if (rule.type === 'goodFriday') return goodFridayDate(year);
    if (rule.type === 'nthDow') {
        const day = nthWeekdayOfMonth(year, rule.month, rule.weekday, rule.n);
        return { month: rule.month, day };
    }
    if (rule.type === 'dayAfterNthDow') {
        const baseDay = nthWeekdayOfMonth(year, rule.month, rule.weekday, rule.n);
        const d = new Date(Date.UTC(year, rule.month - 1, baseDay));
        d.setUTCDate(d.getUTCDate() + 1);
        return { month: d.getUTCMonth() + 1, day: d.getUTCDate() };
    }
    return null;
}

// Devuelve los feriados de un año específico, ya con fecha resuelta y observada.
const __holidayCacheByYear = new Map();
function getHolidaysForYear(year) {
    if (__holidayCacheByYear.has(year)) return __holidayCacheByYear.get(year);
    const list = [];
    for (const def of HOLIDAY_RULES) {
        const date = resolveHolidayDate(def.rule, year);
        if (!date) continue;
        let { month, day } = date;
        if (def.observe) {
            const mode = (def.observe === 'sundayOnly') ? 'sundayOnly' : 'both';
            const obs = observedDate(year, month, day, mode);
            month = obs.month; day = obs.day;
        }
        list.push({
            month, day,
            name: def.name[currentLang] || def.name.es,
            // Re-evaluamos el name dinámicamente al usarlo; cacheamos por año pero
            // para nombres traducidos forzamos lookup vivo:
            __def: def,
            ...def.flags
        });
    }
    // Si la Navidad se observa el 24 (cae en sábado), la bolsa cierra todo el día: gana al cierre temprano de la víspera.
    // Las divisas no la observan: ese viernes operan con la liquidez limitada de cualquier 24 de diciembre.
    const vispera = list.find(h => h.stocksEarlyClose && h.month === 12 && h.day === 24);
    const navidad = list.find(h => h.stocksClose && h.month === 12 && h.day === 24);
    if (vispera && navidad) { delete vispera.stocksEarlyClose; navidad.forexClose = false; }
    __holidayCacheByYear.set(year, list);
    return list;
}

// Limpiar caché si cambia el idioma (porque el name traducido cambia)
function invalidateHolidayCache() { __holidayCacheByYear.clear(); }

function getHolidayForMarket(mkt, nowMs) {
    const local = TzUtils.getZonedParts(nowMs ?? Date.now(), mkt.tz);
    const list = getHolidaysForYear(local.year);
    for (const h of list) {
        if (h.month !== local.month || h.day !== local.day) continue;
        // ¿Aplica a este mercado?
        if (h.stocksClose && isStockMarket(mkt.id)) return h;
        if (h.stocksEarlyClose && isStockMarket(mkt.id)) return h;
        if ((h.forexClose || h.forexLimited || h.forexHighSpreads) && isForexMarket(mkt.id)) return h;
    }
    return null;
}

function isStockMarket(id) { return stockMarkets.some(m => m.id === id); }
function isForexMarket(id) { return forexMarkets.some(m => m.id === id); }


// Pasa un now (en ms) opcional para mantener consistencia entre llamadas en el mismo render.
// Devuelve los parts crudos + alias `h`/`m`/`dayOfWeek` que usa el resto del código.
function getZonedNow(timeZone, now) {
    const p = TzUtils.getZonedParts(now ?? Date.now(), timeZone);
    return {
        ...p,
        h: p.hour,
        m: p.minute,
        dayOfWeek: p.weekdayIndex
    };
}


// Apertura de una jornada. Las divisas abren la semana el domingo a las 17:00 de Nueva York: ninguna sesión empieza antes.
function aperturaMs(mkt, d) {
    const a = instanteEn(d, mkt.open, mkt.openMin, mkt.tz);
    return isForexMarket(mkt.id) && diaSemana(d) === 1 ? Math.max(a, instanteEn(TzUtils.addDaysYMD(d, -1), 17, 0, ZONA_NY)) : a;
}
function aperturaMin(mkt, d) {
    const p = TzUtils.getZonedParts(aperturaMs(mkt, d), mkt.tz);
    return p.hour * 60 + p.minute;
}

// ============================================================
// Lógica de estado de mercado
// ============================================================
function getMarketData(mkt, nowMs) {
    const now = nowMs ?? Date.now();
    const z = getZonedNow(mkt.tz, now);
    const currentMins = z.h * 60 + z.m;

    const openDays = Array.isArray(mkt.openDays) ? mkt.openDays : [1, 2, 3, 4, 5];
    if (!openDays.includes(z.dayOfWeek)) {
        return baseClosed(mkt, z, null);
    }

    const holiday = getHolidayForMarket(mkt);
    if (holiday) {
        if (holiday.stocksClose && isStockMarket(mkt.id)) {
            return {
                ...baseClosed(mkt, z, holiday),
                labelId: 'status.closed_holiday',
                labelParams: [holiday.name]
            };
        }
        if (holiday.forexClose && isForexMarket(mkt.id)) {
            return {
                ...baseClosed(mkt, z, holiday),
                labelId: 'status.closed_holiday',
                labelParams: [holiday.name]
            };
        }
    }

    const openMins = aperturaMin(mkt, z);
    let closeMins = mkt.close * 60 + (mkt.closeMin || 0);
    let isEarlyClose = false;

    if (holiday && holiday.stocksEarlyClose && isStockMarket(mkt.id)) {
        closeMins = holiday.stocksEarlyClose.hour * 60 + holiday.stocksEarlyClose.minute;
        isEarlyClose = true;
    }

    let status = 'closed', labelId = 'status.closed', labelParams = [];
    let colorClass = 'status-closed', dotClass = 'dot-closed';
    let progress = 0, barClass = 'fill-ended';
    let highlightClass = '', minsToOpen = null;

    if (currentMins >= openMins && currentMins < closeMins) {
        status = 'open';
        labelId = 'status.open';
        colorClass = 'status-open';
        dotClass = 'dot-open';
        const totalDuration = closeMins - openMins;
        const elapsed = currentMins - openMins;
        progress = (elapsed / totalDuration) * 100;
        barClass = 'fill-active';
    } else if (currentMins < openMins) {
        const diff = openMins - currentMins;
        if (diff <= 60) {
            status = 'soon';
            labelId = 'status.opens_in';
            labelParams = [diff];
            colorClass = 'status-soon';
            dotClass = 'dot-soon';
            minsToOpen = diff;
        } else {
            status = 'closed';
            labelId = 'status.closed';
        }
    } else {
        // Después del cierre
        progress = 100;
        barClass = 'fill-ended';
    }

    // Ajustes para feriados con liquidez limitada / spreads altos en FX
    if (holiday && isForexMarket(mkt.id)) {
        if (holiday.forexLimited) {
            labelId = 'status.liquidity_limited';
            labelParams = [];
            colorClass = 'status-limited';
            dotClass = 'dot-limited';
            if (status !== 'open') progress = 0;
        } else if (holiday.forexHighSpreads) {
            if (status === 'open') {
                labelId = 'status.open_high_spreads';
                labelParams = [];
                colorClass = 'status-soon';
                dotClass = 'dot-soon';
            } else {
                labelId = 'status.closed_holiday';
                labelParams = [holiday.name];
                colorClass = 'status-closed';
                dotClass = 'dot-closed';
                progress = 0;
            }
        }
    }

    // Resaltado de ventanas (NASDAQ u otros mercados con `windows`)
    if (Array.isArray(mkt.windows)) {
        for (const w of mkt.windows) {
            const ws = w.startH * 60 + (w.startM || 0);
            const we = w.endH * 60 + (w.endM || 0);
            if (currentMins >= ws && currentMins < we) {
                highlightClass = w.kind === 'calm' ? 'highlight-calm' : 'highlight-volatile';
                break;
            }
        }
    }

    return {
        status, labelId, labelParams,
        colorClass, dotClass,
        progress: Number(progress.toFixed(1)),
        barClass, highlightClass,
        nowZone: z,
        holiday,
        isEarlyClose,
        closeMinsEffective: closeMins,
        minsToOpen
    };
}

function baseClosed(mkt, z, holiday) {
    return {
        status: 'closed',
        labelId: holiday ? 'status.closed_holiday' : 'status.closed',
        labelParams: holiday ? [holiday.name] : [],
        colorClass: 'status-closed',
        dotClass: 'dot-closed',
        progress: 0,
        barClass: 'fill-ended',
        highlightClass: '',
        nowZone: z,
        holiday,
        isEarlyClose: false,
        closeMinsEffective: mkt.close * 60 + (mkt.closeMin || 0),
        minsToOpen: null
    };
}

function pad2(n) { return String(n).padStart(2, '0'); }

// Killzones (ICT) — franjas de alta probabilidad, definidas en hora ET
// ============================================================
// days = días ET válidos (0=Dom .. 6=Sáb). El forex opera dom 17:00 → vie 17:00 ET.
// Asia (20:00 ET) arranca la semana el domingo, así que vale Dom–Jue.
// sb = Silver Bullet (ventana ICT de 1h dentro de la killzone), en hora ET.
// bolsa = es la sesión de tarde de la bolsa: no existe si esta cierra ese día o cierra antes.
const KILLZONES = [
    { id: 'asia',         startH: 20, startM: 0, endH: 22, endM: 0, days: [0, 1, 2, 3, 4] },
    { id: 'london',       startH: 2,  startM: 0, endH: 5,  endM: 0, days: [1, 2, 3, 4, 5], sb: { startH: 3,  endH: 4 } },
    { id: 'ny',           startH: 7,  startM: 0, endH: 11, endM: 0, days: [1, 2, 3, 4, 5], sb: { startH: 10, endH: 11 } },
    { id: 'ny_pm',        startH: 13, startM: 30, endH: 16, endM: 0, days: [1, 2, 3, 4, 5], sb: { startH: 14, endH: 15 }, bolsa: true },
    { id: 'london_close', startH: 10, startM: 0, endH: 12, endM: 0, days: [1, 2, 3, 4, 5] }
];


// ============================================================
// Card de Cripto — 24/7 con medidor de liquidez por horario
// ============================================================
// Niveles vs porcentaje del medidor
const CRYPTO_LEVELS = {
    high:        { pct: 95, color: 'crypto-level-high',     i18nKey: 'crypto.level.high' },
    medium_high: { pct: 70, color: 'crypto-level-mhigh',    i18nKey: 'crypto.level.medium_high' },
    medium:      { pct: 50, color: 'crypto-level-medium',   i18nKey: 'crypto.level.medium' },
    low:         { pct: 18, color: 'crypto-level-low',      i18nKey: 'crypto.level.low' }
};

// Devuelve { level, pct, windowKey } basado en hora ET (donde están los flujos institucionales)
function getCryptoLiquidity(nowMs) {
    const z = TzUtils.getZonedParts(nowMs, 'America/New_York');
    const mins = z.hour * 60 + z.minute;
    const dow = z.weekdayIndex;
    const isWeekend = dow === 0 || dow === 6, festivo = festivoGolden(z.year, z.month, z.day);

    let level, windowKey;

    if (mins >= 8 * 60 && mins < 12 * 60) {
        level = 'high';            windowKey = 'crypto.window.golden';
    } else if (mins >= 12 * 60 && mins < 17 * 60) {
        level = 'medium_high';     windowKey = 'crypto.window.ny';
    } else if (mins >= 20 * 60 || mins < 4 * 60) {
        level = 'medium';          windowKey = 'crypto.window.asia';
    } else {
        level = 'low';             windowKey = 'crypto.window.dead';
    }

    // Fin de semana, o festivo en EE. UU. o en Londres: un nivel menos, y no se anuncia ninguna ventana
    if (isWeekend || festivo) {
        if (level === 'high')        level = 'medium_high';
        else if (level === 'medium_high') level = 'medium';
        else if (level === 'medium') level = 'low';
        windowKey = isWeekend ? 'crypto.window.weekend' : festivo;
    }

    return {
        level,
        pct: CRYPTO_LEVELS[level].pct,
        levelLabelKey: CRYPTO_LEVELS[level].i18nKey,
        windowKey,
        levelClass: CRYPTO_LEVELS[level].color
    };
}

// ¿Es festivo para la Golden Hour? Sin la bolsa de EE. UU. o sin Londres no la hay. Lo deciden aquí el aviso y la pantalla:
// devuelve la frase de Cripto para ese día, o '' si no es festivo. Si lo es en los dos sitios, manda EE. UU.
function festivoGolden(y, m, d) {
    return esFeriadoEEUU(y, m, d) ? 'crypto.window.holiday_stocks' : esFeriadoLondres(y, m, d) ? 'crypto.window.holiday_london' : '';
}

// Próxima "golden hour" (8 AM ET en día laborable, sin festivo en EE. UU. ni en Londres).
// Si estamos dentro de ella, devuelve cuándo cierra.
function findNextCryptoHighWindow(nowMs) {
    const hoy = diaDe(nowMs, ZONA_NY), t0 = Math.floor(nowMs / 60000) * 60000;
    for (let i = 0; i < 8; i++) {
        const d = TzUtils.addDaysYMD(hoy, i), w = diaSemana(d);
        if (w === 0 || w === 6 || festivoGolden(d.year, d.month, d.day)) continue;
        const a = instanteEn(d, 8, 0, ZONA_NY), b = instanteEn(d, 12, 0, ZONA_NY);
        if (nowMs < a) return { type: 'opens', minutes: (a - t0) / 60000, ms: a };
        if (nowMs < b) return { type: 'closes', minutes: (b - t0) / 60000, ms: b };
    }
    return null;
}

// ============================================================
// Relojes clave de cripto (funding, cierre diario, CME) — todo calculable
// ============================================================

// Próximo funding de perpetuos: cada 8h UTC (00:00 / 08:00 / 16:00)
function nextFundingMs(now) {
    const d = new Date(now);
    for (const mk of [0, 8, 16]) {
        const t = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), mk, 0, 0);
        if (t > now) return t;
    }
    return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + 1, 0, 0, 0);
}
// Próximo cierre de vela diaria: 00:00 UTC
function nextDailyCloseMs(now) {
    const d = new Date(now);
    return Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + 1, 0, 0, 0);
}
// Futuros de BTC en CME: abiertos 24/7 desde el 29 de mayo de 2026. Pausas de mantenimiento, en hora de Chicago:
// de lunes a viernes 16:00-16:02 y el sábado 02:00-04:00. [{a, b}] de las que tocan [desde, hasta].
const ZONA_CME = 'America/Chicago';
function pausasCME(desde, hasta) {
    const out = [];
    for (const d of diasEntre(desde, hasta, ZONA_CME)) {
        const wd = diaSemana(d);
        if (wd === 0) continue;
        const [a, b] = (wd === 6 ? [[2, 0], [4, 0]] : [[16, 0], [16, 2]]).map(x => instanteEn(d, x[0], x[1], ZONA_CME));
        if (b > desde && a < hasta) out.push({ a, b });
    }
    return out;
}

// ============================================================
// Eventos macro (Noticias) — fechas de NFP, FOMC, CPI, CME
// ============================================================

// Fechas oficiales del FOMC (publicadas por la Fed). Mantener actualizado.
const FOMC_DATES = [
    { y: 2025, m: 1,  d: 29 }, { y: 2025, m: 3,  d: 19 },
    { y: 2025, m: 5,  d: 7  }, { y: 2025, m: 6,  d: 18 },
    { y: 2025, m: 7,  d: 30 }, { y: 2025, m: 9,  d: 17 },
    { y: 2025, m: 10, d: 29 }, { y: 2025, m: 12, d: 10 },
    { y: 2026, m: 1,  d: 28 }, { y: 2026, m: 3,  d: 18 },
    { y: 2026, m: 4,  d: 29 }, { y: 2026, m: 6,  d: 17 },
    { y: 2026, m: 7,  d: 29 }, { y: 2026, m: 9,  d: 16 },
    { y: 2026, m: 10, d: 28 }, { y: 2026, m: 12, d: 9  },
    // 2027: la Fed las marca como tentativas hasta la reunión anterior
    { y: 2027, m: 1,  d: 27 }, { y: 2027, m: 3,  d: 17 },
    { y: 2027, m: 4,  d: 28 }, { y: 2027, m: 6,  d: 9  },
    { y: 2027, m: 7,  d: 28 }, { y: 2027, m: 9,  d: 15 },
    { y: 2027, m: 11, d: 17 } // la del 26-27 de octubre es solo de estrategia: sin decisión de tasas
];

// Fechas publicadas por cada organismo, en hora de Nueva York: BLS (IPC, IPP, nóminas, JOLTS), BEA (PCE, PIB), Censo (ventas, bienes duraderos) e ISM.
// Comprobadas el 23 dic 2026. Al acabarse una tabla se vuelve a la regla habitual, que es solo aproximada y no hace sonar avisos.
// Cada diciembre: añadir el año nuevo aquí, en FOMC_DATES y en JOBLESS_MOVIDAS.
const FECHAS_OFICIALES = {
    cpi:     { hora: [8, 30], dias: ['2027-01-13', '2027-02-11', '2027-03-10', '2027-04-13', '2027-05-12', '2027-06-10', '2027-07-14', '2027-08-11', '2027-09-14', '2027-10-14', '2027-11-10', '2027-12-10'] },
    ppi:     { hora: [8, 30], dias: ['2027-01-14', '2027-02-12', '2027-03-12', '2027-04-14', '2027-05-13', '2027-06-11', '2027-07-15', '2027-08-10', '2027-09-10', '2027-10-15', '2027-11-12', '2027-12-15'] },
    nfp:     { hora: [8, 30], dias: ['2027-01-08', '2027-02-05', '2027-03-05', '2027-04-02', '2027-05-07', '2027-06-04', '2027-07-02', '2027-08-06', '2027-09-03', '2027-10-08', '2027-11-05', '2027-12-03'] },
    pce:     { hora: [8, 30], dias: ['2027-01-28', '2027-02-25', '2027-03-31', '2027-04-29', '2027-05-27', '2027-06-25', '2027-07-29', '2027-08-25', '2027-09-30', '2027-10-28', '2027-11-24', '2027-12-22'] },
    retail:  { hora: [8, 30], dias: ['2027-01-15', '2027-02-17', '2027-03-16', '2027-04-16', '2027-05-14', '2027-06-16', '2027-07-16', '2027-08-16', '2027-09-16', '2027-10-15', '2027-11-16', '2027-12-15'] },
    ism_mfg: { hora: [10, 0], dias: ['2027-01-05', '2027-02-01', '2027-03-01', '2027-04-01', '2027-05-03', '2027-06-01', '2027-07-01', '2027-08-02', '2027-09-01', '2027-10-01', '2027-11-01', '2027-12-01'] },
    ism_svc: { hora: [10, 0], dias: ['2027-01-07', '2027-02-03', '2027-03-03', '2027-04-05', '2027-05-05', '2027-06-03', '2027-07-06', '2027-08-04', '2027-09-03', '2027-10-05', '2027-11-03', '2027-12-03'] },
    jolts:   { hora: [10, 0], dias: ['2027-01-05', '2027-02-02', '2027-03-09', '2027-03-30', '2027-05-04', '2027-06-02', '2027-06-29', '2027-08-03', '2027-08-31', '2027-10-05', '2027-11-02', '2027-12-01'] },
    gdp:     { hora: [8, 30], dias: ['2027-01-28', '2027-02-25', '2027-03-31', '2027-04-29', '2027-05-27', '2027-06-25', '2027-07-29', '2027-08-25', '2027-09-30', '2027-10-28', '2027-11-24', '2027-12-22'] },
    durable: { hora: [8, 30], dias: ['2027-01-27', '2027-02-25', '2027-03-25', '2027-04-27', '2027-05-27', '2027-06-25', '2027-07-28', '2027-08-25', '2027-09-27', '2027-10-27', '2027-11-24', '2027-12-22'] }
};
// Peticiones de desempleo: jueves que se publican otro día, y hasta dónde está comprobado el calendario
const JOBLESS_MOVIDAS = { '2026-12-24': '2026-12-23', '2027-11-11': '2027-11-10', '2027-11-25': '2027-11-24' };
const JOBLESS_HASTA = '2027-12-31';
// La próxima fecha oficial o, con la tabla agotada, la de la regla. Una regla nunca es exacta.
function deTabla(id, nowMs, regla) {
    const T = FECHAS_OFICIALES[id];
    if (!T) return regla(nowMs);
    const ms = T.dias.map(x => {
        const [y, m, d] = x.split('-').map(Number);
        return instantInET(y, m, d, T.hora[0], T.hora[1]).getTime();
    });
    const n = ms.find(x => x > nowMs);
    if (!n) { // agotada: la regla empieza en el mes siguiente al último de la tabla
        const [y, m] = T.dias[T.dias.length - 1].split('-').map(Number);
        return regla(Math.max(nowMs, instantInET(m === 12 ? y + 1 : y, m === 12 ? 1 : m + 1, 1, 0, 0).getTime()));
    }
    return n - nowMs > 45 * DIA_MS ? regla(nowMs) : { date: new Date(n), exact: true };
}

// Helper genérico: a partir de un weekday y posición, devuelve el día del mes
// Reutiliza nthWeekdayOfMonth ya existente.

// Construye un instante UTC desde una fecha+hora ET
function instantInET(year, month, day, hour, minute) {
    return TzUtils.zonedTimeToUtc({
        year, month, day, hour, minute, second: 0
    }, 'America/New_York');
}

// ¿La bolsa de EE. UU. está cerrada ese día por feriado?
function esFeriadoEEUU(y, m, d) {
    return getHolidaysForYear(y).some(h => h.stocksClose && h.month === m && h.day === d);
}

// Próximo NFP (8:30 AM ET). Regla: primer viernes del mes; si es feriado, el siguiente
function findNextNFP(nowMs) {
    return deTabla('nfp', nowMs, ms => findNextMonthlyET(ms, (y, m) => {
        const d = nthWeekdayOfMonth(y, m, 5, 1);
        return esFeriadoEEUU(y, m, d) ? d + 7 : d;
    }, 8, 30, false));
}

// Próximo FOMC: lookup en la tabla
function findNextFOMC(nowMs) {
    for (const f of FOMC_DATES) {
        const instant = instantInET(f.y, f.m, f.d, 14, 0);
        if (instant.getTime() > nowMs) return { date: instant, exact: true };
    }
    return null;
}

// Próximo CPI (8:30 AM ET). Regla: segundo martes del mes
function findNextCPI(nowMs) {
    return deTabla('cpi', nowMs, ms => findNextMonthlyET(ms, (y, m) => nthWeekdayOfMonth(y, m, 2, 2), 8, 30, false));
}

// Feriados bancarios de Inglaterra (con su traslado al lunes o martes si caen en fin de semana)
function esFeriadoLondres(y, m, d) {
    const w = diaSemana({ year: y, month: m, day: d }), e = easterDate(y), g = goodFridayDate(y), l = TzUtils.addDaysYMD({ year: y, month: e.month, day: e.day }, 1);
    if ((m === g.month && d === g.day) || (m === l.month && d === l.day)) return true;
    if (m === 1) return (d === 1 && w > 0 && w < 6) || (w === 1 && (d === 2 || d === 3));
    if (m === 5) return w === 1 && (d <= 7 || d >= 25);
    if (m === 8) return w === 1 && d >= 25;
    if (m !== 12) return false;
    return ((d === 25 || d === 26) && w > 0 && w < 6) || (d === 27 && (w === 1 || w === 2)) || (d === 28 && (w === 1 || w === 2));
}

// Próximo vencimiento mensual de CME (regla 35002.F): último viernes del mes a las 16:00 de Londres;
// basta con que sea hábil en Londres o en EE. UU.; si no lo es en ninguno, el anterior que lo sea en alguno
function findNextCME(nowMs) {
    const p = TzUtils.getZonedParts(nowMs, 'Europe/London');
    let y = p.year, m = p.month;
    for (let i = 0; i < 13; i++) {
        let day = nthWeekdayOfMonth(y, m, 5, -1); // último viernes
        while (!esHabilEEUU(y, m, day) && !(isWeekdayYMD(y, m, day) && !esFeriadoLondres(y, m, day))) day--;
        const ms = instanteEn({ year: y, month: m, day }, 16, 0, 'Europe/London');
        if (ms > nowMs) return { date: new Date(ms), exact: true };
        m++; if (m > 12) { m = 1; y++; }
    }
    return null;
}

// --- Helpers de días hábiles: de lunes a viernes, sin los feriados de EE. UU. ---
function isWeekdayYMD(year, month, day) {
    const dow = new Date(Date.UTC(year, month - 1, day, 12)).getUTCDay();
    return dow >= 1 && dow <= 5;
}
function esHabilEEUU(year, month, day) {
    return isWeekdayYMD(year, month, day) && !esFeriadoEEUU(year, month, day);
}
function nthBusinessDayOfMonth(year, month, n) {
    const last = new Date(Date.UTC(year, month, 0, 12)).getUTCDate();
    let count = 0;
    for (let day = 1; day <= last; day++) {
        if (esHabilEEUU(year, month, day)) { count++; if (count === n) return day; }
    }
    return last;
}
function lastBusinessDayOfMonth(year, month) {
    const last = new Date(Date.UTC(year, month, 0, 12)).getUTCDate();
    for (let day = last; day >= 1; day--) if (esHabilEEUU(year, month, day)) return day;
    return last;
}
function businessDayOnOrAfter(year, month, target) {
    const last = new Date(Date.UTC(year, month, 0, 12)).getUTCDate();
    for (let day = target; day <= last; day++) if (esHabilEEUU(year, month, day)) return day;
    return last;
}

// Próxima ocurrencia mensual: dayResolver(y,m) decide el día; hora en ET.
function findNextMonthlyET(nowMs, dayResolver, hour, minute, exact) {
    const p = TzUtils.getZonedParts(nowMs, 'America/New_York');
    let y = p.year, m = p.month;
    for (let i = 0; i < 13; i++) {
        const day = dayResolver(y, m);
        if (day) {
            const inst = instantInET(y, m, day, hour, minute);
            if (inst.getTime() > nowMs) return { date: inst, exact };
        }
        m++; if (m > 12) { m = 1; y++; }
    }
    return null;
}

// Core PCE: ~último día hábil del mes · 8:30 ET (aprox · inflación preferida de la Fed)
function findNextPCE(nowMs) { return deTabla('pce', nowMs, ms => findNextMonthlyET(ms, (y, m) => lastBusinessDayOfMonth(y, m), 8, 30, false)); }
// Ventas minoristas: ~mediados de mes (día hábil desde el 16) · 8:30 ET (aprox)
function findNextRetail(nowMs) { return deTabla('retail', nowMs, ms => findNextMonthlyET(ms, (y, m) => businessDayOnOrAfter(y, m, 16), 8, 30, false)); }
// PPI: ~mediados de mes (día hábil desde el 13) · 8:30 ET (aprox)
function findNextPPI(nowMs) { return deTabla('ppi', nowMs, ms => findNextMonthlyET(ms, (y, m) => businessDayOnOrAfter(y, m, 13), 8, 30, false)); }
// Regla oficial de ISM: 1er día hábil (manufacturero) y 3º (servicios); en enero, el 2º y el 4º.
// ISM Manufacturero · 10:00 ET
function findNextISMmfg(nowMs) { return deTabla('ism_mfg', nowMs, ms => findNextMonthlyET(ms, (y, m) => nthBusinessDayOfMonth(y, m, m === 1 ? 2 : 1), 10, 0, false)); }
// ISM Servicios · 10:00 ET
function findNextISMsvc(nowMs) { return deTabla('ism_svc', nowMs, ms => findNextMonthlyET(ms, (y, m) => nthBusinessDayOfMonth(y, m, m === 1 ? 4 : 3), 10, 0, false)); }
// Peticiones de desempleo: los jueves · 8:30 ET, salvo las semanas movidas. `jueves` = su día habitual.
function findNextJobless(nowMs) {
    const clave = d => `${d.year}-${pad2(d.month)}-${pad2(d.day)}`;
    let d = diaDe(nowMs, ZONA_NY);
    for (let i = 0; i < 15; i++, d = TzUtils.addDaysYMD(d, 1)) {
        if (diaSemana(d) !== 4) continue;
        const [y, m, dd] = (JOBLESS_MOVIDAS[clave(d)] || clave(d)).split('-').map(Number), f = instantInET(y, m, dd, 8, 30);
        if (f.getTime() > nowMs) return { date: f, exact: clave(d) <= JOBLESS_HASTA, jueves: instanteEn(d, 8, 30, ZONA_NY) };
    }
    return null;
}


// ============================================================
// Zona horaria del usuario (con override seleccionable)
// ============================================================
let userTimezoneOverride = null; // null = usar zona del sistema

function zonaValida(tz) {
    try { new Intl.DateTimeFormat('en-US', { timeZone: tz }); return true; } catch (e) { return false; }
}

function zonaDelSistema() {
    try { return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'; } catch (e) { return 'UTC'; }
}

function getEffectiveUserTimezone() { return userTimezoneOverride || zonaDelSistema(); }

function loadUserTimezoneOverride() {
    try {
        const v = localStorage.getItem('user_tz');
        userTimezoneOverride = v && zonaValida(v) ? v : null;
    } catch (e) { /* ignore */ }
}

function saveUserTimezoneOverride(tz) {
    userTimezoneOverride = tz || null;
    try {
        if (tz) localStorage.setItem('user_tz', tz);
        else localStorage.removeItem('user_tz');
    } catch (e) { /* ignore */ }
}

// Listado curado de zonas horarias comunes (agrupado). `en` solo cuando el nombre cambia.
const COMMON_TIMEZONES = [
    { groupKey: 'tz_picker.groups.americas', items: [
        { tz: 'America/New_York',    label: 'Nueva York', en: 'New York' },
        { tz: 'America/Chicago',     label: 'Chicago' },
        { tz: 'America/Denver',      label: 'Denver' },
        { tz: 'America/Los_Angeles', label: 'Los Ángeles', en: 'Los Angeles' },
        { tz: 'America/Toronto',     label: 'Toronto' },
        { tz: 'America/Mexico_City', label: 'Ciudad de México', en: 'Mexico City' },
        { tz: 'America/Bogota',      label: 'Bogotá', en: 'Bogota' },
        { tz: 'America/Lima',        label: 'Lima' },
        { tz: 'America/Caracas',     label: 'Caracas' },
        { tz: 'America/Santiago',    label: 'Santiago' },
        { tz: 'America/Argentina/Buenos_Aires', label: 'Buenos Aires' },
        { tz: 'America/Sao_Paulo',   label: 'São Paulo' }
    ]},
    { groupKey: 'tz_picker.groups.europe', items: [
        { tz: 'Europe/London',    label: 'Londres', en: 'London' },
        { tz: 'Europe/Madrid',    label: 'Madrid' },
        { tz: 'Europe/Paris',     label: 'París', en: 'Paris' },
        { tz: 'Europe/Berlin',    label: 'Berlín', en: 'Berlin' },
        { tz: 'Europe/Rome',      label: 'Roma', en: 'Rome' },
        { tz: 'Europe/Amsterdam', label: 'Ámsterdam', en: 'Amsterdam' },
        { tz: 'Europe/Zurich',    label: 'Zúrich', en: 'Zurich' },
        { tz: 'Europe/Athens',    label: 'Atenas', en: 'Athens' },
        { tz: 'Europe/Lisbon',    label: 'Lisboa', en: 'Lisbon' },
        { tz: 'Europe/Moscow',    label: 'Moscú', en: 'Moscow' },
        { tz: 'Europe/Istanbul',  label: 'Estambul', en: 'Istanbul' }
    ]},
    { groupKey: 'tz_picker.groups.asia', items: [
        { tz: 'Asia/Dubai',     label: 'Dubái', en: 'Dubai' },
        { tz: 'Asia/Karachi',   label: 'Karachi' },
        { tz: 'Asia/Kolkata',   label: 'Kolkata (Mumbai)' },
        { tz: 'Asia/Bangkok',   label: 'Bangkok' },
        { tz: 'Asia/Singapore', label: 'Singapur', en: 'Singapore' },
        { tz: 'Asia/Hong_Kong', label: 'Hong Kong' },
        { tz: 'Asia/Shanghai',  label: 'Shanghái (Pekín)', en: 'Shanghai (Beijing)' },
        { tz: 'Asia/Tokyo',     label: 'Tokio', en: 'Tokyo' },
        { tz: 'Asia/Seoul',     label: 'Seúl', en: 'Seoul' }
    ]},
    { groupKey: 'tz_picker.groups.oceania', items: [
        { tz: 'Australia/Sydney',    label: 'Sídney', en: 'Sydney' },
        { tz: 'Australia/Melbourne', label: 'Melbourne' },
        { tz: 'Pacific/Auckland',    label: 'Auckland' }
    ]},
    { groupKey: 'tz_picker.groups.africa', items: [
        { tz: 'Africa/Cairo',        label: 'El Cairo', en: 'Cairo' },
        { tz: 'Africa/Johannesburg', label: 'Johannesburgo', en: 'Johannesburg' }
    ]}
];

function etiquetaZona(item) { return (currentLang === 'en' && item.en) || item.label; }

// Nombre de ciudad de una zona; si no está en la lista, su id. Los navegadores
// pueden devolver el alias antiguo (Asia/Calcutta, America/Buenos_Aires).
function nombreZona(tz) {
    const canon = z => { try { return new Intl.DateTimeFormat('en-US', { timeZone: z }).resolvedOptions().timeZone; } catch (e) { return z; } };
    const items = COMMON_TIMEZONES.flatMap(g => g.items), c = canon(tz);
    const it = items.find(i => i.tz === tz) || items.find(i => canon(i.tz) === c);
    return it ? etiquetaZona(it) : tz.replace(/_/g, ' ');
}

// Calcula el offset UTC en minutos de una zona en un instante dado
function getTimezoneOffsetMinutes(tz, ms) {
    try {
        const z = TzUtils.getZonedParts(ms, tz);
        const localMs = Date.UTC(z.year, z.month - 1, z.day, z.hour, z.minute, z.second);
        return Math.round((localMs - ms) / 60000);
    } catch (e) { return 0; }
}
function formatOffset(mins) {
    const sign = mins >= 0 ? '+' : '−';
    const abs = Math.abs(mins);
    const h = Math.floor(abs / 60);
    const m = abs % 60;
    return `UTC${sign}${h}${m ? ':' + String(m).padStart(2, '0') : ''}`;
}

// ============================================================
// Pintado: utilidades
// ============================================================
// Las cuentas atrás son <span data-cd="ms"> vacíos: el texto lo pone y lo mantiene
// el reloj de Suite, así un bloque solo se reescribe si cambia su contenido.
function conCuenta(key, ms) {
    return escapeHtml(t(key, ['\u0001'])).replace('\u0001', `<span data-cd="${ms}"></span>`);
}
function llenarCuentas(root) {
    const now = Date.now();
    root.querySelectorAll('[data-cd]').forEach(s => { s.textContent = Suite.fmt.cuenta(+s.dataset.cd - now); });
}
// Escribe el HTML solo si cambió y devuelve el foco al mismo control (data-foco).
function poner(el, html) {
    if (!el || el.__h === html) return;
    const act = document.activeElement, foco = act && act !== el && el.contains(act) ? act.dataset.foco : null;
    el.__h = html;
    el.innerHTML = html;
    llenarCuentas(el);
    if (foco) {
        const n = Array.from(el.querySelectorAll('[data-foco]')).find(x => x.dataset.foco === foco);
        if (n) n.focus({ preventScroll: true });
    }
}
// Coloca `nodos` en ese orden al principio de `el`, sin recrearlos ni perder el foco.
function ordenar(el, nodos) {
    if (nodos.every((n, i) => el.children[i] === n)) return;
    const act = document.activeElement;
    nodos.forEach((n, i) => { if (el.children[i] !== n) el.insertBefore(n, el.children[i] || null); });
    if (act && el.contains(act) && document.activeElement !== act) act.focus({ preventScroll: true });
}
function setText(root, field, text) {
    const el = root.querySelector(`[data-field="${field}"]`);
    if (el && el.textContent !== text) el.textContent = text;
}
function campo(root, field) { return root.querySelector(`[data-field="${field}"]`); }

function hora(ms, tz) { return Suite.fmt.hora(ms, tz || getEffectiveUserTimezone()); }
function rango(a, b) { return hora(a) + '–' + hora(b); }
// Clave del día de hoy más `n` días de calendario (un día puede tener 23 o 25 horas)
function claveMas(now, n) { const d = TzUtils.addDaysYMD(diaDe(now, getEffectiveUserTimezone()), n); return `${d.year}-${pad2(d.month)}-${pad2(d.day)}`; }
function claveDia(ms) { return Suite.fmt.clave(ms, getEffectiveUserTimezone()); }
function fechaCorta(ms) { return Suite.fmt.fecha(ms, { min: 1, tz: getEffectiveUserTimezone() }); }
// "hoy a las 13:00" o "el jue 24 dic a las 13:00"
function cuando(ms, now) {
    return claveDia(ms) === claveDia(now) ? t('ui.today_at', [hora(ms)]) : t('ui.on_at', [fechaCorta(ms), hora(ms)]);
}
function aparato() { return t(Suite.enApp ? 'ui.phone' : 'ui.device'); }
function textosGraficos() { return translations[currentLang].graf; }

// Datos del día en la zona elegida. Se recalculan al cambiar el minuto, la zona o el idioma.
let __dia = { k: '', d: null };
function diaActual(now) {
    const tz = getEffectiveUserTimezone(), k = [Math.floor(now / 60000), tz, currentLang].join('|');
    if (__dia.k !== k) __dia = { k, d: datosDelDia(now, tz) };
    return __dia.d;
}

// ============================================================
// Cabecera: hora, zona y estado de los mercados
// ============================================================
function updateTimezoneLabel() {
    const el = document.getElementById('user-timezone-text');
    if (!el) return;
    const tz = getEffectiveUserTimezone(), nombre = nombreZona(tz);
    el.textContent = `${nombre}, ${formatOffset(getTimezoneOffsetMinutes(tz, Date.now()))}`;
    document.getElementById('user-timezone').setAttribute('aria-label', t('ui.tz_button', [nombre]));
}

function updateClock() {
    const el = document.getElementById('user-clock-text');
    if (el) el.textContent = hora(Date.now());
    updateTimezoneLabel();
}

const MERCADOS_ORDEN = ['sydney', 'tokyo', 'london', 'ny', 'nasdaq'];
function mercado(id) { return forexMarkets.concat(stockMarkets).find(m => m.id === id); }

function renderMarketSummary(now) {
    const largo = Suite.esEscritorio();
    const items = [{ nombre: t('crypto.title'), st: 'open' }].concat(MERCADOS_ORDEN.map(id => ({
        nombre: t((largo ? 'm.' : 'm.short.') + id), st: getMarketData(mercado(id), now).status
    })));
    poner(document.getElementById('market-summary'), items.map(i => {
        const c = i.st === 'open' ? 'on' : i.st === 'soon' ? 'soon' : '';
        return `<li class="sum-chip ${c}"><span class="gly ${c}"></span>${escapeHtml(i.nombre)}<span class="vh">: ${escapeHtml(t('ui.state.' + i.st))}</span></li>`;
    }).join(''));
}

// Aviso bajo los estados: feriado, fin de semana o cierre temprano, con la hora de reapertura.
function renderNotice(now) {
    const d = diaActual(now), hueco = d.cierres.find(c => now >= c.a && now < c.b), nas = d.nasdaq.feriado;
    let titulo = '', texto = '';
    if (hueco) {
        const nombre = d.feriado ? d.feriado.nombre : hueco.nombre;
        const abre = forexMarkets.map(m => ({ m, j: turnoMercado(m, now) })).sort((a, b) => a.j.a - b.j.a)[0];
        titulo = nombre ? nombre + '.' : t('notice.weekend_title');
        texto = nombre ? t('notice.holiday', [cuando(hueco.reabre, now), t('m.' + abre.m.id)]) : t('notice.weekend', [cuando(hueco.reabre, now)]);
    } else if (d.feriado) {
        const c = d.cierres.find(x => x.a > now);
        titulo = d.feriado.nombre + '.';
        texto = c ? t('notice.holiday_soon', [cuando(c.a, now)]) : '';
    } else if (nas && nas.cierreAnticipado) {
        const fin = d.nasdaq.tramos[d.nasdaq.tramos.length - 1][1];
        titulo = nas.nombre + '.';
        texto = t(fin > now ? 'notice.early' : 'notice.early_done', [cuando(fin, now)]);
    } else if (nas) {
        titulo = nas.nombre + '.';
        texto = t('notice.stocks');
    }
    poner(document.getElementById('market-notice'), texto ? Suite.aviso('info', `<b>${escapeHtml(titulo)}</b> ${escapeHtml(texto)}`) : '');
}

// ============================================================
// Forex: tarjetas de sesión (los nodos se crean una vez y se actualizan)
// ============================================================
const __sesionesAbiertas = new Set();
let __sesionesListas = false;

function buildCardHTML(mkt) {
    const id = escapeHtml(mkt.id), abierta = __sesionesAbiertas.has(mkt.id), almuerzo = mkt.windows.some(w => w.kind === 'calm');
    return `
        <li class="card" data-mkt-id="${id}">
            <button type="button" class="sr x" aria-expanded="${abierta}" aria-controls="ses-${id}">
                <span class="gly" data-field="dot"></span>
                <span class="nm">${escapeHtml(t('m.' + mkt.id))}<small><span data-field="open-time"></span>–<span data-field="close-time"></span></small></span>
                <span class="cd" data-field="countdown"><span data-field="countdown-text"></span></span>
                ${Suite.ic('dn', 'cv')}
                <span class="hr" data-field="status-badge"><span data-field="status-text"></span><span data-field="holiday-badge"></span></span>
                <span class="prog" data-field="progress"><i data-field="progress-fill"></i>${almuerzo ? '<u data-field="lunch-zone"></u>' : ''}</span>
            </button>
            <dl class="kv sr-d ${abierta ? '' : 'hidden'}" id="ses-${id}">
                <div><dt>${escapeHtml(t('forex.local_time'))}</dt><dd data-field="mkt-time"></dd></div>
                ${almuerzo ? `<div data-field="lunch-row"><dt>${escapeHtml(t('forex.lunch'))}</dt><dd data-field="lunch-time"></dd></div>` : ''}
                <div><dt data-field="elapsed-label"></dt><dd data-field="progress-pct"></dd></div>
            </dl>
        </li>`;
}

function pintarEstado(card, data) {
    card.classList.remove('card-open', 'card-soon', 'card-closed');
    card.classList.add('card-' + (data.status === 'open' || data.status === 'soon' ? data.status : 'closed'));
    const dot = campo(card, 'dot');
    if (dot) {
        dot.classList.remove('dot-open', 'dot-closed', 'dot-soon', 'dot-limited');
        dot.classList.add(data.dotClass);
        dot.classList.toggle('on', data.status === 'open');
        dot.classList.toggle('soon', data.status === 'soon');
    }
}

function updateCard(card, mkt, data, now) {
    if (!card) return;
    const j = turnoMercado(mkt, now), on = data.status === 'open';
    pintarEstado(card, data);

    // El estado se ve solo cuando dice algo que la forma y la cuenta no dicen.
    const visible = ['status.liquidity_limited', 'status.open_high_spreads', 'status.closed_holiday'].includes(data.labelId);
    campo(card, 'status-badge').classList.toggle('vh', !visible);
    setText(card, 'status-text', t(data.labelId, data.labelId === 'status.closed_holiday' ? [nombreFeriado(data.holiday)] : data.labelParams));
    setText(card, 'holiday-badge', visible && data.labelId !== 'status.closed_holiday' ? ', ' + nombreFeriado(data.holiday) : '');

    setText(card, 'open-time', hora(j.a));
    setText(card, 'close-time', hora(j.b));
    poner(campo(card, 'countdown-text'), conCuenta(on ? 'countdown.closes_in' : 'countdown.opens_in', on ? j.b : j.a));
    campo(card, 'countdown').classList.toggle('now', data.status === 'soon');

    const largo = j.b - j.a, fill = campo(card, 'progress-fill');
    campo(card, 'progress').classList.toggle('hidden', !on);
    fill.style.width = `${data.progress}%`;
    if (j.almuerzo) { // Sídney no tiene
        const zona = campo(card, 'lunch-zone');
        zona.style.left = `${(j.almuerzo[0] - j.a) / largo * 100}%`;
        zona.style.width = `${(j.almuerzo[1] - j.almuerzo[0]) / largo * 100}%`;
        setText(card, 'lunch-time', rango(...j.almuerzo));
    }

    setText(card, 'mkt-time', hora(now, mkt.tz));
    setText(card, 'elapsed-label', t(on ? 'elapsed' : 'forex.day'));
    setText(card, 'progress-pct', on ? `${Math.round(data.progress)}%` : fechaCorta(j.a));
}

function setupSessionRows() {
    const grid = document.getElementById('forex-grid');
    if (!grid) return;
    grid.addEventListener('click', e => {
        const b = e.target.closest('button.sr');
        if (!b) return;
        const id = b.closest('.card').dataset.mktId, abrir = !__sesionesAbiertas.has(id);
        if (abrir) __sesionesAbiertas.add(id); else __sesionesAbiertas.delete(id);
        b.setAttribute('aria-expanded', String(abrir));
        document.getElementById('ses-' + id).classList.toggle('hidden', !abrir);
    });
}

// ============================================================
// Killzones
// ============================================================
function renderKillzones(now) {
    const el = document.getElementById('killzones');
    if (!el) return;
    const filas = KILLZONES.map(k => ({ k, v: turnoKillzone(k, now) })).filter(x => x.v)
        .sort((x, y) => (y.v.on - x.v.on) || (x.v.a - y.v.a));
    poner(el, `<div class="sec"><h2>${escapeHtml(t('kz.title'))}</h2></div><ul class="rows">` + filas.map(({ k, v }) => `
        <li class="kz-row ${v.on ? 'is-active' : ''}"><div class="sr"><span class="gly ${v.on ? 'on' : ''}"></span>
            <span class="nm">${escapeHtml(t('m.kz.' + k.id))}</span>
            <span class="cd">${conCuenta(v.on ? 'countdown.closes_in' : 'countdown.in', v.on ? v.b : v.a)}</span>
            <span class="hr">${rango(v.a, v.b)}${v.sb ? `, Silver Bullet ${hora(v.sb[0])}` : ''}</span></div></li>`).join('') + '</ul>');
}

// ============================================================
// Línea de tiempo (teléfono) y tablero de 24 h (escritorio)
// ============================================================
let __scrub = null; // instante señalado con el dedo, el ratón o las flechas; null = ahora

// Los que salen a la misma hora, si son `n` o más, van en uno: "PCE subyacente y 4 más".
function agrupar(lista, n) {
    const m = new Map();
    lista.forEach(e => (m.get(e.ms) || m.set(e.ms, []).get(e.ms)).push(e));
    return [].concat(...[...m.values()].map(l => (l.length < n ? l : [{ ...l[0], titulo: t('news.and_more', [l[0].titulo, l.length - 1]), estimado: '', grupo: l.length }])));
}
function noticiasDelTablero() {
    if (!__news || !__news.estado().hay) return null;
    return agrupar(eventosNoticias().filter(e => e.moneda === 'USD' && e.imp === 3 && e.tipo !== 'holiday' && e.hora !== 'date').map(e => ({ ms: e.ms, titulo: Noticias.titulo(e, enIngles()) })), 2);
}

function renderForexTimeline(nowMs) {
    const host = document.getElementById('forex-timeline-svg'), wrap = document.getElementById('forex-timeline');
    if (!host || !wrap) return;
    const now = nowMs ?? Date.now(), d = diaActual(now), escritorio = Suite.esEscritorio();
    if (__scrub != null) __scrub = Math.max(d.lo, Math.min(d.hi - 60000, __scrub));

    // El lienzo mide siempre el ancho disponible: las 24 h a la vez, sin scroll horizontal.
    if (host.clientWidth) {
        const op = { ahora: now, cur: __scrub, txt: textosGraficos() };
        if (escritorio) Suite.tablero24(host, d, { ...op, noticias: noticiasDelTablero() });
        else Suite.linea24(host, d, { ...op, lh: 27, kz: 1 });
    }

    // Lectura fija encima de la línea: el dedo no la tapa.
    const c = __scrub ?? now, r = lecturaEn(d, c);
    const liq = escritorio ? ', ' + t('timeline.liquidity', [t('crypto.level.' + NIVELES[r.nivel]).toLowerCase()]) : '';
    poner(document.querySelector('[data-read]'), `<b class="${__scrub == null ? 'now' : ''}">${__scrub == null ? escapeHtml(t('timeline.now')) : hora(c)}</b>
        <span><span class="tt-sessions">${escapeHtml(r.titulo)}</span><br>${escapeHtml(r.detalle + liq)}</span>`);
    const p = TzUtils.getZonedParts(c, d.tz), fuera = t('m.kz_none');
    wrap.setAttribute('aria-valuenow', String(p.hour * 60 + p.minute));
    wrap.setAttribute('aria-valuetext', `${hora(c)}, ${r.titulo}, ${r.detalle === fuera ? fuera.charAt(0).toLowerCase() + fuera.slice(1) : r.detalle}`);

    const K = (estilo, key) => `<span><i style="${estilo}"></i>${escapeHtml(t('timeline.key.' + key))}</span>`;
    poner(document.getElementById('forex-timeline-legend'),
        K('background:var(--bar-on)', escritorio ? 'on' : 'open') +
        K('background:var(--bar);border:1px solid var(--ctl)', escritorio ? 'off' : 'closed') +
        (escritorio ? '' : K('border:1px solid var(--ctl)', 'killzone')) +
        K(`height:${escritorio ? 3 : 5}px;background:var(--ink)`, escritorio ? 'sb_vol' : 'sb') +
        K('background:var(--band2);height:12px', 'overlap') +
        `<span class="hint">${escapeHtml(t('timeline.hint'))}</span>`);
}

// Perfil de liquidez y fases del NASDAQ: también miden su ancho al dibujarse.
function renderCharts(now) {
    const liq = document.getElementById('crypto-liquidity'), nas = document.getElementById('nasdaq-phases');
    if (liq) Suite.liquidez24(liq, diaActual(now), { ahora: now, txt: textosGraficos() });
    if (nas) {
        const j = turnoMercado(stockMarkets[0], now);
        Suite.nasdaqFases(nas, { a: j.a, b: j.b, fases: fasesDe(j) }, { ahora: now, tz: getEffectiveUserTimezone(), txt: textosGraficos() });
    }
}

let __timelineResizeTimer = null;
if (!window.SUITE_SOLO_LOGICA) window.addEventListener('resize', () => {
    if (__timelineResizeTimer) clearTimeout(__timelineResizeTimer);
    __timelineResizeTimer = setTimeout(() => { try { renderForexTimeline(Date.now()); renderCharts(Date.now()); } catch (e) {} }, 150);
});

// Observa los lienzos y los redibuja cuando cambian de ancho. Cubre el paso
// oculto→visible al cambiar de sección (cuando aún medían 0) y los cambios de
// orientación: se dibujan SIEMPRE al ancho real, sin estirarse ni quedar apretados.
let __timelineResizeObserver = null;
function setupTimelineResizeObserver() {
    if (typeof ResizeObserver === 'undefined' || __timelineResizeObserver) return;
    const anchos = new Map();
    __timelineResizeObserver = new ResizeObserver(entradas => {
        let cambio = false;
        for (const { target } of entradas) {
            const w = Math.round(target.getBoundingClientRect().width);
            if (w && w !== anchos.get(target)) { anchos.set(target, w); cambio = true; }
        }
        if (cambio) try { renderForexTimeline(Date.now()); renderCharts(Date.now()); } catch (e) {}
    });
    ['forex-timeline-scroll', 'crypto-grid', 'stocks-grid'].forEach(id => {
        const el = document.getElementById(id);
        if (el) __timelineResizeObserver.observe(el);
    });
}

// Recorrer el día: la marca de ahora se agarra (a menos de 30 px) y se arrastra; al soltar vuelve.
function setupTimelineScrub() {
    const wrap = document.getElementById('forex-timeline'), host = document.getElementById('forex-timeline-svg');
    if (!wrap || !host) return;
    const GRAB_TOL = 30;
    let arrastrando = false, vuelta = 0;

    const pintar = ms => { __scrub = ms; renderForexTimeline(Date.now()); };
    const geo = () => host._g ? { ...host._g, x0: host.getBoundingClientRect().left } : null;
    const cerca = x => {
        const g = geo();
        return !!g && Math.abs(x - g.x0 - g.L - (Date.now() - g.lo) / (g.hi - g.lo) * g.W) <= GRAB_TOL;
    };
    const mover = x => {
        const g = geo(), min = (g.hi - g.lo) / 60000;
        pintar(g.lo + Math.max(0, Math.min(min - 1, Math.round((x - g.x0 - g.L) / g.W * min))) * 60000);
    };
    const parar = () => { cancelAnimationFrame(vuelta); vuelta = 0; };
    const volver = () => {
        parar();
        const desde = __scrub, t0 = performance.now();
        if (desde == null) return;
        if (matchMedia('(prefers-reduced-motion:reduce)').matches) { pintar(null); return; }
        const paso = ts => {
            const k = Math.min(1, Math.max(0, (ts - t0) / 240)), e = 1 - Math.pow(1 - k, 3);
            if (k < 1) { pintar(desde + (Date.now() - desde) * e); vuelta = requestAnimationFrame(paso); } else { vuelta = 0; pintar(null); }
        };
        vuelta = requestAnimationFrame(paso);
    };

    wrap.addEventListener('pointerdown', e => {
        if (!e.isPrimary || e.button !== 0 || !cerca(e.clientX)) return;
        parar();
        arrastrando = true;
        wrap.classList.add('scrub');
        try { wrap.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
        mover(e.clientX);
    });
    wrap.addEventListener('pointermove', e => {
        if (arrastrando) mover(e.clientX);
        else if (e.pointerType === 'mouse') wrap.classList.toggle('near', cerca(e.clientX));
    });
    const soltar = () => {
        if (!arrastrando) return;
        arrastrando = false;
        wrap.classList.remove('scrub');
        volver();
    };
    wrap.addEventListener('pointerup', soltar);
    wrap.addEventListener('pointercancel', soltar);
    wrap.addEventListener('pointerleave', () => wrap.classList.remove('near'));
    // Congela el scroll vertical solo mientras se arrastra.
    wrap.addEventListener('touchmove', e => { if (arrastrando) e.preventDefault(); }, { passive: false });

    wrap.addEventListener('keydown', e => {
        if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
        e.preventDefault();
        parar();
        pintar((__scrub ?? Math.floor(Date.now() / 60000) * 60000) + (e.key === 'ArrowRight' ? 15 : -15) * 60000);
    });
    wrap.addEventListener('blur', () => { if (!arrastrando) { parar(); if (__scrub != null) pintar(null); } });
}

// ============================================================
// Cripto
// ============================================================
function buildCryptoCardHTML() {
    return `
        <div class="crypto-card" data-mkt-id="crypto">
            <div class="hero">
                <div class="cap"><span class="lab">${escapeHtml(t('crypto.liquidity_label'))}</span>
                    <span class="lab" data-field="crypto-countdown"><span data-field="crypto-countdown-text"></span></span></div>
                <div class="num est" data-field="crypto-level"></div>
                <div class="lab sub" data-field="crypto-window"></div>
                <div class="gauge" role="img" data-field="crypto-fill"><div></div><div></div><div></div><div></div></div>
                <div class="gaugek" aria-hidden="true">${NIVELES.map(n => `<span>${escapeHtml(t('crypto.level.' + n))}</span>`).join('')}</div>
            </div>
            <div class="chart only-m" id="crypto-liquidity"></div>
            <table class="tbl"><thead><tr><th>${escapeHtml(t('crypto.best.title'))}</th><th>${escapeHtml(t('crypto.best.liquidity'))}</th><th>${escapeHtml(t('crypto.best.yours'))}</th></tr></thead>
                <tbody data-field="crypto-windows"></tbody></table>
        </div>`;
}

// Ventanas de referencia, en hora ET. nivel = el de un día laborable.
const CRYPTO_WINDOWS_REFERENCE = [
    { id: 'golden', a: 8, b: 12, nivel: 3 },
    { id: 'ny', a: 12, b: 17, nivel: 2 },
    { id: 'asia', a: 20, b: 28, nivel: 1 }
];

function renderCryptoCard(now) {
    const container = document.getElementById('crypto-grid');
    if (!container) return;
    if (!container.children.length) container.innerHTML = buildCryptoCardHTML();
    const card = container.querySelector('.crypto-card');
    const liq = getCryptoLiquidity(now), nivel = NIVELES.indexOf(liq.level), next = findNextCryptoHighWindow(now);

    setText(card, 'crypto-level', t(liq.levelLabelKey));
    // En feriado se dice cuál, y qué está cerrado: también las divisas, o solo la bolsa
    const hoyNY = TzUtils.getZonedParts(now, ZONA_NY), fer = getHolidaysForYear(hoyNY.year).find(x => x.stocksClose && x.month === hoyNY.month && x.day === hoyNY.day);
    setText(card, 'crypto-window', fer && liq.windowKey !== 'crypto.window.weekend' ? t(fer.forexClose ? 'crypto.window.holiday' : 'crypto.window.holiday_stocks', [nombreFeriado(fer)]) : t(liq.windowKey));
    const g = campo(card, 'crypto-fill');
    g.setAttribute('aria-label', t('crypto.level_n', [nivel + 1]));
    Array.from(g.children).forEach((x, i) => x.classList.toggle('on', i <= nivel));
    Array.from(card.querySelector('.gaugek').children).forEach((x, i) => x.classList.toggle('on', i === nivel));

    campo(card, 'crypto-countdown').classList.toggle('hidden', !next);
    if (next) poner(campo(card, 'crypto-countdown-text'), conCuenta(next.type === 'closes' ? 'crypto.closing_golden' : 'crypto.next_golden',
        (Math.floor(now / 60000) + next.minutes) * 60000));

    // Mejores ventanas en la hora del usuario
    const p = TzUtils.getZonedParts(now, ZONA_NY), menos = p.weekdayIndex === 0 || p.weekdayIndex === 6 || !!festivoGolden(p.year, p.month, p.day), hoy = diaDe(now, ZONA_NY);
    poner(campo(card, 'crypto-windows'), CRYPTO_WINDOWS_REFERENCE.map(w => {
        const on = (p.hour >= w.a && p.hour < w.b) || p.hour + 24 < w.b;
        const b = w.b < 24 ? instanteEn(hoy, w.b, 0, ZONA_NY) : instanteEn(TzUtils.addDaysYMD(hoy, 1), w.b - 24, 0, ZONA_NY);
        return `<tr class="cw-row ${on ? 'on' : ''}"><td>${escapeHtml(t('crypto.best.' + w.id))}</td><td class="${on ? '' : 'soft'}">${escapeHtml(t('crypto.level.' + NIVELES[menos ? w.nivel - 1 : w.nivel]))}</td><td>${rango(instanteEn(hoy, w.a, 0, ZONA_NY), b)}</td></tr>`;
    }).join(''));

    renderCryptoClocks(now);
    renderCryptoEvents(now);
}

function filaReloj(clase, nombre, valor, nota, sub) {
    return `<li class="${clase}"><div class="sr c"><span class="nm">${escapeHtml(nombre)}</span><span class="cd big">${valor}</span><span class="hr c1">${escapeHtml(nota)}</span><span class="st">${sub}</span></div></li>`;
}

function renderCryptoClocks(now) {
    const el = document.getElementById('crypto-clocks');
    if (!el) return;
    const k = 'crypto.clocks.', fund = nextFundingMs(now), daily = nextDailyCloseMs(now);
    const cme = pausasCME(now, now + 4 * DIA_MS)[0], pausa = now >= cme.a, tz = getEffectiveUserTimezone();
    const lejos = diaDe(cme.a, tz).day === diaDe(now, tz).day ? '' : fechaCorta(cme.a) + ', ';
    const cd = ms => `<span data-cd="${ms}"></span>`;
    poner(el, `<div class="sec"><h2>${escapeHtml(t(k + 'title'))}</h2></div><ul class="rows">` +
        filaReloj('cc-row cc-fund', t(k + 'funding'), cd(fund), t(k + 'funding_note'), hora(fund)) +
        filaReloj('cc-row cc-daily', t(k + 'daily'), cd(daily), '00:00 UTC', hora(daily)) +
        filaReloj('cc-row cc-cme', t(k + 'cme'), escapeHtml(t(k + (pausa ? 'cme_closed' : 'cme_open'))),
            t(k + (pausa ? 'cme_until' : 'cme_next'), [lejos + rango(cme.a, cme.b)]),
            conCuenta(pausa ? 'countdown.opens_in' : 'countdown.in', pausa ? cme.b : cme.a)) + '</ul>');
}

// Fecha estimada del próximo halving (~bloque 1.050.000, abril 2028).
const NEXT_BTC_HALVING_MS = Date.UTC(2028, 3, 20, 0, 0, 0);

function tiempoLargo(ms) {
    const k = 'crypto.clocks.', dias = Math.max(0, Math.round(ms / DIA_MS));
    if (dias < 60) return t(k + 'days', [dias]);
    let y = Math.floor(dias / 365), m = Math.round((dias % 365) / 30);
    if (m === 12) { y++; m = 0; }
    return [y && t(k + (y === 1 ? 'year' : 'years'), [y]), m && t(k + (m === 1 ? 'month' : 'months'), [m])].filter(Boolean).join(' ');
}

function renderCryptoEvents(now) {
    const f = Suite.fmt.fecha(NEXT_BTC_HALVING_MS, { dia: 0, anio: 1, tz: 'UTC' }).replace(/^\d+ /, '');
    poner(document.getElementById('crypto-events'), filaReloj('crypto-event', t('crypto.clocks.halving'),
        escapeHtml(tiempoLargo(NEXT_BTC_HALVING_MS - now)), t('crypto.clocks.halving_note'), escapeHtml(f)));
}

// ============================================================
// Acciones: NASDAQ y próximos cierres
// ============================================================
function buildStockCardHTML(mkt) {
    const fila = (key, f) => `<div data-field="${f}-row"><dt data-field="${f}-label">${escapeHtml(t(key))}</dt><dd data-field="${f}-time"></dd></div>`;
    return `
        <li class="card" data-mkt-id="${escapeHtml(mkt.id)}">
            <div class="hero">
                <div class="cap"><span class="lab">${escapeHtml(mkt.name)}</span><span class="lab" data-field="status-badge"><span data-field="status-text"></span></span></div>
                <div class="num est" data-field="countdown"><span data-field="countdown-text"></span></div>
                <div class="lab sub" data-field="mkt-time"></div>
                <span class="vh" data-field="early-close-note">${escapeHtml(t('early_close'))}</span>
            </div>
            <div class="px"><div class="chart" id="nasdaq-phases"></div></div>
            <dl class="spec">
                ${fila('stocks.open_label', 'open')}${fila('stocks.lunch', 'lunch')}${fila('stocks.close_label', 'close')}
                <div data-field="progress"><dt>${escapeHtml(t('elapsed'))}</dt><dd data-field="progress-pct"></dd></div>
            </dl>
        </li>`;
}

function updateStockCard(card, mkt, data, now) {
    if (!card) return;
    const j = turnoMercado(mkt, now), on = data.status === 'open', z = data.nowZone, mins = z.h * 60 + z.m;
    const h = data.holiday;
    pintarEstado(card, data);
    setText(card, 'status-text', on ? t('stocks.open')
        : h && h.stocksClose ? t('m.closed_by', [nombreFeriado(h)])
        : !mkt.openDays.includes(z.dayOfWeek) ? t('stocks.weekend')
        : mins >= data.closeMinsEffective ? t('stocks.done') : t('stocks.closed'));
    poner(campo(card, 'countdown-text'), conCuenta(on ? 'countdown.closes_in' : 'countdown.opens_in', on ? j.b : j.a));
    campo(card, 'countdown').classList.toggle('now', data.status === 'soon');
    const f = Suite.fmt.fecha(j.a, { tz: getEffectiveUserTimezone() });
    setText(card, 'mkt-time', (on || j.a - now < DIA_MS ? '' : t('stocks.next_at', [f, hora(j.a)])) + t('stocks.ny_time', [hora(now, mkt.tz)]));
    campo(card, 'early-close-note').classList.toggle('hidden', !data.isEarlyClose);
    setText(card, 'open-time', hora(j.a));
    setText(card, 'lunch-time', rango(...j.almuerzo));
    setText(card, 'close-time', hora(j.b));
    campo(card, 'progress').classList.toggle('hidden', !on);
    setText(card, 'progress-pct', `${Math.round(data.progress)}%`);
}

function renderClosures(now) {
    const el = document.getElementById('stocks-closures');
    if (!el) return;
    const mkt = stockMarkets[0], hoy = diaDe(now, mkt.tz), clave = d => d.year * 10000 + d.month * 100 + d.day;
    const filas = [hoy.year, hoy.year + 1].flatMap(y => getHolidaysForYear(y).map(h => ({ h, d: { year: y, month: h.month, day: h.day } })))
        .filter(({ h, d }) => (h.stocksClose || h.stocksEarlyClose) && mkt.openDays.includes(diaSemana(d)))
        .filter(({ h, d }) => clave(d) > clave(hoy) || (clave(d) === clave(hoy) && !h.stocksClose))
        .sort((x, y) => clave(x.d) - clave(y.d)).slice(0, 4);
    poner(el, `<div class="sec"><h2>${escapeHtml(t('stocks.closures'))}</h2></div><ul class="rows">` + filas.map(({ h, d }) => {
        const p = h.stocksEarlyClose;
        return `<li><div class="sr c"><span class="nm">${escapeHtml(Suite.fmt.fecha(`${d.year}-${pad2(d.month)}-${pad2(d.day)}`))}</span><span class="cd">${escapeHtml(h.stocksClose ? t('stocks.closed') : t('stocks.closes_at', [hora(instanteEn(d, p.hour, p.minute, mkt.tz))]))}</span><span class="hr c1">${escapeHtml(nombreFeriado(h))}</span></div></li>`;
    }).join('') + '</ul>');
}

// ============================================================
// Render principal
// ============================================================
function renderMarkets(opts = {}) {
    const forexContainer = document.getElementById('forex-grid');
    const stocksContainer = document.getElementById('stocks-grid');
    if (!forexContainer || !stocksContainer) return;

    const now = Date.now();
    if (opts.force) { // idioma nuevo: los nodos fijos se vuelven a crear
        forexContainer.innerHTML = stocksContainer.innerHTML = '';
        const c = document.getElementById('crypto-grid');
        if (c) c.innerHTML = '';
    }
    const forexData = forexMarkets.map(mkt => ({ mkt, data: getMarketData(mkt, now), j: turnoMercado(mkt, now) }));
    // Orden: abiertas primero; después, la que antes empieza.
    const forexSorted = [...forexData].sort((a, b) => (b.data.status === 'open') - (a.data.status === 'open') || a.j.a - b.j.a);

    if (!__sesionesListas) { // al entrar, la primera sesión abierta sale desplegada
        __sesionesListas = true;
        const una = forexSorted.find(e => e.data.status === 'open');
        if (una) __sesionesAbiertas.add(una.mkt.id);
    }
    if (forexContainer.children.length !== forexSorted.length) forexContainer.innerHTML = forexSorted.map(e => buildCardHTML(e.mkt)).join('');
    if (stocksContainer.children.length !== stockMarkets.length) stocksContainer.innerHTML = stockMarkets.map(buildStockCardHTML).join('');
    ordenar(forexContainer, forexSorted.map(({ mkt }) => forexContainer.querySelector(`[data-mkt-id="${mkt.id}"]`)));

    forexSorted.forEach(({ mkt, data }) => updateCard(forexContainer.querySelector(`[data-mkt-id="${mkt.id}"]`), mkt, data, now));
    stockMarkets.forEach(mkt => updateStockCard(stocksContainer.querySelector(`[data-mkt-id="${mkt.id}"]`), mkt, getMarketData(mkt, now), now));

    for (const f of [updateClock, renderMarketSummary, renderNotice, renderForexTimeline, renderKillzones, renderCryptoCard, renderClosures, renderNewsSection, renderCharts]) {
        try { f(now); } catch (e) { console.warn(f.name, e); }
    }
}

// ============================================================
// Secciones: Cripto, Forex, Acciones, Noticias
// ============================================================
const SECCIONES = ['cripto', 'forex', 'acciones', 'noticias'];
let __seccion = '', __consola = null;

function activarSeccion(tab, recordar) {
    __seccion = tab;
    document.querySelectorAll('main section[data-tab]').forEach(s => {
        s.style.display = (s.getAttribute('data-tab') === tab) ? '' : 'none'; // en escritorio el CSS las enseña todas
    });
    if (recordar) try { localStorage.setItem('sesion_active_tab', tab); } catch (e) {}
    try { renderMarkets(); } catch (e) {}
    // La línea mide el ancho de su contenedor, que es 0 mientras la sección está
    // oculta: al hacerse visible se dibuja otra vez con el ancho real.
    requestAnimationFrame(() => { try { renderForexTimeline(Date.now()); renderCharts(Date.now()); } catch (e) {} });
}

function pintarConsola() {
    __consola = Suite.consola({
        actual: 'sesion', activa: __seccion,
        secciones: SECCIONES.map(id => ({ id, nombre: t('ui.tabs.' + id), attrs: `data-tab-btn="${id}"`, controla: 'sec-' + id })),
        alCambiar: id => { activarSeccion(id, true); scrollTo(0, 0); }
    });
    const nav = __consola.el;
    if (!nav) return;
    nav.querySelector('.sections').id = 'market-tabs';
    if (!Suite.enApp) nav.setAttribute('aria-label', t('ui.sections'));
    nav.querySelectorAll('[data-registrar]').forEach(b => b.setAttribute('aria-label', t('ui.register')));
}

function setupMarketTabs() {
    // Hoy enlaza a #forex y #noticias: mandan solo en esta carga.
    const pedida = location.hash.slice(1);
    let inicial = '';
    if (SECCIONES.includes(pedida)) {
        inicial = pedida;
        history.replaceState(history.state, '', location.pathname + location.search);
    } else {
        try { inicial = localStorage.getItem('sesion_active_tab'); } catch (e) {}
        if (!SECCIONES.includes(inicial)) inicial = 'cripto';
    }
    __seccion = inicial;
    pintarConsola();
    activarSeccion(inicial, false);
}

// Los estados van en la cabecera en escritorio y al principio de la página en teléfono.
function colocarResumen() {
    const el = document.getElementById('market-summary'), main = document.querySelector('main');
    if (!el || !main) return;
    if (Suite.esEscritorio()) document.getElementById('notif-trigger').before(el); else main.prepend(el);
}

// ============================================================
// Hoja de zona horaria
// ============================================================
function sinAcentos(s) { return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); }

function setupTimezonePicker() {
    const trigger = document.getElementById('user-timezone');
    const search = document.getElementById('tz-search');
    const list = document.getElementById('tz-list');
    const resetBtn = document.getElementById('tz-reset');
    if (!trigger || !list || !search || !resetBtn) return;

    trigger.addEventListener('click', () => {
        search.value = '';
        renderTzList(list, '');
        // En teléfono no se enfoca el buscador: abriría el teclado encima de la lista.
        Suite.hoja.abrir('tz-modal', { foco: Suite.esEscritorio() ? '#tz-search' : null });
    });
    search.addEventListener('input', () => renderTzList(list, search.value));

    const elegir = tz => {
        saveUserTimezoneOverride(tz);
        applyTimezoneChange();
        Suite.hoja.cerrar(undefined, 'tz-modal');
    };
    resetBtn.addEventListener('click', () => elegir(null));
    list.addEventListener('click', e => {
        const item = e.target.closest('.tz-item');
        if (item && item.dataset.tz) elegir(item.dataset.tz);
    });
}

function filaZona(nombre, nota, offset, elegida) {
    return `<span class="n tz-item-name">${escapeHtml(nombre)}${nota ? `<small>${escapeHtml(nota)}</small>` : ''}</span>${elegida ? Suite.ic('ok') : ''}<time class="tz-item-offset">${escapeHtml(offset)}</time>`;
}

function renderTzList(listEl, query) {
    const q = sinAcentos((query || '').trim()), now = Date.now(), sis = zonaDelSistema();
    const reset = document.getElementById('tz-reset');
    reset.setAttribute('aria-pressed', String(!userTimezoneOverride));
    poner(reset, filaZona(t('tz_picker.use_system', [aparato()]), nombreZona(sis), formatOffset(getTimezoneOffsetMinutes(sis, now)), !userTimezoneOverride));

    const otra = userTimezoneOverride && userTimezoneOverride !== sis;
    document.getElementById('tz-dif').classList.toggle('hidden', !otra);
    if (otra) document.getElementById('tz-dif').textContent = t('tz_picker.differs', [nombreZona(userTimezoneOverride), aparato(), nombreZona(sis)]);

    let html = '';
    COMMON_TIMEZONES.forEach(group => {
        const items = group.items.filter(i => !q || sinAcentos([i.label, i.en || '', i.tz, i.tz.replace(/_/g, ' ')].join(' ')).includes(q));
        if (!items.length) return;
        html += `<div class="shg">${escapeHtml(t(group.groupKey))}</div>` + items.map(i => {
            const sel = i.tz === userTimezoneOverride;
            return `<button type="button" class="pw tz-item" data-tz="${escapeHtml(i.tz)}" aria-pressed="${sel}">${filaZona(etiquetaZona(i), '', formatOffset(getTimezoneOffsetMinutes(i.tz, now)), sel)}</button>`;
        }).join('');
    });
    poner(listEl, html || `<p class="empty" role="status">${escapeHtml(t('tz_picker.no_results', [(query || '').trim()]))}</p>`);
}

function applyTimezoneChange() {
    __scrub = null;
    renderMarkets();
    Suite.reloj.ya();
    tocaWidgets();
}

// La zona pudo cambiar en otra pestaña o antes de volver con Atrás: se repinta como si se hubiera elegido aquí
function releerZona() {
    const antes = userTimezoneOverride;
    loadUserTimezoneOverride();
    if (userTimezoneOverride === antes) return;
    applyTimezoneChange();
    const modal = id => { const m = document.getElementById(id); return m && !m.classList.contains('hidden'); };
    if (modal('tz-modal')) renderTzList(document.getElementById('tz-list'), document.getElementById('tz-search').value);
    if (modal('notif-modal')) refreshNotifModal();
}

// Si las noticias traen el mismo dato (su campo `guia`), manda su fecha exacta.
const NEWS_EVENTS = [
    { id: 'fomc',    impacto: 3, finder: findNextFOMC },
    { id: 'cpi',     impacto: 3, finder: findNextCPI },
    { id: 'pce',     impacto: 3, finder: findNextPCE },
    { id: 'nfp',     impacto: 3, finder: findNextNFP },
    { id: 'retail',  impacto: 3, finder: findNextRetail },
    { id: 'ppi',     impacto: 3, finder: findNextPPI },
    { id: 'ism_svc', impacto: 3, finder: findNextISMsvc },
    { id: 'ism_mfg', impacto: 3, finder: findNextISMmfg },
    { id: 'jobless', impacto: 2, finder: findNextJobless },
    { id: 'cme',     impacto: 3, finder: findNextCME }
];

// Próxima fecha de un evento de la guía: {ms, exact} o null.
// Manda la fecha de las noticias; después, la tabla oficial; la de una regla sale como aproximada (exact: false).
function proximaFecha(ev, now) {
    const semanal = ev.id === 'jobless';
    // Solo filas con hora segura: ni "por confirmar" ni de día completo
    const ms = eventosNoticias().filter(e => e.guia === ev.id && e.fuente !== 'o' && e.hora === 'exact' && (ev.id !== 'fomc' || e.id === 'tipos')).map(e => e.ms).sort((a, b) => a - b);
    const n = ms.find(x => x > now);
    let r = ev.finder(now);
    // Una noticia a pocos días de la fecha prevista es ese mismo dato, adelantado o aplazado: la previsión ya no vale.
    for (let i = 0; r && i < 3; i++) {
        const t = r.date.getTime(), margen = (semanal ? 4 : r.exact ? 15 : 20) * DIA_MS;
        if (!ms.some(x => Math.abs(x - t) < margen)) break;
        r = ev.finder(t);
    }
    if (n && (!r || n < r.date.getTime())) return { ms: n, exact: true };
    if (!r) return null;
    // Una fecha aproximada que cae en feriado pasa al siguiente día hábil.
    let d = diaDe(r.date.getTime(), ZONA_NY), ms0 = r.date.getTime();
    if (!r.exact) while (!isWeekdayYMD(d.year, d.month, d.day) || esFeriadoEEUU(d.year, d.month, d.day)) {
        const h = TzUtils.getZonedParts(ms0, ZONA_NY);
        d = TzUtils.addDaysYMD(d, 1);
        ms0 = instanteEn(d, h.hour, h.minute, ZONA_NY);
    }
    return { ms: ms0, exact: r.exact };
}

// ============================================================
// Noticias: datos (noticias.js) y su enlace con esta página
// ============================================================
// La copia que vive en la web de Jornada (sync-sesion-web.mjs marca su <html>). Allí no hay funciones y el service worker es el de Jornada.
const EN_JORNADA = typeof document !== 'undefined' && !!document.documentElement && (document.documentElement.dataset || {}).sitio === 'jornada';
function liveCalUrl() {
    try {
        // En la app Android el origen es appassets.androidplatform.net:
        // hay que llamar a la función por su URL absoluta de Netlify.
        if (EN_JORNADA || location.hostname.endsWith('androidplatform.net')) {
            return 'https://horario-sesion.netlify.app/.netlify/functions/calendar';
        }
    } catch (e) { /* ignore */ }
    return '/.netlify/functions/calendar';
}

// Fechas publicadas por cada organismo: solo salen si ninguna fuente trae el evento. Las aproximadas no entran en la lista.
// `id` es el del dato en noticias.js cuando no está en la guía.
const OFICIALES = [
    { guia: 'fomc', nombre: 'FOMC Rate Decision' }, { guia: 'nfp', nombre: 'Nonfarm Payrolls' }, { guia: 'cpi', nombre: 'CPI' }, { guia: 'ppi', nombre: 'PPI' },
    { guia: 'pce', nombre: 'PCE Price Index' }, { guia: 'retail', nombre: 'Retail Sales' }, { guia: 'ism_mfg', nombre: 'ISM Manufacturing PMI' }, { guia: 'ism_svc', nombre: 'ISM Services PMI' },
    { guia: 'jobless', nombre: 'Initial Jobless Claims', imp: 2 },
    { tabla: 'jolts', id: 'vacantes', nombre: 'JOLTS Job Openings' }, { tabla: 'gdp', id: 'pib', nombre: 'GDP' }, { tabla: 'durable', id: 'duraderos', nombre: 'Durable Goods Orders', imp: 2 }
];
function fechasOficiales(a, b) {
    const out = [];
    for (const o of OFICIALES) {
        const busca = o.guia ? NEWS_EVENTS.find(x => x.id === o.guia).finder : ms => deTabla(o.tabla, ms, () => null);
        // Desde tres días antes: una semana movida tiene su día habitual fuera del que se publica
        for (let r = busca(a - 3 * DIA_MS), i = 0; r && r.exact && r.date.getTime() < b && i < 6; r = busca(r.date.getTime()), i++) {
            const ms = r.date.getTime();
            if (ms >= a || r.jueves >= a) out.push({ guia: o.guia || '', id: o.id || '', nombre: o.nombre, imp: o.imp || 3, ms, ...(r.jueves && r.jueves !== ms ? { habitual: r.jueves } : {}) });
        }
    }
    return out;
}

const __news = typeof Noticias === 'undefined' ? null : Noticias.crear({
    fetch: (u, o) => fetch(u, o),
    almacen: { getItem: k => localStorage.getItem(k), setItem: (k, v) => localStorage.setItem(k, v) },
    ahora: () => Date.now(), urlFF: liveCalUrl, oficiales: fechasOficiales, alCambiar: alLlegarNoticias
});
let __newsLeido = false;
// Al arrancar se pinta lo guardado, con su hora.
function cargarCalendarioGuardado() {
    if (__news && !__newsLeido) { __newsLeido = true; __news.cargarGuardado(); }
}
function eventosNoticias() { return __news ? __news.eventos() : []; }

// Sirve también sin esta página (Hoy): guarda suite_cal_v1 y devuelve una promesa (true = datos nuevos).
function fetchLiveCalendar(force) {
    if (!__news) return Promise.resolve(false);
    cargarCalendarioGuardado();
    return __news.cargar(force);
}

// Los widgets de Android siguen a las noticias, al filtro, a la zona y al idioma. widget.js puede no estar.
function tocaWidgets() { if (typeof avisarWidgets === 'function') avisarWidgets(); }

function alLlegarNoticias() {
    tocaWidgets();
    if (window.SUITE_SOLO_LOGICA) return;
    try { seguirAvisos(); avisarResultados(); reprogramarSiCambia(); renderNewsSection(Date.now()); renderForexTimeline(Date.now()); } catch (e) { console.warn(e); }
}

// Las noticias pueden confirmar o mover la fecha de FOMC, nóminas o IPC: sus avisos se vuelven a programar.
let __fechasMacro = '';
function fechasMacro() { return ['fomc', 'nfp', 'cpi'].map(id => { const e = findNextPresetEvent(id, Date.now()); return e ? e.fireAt : 0; }).join() + (__hasNativeNotify() ? claveNoticias() : ''); }
function reprogramarSiCambia() { if (fechasMacro() !== __fechasMacro) rescheduleAllNotifications(); }

// Tras publicarse un dato que interesa se vuelve a preguntar solo por él. Con la página oculta no se pregunta nada.
let __sondeoTimer = null;
function interesaNoticia(e) { return Noticias.pasa(e, __newsFiltro) || !!avisoResultadoDe(e); }
function programarSondeo() {
    clearTimeout(__sondeoTimer);
    if (!__news || document.hidden) return;
    const ms = __news.proximoSondeo(interesaNoticia);
    if (ms !== null) __sondeoTimer = setTimeout(() => {
        if (!document.hidden) __news.sondear(interesaNoticia).then(programarSondeo, programarSondeo);
    }, Math.min(Math.max(ms, 1000), 10 * 60000));
}

// ============================================================
// Noticias: pantalla
// ============================================================
const NEWS_FILTRO_KEY = 'news_filtro_v1';
let __newsFiltro = { imp: [3, 2], mon: ['USD'] };
let __newsRango = 'hoy';
let __newsDetalle = null; // evento de la hoja abierta
let __newsHist = { clave: '', lista: null, error: false };
const __guiaAbierta = new Set();

function setupNews() {
    const wrap = document.getElementById('news-live'), grid = document.getElementById('news-grid');
    if (!wrap || !grid || !__news) return;
    // news_cur_filter ('usd' o 'all') es de versiones anteriores: se lee una vez y se mantiene al día
    try { __newsFiltro = Noticias.leerFiltro(localStorage.getItem(NEWS_FILTRO_KEY), localStorage.getItem('news_cur_filter')); } catch (e) { /* sin almacenamiento */ }

    document.getElementById('news-dias').addEventListener('click', ev => {
        const b = ev.target.closest('[data-rango]');
        if (b) elegirRango(b.dataset.rango);
    });
    document.getElementById('news-filtro').addEventListener('click', () => { renderFiltros(); Suite.hoja.abrir('news-filtro-modal'); });
    document.getElementById('news-filtro-cuerpo').addEventListener('click', ev => {
        const b = ev.target.closest('[data-imp],[data-mon]');
        if (!b) return;
        const f = __newsFiltro, quitarOPoner = (l, x) => (l.includes(x) ? l.filter(y => y !== x) : l.concat(x));
        if (b.dataset.imp) f.imp = quitarOPoner(f.imp, +b.dataset.imp).sort((x, y) => y - x);
        else if (b.dataset.mon === 'todas') f.mon = 'todas';
        else { const l = f.mon === 'todas' ? [b.dataset.mon] : quitarOPoner(f.mon, b.dataset.mon); f.mon = l.length ? Noticias.MONEDAS.filter(x => l.includes(x)) : 'todas'; }
        guardarFiltro();
    });
    document.getElementById('news-section').addEventListener('click', ev => {
        const b = ev.target.closest('button');
        if (!b) return;
        if (b.classList.contains('lv-bell')) toggleEventReminder(b.dataset.ev);
        else if (b.dataset.ev) abrirNoticia(b.dataset.ev);
        else if (b.classList.contains('lv-retry')) { __news.otraVez(); fetchLiveCalendar(true); renderLiveCalendar(Date.now()); }
        else if (b.classList.contains('lv-todo')) { __newsFiltro = { imp: [3, 2, 1], mon: 'todas' }; guardarFiltro(); }
        else if (b.dataset.ir) elegirRango(b.dataset.ir);
        else if (b.classList.contains('lv-hoy')) {
            const h = wrap.querySelector('[data-hoy]');
            if (h) { h.scrollIntoView({ block: 'start', behavior: matchMedia('(prefers-reduced-motion:reduce)').matches ? 'auto' : 'smooth' }); h.focus({ preventScroll: true }); }
        }
    });
    document.getElementById('news-modal').addEventListener('click', ev => {
        const b = ev.target.closest('[data-aviso-news]');
        if (b && __newsDetalle) (b.dataset.avisoNews === 'antes' ? toggleEventReminder : toggleResultAlert)(__newsDetalle.clave);
    });
    grid.addEventListener('click', ev => {
        const b = ev.target.closest('.acc>button');
        if (!b) return;
        const card = b.parentNode, id = card.dataset.newsId, abrir = !__guiaAbierta.has(id);
        if (abrir) __guiaAbierta.add(id); else __guiaAbierta.delete(id);
        b.setAttribute('aria-expanded', String(abrir));
        card.classList.toggle('open', abrir);
        card.querySelector('.p').classList.toggle('hidden', !abrir);
    });
    window.addEventListener('online', () => { __news.otraVez(); fetchLiveCalendar(true); });
    window.addEventListener('offline', () => renderLiveCalendar(Date.now()));
}

function elegirRango(r) {
    if (!Noticias.RANGOS.includes(r)) return;
    __newsRango = r;
    renderLiveCalendar(Date.now());
}
function guardarFiltro() {
    try {
        localStorage.setItem(NEWS_FILTRO_KEY, JSON.stringify(__newsFiltro));
        localStorage.setItem('news_cur_filter', __newsFiltro.mon === 'todas' ? 'all' : 'usd');
    } catch (e) { /* ignore */ }
    renderFiltros();
    renderLiveCalendar(Date.now());
    programarSondeo();
    tocaWidgets();
}

// "de las 09:20", "de ayer 18:40", "del 20 dic"
function horaDatos(at, now) {
    if (claveDia(at) === claveDia(now)) return t('news.as_of', [hora(at)]);
    if (claveDia(at) === claveMas(now, -1)) return t('news.as_of_yesterday', [hora(at)]);
    return t('news.as_of_date', [Suite.fmt.fecha(at, { dia: 0, tz: getEffectiveUserTimezone() })]);
}
function enIngles() { return currentLang === 'en'; }
function nombreNoticia(e) { return Noticias.tituloCompleto(e, enIngles()); }
// Nombre con el periodo en gris. Si no está traducido, el lector de pantalla lo lee en inglés.
function tituloNoticia(e) {
    const c = enIngles() ? '' : Noticias.coletilla(e);
    return `<span${!enIngles() && !e.es ? ' lang="en"' : ''}>${escapeHtml(Noticias.titulo(e, enIngles()))}</span>${c ? `<span class="per">, ${escapeHtml(c)}</span>` : ''}`;
}
function paisNoticia(e) { return e.moneda === 'EUR' && e.pais !== 'EU' ? Noticias.NOMBRE_PAIS[currentLang][e.pais] : ''; }
function impactoNoticia(e) { return Suite.impacto(Math.max(1, e.imp), 1); }
const JUICIO = { '1': 'better', '-1': 'worse' }, LADO = { '1': 'above', '-1': 'below', '0': 'inline' };
// Con sentido claro, mejor o peor y su color; si no, solo por encima o por debajo.
function textoVeredicto(v) { return t('news.vs.' + (v.lado === 0 ? 'inline' : v.juicio ? JUICIO[v.juicio] : LADO[v.lado])); }
function realHTML(e, v, clase) {
    const j = Noticias.veredicto(e), color = j && j.juicio ? (j.juicio > 0 ? 'up' : 'down') : '';
    return `<b class="pnl ${color} ${clase || ''}">${j && j.lado ? Suite.tri(j.lado > 0) : ''}<span>${escapeHtml(v.act)}</span></b>${j ? `<span class="vh">, ${escapeHtml(textoVeredicto(j).toLowerCase())}</span>` : ''}`;
}
// Ya salió, pero la fuente aún no da la cifra
function esperando(e, now) { return now - e.ms < 3600000 && Noticias.conResultado(e) && !e.otraFecha; }
function valoresHTML(e, now) {
    const v = Noticias.valores(e), par = (k, x) => (x ? `<span>${escapeHtml(t('news.' + k))} <b>${escapeHtml(x)}</b></span>` : '');
    let real = '';
    if (v.act) real = `<span>${escapeHtml(t('news.actual'))} ${realHTML(e, v)}</span>`;
    else if (e.ms <= now && e.tipo === 'indicator' && !Noticias.subasta(e)) real = `<span class="sin">${escapeHtml(t(esperando(e, now) ? 'news.waiting' : 'news.no_result'))}</span>`;
    const h = real + par('forecast', v.est) + par('previous', v.prev);
    return h ? `<span class="vals">${h}</span>` : '';
}
function horaNoticia(e) { return e.hora === 'date' ? t('news.all_day') : (e.hora === 'tentative' ? '~' : '') + hora(e.ms); }

function filaEvento(e, now) {
    const aviso = recordatorioDe(e) || avisoResultadoDe(e), sin = e.ms <= now && !Noticias.publicado(e);
    return `<li><button type="button" class="ev ${sin ? 'past' : ''}" data-ev="${escapeHtml(e.clave)}" data-foco="${escapeHtml(e.clave)}" aria-haspopup="dialog"><span class="h">${escapeHtml(horaNoticia(e))}</span>
        <span class="lv-main"><span class="t">${tituloNoticia(e)}</span>
        <span class="m">${impactoNoticia(e)}<span>${escapeHtml(e.moneda)}</span>${paisNoticia(e) ? `<span>${escapeHtml(paisNoticia(e))}</span>` : ''}${e.ms > now && e.hora !== 'date' ? `<span class="cd">${conCuenta('countdown.in_min', e.ms)}</span>` : ''}</span>${valoresHTML(e, now)}</span>
        ${aviso ? `<span class="av">${Suite.ic('bell', 'bon')}<span class="vh">${escapeHtml(t('news.has_alert'))}</span></span>` : '<span class="av"></span>'}</button></li>`;
}

function proximoHTML(e, now) {
    const on = !!recordatorioDe(e), hoy = claveDia(e.ms) === claveDia(now);
    return `<div class="next"><div class="lab imp-l">${impactoNoticia(e).replace(/<span>[^<]*<\/span>$/, `<span>${escapeHtml(t(['', 'news.impact_low', 'news.impact_med', 'news.impact_high'][Math.max(1, e.imp)]))}</span>`)}<span>${escapeHtml(e.moneda)}</span>${paisNoticia(e) ? `<span>${escapeHtml(paisNoticia(e))}</span>` : ''}</div>
        <button type="button" class="big" data-ev="${escapeHtml(e.clave)}" data-foco="proximo-ver" aria-haspopup="dialog">${tituloNoticia(e)}${Suite.ic('r')}</button>
        <div class="when"><b class="now">${conCuenta(e.ms - now <= 15 * 60000 ? 'news.risk' : 'countdown.in', e.ms)}</b><span class="soft">${escapeHtml(hoy ? t('ui.at', [hora(e.ms)]) : `${fechaCorta(e.ms)}, ${hora(e.ms)}`)}</span></div>
        ${valoresHTML(e, now)}
        <button type="button" class="btn sm wide lv-bell" data-ev="${escapeHtml(e.clave)}" data-foco="proximo" aria-pressed="${on}">${Suite.ic(on ? 'ok' : 'bell')}${escapeHtml(t(on ? 'news.notify_on' : 'news.notify'))}</button></div>`;
}

function textoFiltro(f = __newsFiltro) {
    const m = f.mon === 'todas' ? t('news.f.all_cur') : f.mon.length > 2 ? t('news.f.n_cur', [f.mon.length]) : f.mon.join(', ');
    const n = f.imp.map(i => t(['', 'news.low', 'news.med', 'news.high'][i]).toLowerCase());
    return m + ', ' + (n.length === 3 ? t('news.f.all_imp') : n.length ? unirNombres(n) : t('news.f.no_imp'));
}
function renderFiltros() {
    const f = __newsFiltro, b = (atr, on, txt) => `<button type="button" ${atr} data-foco="${escapeHtml(atr)}" aria-pressed="${on}">${txt}</button>`;
    poner(document.getElementById('news-filtro-cuerpo'), `<div class="shg" id="nf-imp">${escapeHtml(t('news.f.impact'))}</div>
        <div class="px fil"><div class="seg full" role="group" aria-labelledby="nf-imp">${[3, 2, 1].map(i => b(`data-imp="${i}"`, f.imp.includes(i), escapeHtml(t(['', 'news.low', 'news.med', 'news.high'][i])))).join('')}</div></div>
        <div class="shg" id="nf-mon">${escapeHtml(t('news.currency'))}</div>
        <div class="px fil mon" role="group" aria-labelledby="nf-mon">${b('data-mon="todas"', f.mon === 'todas', escapeHtml(t('news.all')))}${Noticias.MONEDAS.map(m => b(`data-mon="${m}"`, f.mon !== 'todas' && f.mon.includes(m), m)).join('')}</div>`);
}

function avisoFuentes(s, now) {
    const boton = `<button type="button" class="btn sm lv-retry" data-foco="reintentar">${escapeHtml(t('news.retry'))}</button>`;
    const av = (a, b) => Suite.aviso('cloud', `<b>${escapeHtml(a)}</b> ${escapeHtml(b)}`, boton);
    if (navigator.onLine === false) return av(t('news.offline'), t('news.stale_hint', [horaDatos(s.at, now)]));
    if (s.ff.error && s.bq.error) return av(t('news.stale'), t('news.stale_hint', [horaDatos(s.at, now)]));
    if (s.bq.error) return av(t('news.no_bq'), s.bq.at ? t('news.no_bq_hint', [horaDatos(s.bq.at, now)]) : t('news.no_bq_never'));
    if (s.ff.error) return av(t('news.no_ff'), t('news.no_ff_hint'));
    return '';
}

function festivosHTML(g) {
    const m = new Map();
    g.festivos.forEach(e => { const n = Noticias.titulo(e, enIngles()); (m.get(n) || m.set(n, []).get(n)).push(Noticias.NOMBRE_PAIS[currentLang][e.pais]); });
    return [...m].map(([n, p]) => `<li class="fes">${escapeHtml(t('news.holiday', [n]))} <span>${escapeHtml(p.join(', '))}</span></li>`).join('');
}

function renderLiveCalendar(now) {
    const wrap = document.getElementById('news-live');
    if (!wrap || !__news) return;
    const s = __news.estado(), tz = getEffectiveUserTimezone(), r = __newsRango;
    const sel = document.getElementById('news-dias');
    sel.setAttribute('aria-label', t('news.days'));
    poner(sel, Noticias.RANGOS.map(k => `<button type="button" data-rango="${k}" data-foco="${k}" aria-pressed="${k === r}">${escapeHtml(t('news.range.' + k))}</button>`).join(''));
    const filtro = document.getElementById('news-filtro');
    poner(filtro, escapeHtml(textoFiltro()) + Suite.ic('dn'));
    filtro.setAttribute('aria-label', t('news.f.open', [textoFiltro()]));

    const boton = `<button type="button" class="btn sm lv-retry" data-foco="reintentar">${escapeHtml(t('news.retry'))}</button>`;
    const fallo = !s.cargando && s.ff.error && s.bq.error;
    poner(document.getElementById('news-fuentes'), s.hay ? `${escapeHtml(t('news.credit', [horaDatos(s.at, now)]))} <button type="button" class="lnk lv-retry" data-foco="actualizar">${escapeHtml(t(s.cargando ? 'news.updating' : 'news.update'))}</button>` : '');
    if (!s.hay) {
        poner(wrap, fallo || navigator.onLine === false && !s.cargando
            ? `<div class="empty" role="alert"><b>${escapeHtml(t('news.error'))}</b>${escapeHtml(t('news.error_hint'))}<br>${boton}</div>`
            : `<div class="empty" role="status"><b>${escapeHtml(t('news.loading'))}</b>${escapeHtml(t('news.offline_ok'))}</div>`);
        return;
    }

    const todos = __news.eventos(), dias = Noticias.diasDe(r, now, tz), filtrados = todos.filter(e => Noticias.pasa(e, __newsFiltro));
    const grupos = Noticias.porDias(filtrados, dias, tz), ev = [].concat(...grupos.map(g => g.eventos));
    const fut = ev.filter(e => e.ms > now && e.hora !== 'date'), nx = fut.find(e => e.imp === 3) || fut.find(e => e.imp === 2 && (e.nombreFF || e.guia));
    const kHoy = claveDia(now), semana = dias.length > 1;
    let html = avisoFuentes(s, now);
    if (nx) html += proximoHTML(nx, now);

    if (!ev.length) html += vacioHTML(todos, filtrados, dias, s, now, boton);
    else if (semana && grupos.some(g => g.clave === kHoy && (g.eventos.some(e => e !== nx) || g.festivos.length)) && grupos.find(g => g.eventos.length || g.festivos.length).clave !== kHoy) {
        html += `<button type="button" class="more lv-hoy" data-foco="ir-hoy">${escapeHtml(t('news.go_today'))}${Suite.ic('dn')}</button>`;
    }
    html += '<ul class="nl">';
    for (const g of grupos) {
        const lista = g.eventos.filter(e => e !== nx);
        if (!lista.length && !g.festivos.length) continue;
        const cerca = g.clave === kHoy ? t('ui.today') : g.clave === claveMas(now, 1) ? t('ui.tomorrow') : g.clave === claveMas(now, -1) ? t('news.range.ayer') : '';
        const larga = Suite.fmt.fecha(g.clave), corta = Suite.fmt.fecha(g.clave, { min: 1 });
        html += `<li class="dayh"${g.clave === kHoy ? ' data-hoy tabindex="-1"' : ''}>${escapeHtml(cerca || larga)}<span>${escapeHtml(cerca ? corta : '')}</span></li>${festivosHTML(g)}${lista.map(e => filaEvento(e, now)).join('')}`;
    }
    poner(wrap, html + '</ul>');
}

function vacioHTML(todos, filtrados, dias, s, now, boton) {
    const tz = getEffectiveUserTimezone(), r = __newsRango;
    const caja = (a, b, c) => `<div class="empty" role="status"><b>${escapeHtml(a)}</b>${escapeHtml(b)}${c ? '<br>' + c : ''}</div>`;
    const otros = [].concat(...Noticias.porDias(todos, dias, tz).map(g => g.eventos)).length;
    const lunes = Date.UTC(dias[0].year, dias[0].month - 1, dias[0].day), falta = !otros && !__news.tiene(Noticias.lunesUTC(lunes));
    if (falta) return s.cargando ? caja(t('news.loading'), '') : caja(t('news.missing'), t('news.missing_hint'), boton);
    const verTodas = otros ? `<button type="button" class="btn sm lv-todo" data-foco="todo">${escapeHtml(t('news.show_all'))}</button>` : '';
    const ocultas = otros ? t(otros === 1 ? 'news.empty_filter_one' : 'news.empty_filter_many', [otros]) : '';
    if (!__newsFiltro.imp.length) return caja(t('news.empty_filter'), ocultas || t('news.empty_hint'), verTodas);
    const sig = filtrados.find(e => e.ms > now && e.tipo !== 'holiday' && e.hora !== 'date');
    if (!sig || r === 'ayer') return caja(t('news.empty.' + r), ocultas || t('news.empty_hint'), verTodas);
    const en = Noticias.RANGOS.slice(2).find(k => Noticias.porDias([sig], Noticias.diasDe(k, now, tz), tz).some(g => g.eventos.length));
    const ir = en && en !== r ? `<button type="button" class="btn sm" data-ir="${en}" data-foco="ir">${escapeHtml(t('news.see.' + en))}</button>` : '';
    const dia = claveDia(sig.ms) === claveMas(now, 1) ? t('ui.tomorrow').toLowerCase() : fechaCorta(sig.ms);
    return caja(t('news.empty.' + r), t('news.next_is', [nombreNoticia(sig), dia, hora(sig.ms)]) + (ocultas ? ' ' + ocultas : ''), [ir, verTodas].filter(Boolean).join(' '));
}

/* ── hoja de un dato ── */
function abrirNoticia(clave) {
    const e = eventosNoticias().find(x => x.clave === clave);
    if (!e) return;
    __newsDetalle = e;
    __newsHist = { clave, lista: null, error: false };
    renderDetalle(Date.now());
    document.getElementById('news-modal-cuerpo').scrollTop = 0;
    Suite.hoja.abrir('news-modal', { alCerrar: () => { __newsDetalle = null; } });
    pedirHistoria(e);
}
function pedirHistoria(e) {
    if (!Noticias.conResultado(e)) { __newsHist.lista = []; return; }
    const pinta = (lista, error) => { if (__newsHist.clave === e.clave) { __newsHist.lista = lista; __newsHist.error = error; renderDetalle(Date.now()); } };
    __news.historia(e).then(l => pinta(l, false), () => pinta([], true));
}

// Barras desde cero cuando el dato cambia de signo o de tamaño; si es un nivel (562K, 92.2), puntos unidos.
function graficaHistoria(l, e) {
    const vs = l.map(x => x.v), max = Math.max(...vs), min = Math.min(...vs), nivel = min * max > 0 && Math.min(Math.abs(min), Math.abs(max)) / Math.max(Math.abs(min), Math.abs(max)) > .5;
    const esc = Noticias.escala(e, vs), ult = i => i === l.length - 1 && e.act !== null, tz = getEffectiveUserTimezone();
    const lo = nivel ? min : Math.min(0, min), hi = nivel ? max : Math.max(0, max), W = hi - lo || 1, y = v => (hi - v) / W * 100;
    const cols = l.map((x, i) => {
        const p = y(x.v), c = y(0), arriba = nivel || x.v >= 0;
        const marca = nivel ? `<i class="pt" style="top:${p.toFixed(1)}%"></i>` : `<i class="br" style="top:${Math.min(p, c).toFixed(1)}%;height:${Math.abs(p - c).toFixed(1)}%"></i>`;
        return `<li class="${ult(i) ? 'ult' : ''}"><div class="ar">${marca}<b class="${arriba ? '' : 'ab'}" style="top:${p.toFixed(1)}%">${escapeHtml(Noticias.formato(x.v, e, esc))}</b></div><span>${escapeHtml(Suite.fmt.fecha(x.ms, { dia: 0, tz }))}</span></li>`;
    }).join('');
    const fondo = nivel ? `<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polyline points="${l.map((x, i) => ((i + .5) * 100 / l.length).toFixed(2) + ',' + y(x.v).toFixed(1)).join(' ')}"/></svg>` : `<u style="top:${y(0).toFixed(1)}%"></u>`;
    return `<div class="hist"><div class="fo">${fondo}</div><ol style="grid-template-columns:repeat(${l.length},1fr)">${cols}</ol></div>`;
}

function renderDetalle(now) {
    if (!__newsDetalle) return;
    const e = __newsDetalle = eventosNoticias().find(x => x.clave === __newsDetalle.clave) || __newsDetalle;
    const v = Noticias.valores(e), j = Noticias.veredicto(e), h = __newsHist, esperaCifra = e.tipo === 'indicator' && !Noticias.subasta(e);
    poner(document.getElementById('news-modal-title'), tituloNoticia(e));
    const dia = e.hora === 'date' ? fechaDia(e) : `${fechaCorta(e.ms)}, ${horaNoticia(e)}`;
    let html = `<div class="nd"><div class="m">${impactoNoticia(e)}<span>${escapeHtml(e.moneda)}</span><span>${escapeHtml(Noticias.NOMBRE_PAIS[currentLang][e.pais])}</span></div>`;
    if (!enIngles() && e.es) html += `<p class="orig" lang="en">${escapeHtml(e.nombre)}</p>`;
    if (v.act) {
        html += `<p class="k">${escapeHtml(t('news.actual'))}, ${escapeHtml(dia)}</p><div class="cif">${realHTML(e, v)}</div>`;
        const dif = j && j.dif ? t(j.lado > 0 ? 'news.vs.more' : 'news.vs.less', [j.puntos ? t('news.vs.points', [j.dif]) : j.dif]) : '';
        html += `<p class="ver">${escapeHtml(j ? textoVeredicto(j) + (dif ? (j.juicio ? ', ' + dif : ', ' + t('news.vs.by', [j.puntos ? t('news.vs.points', [j.dif]) : j.dif])) : '') + '.' : t('news.vs.none'))}</p>`;
    } else if (e.ms > now) {
        html += `<p class="k">${escapeHtml(t('news.out', [dia]))}</p>${e.hora === 'date' ? '' : `<div class="cif cu">${conCuenta('countdown.in', e.ms)}</div>`}`;
    } else html += `<p class="k">${escapeHtml(dia)}</p>${esperaCifra ? `<div class="cif cu">${escapeHtml(t(esperando(e, now) ? 'news.waiting' : 'news.no_result'))}</div>${esperando(e, now) ? '' : `<p class="ver">${escapeHtml(t('news.no_result_hint'))}</p>`}` : ''}`;
    if (v.est || v.prev) html += `<dl class="par2"><div><dt>${escapeHtml(t('news.estimate'))}</dt><dd>${escapeHtml(v.est || t('news.no_est'))}</dd></div><div><dt>${escapeHtml(t('news.prev'))}</dt><dd>${escapeHtml(v.prev || '—')}</dd>${v.antes ? `<dd class="rev">${escapeHtml(t('news.revised', [v.antes]))}</dd>` : ''}</div></dl>`;
    html += '</div>';

    if (Noticias.conResultado(e)) {
        if (h.lista === null) html += `<p class="note px hn" role="status">${escapeHtml(t('news.hist_loading'))}</p>`;
        else if (h.error) html += `<p class="note px hn">${escapeHtml(t('news.hist_error'))}</p>`;
        else if (h.lista.length > 1) html += `<div class="shg">${escapeHtml(t('news.hist', [h.lista.length]))}</div>${graficaHistoria(h.lista, e)}`;
        else html += `<p class="note px hn">${escapeHtml(t('news.hist_none'))}</p>`;
    }
    if (e.guia) html += `<div class="shg">${escapeHtml(t('news.what'))}</div><p class="note px gx">${escapeHtml(t('news.events.' + e.guia + '.long'))}</p>`;
    html += avisosHTML(e, now);
    const f = e.fuente === 'o' ? 'news.src_o' : e.fuente === 'bf' ? 'news.src_bf' : e.fuente === 'b' ? 'news.src_b' : 'news.src_f';
    html += `<p class="note px src">${escapeHtml(t(f))}${e.otraFecha ? ' ' + escapeHtml(t('news.other_date', [fechaCorta(e.msBQ)])) : ''}</p>`;
    poner(document.getElementById('news-modal-cuerpo'), html);
}
function fechaDia(e) { return Suite.fmt.fecha(new Date(e.ms).toISOString().slice(0, 10), { min: 1 }); }

function avisosHTML(e, now) {
    const antes = e.ms > now && e.hora !== 'date', puedeRes = Noticias.conResultado(e) && !e.otraFecha && e.hora !== 'date', res = !Noticias.publicado(e) && now - e.ms < 25 * 60000 && e.tipo === 'indicator' && !Noticias.subasta(e);
    if (!antes && !res) return '';
    const fila = (id, on, tit, nota, no) => `<button type="button" class="pw" role="switch" data-aviso-news="${id}" data-foco="${id}" aria-checked="${on}"${no ? ' disabled' : ''}><span class="n">${escapeHtml(tit)}<small>${escapeHtml(nota)}</small></span><span class="sw"></span></button>`;
    let h = `<div class="shg">${escapeHtml(t('news.alerts'))}</div>`;
    if (antes) h += fila('antes', !!recordatorioDe(e), t('news.al_before'), t(__hasNativeNotify() ? 'news.al_before_hint' : 'news.al_before_web', [hora(e.ms - 15 * 60000)]));
    if (res) h += fila('res', puedeRes && !!avisoResultadoDe(e), t('news.al_result'), t(!puedeRes ? 'news.al_result_no' : __hasNativeNotify() ? 'news.al_result_hint' : 'news.al_result_web'), !puedeRes);
    return h;
}

function renderGuide(now) {
    const grid = document.getElementById('news-grid');
    if (!grid) return;
    if (!grid.children.length) grid.innerHTML = NEWS_EVENTS.map(ev => {
        const k = 'news.events.' + ev.id, abierta = __guiaAbierta.has(ev.id);
        return `<li class="acc news-card ${abierta ? 'open' : ''}" data-news-id="${ev.id}"><button type="button" aria-expanded="${abierta}" aria-controls="guia-${ev.id}">
            <span><span class="t">${escapeHtml(t(k + '.name'))}</span><span class="m">${Suite.impacto(ev.impacto)}<span><span data-field="news-next-date-${ev.id}"></span> <span data-field="news-next-label-${ev.id}"></span></span></span></span>
            <span class="cd" data-field="news-countdown-${ev.id}"></span>${Suite.ic('dn')}</button>
            <div class="p ${abierta ? '' : 'hidden'}" id="guia-${ev.id}"><p>${escapeHtml(t(k + '.long'))}</p><p><b>${escapeHtml(t('news.why'))}</b> ${escapeHtml(t(k + '.why'))}</p></div></li>`;
    }).join('');

    // Los nodos se ordenan por fecha: el lector de pantalla sigue el orden que se ve.
    const filas = NEWS_EVENTS.map(ev => ({ ev, card: grid.querySelector(`[data-news-id="${ev.id}"]`), next: proximaFecha(ev, now) }))
        .sort((a, b) => (a.next ? a.next.ms : Infinity) - (b.next ? b.next.ms : Infinity));
    ordenar(grid, filas.map(f => f.card));
    for (const { ev, card, next } of filas) {
        setText(card, 'news-next-date-' + ev.id, next ? `${fechaCorta(next.ms)}, ${hora(next.ms)}` : t('news.none'));
        setText(card, 'news-next-label-' + ev.id, next && !next.exact ? t('news.approx') : '');
        poner(campo(card, 'news-countdown-' + ev.id), next ? `<span data-cd="${next.ms}"></span>` : '');
    }
}

function renderNewsSection(now) {
    renderGuide(now);
    // Carga si toca, salvo con la página oculta. Se pinta después para que "Cargando" salga desde el primer momento.
    if (!document.hidden) fetchLiveCalendar(false);
    renderLiveCalendar(now);
    renderDetalle(now);
    programarSondeo();
}

// ============================================================
// Sistema de notificaciones (presets + alarmas custom)
// ============================================================
const DEFAULT_NOTIF_STATE = {
    enabled: false,
    presets: {
        fomc: false, nfp: false, cpi: false, cme: false,
        openNasdaq: false, openNY: false, openLondon: false,
        openTokyo: false, openSydney: false, goldenHour: false,
        kzLondon: false, kzNy: false, kzNyPm: false, kzLondonClose: false, kzAsia: false, silverBullet: false
    },
    custom: [], // [{ id, time: 'HH:MM', message, days: [0..6], enabled: true }]
    eventReminders: [], // [{ key, title, body, fireAt }] recordatorios puntuales de eventos
    resultAlerts: [] // [{ key, title, eventId, name, country, release, forecast, previous }] avisar cuando salga el resultado
};

let notificationState = JSON.parse(JSON.stringify(DEFAULT_NOTIF_STATE));
let __notifTimers = []; // los de la web: [{ clave, fireAt, title, body, vale, timer }]
let __notifReprograma = null;
let __editingAlarmId = null; // null = modo "añadir"; id existente = modo "editar"
const NOTIF_STORAGE_KEY = 'notif_settings_v1';

let __avisosLeidos = null;       // lo último leído o guardado, tal cual
let __avisosSinPintar = false;

function loadNotificationState() {
    try {
        const raw = __avisosLeidos = localStorage.getItem(NOTIF_STORAGE_KEY);
        if (raw) {
            const parsed = JSON.parse(raw);
            notificationState = {
                enabled: !!parsed.enabled,
                presets: { ...DEFAULT_NOTIF_STATE.presets, ...(parsed.presets || {}) },
                custom: Array.isArray(parsed.custom) ? parsed.custom : [],
                eventReminders: (Array.isArray(parsed.eventReminders) ? parsed.eventReminders : []).filter(r => r && typeof r.key === 'string'),
                resultAlerts: (Array.isArray(parsed.resultAlerts) ? parsed.resultAlerts : []).filter(r => r && typeof r.key === 'string' && Number.isFinite(r.release))
            };
        }
    } catch (e) { /* ignore */ }
}

function saveNotificationState() {
    const raw = JSON.stringify(notificationState);
    try { localStorage.setItem(NOTIF_STORAGE_KEY, raw); __avisosLeidos = raw; }
    catch (e) { /* ignore */ }
}

// Otra pestaña de Sesión, o la página de la que se vuelve con Atrás, pueden haber cambiado los avisos. Se llama antes de reprogramar y
// antes de cambiar o guardar nada, para no pisar lo suyo. Si lo guardado es lo que ya se conocía, no hace nada: así dos pestañas no se
// contestan sin fin, y lo que no cupo en el almacenamiento no se pierde de la memoria.
function releerAvisos() {
    let raw = null;
    try { raw = localStorage.getItem(NOTIF_STORAGE_KEY); } catch (e) { /* ignore */ }
    if (!raw || raw === __avisosLeidos) return;
    loadNotificationState();
    __avisosSinPintar = true;
}
function repintarAvisos() {
    if (!__avisosSinPintar) return;
    __avisosSinPintar = false;
    if (window.SUITE_SOLO_LOGICA) return;
    try {
        if (!document.getElementById('notif-modal').classList.contains('hidden')) refreshNotifModal();
        renderLiveCalendar(Date.now());
        renderDetalle(Date.now());
        programarSondeo();
    } catch (e) { console.warn(e); }
}

// Puente nativo (app Android): cuando existe, las notificaciones se muestran y
// programan con el sistema Android (AlarmManager + NotificationManager), de modo
// que disparan aunque la app esté cerrada. En la web normal se usa Notification API.
function __hasNativeNotify() {
    return typeof window !== 'undefined'
        && window.AndroidNotify
        && typeof window.AndroidNotify.setAlarms === 'function';
}

function notifSupported() {
    if (__hasNativeNotify()) return true;
    return typeof window !== 'undefined' && 'Notification' in window;
}

function notifPermission() {
    if (__hasNativeNotify()) {
        try { return window.AndroidNotify.getPermission(); } catch (e) { return 'default'; }
    }
    return ('Notification' in window) ? Notification.permission : 'denied';
}

let __notifPermPending = null;
if (typeof window !== 'undefined') {
    window.__onNotifPermission = function(result) {
        if (__notifPermPending) { __notifPermPending(result); __notifPermPending = null; }
    };
}

async function ensureNotificationPermission() {
    if (__hasNativeNotify()) {
        const cur = notifPermission();
        if (cur === 'granted') return 'granted';
        return new Promise((resolve) => {
            __notifPermPending = resolve;
            try { window.AndroidNotify.requestPermission(); }
            catch (e) { __notifPermPending = null; resolve('denied'); }
        });
    }
    if (!notifSupported()) return 'unsupported';
    if (Notification.permission === 'granted') return 'granted';
    if (Notification.permission === 'denied') return 'denied';
    try {
        const result = await Notification.requestPermission();
        return result;
    } catch (e) { return 'denied'; }
}

function showNotification(title, body, tag) {
    // En la app nativa las notificaciones las dispara Android (AlarmManager),
    // no este código; aquí solo cubrimos el caso de navegador web.
    if (__hasNativeNotify()) return;
    if (!notifSupported() || Notification.permission !== 'granted') return;
    const datos = {
        body: body || '',
        icon: 'icons/icon-192.svg',
        badge: 'icons/icon-192.svg',
        tag, // propia de cada aviso y hora: dos pestañas dan uno solo, y dos avisos distintos no se tapan
        silent: false
    };
    let n;
    try { n = new Notification(title, datos); } catch (e) {
        // Chrome en Android no deja crearlas desde la página: las enseña el service worker
        if (navigator.serviceWorker) navigator.serviceWorker.ready.then(r => r.showNotification(title, datos)).catch(err => console.warn('Notification error:', err));
        return;
    }
    try {

        // Click sobre la notificación → enfoca la pestaña/ventana de la app y cierra el aviso.
        // Si la pestaña está minimizada o en otra ventana, la trae al frente.
        n.onclick = () => {
            try {
                if (typeof window.focus === 'function') window.focus();
                if (typeof window.parent === 'object' && window.parent && window.parent.focus) window.parent.focus();
            } catch (e) { /* ignore */ }
            try { n.close(); } catch (e) { /* ignore */ }
        };

        // Auto-cerrar después de 8s para no llenar el centro de notificaciones
        setTimeout(() => { try { n.close(); } catch (e) {} }, 8000);
    } catch (e) { console.warn('Notification error:', e); }
}

// Próxima fecha (instante UTC) de un preset
function findNextPresetEvent(presetId, nowMs) {
    const FIVE_MIN = 5 * 60 * 1000;
    switch (presetId) {
        case 'fomc': case 'nfp': case 'cpi': case 'cme': {
            // Con una fecha aproximada no se programa nada: sonará cuando se confirme
            const r = proximaFecha(NEWS_EVENTS.find(e => e.id === presetId), nowMs + FIVE_MIN);
            return r && r.exact ? { fireAt: r.ms - FIVE_MIN, title: presetId.toUpperCase(), body: t('notifs.preset_msg.' + presetId) } : null;
        }
        case 'goldenHour': {
            let r = findNextCryptoHighWindow(nowMs);
            if (r.type === 'closes') r = findNextCryptoHighWindow(r.ms); // dentro de ella, la siguiente
            return { fireAt: r.ms, title: 'Golden Hour', body: t('notifs.preset_msg.goldenHour') };
        }
        case 'openNasdaq': return findNextMarketOpenForPreset('nasdaq', nowMs, 'openNasdaq');
        case 'openNY':     return findNextMarketOpenForPreset('ny',     nowMs, 'openNY');
        case 'openLondon': return findNextMarketOpenForPreset('london', nowMs, 'openLondon');
        case 'openTokyo':  return findNextMarketOpenForPreset('tokyo',  nowMs, 'openTokyo');
        case 'openSydney': return findNextMarketOpenForPreset('sydney', nowMs, 'openSydney');
        case 'kzLondon':       return killzonePresetEvent('london', nowMs);
        case 'kzNy':           return killzonePresetEvent('ny', nowMs);
        case 'kzNyPm':         return killzonePresetEvent('ny_pm', nowMs);
        case 'kzLondonClose':  return killzonePresetEvent('london_close', nowMs);
        case 'kzAsia':         return killzonePresetEvent('asia', nowMs);
        case 'silverBullet':   return silverBulletPresetEvent(nowMs);
    }
    return null;
}

// Próximo inicio (instante) de una killzone en un día válido (ET). useSb → usa
// la sub-ventana Silver Bullet en lugar de la killzone completa.
function nextKillzoneStartInstant(kz, nowMs, useSb) {
    if (useSb && !kz.sb) return null;
    const p = TzUtils.getZonedParts(nowMs, 'America/New_York');
    let ymd = { year: p.year, month: p.month, day: p.day };
    for (let i = 0; i < 8; i++) {
        if (hayKillzone(kz, ymd)) {
            const sH = useSb ? kz.sb.startH : kz.startH;
            const sM = useSb ? (kz.sb.startM || 0) : (kz.startM || 0);
            const st = instantInET(ymd.year, ymd.month, ymd.day, sH, sM);
            if (st.getTime() > nowMs) return st;
        }
        ymd = TzUtils.addDaysYMD(ymd, 1);
    }
    return null;
}

function killzonePresetEvent(kzId, nowMs) {
    const kz = KILLZONES.find(k => k.id === kzId);
    if (!kz) return null;
    const inst = nextKillzoneStartInstant(kz, nowMs, false);
    if (!inst) return null;
    const es = currentLang !== 'en';
    const titles = es
        ? { london: 'Killzone London', ny: 'Killzone NY AM', ny_pm: 'Killzone NY tarde', london_close: 'Cierre de London', asia: 'Killzone Asia' }
        : { london: 'London Killzone', ny: 'New York Killzone', ny_pm: 'New York PM Killzone', london_close: 'London Close', asia: 'Asia Killzone' };
    const msgKey = { london: 'kzLondon', ny: 'kzNy', ny_pm: 'kzNyPm', london_close: 'kzLondonClose', asia: 'kzAsia' }[kzId];
    return { fireAt: inst.getTime(), title: titles[kzId] || 'Killzone', body: t('notifs.preset_msg.' + msgKey) };
}

// Próximo Silver Bullet (el más cercano entre Londres 03:00 y NY 10:00 y 14:00 ET)
function silverBulletPresetEvent(nowMs) {
    const cands = ['london', 'ny', 'ny_pm']
        .map(id => {
            const kz = KILLZONES.find(k => k.id === id);
            const inst = kz ? nextKillzoneStartInstant(kz, nowMs, true) : null;
            return inst ? inst.getTime() : null;
        })
        .filter(v => v != null);
    if (!cands.length) return null;
    const fireAt = Math.min(...cands);
    return { fireAt, title: '🎯 Silver Bullet', body: t('notifs.preset_msg.silverBullet') };
}

// Próxima apertura (instante), también con el mercado abierto y con cambio de hora por medio
function proximaApertura(mkt, nowMs) {
    const j = jornadasDe(mkt, nowMs, nowMs + 10 * DIA_MS).find(x => !x.cerrado && x.a > nowMs);
    return j ? j.a : null;
}
function findNextMarketOpenForPreset(mktId, nowMs, presetKey) {
    const all = stockMarkets.concat(forexMarkets);
    const mkt = all.find(m => m.id === mktId);
    if (!mkt) return null;
    const a = proximaApertura(mkt, nowMs);
    return a && { fireAt: a, title: mkt.name, body: t('notifs.preset_msg.' + presetKey) };
}

// Próxima ocurrencia de una alarma personalizada (en hora local del navegador)
function nextCustomAlarmTime(alarm, fromMs) {
    if (!alarm || !alarm.time) return null;
    const [hh, mm] = alarm.time.split(':').map(Number);
    if (!Number.isFinite(hh) || !Number.isFinite(mm)) return null;
    const days = Array.isArray(alarm.days) && alarm.days.length > 0 ? alarm.days : [0, 1, 2, 3, 4, 5, 6];

    const from = new Date(fromMs);
    for (let offset = 0; offset < 8; offset++) {
        const d = new Date(from.getFullYear(), from.getMonth(), from.getDate() + offset, hh, mm, 0, 0);
        if (!days.includes(d.getDay())) continue;
        if (d.getTime() > fromMs) return d.getTime();
    }
    return null;
}

function clearAllNotifTimers() {
    __notifTimers.forEach(a => clearTimeout(a.timer));
    __notifTimers = [];
}

// `vale` dice, con los avisos recién releídos, si este sigue puesto a esa hora
function scheduleOneNotif(clave, fireAt, title, body, vale) {
    const delay = fireAt - Date.now();
    // Cap a ~24 días (límite de setTimeout int32)
    if (delay > 2147483647) return;
    const a = { clave, fireAt, title, body, vale };
    const salta = () => {
        // Si el reloj se corrigió hacia atrás, aún no es la hora: se vuelve a poner con lo que falta. Con la pestaña oculta, la reprogramación llegaría un minuto después
        const falta = fireAt - Date.now(), pronto = falta > 1000;
        if (pronto) a.timer = setTimeout(salta, Math.min(falta, 2147483647));
        else __notifTimers = __notifTimers.filter(x => x !== a);
        releerAvisos();
        if (!pronto) sonar(a);
        // Reagendar el ciclo completo para captar próximas ocurrencias. Un segundo después: hacerlo ya borraría los que vencen a la vez
        clearTimeout(__notifReprograma);
        __notifReprograma = setTimeout(rescheduleAllNotifications, 1000);
    };
    a.timer = setTimeout(salta, Math.max(delay, 0));
    __notifTimers.push(a);
}

// Una pestaña oculta puede llegar hasta un minuto tarde, con el aviso de la otra ya cerrado: la etiqueta no basta y se apunta lo que ya sonó.
const NOTIF_DADOS_KEY = 'notif_dados_v1';
// Con más retraso ya no es un aviso: al despertar el equipo saldrían de golpe todos los de las horas que estuvo dormido.
const NOTIF_TARDE_MS = 2 * 60000;
function sonar(a) {
    const pasa = Date.now() - a.fireAt; // negativo si el reloj se corrigió hacia atrás: lo pondrá a su hora la reprogramación
    if (pasa < -1000 || pasa >= NOTIF_TARDE_MS || !a.vale()) return;
    const tag = a.clave + '@' + a.fireAt;
    try {
        const l = JSON.parse(localStorage.getItem(NOTIF_DADOS_KEY)), dados = Array.isArray(l) ? l : [];
        if (dados.includes(tag)) return;
        localStorage.setItem(NOTIF_DADOS_KEY, JSON.stringify([...dados, tag].slice(-40)));
    } catch (e) { /* ignore */ }
    showNotification(a.title, a.body, tag);
}

function pruneEventReminders(now) {
    if (!Array.isArray(notificationState.eventReminders)) { notificationState.eventReminders = []; return; }
    const before = notificationState.eventReminders.length, res = notificationState.resultAlerts.length;
    // Conserva hasta 1h después de la hora de aviso, luego descarta
    notificationState.eventReminders = notificationState.eventReminders.filter(r => r && r.fireAt > now - 60 * 60 * 1000);
    // El aviso de un resultado se retira 6 h después: el sistema ya avisó o ya se rindió
    notificationState.resultAlerts = notificationState.resultAlerts.filter(r => r.release > now - 6 * 60 * 60 * 1000);
    if (notificationState.eventReminders.length !== before || notificationState.resultAlerts.length !== res) saveNotificationState();
}

// --- App de Android: las próximas horas de cada aviso fijo ---
// Android pone una sola alarma por aviso, la siguiente de su lista, y al sonar pasa a la otra: así suenan aunque la app no se abra.
// Las reglas (festivos, cambio de hora, fechas oficiales) se quedan aquí; Android solo recibe horas.
const HORAS_DIAS = 120, HORAS_VALEN_MS = 6 * 3600000, FIN_LISTA_DIAS = 85; // Android puede parar una app desde el día 90 sin usarla
const PRESETS_NOTICIA = ['fomc', 'nfp', 'cpi', 'cme'], MERCADO_DE_PRESET = { openNasdaq: 'nasdaq', openNY: 'ny', openLondon: 'london', openTokyo: 'tokyo', openSydney: 'sydney' };
let __horas = null;          // { base, clave, L: { preset: [ms…] } }
let __horasEnMarcha = null;  // { idioma } mientras se calculan
// La última vez que Android recibió todas las listas, para todas las páginas: { t, de }, con `de` = avisos puestos, idioma y calendario.
// En cuanto se manda algo distinto se borra, porque Android tira la lista de un aviso que se apaga.
const LISTAS_KEY = 'avisos_listas_v1';
const LISTAS_AL_DIA_MS = 24 * 3600000;     // pasado esto se recalculan al abrir, a ratos
const LISTAS_SIN_FALTA_MS = 48 * 3600000;  // y pasado esto, además, no se deja salir de la página sin acabarlas
function listasMandadas(now, ms) {
    try {
        const m = JSON.parse(localStorage.getItem(LISTAS_KEY));
        return m && now >= m.t && now - m.t < ms ? m : null;
    } catch (e) { return null; }
}
function apuntarListas(m) {
    try { if (m) localStorage.setItem(LISTAS_KEY, JSON.stringify(m)); else localStorage.removeItem(LISTAS_KEY); } catch (e) { /* sin almacenamiento se calculan cada vez */ }
}
// Lo que el calendario dice de esas noticias: si cambia, sus listas ya no valen
function claveNoticias() {
    return eventosNoticias().filter(e => PRESETS_NOTICIA.includes(e.guia)).map(e => [e.guia, e.ms, e.hora, e.fuente, e.id].join('/')).sort().join();
}
function horasDePresets(now) {
    return horasRecientes(now) && __horas.clave === claveNoticias() ? __horas.L : null;
}
function horasRecientes(now) {
    return !!__horas && now >= __horas.base && now - __horas.base < HORAS_VALEN_MS;
}
// Lo mismo que daría la página abriéndola a cada momento. Una noticia puede no tener aún fecha exacta y tenerla más cerca del día: se pregunta día a día
function* calcularHoras(id, base) {
    const L = [], fin = base + HORAS_DIAS * DIA_MS, mkt = MERCADO_DE_PRESET[id] && mercado(MERCADO_DE_PRESET[id]);
    // Aperturas: las mismas jornadas que mira proximaApertura, pero de diez en diez días en vez de repetirlas por cada una
    if (mkt) {
        for (let t = base; t < fin; t += 10 * DIA_MS) {
            for (const j of jornadasDe(mkt, t, t + 10 * DIA_MS)) if (!j.cerrado && j.a > (L.length ? L[L.length - 1] : base) && j.a <= fin) L.push(j.a);
            yield;
        }
        return L;
    }
    for (let t = base; t < fin;) {
        const e = findNextPresetEvent(id, t);
        if (e && e.fireAt > t) { if (e.fireAt > fin) break; L.push(e.fireAt); t = e.fireAt; }
        else if (PRESETS_NOTICIA.includes(id)) t += DIA_MS;
        else break;
        yield;
    }
    return L;
}
// Son varios cientos de cálculos: a ratos de 10 ms, para que no se note al abrir. Mientras, Android conserva la lista que tenía.
// `calma`: Android ya tiene unas listas que valen; se espera más, para no frenar a quien abre y cambia de página enseguida.
function prepararHoras(calma) {
    if (__horasEnMarcha) { __horasEnMarcha.idioma = currentLang; return; }
    // Si solo ha cambiado el calendario, las de las sesiones siguen valiendo
    const yo = __horasEnMarcha = { idioma: currentLang }, quedan = horasRecientes(Date.now());
    let base = quedan ? __horas.base : Date.now(), L = quedan ? { ...__horas.L } : {};
    let ids = quedan ? PRESETS_NOTICIA : Object.keys(DEFAULT_NOTIF_STATE.presets), clave = claveNoticias(), i = 0, g = null;
    const paso = deGolpe => {
        if (__horasEnMarcha !== yo) return; // ya se acabó de golpe
        try {
            for (const t0 = Date.now(); ;) {
                const now = Date.now();
                if (now < base || now - base >= HORAS_VALEN_MS) { // la app estuvo parada a medias: se empieza otra vez
                    base = now; L = {}; ids = Object.keys(DEFAULT_NOTIF_STATE.presets); clave = claveNoticias(); i = 0; g = null;
                }
                if (i === ids.length) {
                    const ahora = claveNoticias(); // el calendario puede haber llegado mientras tanto
                    if (ahora === clave) break;
                    clave = ahora; ids = PRESETS_NOTICIA; i = 0;
                }
                g = g || calcularHoras(ids[i], base);
                const r = g.next();
                if (r.done) { L[ids[i++]] = r.value; g = null; }
                const pasa = Date.now() - t0;
                if (!deGolpe && (pasa >= 10 || pasa < 0)) { setTimeout(paso, 0); return; }
            }
        } catch (e) { console.warn('horas', e); acaba(); return; }
        __horas = { base, clave, L };
        acaba();
        const antes = currentLang; // Inicio pinta en español, pero los avisos van en el idioma de Sesión
        currentLang = yo.idioma;
        try { rescheduleAllNotifications(true); } finally { currentLang = antes; }
    };
    // Al salir de la página o de la app se termina de golpe lo que falte, pero solo si Android no tiene ya unas listas que valgan
    const alOcultar = () => { if (document.hidden && !listasMandadas(Date.now(), LISTAS_SIN_FALTA_MS)) paso(true); };
    const acaba = () => { __horasEnMarcha = null; document.removeEventListener('visibilitychange', alOcultar); };
    document.addEventListener('visibilitychange', alOcultar);
    setTimeout(paso, calma ? 3000 : 300);
}

function rescheduleAllNotifications(trasPreparar) {
    // Los que acaban de vencer y aún no han saltado suenan ahora: borrarlos los perdería
    const debidos = __notifTimers.filter(a => a.fireAt <= Date.now() && Date.now() - a.fireAt < NOTIF_TARDE_MS);
    clearAllNotifTimers();
    clearTimeout(__notifReprograma);
    releerAvisos();
    debidos.forEach(sonar);
    __fechasMacro = fechasMacro();
    // Basta con tener permiso: los recordatorios de evento son opt-in explícito
    // y deben funcionar aunque el interruptor general esté apagado.
    const granted = notifSupported() && notifPermission() === 'granted';
    if (!granted) {
        if (__hasNativeNotify()) { apuntarListas(null); try { window.AndroidNotify.setAlarms('[]'); } catch (e) {} }
        updateNotifTriggerVisual();
        repintarAvisos();
        return;
    }

    const now = Date.now();
    pruneEventReminders(now);

    // App nativa Android: delegamos la programación al sistema (dispara en segundo plano).
    if (__hasNativeNotify()) {
        const alarms = [];
        let listas = null; // lo que se apunta si van todas
        if (notificationState.enabled) {
            const L = horasDePresets(now);
            const de = [Object.keys(notificationState.presets).filter(k => notificationState.presets[k]).sort().join(), currentLang, claveNoticias()].join('|');
            let faltan = false;
            Object.keys(notificationState.presets).forEach(presetId => {
                if (!notificationState.presets[presetId]) return;
                const evt = findNextPresetEvent(presetId, now), hay = !!evt && evt.fireAt > now, horas = L && L[presetId] && L[presetId].filter(x => x > now);
                const a = { id: 'preset_' + presetId, title: evt ? evt.title : presetId.toUpperCase(), body: (evt ? evt.body : t('notifs.preset_msg.' + presetId)) || '', fireAt: hay ? evt.fireAt : 0, repeat: false };
                if (horas && (!hay || horas[0] === evt.fireAt)) {
                    if (!horas.length) return;
                    a.fireAt = horas[0];
                    a.horas = horas;
                } else faltan = true; // sin `horas`, Android conserva las que tuviera a partir de fireAt
                alarms.push(a);
            });
            if (!faltan) listas = { t: __horas ? __horas.base : now, de };
            else {
                const m = listasMandadas(now, Infinity);
                if (m && m.de === de) listas = m; // Android conserva las suyas
                // Tras calcular no se repite, salvo que la app se parara justo al acabar
                if (!(listas && now - m.t < LISTAS_AL_DIA_MS) && (trasPreparar !== true || !horasRecientes(now))) prepararHoras(!!listas);
            }
            // Unos días antes de que se acaben las listas, un solo aviso. Va dentro de uno de ellos, para no gastar otra alarma
            const uno = alarms.find(a => a.horas);
            if (uno) { const d = new Date(now + FIN_LISTA_DIAS * DIA_MS); d.setHours(10, 0, 0, 0); uno.fin = d.getTime(); uno.finTitulo = t('notifs.fin_lista.title'); uno.finTexto = t('notifs.fin_lista.body'); }
            notificationState.custom.forEach(alarm => {
                if (!alarm.enabled) return;
                const next = nextCustomAlarmTime(alarm, now);
                if (!next) return;
                alarms.push({
                    id: 'custom_' + alarm.id, title: alarm.message || '⏰ Alarma', body: '', fireAt: next,
                    repeat: true, time: alarm.time,
                    days: (Array.isArray(alarm.days) && alarm.days.length) ? alarm.days : [0, 1, 2, 3, 4, 5, 6]
                });
            });
        }
        // Recordatorios de evento (siempre)
        (notificationState.eventReminders || []).forEach(r => {
            if (r.fireAt > now) alarms.push({ id: 'evt_' + r.key, title: r.title, body: r.body || '', fireAt: r.fireAt, repeat: false });
        });
        // Avisos de resultado: la app pregunta por la cifra a su hora (ResultReceiver). Se mandan aunque ya haya salido: ella sabe si avisó.
        notificationState.resultAlerts.forEach(r => {
            alarms.push({ id: 'res_' + r.key, kind: 'resultado', title: r.title, body: '', fireAt: r.release, release: r.release, eventId: r.eventId, name: r.name, country: r.country,
                forecast: r.forecast || '', previous: r.previous || '', lang: currentLang, repeat: false });
        });
        // Se borra antes y se apunta después: si algo falla en medio, se vuelven a calcular
        if (!listas) apuntarListas(null);
        try { window.AndroidNotify.setAlarms(JSON.stringify(alarms)); if (listas) apuntarListas(listas); }
        catch (e) { console.warn('setAlarms error:', e); }
        updateNotifTriggerVisual();
        repintarAvisos();
        return;
    }

    // Navegador web: temporizadores en memoria (requieren la pestaña abierta).
    if (notificationState.enabled) {
        Object.keys(notificationState.presets).forEach(presetId => {
            if (!notificationState.presets[presetId]) return;
            const evt = findNextPresetEvent(presetId, now);
            if (!evt || !(evt.fireAt > now)) return;
            scheduleOneNotif('preset_' + presetId, evt.fireAt, evt.title, evt.body, () => notificationState.enabled && notificationState.presets[presetId]);
        });
        notificationState.custom.forEach(alarm => {
            if (!alarm.enabled) return;
            const next = nextCustomAlarmTime(alarm, now);
            if (!next) return;
            scheduleOneNotif('custom_' + alarm.id, next, alarm.message || '⏰ Alarma', '',
                () => notificationState.enabled && notificationState.custom.some(a => a.id === alarm.id && a.enabled && nextCustomAlarmTime(a, next - 1) === next));
        });
    }
    (notificationState.eventReminders || []).forEach(r => {
        if (r.fireAt > now) scheduleOneNotif('evt_' + r.key, r.fireAt, r.title, r.body || '', () => notificationState.eventReminders.some(x => x.key === r.key && x.fireAt === r.fireAt));
    });

    updateNotifTriggerVisual();
    repintarAvisos();
}

// --- Avisos de un dato: "15 min antes" y "Cuando salga el resultado" ---
// Los de la versión anterior llevan la clave "USD@fecha" (una por hora y moneda) y el nombre en el título:
// siguen valiendo para su dato, y si ese nombre ya no aparece, para todos los de esa hora.
function recordatorioDe(e) {
    const L = notificationState.eventReminders || [], propio = L.find(r => r.key === e.clave);
    if (propio) return propio;
    return L.find(r => {
        if (r.key.includes('#')) return false;
        const i = r.key.indexOf('@');
        if (r.key.slice(0, i) !== e.moneda || Date.parse(r.key.slice(i + 1)) !== e.ms) return false;
        const suyo = x => !!x.nombreFF && String(r.title).endsWith(' · ' + x.nombreFF);
        return suyo(e) || !eventosNoticias().some(x => x.ms === e.ms && x.moneda === e.moneda && suyo(x));
    }) || null;
}
function avisoResultadoDe(e) { return (notificationState.resultAlerts || []).find(r => r.key === e.clave) || null; }
function guardarAvisosNoticias() {
    saveNotificationState();
    rescheduleAllNotifications();
    renderLiveCalendar(Date.now());
    renderDetalle(Date.now());
    programarSondeo();
}
async function pedirPermisoAvisos() {
    if (await ensureNotificationPermission() === 'granted') return true;
    Suite.toast(t('news.notify_denied', [aparato()]));
    return false;
}

async function toggleEventReminder(key) {
    const e = eventosNoticias().find(x => x.clave === key);
    if (!e) return;
    releerAvisos();
    const puesto = recordatorioDe(e);
    if (puesto) {
        notificationState.eventReminders.splice(notificationState.eventReminders.indexOf(puesto), 1);
        guardarAvisosNoticias();
        Suite.toast(t('news.notify_off'));
        return;
    }
    if (!await pedirPermisoAvisos()) return;
    releerAvisos();
    if (recordatorioDe(e) || e.ms <= Date.now()) return; // dos toques, o salió, mientras se pedía el permiso
    const fireAt = Math.max(e.ms - 15 * 60 * 1000, Date.now() + 1000);
    notificationState.eventReminders.push({ key, title: '📅 ' + e.moneda + ' · ' + nombreNoticia(e), body: t('news.soon_body', [t(['', 'news.impact_low', 'news.impact_med', 'news.impact_high'][Math.max(1, e.imp)])]), fireAt });
    guardarAvisosNoticias();
    Suite.toast(t('news.notify_at', [cuando(fireAt, Date.now())]));
}

function datosAvisoResultado(e) {
    const v = Noticias.valores(e);
    return { title: nombreNoticia(e), eventId: e.eventId, name: e.nombreBQ, country: e.pais, release: e.ms, forecast: v.est, previous: v.prev };
}
async function toggleResultAlert(key) {
    releerAvisos();
    const e = eventosNoticias().find(x => x.clave === key), puesto = e && avisoResultadoDe(e);
    if (!e) return;
    if (puesto) {
        notificationState.resultAlerts.splice(notificationState.resultAlerts.indexOf(puesto), 1);
        guardarAvisosNoticias();
        Suite.toast(t('news.notify_off'));
        return;
    }
    if (!await pedirPermisoAvisos()) return;
    releerAvisos();
    if (avisoResultadoDe(e) || Noticias.publicado(e)) return;
    notificationState.resultAlerts.push({ key, ...datosAvisoResultado(e) });
    guardarAvisosNoticias();
    Suite.toast(t('news.al_result_on'));
}

// Una fuente puede mover la hora de un dato, y la hora va en su clave: sus avisos se pasan a la nueva.
function seguirAvisos() {
    releerAvisos();
    const evs = eventosNoticias(), now = Date.now();
    let cambio = false;
    const nuevo = r => {
        const m = /^([A-Z]{3})@([^#]+)#(.+)$/.exec(r.key), t0 = m && Date.parse(m[2]);
        if (!m || !evs.length || (r.release || r.fireAt) <= now || evs.some(x => x.clave === r.key)) return null;
        const l = evs.filter(x => x.moneda === m[1] && x.hora !== 'date' && x.clave.endsWith('#' + m[3]) && Math.abs(x.ms - t0) < 36 * 3600000 && (!r.eventId || x.eventId === r.eventId));
        return l.length === 1 ? l[0] : null;
    };
    const pasa = (lista, margen, pon) => lista.filter(r => {
        const e = nuevo(r);
        if (!e) return true;
        cambio = true;
        if (e.ms <= now - margen || lista.some(x => x.key === e.clave)) return false; // ya salió, o ya hay otro puesto
        r.key = e.clave;
        pon(r, e);
        return true;
    });
    notificationState.eventReminders = pasa(notificationState.eventReminders, 0, (r, e) => { r.fireAt = Math.max(e.ms - 15 * 60000, now + 1000); });
    notificationState.resultAlerts = pasa(notificationState.resultAlerts, 25 * 60000, (r, e) => { r.release = e.ms; });
    if (cambio) { saveNotificationState(); rescheduleAllNotifications(); }
}

// Con datos nuevos: en la web, avisa de lo que acaba de salir; en los dos sitios, pone al día el estimado de los avisos.
// En Android el aviso lo da el sistema aunque la página ya tenga la cifra: aquí no se quita, o lo cancelaría.
function avisarResultados() {
    releerAvisos();
    const L = notificationState.resultAlerts || [], evs = L.length ? eventosNoticias() : [];
    let cambio = false;
    notificationState.resultAlerts = L.filter(r => {
        const e = evs.find(x => x.clave === r.key);
        if (!e) return true;
        if (Noticias.publicado(e)) {
            if (__hasNativeNotify()) return true;
            const v = Noticias.valores(e);
            showNotification(r.title, [[t('news.actual'), v.act], [t('news.estimate'), v.est], [t('news.prev'), v.prev]].filter(x => x[1]).map(x => x.join(' ')).join(' · '), 'res_' + r.key);
            cambio = true;
            return false;
        }
        if (!e.fuente.includes('b')) return true; // sin la fila de biquote no hay a quién preguntar: se queda con lo que tenía
        const n = datosAvisoResultado(e);
        if (Object.keys(n).some(k => n[k] !== r[k])) { Object.assign(r, n); cambio = true; }
        return true;
    });
    if (cambio) { saveNotificationState(); rescheduleAllNotifications(); }
}

function updateNotifTriggerVisual() {
    const trigger = document.getElementById('notif-trigger');
    if (!trigger) return;
    const anyActive = (notificationState.enabled && (
        Object.values(notificationState.presets).some(Boolean) ||
        notificationState.custom.some(a => a.enabled)
    )) || notificationState.eventReminders.length > 0 || notificationState.resultAlerts.length > 0;
    const activas = !!anyActive && notifPermission() === 'granted'; // bloqueadas no suenan: sin punto
    trigger.classList.toggle('is-active', activas);
    trigger.setAttribute('aria-label', t(activas ? 'ui.bell_on' : 'ui.bell_off'));
}

// ============================================================
// Hojas de notificaciones y de alarma
// ============================================================
function setupNotificationsUI() {
    const trigger = document.getElementById('notif-trigger');
    const modal = document.getElementById('notif-modal');
    const masterToggle = document.getElementById('notif-master-toggle');
    const form = document.getElementById('notif-add-form');
    const list = document.getElementById('notif-custom-list');
    if (!trigger || !modal || !form || !list) return;

    trigger.addEventListener('click', () => {
        releerAvisos();
        refreshNotifModal();
        Suite.hoja.abrir('notif-modal', { alCerrar: () => { __pendingDeleteAlarmId = null; } });
    });

    masterToggle.addEventListener('change', async () => {
        releerAvisos();
        if (masterToggle.checked) await enableNotificationsMaster();
        else notificationState.enabled = false;
        saveNotificationState();
        rescheduleAllNotifications();
        refreshNotifModal();
    });

    modal.querySelectorAll('input[type="checkbox"][data-preset]').forEach(cb => {
        cb.addEventListener('change', async () => {
            releerAvisos();
            notificationState.presets[cb.dataset.preset] = cb.checked;
            saveNotificationState();
            // Si activan un aviso con las notificaciones apagadas, pedir activarlas
            if (cb.checked && !notificationsActive()) await activarYGuardar();
            rescheduleAllNotifications();
        });
    });

    document.getElementById('notif-add-alarm').addEventListener('click', () => openAlarmForm(null));
    document.getElementById('notif-cancel-add').addEventListener('click', () => Suite.hoja.cerrar(undefined, 'alarm-modal'));
    form.addEventListener('submit', e => { e.preventDefault(); guardarAlarma(); });
    form.addEventListener('change', pintarNotaAlarma);
    form.addEventListener('input', () => document.getElementById('notif-time-error').classList.add('hidden'));

    // Alarmas propias: activar, editar y eliminar (con confirmación en la fila)
    list.addEventListener('click', async e => {
        const item = e.target.closest('.notif-custom-item');
        if (!item) return;
        const id = item.dataset.alarmId;
        releerAvisos();
        const alarm = notificationState.custom.find(a => a.id === id);
        if (!alarm) { rescheduleAllNotifications(); return; } // se quitó en otra pestaña
        const foco = sel => { const b = item.querySelector(sel); if (b) b.focus({ preventScroll: true }); };
        if (e.target.closest('.notif-confirm-delete')) {
            const i = notificationState.custom.indexOf(alarm);
            notificationState.custom.splice(i, 1);
            __pendingDeleteAlarmId = null;
            guardarAvisos();
            modal.focus({ preventScroll: true });
            Suite.toast(t('ui.deleted_alarm'), { deshacer: () => {
                releerAvisos();
                if (notificationState.custom.some(a => a.id === id)) return;
                notificationState.custom.splice(i, 0, alarm);
                guardarAvisos();
                if (Suite.hoja.abierta() === 'notif-modal') modal.focus({ preventScroll: true }); // el botón del aviso desaparece
            } });
        } else if (e.target.closest('.notif-cancel-delete')) {
            __pendingDeleteAlarmId = null;
            renderCustomAlarms();
            foco('.notif-delete');
        } else if (e.target.closest('.notif-delete')) {
            __pendingDeleteAlarmId = id;
            renderCustomAlarms();
            foco('.notif-cancel-delete');
        } else if (e.target.closest('.notif-toggle')) {
            __pendingDeleteAlarmId = null;
            alarm.enabled = !alarm.enabled;
            saveNotificationState();
            if (alarm.enabled && !notificationsActive()) await activarYGuardar();
            guardarAvisos();
        } else if (e.target.closest('.notif-edit')) {
            __pendingDeleteAlarmId = null;
            renderCustomAlarms();
            openAlarmForm(alarm);
        }
    });

    // Al volver a primer plano: relee los avisos y la zona (pudieron cambiar en otra pestaña), reagenda y relee el permiso (pudo cambiar en Ajustes)
    const ponerAlDia = () => {
        releerZona();
        rescheduleAllNotifications();
        if (!modal.classList.contains('hidden')) refreshNotifModal();
    };
    document.addEventListener('visibilitychange', () => { if (!document.hidden) ponerAlDia(); });
    window.addEventListener('pageshow', e => { if (e.persisted) ponerAlDia(); });
    window.addEventListener('storage', e => {
        if (e.key === 'user_tz' || !e.key) releerZona();
        if (e.key !== NOTIF_STORAGE_KEY) return;
        releerAvisos();
        if (__avisosSinPintar) rescheduleAllNotifications(); // también si ya se habían releído por otro camino, sin reprogramar
    });
}

function guardarAvisos() {
    saveNotificationState();
    rescheduleAllNotifications();
    renderCustomAlarms();
}
async function activarYGuardar() {
    await enableNotificationsMaster();
    saveNotificationState();
}

function diasMarcados() {
    return Array.from(document.querySelectorAll('#notif-add-form .notif-day input:checked')).map(c => Number(c.value));
}

function pintarNotaAlarma() {
    const dias = diasMarcados();
    document.getElementById('notif-form-note').textContent = dias.length
        ? t('notifs.form.rings', [formatDaysSummary(dias), aparato()]) : t('notifs.form.rings_all', [aparato()]);
}

function openAlarmForm(alarm) {
    __editingAlarmId = alarm ? alarm.id : null;
    document.getElementById('notif-form-title').textContent = t(alarm ? 'notifs.form.title_edit' : 'notifs.form.title_add');
    document.getElementById('notif-new-time').value = (alarm && alarm.time) || '13:00';
    // El texto por defecto no se enseña: la casilla sale vacía, con su ejemplo.
    document.getElementById('notif-new-message').value = alarm && !esMensajePorDefecto(alarm.message) ? alarm.message : '';
    const dias = alarm ? alarm.days || [] : [1, 2, 3, 4, 5];
    document.querySelectorAll('#notif-add-form .notif-day input').forEach(cb => { cb.checked = dias.includes(Number(cb.value)); });
    document.getElementById('notif-time-error').classList.add('hidden');
    pintarNotaAlarma();
    Suite.hoja.abrir('alarm-modal', { foco: Suite.esEscritorio() ? '#notif-new-time' : null, alCerrar: () => { __editingAlarmId = null; } });
}

async function guardarAlarma() {
    const time = document.getElementById('notif-new-time').value;
    if (!time) {
        document.getElementById('notif-time-error').classList.remove('hidden');
        document.getElementById('notif-new-time').focus();
        return;
    }
    const message = document.getElementById('notif-new-message').value.trim() || t('notifs.form.default_message');
    const marcados = diasMarcados(), days = marcados.length ? marcados : [0, 1, 2, 3, 4, 5, 6];
    releerAvisos();
    const existing = notificationState.custom.find(a => a.id === __editingAlarmId);
    if (existing) Object.assign(existing, { time, message, days }); // conserva id y enabled
    else notificationState.custom.push({ id: 'a_' + Date.now() + '_' + Math.floor(Math.random() * 999), time, message, days, enabled: true });
    saveNotificationState();
    await Suite.hoja.cerrar(true, 'alarm-modal');
    // Alarma nueva con las notificaciones apagadas → pedir activarlas
    if (!existing && !notificationsActive()) await activarYGuardar();
    guardarAvisos();
    if (notificationsActive()) Suite.toast(t('ui.saved_alarm'));
}

function setPermissionStatus(status) {
    const el = document.getElementById('notif-permission-status'), aviso = document.getElementById('notif-blocked');
    if (!el || !aviso) return;
    const key = 'notifs.permission_' + status;
    el.textContent = t(status === 'granted' && !Suite.enApp ? key + '_web' : key, [aparato()]);
    poner(aviso, status === 'denied'
        ? Suite.aviso('warn', `<b>${escapeHtml(t('notifs.blocked'))}</b> ${escapeHtml(t(Suite.enApp ? 'notifs.blocked_app' : 'notifs.blocked_web'))}`, '', 'bad') : '');
}

// ¿Están las notificaciones realmente activas (master ON + permiso concedido)?
function notificationsActive() {
    return notificationState.enabled && notifPermission() === 'granted';
}

// Activa las notificaciones a nivel general: pide permiso si hace falta y
// enciende el interruptor maestro. Devuelve true si quedaron activas.
// Se usa tanto desde el toggle maestro como al activar un aviso con el master
// apagado (le "pide" al usuario activar las notificaciones).
async function enableNotificationsMaster() {
    const res = await ensureNotificationPermission(); // sin soporte devuelve 'unsupported'
    setPermissionStatus(res);
    notificationState.enabled = (res === 'granted');
    const masterToggle = document.getElementById('notif-master-toggle');
    if (masterToggle) masterToggle.checked = notificationState.enabled;
    return notificationState.enabled;
}

function refreshNotifModal() {
    const now = Date.now();
    document.getElementById('notif-master-toggle').checked = notificationsActive();
    const p = notifSupported() ? notifPermission() : 'unsupported';
    setPermissionStatus(p === 'granted' || p === 'denied' || p === 'unsupported' ? p : 'default');

    document.querySelectorAll('#notif-modal input[type="checkbox"][data-preset]').forEach(cb => {
        cb.checked = !!notificationState.presets[cb.dataset.preset];
    });
    // Los macro salen por fecha
    ['fomc', 'nfp', 'cpi', 'cme'].forEach(id => {
        const r = proximaFecha(NEWS_EVENTS.find(e => e.id === id), now), fila = document.querySelector(`#notif-modal [data-aviso="${id}"]`);
        fila.querySelector('time').textContent = !r ? t('news.none') : r.exact ? `${fechaCorta(r.ms)}, ${hora(r.ms)}` : t('notifs.approx_date', [fechaCorta(r.ms)]);
        fila.querySelector('small').textContent = r && !r.exact ? t('notifs.approx') : '';
    });
    renderCustomAlarms();
}

let __pendingDeleteAlarmId = null;

function esMensajePorDefecto(m) { return !m || SUPPORTED_LANGS.some(l => translations[l].notifs.form.default_message === m); }

// Hora a la que suena cada aviso fijo del día: la de hoy; en las aperturas, la próxima.
function inicioPreset(id, now) {
    const et = (h, m) => instanteEn(diaDe(now, ZONA_NY), h, m, ZONA_NY), kz = k => KILLZONES.find(x => x.id === k);
    const abre = m => proximaApertura(m, now);
    switch (id) {
        case 'goldenHour': return et(8, 0);
        case 'silverBullet': return et(kz('ny').sb.startH, 0);
        case 'kzLondon': return et(kz('london').startH, kz('london').startM);
        case 'kzNy': return et(kz('ny').startH, kz('ny').startM);
        case 'kzNyPm': return et(kz('ny_pm').startH, kz('ny_pm').startM);
        case 'kzLondonClose': return et(kz('london_close').startH, kz('london_close').startM);
        case 'kzAsia': return et(kz('asia').startH, kz('asia').startM);
        default: return abre(mercado({ openNasdaq: 'nasdaq', openNY: 'ny', openLondon: 'london', openTokyo: 'tokyo', openSydney: 'sydney' }[id]));
    }
}

// Avisos fijos y alarmas propias, juntos y por hora. Los 12 fijos solo se mueven: nunca se recrean.
function renderCustomAlarms() {
    const list = document.getElementById('notif-custom-list');
    if (!list) return;
    const now = Date.now(), tz = getEffectiveUserTimezone(), ahora = hora(now), filas = [];

    list.querySelectorAll('label[data-aviso]').forEach(n => {
        const hm = hora(inicioPreset(n.dataset.aviso, now));
        n.querySelector('time').textContent = hm;
        n.classList.toggle('past', hm <= ahora);
        filas.push({ n, hm, o: n.dataset.orden });
    });
    setText(list, 'sb-also', t('notifs.also', ['london', 'ny_pm'].map(id => hora(instanteEn(diaDe(now, ZONA_NY), KILLZONES.find(k => k.id === id).sb.startH, 0, ZONA_NY)))));

    const nodos = {};
    list.querySelectorAll('.notif-custom-item').forEach(n => { nodos[n.dataset.alarmId] = n; });
    for (const a of notificationState.custom) {
        const n = nodos[a.id] || document.createElement('div');
        delete nodos[a.id];
        n.dataset.alarmId = a.id;
        // Suena con la hora del teléfono; aquí se coloca y se enseña en la zona elegida.
        const [hh, mm] = String(a.time).split(':').map(Number), d = new Date(now);
        const ms = new Date(d.getFullYear(), d.getMonth(), d.getDate(), hh, mm).getTime();
        const hm = Number.isFinite(ms) ? hora(ms, tz) : String(a.time), dias = formatDaysSummary(a.days);
        const nombre = esMensajePorDefecto(a.message) ? t('notifs.form.default_name') : a.message, m = escapeHtml(nombre);
        const preguntar = a.id === __pendingDeleteAlarmId;
        n.className = 'alarm notif-custom-item' + (a.enabled ? '' : ' off is-disabled') + (preguntar ? ' ask is-confirming' : '');
        poner(n, preguntar
            ? `<div class="t notif-confirm-text">${escapeHtml(t('notifs.delete_confirm', [nombre]))}</div>
               <button type="button" class="btn sm notif-cancel-delete">${escapeHtml(t('notifs.confirm_no'))}</button>
               <button type="button" class="btn sm danger notif-confirm-delete">${escapeHtml(t('notifs.confirm_yes'))}</button>`
            : `<time class="notif-custom-time">${escapeHtml(hm)}</time>
               <div class="t"><span class="notif-custom-message">${m}</span><small class="notif-custom-days">${escapeHtml(hm === a.time ? t('notifs.mine', [dias]) : t('notifs.mine_tz', [a.time, aparato(), dias]))}</small></div>
               <button type="button" class="ib notif-edit" data-foco="editar" aria-label="${escapeHtml(t('notifs.edit', [nombre]))}">${Suite.ic('edit')}</button>
               <button type="button" class="ib notif-delete" data-foco="eliminar" aria-label="${escapeHtml(t('notifs.delete', [nombre]))}">${Suite.ic('trash')}</button>
               <button type="button" class="swb notif-toggle" data-foco="activar" role="switch" aria-checked="${!!a.enabled}" aria-label="${escapeHtml(t('notifs.toggle', [nombre]))}"><span class="sw"></span></button>`);
        filas.push({ n, hm, o: 99 });
    }
    Object.values(nodos).forEach(n => n.remove());

    filas.sort((x, y) => (x.hm < y.hm ? -1 : x.hm > y.hm ? 1 : x.o - y.o));
    const linea = document.getElementById('notif-now-line');
    linea.firstElementChild.textContent = ahora;
    const i = filas.findIndex(f => f.hm > ahora), orden = filas.map(f => f.n);
    orden.splice(i < 0 ? orden.length : i, 0, linea);
    ordenar(list, orden);
}

function formatDaysSummary(days) {
    if (!Array.isArray(days) || days.length === 0 || days.length === 7) return t('notifs.every_day');
    const d = [...days].sort((a, b) => ((a + 6) % 7) - ((b + 6) % 7)); // de lunes a domingo
    if (d.join(',') === '1,2,3,4,5') return t('notifs.weekdays');
    return d.map(x => t('notifs.day_min.' + x)).join(', ');
}


// ============================================================
// Lógica de mercado común: Sesión, los gráficos y Hoy leen de aquí.
// Sin DOM. Los tramos son [inicio, fin] en milisegundos y nunca se recortan al día.
// ============================================================
const DIA_MS = 86400000;
const ZONA_NY = 'America/New_York';

function diaDe(ms, tz) {
    const p = TzUtils.getZonedParts(ms, tz);
    return { year: p.year, month: p.month, day: p.day };
}
function diaSemana(d) { return new Date(Date.UTC(d.year, d.month - 1, d.day, 12)).getUTCDay(); }
function instanteEn(d, hour, minute, tz) {
    return TzUtils.zonedTimeToUtc({ ...d, hour, minute: minute || 0, second: 0 }, tz).getTime();
}
// Medianoche local. Hay zonas donde el cambio de hora se come las 00:00 (Santiago, El Cairo):
// ahí el día empieza en el primer instante que existe.
function inicioDelDia(d, tz) {
    let ms = instanteEn(d, 0, 0, tz);
    for (let i = 0; i < 12 && diaDe(ms, tz).day !== d.day; i++) ms += 900000;
    return ms;
}
// Días de calendario de una zona que tocan [desde, hasta], con uno de margen a cada lado.
function diasEntre(desde, hasta, tz) {
    const out = [], fin = diaDe(hasta + DIA_MS, tz);
    let d = diaDe(desde - DIA_MS, tz);
    for (let i = 0; i < 60; i++) {
        out.push(d);
        if (d.year === fin.year && d.month === fin.month && d.day === fin.day) break;
        d = TzUtils.addDaysYMD(d, 1);
    }
    return out;
}

// Feriado que afecta a un mercado en una fecha suya.
function feriadoEn(d, mkt) {
    const bolsa = isStockMarket(mkt.id);
    return getHolidaysForYear(d.year).find(h => h.month === d.month && h.day === d.day &&
        (bolsa ? (h.stocksClose || h.stocksEarlyClose) : (h.forexClose || h.forexLimited || h.forexHighSpreads))) || null;
}
function nombreFeriado(h) {
    const def = h.__def, n = def.corto || def.name;
    return n[currentLang] || n.es;
}

// Jornadas de un mercado que tocan [desde, hasta], también las que un feriado suspende (cerrado: true).
function jornadasDe(mkt, desde, hasta) {
    const out = [], bolsa = isStockMarket(mkt.id);
    for (const d of diasEntre(desde, hasta, mkt.tz)) {
        if (!mkt.openDays.includes(diaSemana(d))) continue;
        const h = feriadoEn(d, mkt), pronto = (h && bolsa && h.stocksEarlyClose) || null;
        const a = aperturaMs(mkt, d);
        const b = pronto ? instanteEn(d, pronto.hour, pronto.minute, mkt.tz) : instanteEn(d, mkt.close, mkt.closeMin, mkt.tz);
        if (b <= desde || a >= hasta) continue;
        const calma = mkt.windows.find(w => w.kind === 'calm');
        out.push({
            a, b, feriado: h, dia: d,
            cerrado: !!(h && (bolsa ? h.stocksClose : h.forexClose)), cierreAnticipado: !!pronto,
            almuerzo: calma ? [instanteEn(d, calma.startH, calma.startM, mkt.tz), Math.min(b, instanteEn(d, calma.endH, calma.endM, mkt.tz))] : null
        });
    }
    return out;
}

// ¿Hay esa killzone ese día (de Nueva York)? Asia (20:00 ET) ya es el día siguiente en Tokio: sigue su feriado.
function hayKillzone(kz, d) {
    if (!kz.days.includes(diaSemana(d)) || (kz.bolsa && feriadoEn(d, stockMarkets[0]))) return false;
    const h = feriadoEn(kz.id === 'asia' ? TzUtils.addDaysYMD(d, 1) : d, forexMarkets.find(m => m.id === 'ny'));
    return !(h && h.forexClose);
}
// Killzones que tocan [desde, hasta].
function killzonesDe(kz, desde, hasta) {
    const out = [];
    for (const d of diasEntre(desde, hasta, ZONA_NY)) {
        if (!hayKillzone(kz, d)) continue;
        const a = instanteEn(d, kz.startH, kz.startM, ZONA_NY), b = instanteEn(d, kz.endH, kz.endM, ZONA_NY);
        if (b <= desde || a >= hasta) continue;
        out.push({ a, b, sb: kz.sb ? [instanteEn(d, kz.sb.startH, 0, ZONA_NY), instanteEn(d, kz.sb.endH, 0, ZONA_NY)] : null });
    }
    return out;
}

// Corta el tiempo en las horas ET dadas y une los trozos vecinos con el mismo valor.
function tramosET(desde, hasta, horas, valorDe) {
    const marcas = [];
    for (const d of diasEntre(desde, hasta, ZONA_NY)) for (const h of horas) marcas.push(instanteEn(d, h, 0, ZONA_NY));
    const out = [];
    for (let i = 0; i < marcas.length - 1; i++) {
        const v = valorDe(marcas[i]), u = out[out.length - 1];
        if (u && u.v === v) u.b = marcas[i + 1]; else out.push({ a: marcas[i], b: marcas[i + 1], v });
    }
    return out.filter(x => x.b > desde && x.a < hasta);
}
const NIVELES = ['low', 'medium', 'medium_high', 'high'];
function liquidezEntre(desde, hasta) {
    return tramosET(desde, hasta, [0, 4, 8, 12, 17, 20], ms => NIVELES.indexOf(getCryptoLiquidity(ms).level))
        .map(x => ({ a: x.a, b: x.b, nivel: x.v }));
}
// Tramos [a, b] con los futuros del CME abiertos. La pausa de 2 minutos no se dibuja como un hueco.
function cmeEntre(desde, hasta) {
    const out = [];
    let a = desde;
    for (const p of pausasCME(desde, hasta)) {
        if (p.b - p.a < 600000) continue;
        if (p.a > a) out.push([a, p.a]);
        a = p.b;
    }
    if (a < hasta) out.push([a, hasta]);
    return out;
}

// Fases de una jornada del NASDAQ, a partir de sus ventanas.
function fasesDe(j) {
    const m = stockMarkets[0], v = m.windows.map(w => ({
        a: instanteEn(j.dia, w.startH, w.startM, m.tz), b: Math.min(j.b, instanteEn(j.dia, w.endH, w.endM, m.tz)),
        tipo: w.kind === 'calm' ? 'tranquila' : 'volatil'
    })).filter(w => w.b > w.a);
    const out = [];
    let p = j.a;
    for (const w of v) {
        if (w.a > p) out.push({ a: p, b: w.a, tipo: 'normal' });
        out.push(w);
        p = w.b;
    }
    if (p < j.b) out.push({ a: p, b: j.b, tipo: 'normal' });
    return out;
}

// Huecos sin ninguna sesión de divisas: [{a, b, nombre, reabre}]. nombre = feriado, o null si es fin de semana.
function cierresDivisas(desde, hasta) {
    const d0 = desde - 5 * DIA_MS, h0 = hasta + 6 * DIA_MS;
    const todas = forexMarkets.flatMap(m => jornadasDe(m, d0, h0)).sort((x, y) => x.a - y.a);
    const saltadas = todas.filter(j => j.cerrado), out = [];
    let fin = null;
    for (const j of todas) {
        if (j.cerrado) continue;
        if (fin != null && j.a - fin > 5 * 3600000) {
            const s = saltadas.filter(x => x.b > fin && x.a < j.a), trozos = [];
            if (s.length) {
                const a = Math.max(fin, s[0].a), b = Math.min(j.a, Math.max(...s.map(x => x.b)));
                trozos.push([fin, a, null], [a, b, nombreFeriado(s[0].feriado)], [b, j.a, null]);
            } else trozos.push([fin, j.a, null]);
            for (const [a, b, nombre] of trozos) if (b > a && b > desde && a < hasta) out.push({ a, b, nombre, reabre: j.a });
        }
        fin = Math.max(fin == null ? j.b : fin, j.b);
    }
    return out;
}

const KZ_FILA = { asia: 0, london: 0, ny: 0, ny_pm: 0, london_close: 1 };

function datosDelDia(nowMs, tz) {
    const hoy = diaDe(nowMs, tz);
    const lo = inicioDelDia(hoy, tz), hi = inicioDelDia(TzUtils.addDaysYMD(hoy, 1), tz);
    const dow = diaSemana(hoy);
    const h = dow > 0 && dow < 6 ? getHolidaysForYear(hoy.year).find(x => x.forexClose && x.month === hoy.month && x.day === hoy.day) : null;
    const cierres = cierresDivisas(lo, hi);
    const ahora = cierres.find(c => nowMs >= c.a && nowMs < c.b);

    const nas = stockMarkets[0], jn = jornadasDe(nas, lo, hi), abiertas = jn.filter(j => !j.cerrado);
    const fn = jn.find(j => j.feriado && j.a >= lo && j.a < hi);
    const funding = [];
    const paso = 8 * 3600000;
    for (let m = Math.ceil(lo / paso) * paso; m < hi || m <= nowMs + paso; m += paso) funding.push(m);

    return {
        lo, hi, tz,
        finde: !h && !!ahora && !ahora.nombre,
        feriado: h ? { nombre: nombreFeriado(h), cierreAnticipado: false } : null,
        cierres,
        sesiones: forexMarkets.map(m => {
            const j = jornadasDe(m, lo, hi).filter(x => !x.cerrado);
            const ref = j.find(x => nowMs >= x.a && nowMs < x.b) || j.find(x => x.a > nowMs) || j[j.length - 1];
            return {
                id: m.id, nombre: t('m.' + m.id), corto: t('m.short.' + m.id),
                tramos: j.map(x => [x.a, x.b]), almuerzo: ref ? ref.almuerzo : null
            };
        }),
        killzones: KILLZONES.map(k => {
            const v = killzonesDe(k, lo, hi);
            return {
                id: k.id, nombre: t('m.kz.' + k.id), corto: t('m.kz_short.' + k.id), fila: KZ_FILA[k.id],
                tramos: v.map(x => [x.a, x.b]), sb: k.sb && v.length ? v.map(x => x.sb) : null
            };
        }),
        nasdaq: {
            tramos: abiertas.map(j => [j.a, j.b]), fases: abiertas.flatMap(fasesDe),
            feriado: fn ? { nombre: nombreFeriado(fn.feriado), cierreAnticipado: fn.cierreAnticipado } : null
        },
        liquidez: liquidezEntre(lo, hi),
        cme: cmeEntre(lo, hi),
        funding,
        vela: nextDailyCloseMs(nowMs)
    };
}

function unirNombres(a) {
    return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + t('m.and') + a[a.length - 1];
}

// Qué pasa en un instante del día `d`.
function lecturaEn(d, ms) {
    const en = tr => (tr || []).find(([a, b]) => ms >= a && ms < b);
    const abiertas = d.sesiones.filter(s => en(s.tramos)), kz = d.killzones.filter(k => en(k.tramos));
    const conSb = kz.find(k => en(k.sb)), hueco = d.cierres.find(c => ms >= c.a && ms < c.b);
    const feriado = d.feriado ? d.feriado.nombre : hueco && hueco.nombre;
    const liq = d.liquidez.find(q => ms >= q.a && ms < q.b);
    const ref = k => k ? { corto: k.corto, b: en(k.tramos)[1] } : null;
    return {
        n: abiertas.length,
        nombres: abiertas.map(s => s.nombre),
        titulo: abiertas.length ? unirNombres(abiertas.map(s => s.nombre))
            : feriado ? t('m.closed_by', [feriado]) : hueco ? t('m.fx_closed') : t('timeline.no_sessions'),
        killzone: ref(kz[0]),
        sb: conSb ? { corto: conSb.corto, b: en(conSb.sb)[1] } : null,
        nivel: liq ? liq.nivel : 0,
        detalle: conSb ? 'Silver Bullet ' + conSb.corto
            : kz.length ? t(kz.length > 1 ? 'm.kz_many' : 'm.kz_one', [kz.map(k => k.corto).join(', ')]) : t('m.kz_none')
    };
}

// Calendario guardado por esta página: {at, events} o null.
function calendarioGuardado() {
    try {
        const c = JSON.parse(localStorage.getItem('suite_cal_v1'));
        return c && Number.isFinite(c.at) && Array.isArray(c.events) ? c : null;
    } catch (e) { return null; }
}

// Lo que viene en las próximas `horas`, en orden.
function proximos(nowMs, tz, horas) {
    const fin = nowMs + horas * 3600000, L = [];
    const PESO = { noticia: 0, abre: 1, killzone: 2, funding: 3, cierra: 4 };
    const add = (ms, tipo, titulo, detalle, mas) => { if (ms > nowMs && ms < fin) L.push({ ms, titulo, detalle, tipo, ...mas }); };
    const hm = ms => { const p = TzUtils.getZonedParts(ms, tz); return pad2(p.hour) + ':' + pad2(p.minute); };

    for (const m of forexMarkets) for (const j of jornadasDe(m, nowMs, fin)) {
        if (j.cerrado) continue;
        const semana = m.id === 'sydney' && diaSemana(j.dia) === 1;
        add(j.a, 'abre', t('m.opens', [t('m.' + m.id)]), t(semana ? 'm.next.week' : 'm.next.' + m.id));
        if (m.id === 'london' || m.id === 'ny') add(j.b, 'cierra', t('m.closes', [t('m.' + m.id)]), t('m.next.end_' + m.id));
    }
    for (const j of jornadasDe(stockMarkets[0], nowMs, fin)) {
        if (j.cerrado) continue;
        const n = j.cierreAnticipado ? nombreFeriado(j.feriado) : '';
        add(j.a, 'abre', t('m.opens', ['NASDAQ']), t('m.next.nasdaq'));
        add(j.b, 'cierra', t('m.closes', ['NASDAQ']), n
            ? t('m.next.early', [currentLang === 'es' ? n.charAt(0).toLowerCase() + n.slice(1) : n]) : t('m.next.nasdaq'));
    }
    // Lo que empieza a la vez va en una fila, con Silver Bullet primero.
    const kz = {};
    for (const k of KILLZONES) for (const v of killzonesDe(k, nowMs, fin)) {
        (kz[v.a] = kz[v.a] || []).push([t('m.kz_short.' + k.id), v.b]);
        if (v.sb) (kz[v.sb[0]] = kz[v.sb[0]] || []).unshift(['Silver Bullet', v.sb[1]]);
    }
    for (const [ms, l] of Object.entries(kz)) {
        add(+ms, 'killzone', l[0][0] === 'Silver Bullet' ? unirNombres(l.map(x => x[0])) : t('m.kz_one', [l[0][0]]),
            l.length > 1 ? t('m.until2', [hm(l[0][1]), hm(l[1][1])]) : t('m.until', [hm(l[0][1])]));
    }
    for (let ms = nextFundingMs(nowMs); ms < fin; ms += 8 * 3600000) {
        const vela = ms % DIA_MS === 0;
        add(ms, 'funding', t(vela ? 'm.next.funding_daily' : 'm.next.funding'), vela ? '00:00 UTC' : t('m.next.funding_note'));
    }
    const cal = calendarioGuardado();
    if (cal) {
        // `titulo` (en español) solo lo trae el calendario nuevo
        const es = e => currentLang === 'es' && typeof e.titulo === 'string' && e.titulo && e.titulo !== e.title;
        const l = cal.events.filter(e => e && e.currency === 'USD' && e.impact === 'High')
            .map(e => ({ ms: Date.parse(e.date), titulo: String(es(e) ? e.titulo : e.title), estimado: e.forecast || '', ...(es(e) ? { es: true } : {}) })).filter(e => Number.isFinite(e.ms));
        for (const e of agrupar(l, 3)) add(e.ms, 'noticia', e.titulo, 'USD' + (e.estimado ? ', ' + t('m.next.est', [e.estimado]) : ''),
            { impacto: 3, moneda: 'USD', estimado: e.estimado, ...(e.es ? { es: true } : {}) });
    }
    return L.sort((x, y) => x.ms - y.ms || PESO[x.tipo] - PESO[y.tipo]);
}

// Jornada en curso o la próxima de un mercado: {on, soon, a, b, …}. Misma forma para una killzone.
function turno(lista, nowMs) {
    const j = lista.find(x => !x.cerrado && x.b > nowMs);
    if (!j) return null;
    const on = nowMs >= j.a;
    return { ...j, on, soon: !on && j.a - nowMs <= 3600000 };
}
function turnoMercado(mkt, nowMs) { return turno(jornadasDe(mkt, nowMs, nowMs + 10 * DIA_MS), nowMs); }
function turnoKillzone(kz, nowMs) { return turno(killzonesDe(kz, nowMs, nowMs + 10 * DIA_MS), nowMs); }

// ============================================================
// Init
// ============================================================
let __markersTimer = null;
function scheduleNextRender() {
    // Re-render cada 30s, pero usando setTimeout encadenado para no perder ticks
    if (__markersTimer) clearTimeout(__markersTimer);
    __markersTimer = setTimeout(() => {
        try { renderMarkets(); } catch (e) { console.warn(e); }
        scheduleNextRender();
    }, 30 * 1000);
}

// El launcher carga este archivo solo por la lógica (window.SUITE_SOLO_LOGICA = true): sin arranques.
if (!window.SUITE_SOLO_LOGICA) document.addEventListener('DOMContentLoaded', () => {
    // El idioma va primero: los avisos se programan con sus textos.
    currentLang = detectLanguage();
    Suite.idioma = currentLang;
    loadUserTimezoneOverride();
    loadNotificationState();
    cargarCalendarioGuardado();

    colocarResumen();
    setupTimezonePicker();
    setupNotificationsUI();
    setupSessionRows();
    setupNews();
    setupTimelineScrub();
    setLanguage(currentLang);
    setupMarketTabs(); // primer dibujo
    rescheduleAllNotifications();
    setupTimelineResizeObserver();

    // Reloj común: hora, cuentas atrás y escala cada segundo; la página, al cambiar el minuto y cada 30 s.
    Suite.reloj(() => {
        renderMarkets();
        if (Suite.hoja.abierta() === 'notif-modal') renderCustomAlarms();
    });
    scheduleNextRender();

    // Al cruzar a escritorio cambian el tablero, los nombres y el sitio de los estados
    matchMedia('(min-width:1080px)').addEventListener('change', () => {
        __scrub = null;
        colocarResumen();
        renderMarkets();
    });

    // Si el idioma cambia desde otra pestaña, sincronizar
    window.addEventListener('storage', (e) => {
        if (e.key === 'lang' && e.newValue && e.newValue !== currentLang) {
            setLanguage(e.newValue);
            rescheduleAllNotifications();
        }
    });
});

// Refresca render al volver a primer plano (visibilitychange)
if (!window.SUITE_SOLO_LOGICA) document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
        try { renderMarkets(); } catch (e) {}
    } else clearTimeout(__sondeoTimer);
});

// ============================================================
// Service worker — registro + auto-update
// ============================================================
if (!window.SUITE_SOLO_LOGICA && 'serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        let primera = !navigator.serviceWorker.controller; // en la primera visita no hay nada que recargar
        navigator.serviceWorker.register(EN_JORNADA ? '../sw.js' : 'service-worker.js').then((reg) => {
            if (reg.waiting) reg.waiting.postMessage({ type: 'SKIP_WAITING' });
            reg.addEventListener('updatefound', () => {
                const sw = reg.installing;
                if (!sw) return;
                sw.addEventListener('statechange', () => {
                    if (sw.state === 'installed' && navigator.serviceWorker.controller) {
                        sw.postMessage({ type: 'SKIP_WAITING' });
                    }
                });
            });
        }).catch(err => console.warn('SW registration failed:', err));

        let __reloading = false;
        navigator.serviceWorker.addEventListener('controllerchange', () => {
            if (primera) { primera = false; return; }
            if (__reloading) return;
            __reloading = true;
            // Con una hoja abierta espera a que se cierre: no se pierde lo que se escribe
            Suite.cuandoLibre(() => setTimeout(() => { try { location.reload(); } catch (e) {} }, 200));
        });
    });
}

// Exponer para tests
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        nthWeekdayOfMonth, easterDate, goodFridayDate, observedDate,
        getHolidaysForYear, HOLIDAY_RULES, resolveHolidayDate,
        datosDelDia, lecturaEn, proximos, findNextNFP, findNextCME, findNextFOMC,
        findNextISMmfg, findNextISMsvc, findNextPCE, proximaFecha, NEWS_EVENTS,
        fechasOficiales, agrupar, seguirAvisos, avisos: () => notificationState, pausasCME, esFeriadoLondres, findNextCPI, findNextJobless, findNextPresetEvent, inicioPreset, proximaApertura, turnoMercado, forexMarkets, DEFAULT_NOTIF_STATE, FECHAS_OFICIALES,
        idioma: l => { currentLang = l; invalidateHolidayCache(); }
    };
}
