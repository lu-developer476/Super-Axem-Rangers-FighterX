/**
 * Conversaciones originales para Axem FighterX.
 *
 * Los cruces se apoyan en tres capas concretas:
 * - continuidad reconocible de Super Mario RPG: Smithy, la sexta Star Piece,
 *   Barrel Volcano, la Blade y el Breaker Beam;
 * - rasgos establecidos de Red y Pink en el material original;
 * - acciones que sí existen en este proyecto: combo de hachazos, espada,
 *   levitación, teletransporte, canalización y magia de curación de Pink.
 *
 * Orange, Violet y White son las identidades de esta adaptación. Sus diálogos
 * usan sus recursos jugables visibles, sin atribuirles biografías canónicas
 * que el juego no establece.
 */
const freezeExchange = (...turns) => Object.freeze(
  turns.map(([speaker, text]) => Object.freeze({ speaker, text })),
);

const freezeMatchup = (introductions, win, draw) => Object.freeze({
  introductions: Object.freeze(introductions),
  results: Object.freeze({
    win: Object.freeze([win]),
    draw: Object.freeze([draw]),
  }),
});

const MATCHUPS = Object.freeze({
  'orange|orange': freezeMatchup([
    freezeExchange(
      ['first', 'Tu tercer hachazo siempre llega medio paso después del segundo. Ya sé dónde termina.'],
      ['second', 'Y vos abrís el combo igual cada vez. Si lo leés tan bien, ¿por qué seguís entrando?'],
      ['first', 'Porque todavía te falta aprender a cortar la secuencia.'],
      ['second', 'Hoy no voy a regalarte el mismo hueco tres veces.'],
    ),
    freezeExchange(
      ['first', 'En la cubierta de la Blade los dos atacamos el mismo costado y dejamos libre el núcleo.'],
      ['second', 'Red tuvo que cubrirlo solo mientras nosotros discutíamos quién había llegado primero.'],
      ['first', 'No pienso repetir esa escena.'],
      ['second', 'Entonces dejá de buscar el primer golpe y mirá qué queda abierto después.'],
    ),
    freezeExchange(
      ['first', 'Tu dash termina siempre a mi alcance. Lo usás para entrar, no para salir.'],
      ['second', 'El tuyo termina demasiado lejos. Te sobra impulso y te falta el último paso.'],
      ['first', 'Ese último paso es el que te va a derribar.'],
      ['second', 'Mostrame que sabés darlo sin repetir el mismo hachazo.'],
    ),
  ],
    freezeExchange(
      ['winner', 'El combo se terminó cuando cambiaste el segundo golpe. Esta vez no repetiste la entrada.'],
      ['loser', 'Te estaba esperando con la guardia alta y aun así me alcanzaste por el costado.'],
      ['winner', 'La próxima voy a cambiar también el cierre.'],
    ),
    freezeExchange(
      ['first', 'Los dos sabemos cuánto dura esa secuencia de tres golpes.'],
      ['second', 'Y ninguno encontró cómo cerrarla antes que el otro.'],
    ),
  ),

  'orange|pink': freezeMatchup([
    freezeExchange(
      ['first', 'No voy a dejarte espacio para curarte después de cada hachazo.'],
      ['second', 'No necesito curarme si no conseguís tocarme. Tu tercer golpe siempre anuncia por dónde vas a entrar.'],
      ['first', 'Entonces voy a cambiar la distancia.'],
      ['second', 'Y yo voy a guardar la magia para cuando de verdad haga falta.'],
    ),
    freezeExchange(
      ['first', 'En la Blade te pedí que reservaras la curación para el final. La gastaste antes de que Red llamara la formación.'],
      ['second', 'Porque ustedes ya estaban cayendo uno por uno. No voy a mirar cómo se desploma el equipo por obedecer una orden tardía.'],
      ['first', 'Esta vez no hay compañeros que levantar.'],
      ['second', 'Mejor. Así no tengo que apartar la vista de vos.'],
    ),
    freezeExchange(
      ['first', '¿Vas a revisar el maquillaje antes de empezar?'],
      ['second', 'Ya está perfecto. Lo que no pienso permitir es que tu hacha lo arruine.'],
      ['first', 'No es precisamente una armadura.'],
      ['second', 'La curación mantiene al equipo en pie. La apariencia evita que lo confundan con una banda de segunda.'],
    ),
  ],
    freezeExchange(
      ['winner', 'Te obligué a gastar la curación en vos misma y después corté tu siguiente conjuro.'],
      ['loser', 'Me quedé esperando una oportunidad para curar. Debí impedir que llegaras hasta mí.'],
      ['winner', 'La próxima no voy a darte tiempo para preparar el hechizo.'],
    ),
    freezeExchange(
      ['first', 'No pudiste mantenerme lejos y yo no conseguí interrumpir tu curación.'],
      ['second', 'Entonces dejamos el resultado pendiente. La próxima no voy a gastar magia en advertencias.'],
    ),
  ),

  'orange|red': freezeMatchup([
    freezeExchange(
      ['first', 'En Barrel Volcano ordenaste tomar la sexta Star Piece y retirarnos a la Blade. Yo ya estaba en la salida cuando terminaste la formación.'],
      ['second', 'Y por salir antes dejaste el flanco abierto. Una retirada sin formación no es una retirada.'],
      ['first', 'Tu formación no sirve si todos esperan a que termines de dar órdenes.'],
      ['second', 'Hoy vas a esperar a que termine el combate.'],
    ),
    freezeExchange(
      ['first', 'Tu aura tarda en concentrarse. Si avanzo durante la canalización, no llegás a levantar la guardia.'],
      ['second', 'La canalización no es una pausa. Es el momento en que decido dónde termina tu avance.'],
      ['first', 'En la Blade dijiste lo mismo antes de cargar el Breaker Beam.'],
      ['second', 'Y el cañón disparó. No confundas un fallo de la nave con una orden equivocada.'],
    ),
    freezeExchange(
      ['first', 'Volviste a ensayar la pose de entrada.'],
      ['second', 'La formación tiene que verse como una formación.'],
      ['first', 'La última vez levantaste el hacha hacia el lado contrario.'],
      ['second', 'La próxima vez vas a estar demasiado ocupado esquivando para mirar mi pose.'],
    ),
  ],
    freezeExchange(
      ['winner', 'Te hice gastar la canalización en cubrirte. Cuando bajaste el aura, ya estaba dentro de tu guardia.'],
      ['loser', 'Confundí imponer el ritmo con controlar el espacio. No voy a cometerlo de nuevo.'],
      ['winner', 'Entonces dejá de perseguir la formación y mirá al rival que tenés delante.'],
    ),
    freezeExchange(
      ['first', 'Tu orden no me dio una ventaja.'],
      ['second', 'Y tu improvisación tampoco resolvió el combate. La discusión sigue abierta.'],
    ),
  ),

  'orange|violet': freezeMatchup([
    freezeExchange(
      ['first', 'No podés mantenerte levitando y lanzar el cañón sin dejar un instante de descenso. Voy a entrar en ese intervalo.'],
      ['second', 'Ya lo intentaste en la cubierta de la Blade. Llegaste al punto de caída y yo ya me había teletransportado.'],
      ['first', 'Esta vez voy a seguir tu destino, no tu sombra.'],
      ['second', 'Entonces vas a tener que mirar arriba y atrás al mismo tiempo.'],
    ),
    freezeExchange(
      ['first', 'Tu teletransporte me saca de la línea del hachazo, pero siempre reaparecés a una distancia que puedo cubrir con el dash.'],
      ['second', 'Solo cuando te apurás. Si te hago perseguir el primer destino, el segundo queda libre.'],
      ['first', 'No voy a perseguir el destello. Voy a cubrir las dos salidas.'],
      ['second', 'Probá hacerlo cuando el cañón ya esté cargado.'],
    ),
    freezeExchange(
      ['first', 'Red quiere una formación en tierra y vos convertís cada entrada en una maniobra aérea.'],
      ['second', 'La formación de Red dejó el cielo sin vigilancia cuando el Breaker Beam empezó a cargar.'],
      ['first', 'No necesito volar para llegar a vos.'],
      ['second', 'Entonces cruzá el espacio antes de que vuelva a elevarme.'],
    ),
  ],
    freezeExchange(
      ['winner', 'Te forcé a aterrizar antes del disparo y ahí tu teletransporte dejó de cubrir la distancia.'],
      ['loser', 'Me concentré en conservar altura y perdí de vista tu avance por el suelo.'],
      ['winner', 'La próxima voy a cerrar también el espacio vertical.'],
    ),
    freezeExchange(
      ['first', 'Tu dash alcanzó mi posición, pero no evitó el disparo.'],
      ['second', 'Y tu cañón me obligó a salir del alcance. Ninguno consiguió cerrar su plan.'],
    ),
  ),

  'orange|white': freezeMatchup([
    freezeExchange(
      ['first', 'Tu espada cubre más distancia que mi hacha, pero el segundo corte deja el costado abierto.'],
      ['second', 'Y tu combo de tres golpes no puede cambiar de dirección una vez que lo comprometés.'],
      ['first', 'Puedo cancelar el avance con un dash.'],
      ['second', 'Entonces voy a guardar la estocada para el final del dash.'],
    ),
    freezeExchange(
      ['first', 'En la Blade, tu espada abrió una placa del pasillo de carga. El problema fue que seguiste cortando cuando el núcleo ya estaba expuesto.'],
      ['second', 'El núcleo empezó a cargar el Breaker Beam. No había tiempo para esperar otra orden de Red.'],
      ['first', 'Había una diferencia entre abrir la placa y golpear el reactor.'],
      ['second', 'Hoy voy a demostrarte dónde termina cada corte.'],
    ),
    freezeExchange(
      ['first', 'Tus ataques especiales tienen una preparación demasiado visible.'],
      ['second', 'Y vos anunciás el tercero levantando el hacha. No hace falta leer mucho para saber qué viene.'],
      ['first', 'Voy a entrar antes de que termines de medir la distancia.'],
      ['second', 'Yo solo necesito un corte limpio para detener el avance.'],
    ),
  ],
    freezeExchange(
      ['winner', 'Desvié tu segundo hachazo con la hoja y te encontré al salir del dash.'],
      ['loser', 'Me quedé mirando tu espada y olvidé que todavía tenías el impulso para entrar.'],
      ['winner', 'La próxima voy a cambiar el ángulo de la estocada.'],
    ),
    freezeExchange(
      ['first', 'Tu hoja detuvo mi combo, pero no alcanzó para terminarlo.'],
      ['second', 'Y tu dash me sacó de alcance justo cuando iba a cerrar el corte.'],
    ),
  ),

  'pink|orange': freezeMatchup([
    freezeExchange(
      ['first', 'Vas a perseguirme con ese combo hasta que te quedes sin aire. Mientras tanto puedo curarme.'],
      ['second', 'No voy a perseguirte. Voy a esperar junto a la distancia donde tu conjuro necesita que estés quieta.'],
      ['first', 'Qué poco elegante para una pelea.'],
      ['second', 'Más elegante que dejar que me pegues mientras termino de curarte.'],
    ),
    freezeExchange(
      ['first', 'En la cubierta de la Blade tuve que curar a Red mientras vos seguías atacando el flanco. No vuelvas a dejarme sola con esa tarea.'],
      ['second', 'Red ordenó proteger el cañón, no rodearlo. Yo vi que el costado estaba libre y entré.'],
      ['first', 'El cañón se quedó sin defensa porque cada uno quiso hacer su propia pelea.'],
      ['second', 'Hoy voy a mirar dónde estás vos antes de lanzarme al siguiente golpe.'],
    ),
    freezeExchange(
      ['first', 'Mi magia puede mantenerme en pie más tiempo que tu hacha.'],
      ['second', 'Entonces voy a interrumpir el hechizo antes de que termines la primera palabra.'],
      ['first', 'No vas a llegar si tengo el espacio que necesito.'],
      ['second', 'Por eso no voy a darte ese espacio.'],
    ),
  ],
    freezeExchange(
      ['winner', 'Interrumpí tu curación en cuanto retrocediste y ya no pudiste recuperar la distancia.'],
      ['loser', 'Esperé demasiado para lanzar el hechizo. Debí obligarte a defenderte primero.'],
      ['winner', 'La próxima no voy a dejar que prepares la magia con tranquilidad.'],
    ),
    freezeExchange(
      ['first', 'No llegaste a interrumpir mi curación.'],
      ['second', 'Pero tampoco pude mantenerte fuera del alcance del hacha. Queda pendiente.'],
    ),
  ),

  'pink|pink': freezeMatchup([
    freezeExchange(
      ['first', 'La princesa del equipo soy yo. No hace falta que repitas mi título para recordarlo.'],
      ['second', 'Lo recuerdo. También recuerdo quién tuvo que curar a todo el grupo después de tu última entrada.'],
      ['first', 'Y aun así fui la única que conservó el maquillaje intacto.'],
      ['second', 'No confundas una buena presentación con haber ganado la pelea.'],
    ),
    freezeExchange(
      ['first', 'La última vez gastamos los dos conjuros de curación antes de que Red ordenara la retirada.'],
      ['second', 'Porque él esperó hasta que la Blade ya tenía el núcleo comprometido. Hoy no voy a gastar magia para corregir sus tiempos.'],
      ['first', 'Entonces vas a tener que cuidarte sola.'],
      ['second', 'Y vos vas a tener que demostrar que podés hacer lo mismo.'],
    ),
    freezeExchange(
      ['first', 'Tu cañón deja una pausa después del disparo. Puedo curarme antes de que vuelvas a apuntar.'],
      ['second', 'Tu hechizo también requiere una pausa. Voy a usarla para cruzar la pantalla.'],
      ['first', 'No te acerques tanto al vestido.'],
      ['second', 'No te preocupes: voy a apuntar al espacio que dejás libre.'],
    ),
  ],
    freezeExchange(
      ['winner', 'Te hice gastar el conjuro en la primera herida y el siguiente disparo llegó antes de tu segunda curación.'],
      ['loser', 'Me preocupé por mantener la imagen y no por medir cuánto tardabas en recargar.'],
      ['winner', 'La próxima voy a mirar tu barra de magia, no tu reflejo.'],
    ),
    freezeExchange(
      ['first', 'Las dos terminamos usando la magia para sostenernos.'],
      ['second', 'Y ninguna consiguió dejar a la otra sin una respuesta.'],
    ),
  ),

  'pink|red': freezeMatchup([
    freezeExchange(
      ['first', 'En Barrel Volcano te pedí que esperaras a que terminara de curar a los demás antes de ordenar la retirada.'],
      ['second', 'La sexta Star Piece ya estaba en nuestras manos. No iba a dejar que Mario nos alcanzara en el cráter.'],
      ['first', 'Y por apurarte, la formación llegó incompleta a la Blade.'],
      ['second', 'No voy a discutir otra orden contigo mientras el rival esté en pie.'],
    ),
    freezeExchange(
      ['first', 'Te gusta dar la orden final y salir en la pose del centro. Después somos los demás quienes tenemos que sostener el equipo.'],
      ['second', 'Soy el líder. Si el grupo no llega al final, la pose tampoco importa.'],
      ['first', 'Entonces dejá de tratar la curación como una tarea secundaria.'],
      ['second', 'Hoy vas a tener la oportunidad de demostrarlo sin que nadie te cubra.'],
    ),
    freezeExchange(
      ['first', 'Si volvés a cargar el aura sin cubrir la espalda, voy a tener que gastar la curación en vos.'],
      ['second', 'La canalización necesita concentración. No puedo mirar cada costado al mismo tiempo.'],
      ['first', 'Por eso la formación tiene cinco integrantes, no uno.'],
      ['second', 'Entonces mantené la línea mientras termino de cargar.'],
    ),
  ],
    freezeExchange(
      ['winner', 'Te obligué a elegir entre curarte y detener mi canalización. Elegiste tarde.'],
      ['loser', 'No calculé cuánto tiempo necesitabas para llegar hasta mí después de lanzar el hechizo.'],
      ['winner', 'La próxima voy a ordenar la formación antes de cargar el aura.'],
    ),
    freezeExchange(
      ['first', 'Tu orden no alcanzó para cubrir el tiempo de curación.'],
      ['second', 'Y tu magia no pudo detener mi aura. La próxima vamos a tener que entendernos antes del primer golpe.'],
    ),
  ),

  'pink|violet': freezeMatchup([
    freezeExchange(
      ['first', 'Podés mantenerte levitando todo el combate, pero igual necesitás aterrizar para recuperar el aliento.'],
      ['second', 'Y vos necesitás detenerte para curar. No voy a bajar cuando estés esperando ese momento.'],
      ['first', 'Voy a guardar el conjuro hasta que tu altura deje de protegerte.'],
      ['second', 'Entonces vas a tener que seguirme mirando cuando desaparezca del otro lado.'],
    ),
    freezeExchange(
      ['first', 'La última vez que el cañón de la Blade cargó, tu teletransporte te sacó de la línea de fuego.'],
      ['second', 'Y tu curación mantuvo a Red en pie el tiempo suficiente para volver a cargarlo.'],
      ['first', 'No confundas salvar al equipo con ganar la pelea.'],
      ['second', 'No lo hago. Por eso hoy voy a cuidar mi propia distancia.'],
    ),
    freezeExchange(
      ['first', 'La princesa del grupo no va a perseguir a alguien que no toca el suelo.'],
      ['second', 'No hace falta que me persigas. El cañón te obliga a elegir entre esquivar o terminar tu hechizo.'],
      ['first', 'Puedo curarme después del primer disparo.'],
      ['second', 'Si el primero te deja tiempo.'],
    ),
  ],
    freezeExchange(
      ['winner', 'Te hice bajar para lanzar la curación y aparecí detrás antes de que terminaras el gesto.'],
      ['loser', 'Conservé la magia para el momento correcto, pero perdí de vista dónde ibas a reaparecer.'],
      ['winner', 'La próxima voy a variar el punto de llegada.'],
    ),
    freezeExchange(
      ['first', 'Tu altura me obligó a guardar la curación.'],
      ['second', 'Y tu magia me impidió sostener el cañón hasta el final.'],
    ),
  ),

  'red|orange': freezeMatchup([
    freezeExchange(
      ['first', 'La orden en la Blade era proteger la sexta Star Piece hasta que el grupo llegara a cubierta. Vos te adelantaste antes de que Pink terminara de curar.'],
      ['second', 'La compuerta estaba abierta. Esperar habría dejado que Mario nos alcanzara.'],
      ['first', 'La compuerta no era el objetivo; la Star Piece sí.'],
      ['second', 'Entonces no vuelvas a confundir rapidez con obediencia.'],
    ),
    freezeExchange(
      ['first', 'Tu combo de hachazos tiene tres golpes. El tercero siempre intenta cerrar lo que los dos primeros dejaron abierto.'],
      ['second', 'Y tu canalización tiene una sola ventana para castigarme. Si no me frenás ahí, te llego antes del aura.'],
      ['first', 'Esta vez voy a guardar el golpe para esa entrada.'],
      ['second', 'Yo voy a cambiar la distancia antes de que lo cargues.'],
    ),
    freezeExchange(
      ['first', 'No vuelvas a entrar en la pose de presentación antes de que yo dé la señal.'],
      ['second', 'Si esperás a que la formación sea perfecta, el rival ya te robó la iniciativa.'],
      ['first', 'En la última presentación levantaste el hacha al lado contrario.'],
      ['second', 'Y aun así todos miraron. Ahora mirá cómo termino el combate.'],
    ),
  ],
    freezeExchange(
      ['winner', 'Te dejé entrar confiado en el primer golpe y descargué el aura cuando buscaste el tercero.'],
      ['loser', 'Leí tu preparación, pero no el momento en que ibas a soltarla.'],
      ['winner', 'Una orden correcta también necesita el instante correcto.'],
    ),
    freezeExchange(
      ['first', 'No conseguiste seguir mi formación.'],
      ['second', 'Y vos no lograste detener mi avance. La próxima no vamos a resolverlo con una orden.'],
    ),
  ),

  'red|pink': freezeMatchup([
    freezeExchange(
      ['first', 'La sexta Star Piece tenía que llegar intacta a la Blade. Tu curación nos mantuvo en pie hasta la cubierta.'],
      ['second', 'Y tu orden de retirarnos antes de cerrar la formación dejó a dos Rangers atrás. No voy a cubrir otro error con magia.'],
      ['first', 'La decisión era llevar la Star Piece a Smithy.'],
      ['second', 'Entonces escuchá cuando te digo que el equipo también forma parte de la misión.'],
    ),
    freezeExchange(
      ['first', 'La formación de cinco no puede depender de que te acuerdes de acomodarte el maquillaje antes de la señal.'],
      ['second', 'Y el líder no debería confundir una pose con una estrategia. La última vez tu gesto apuntó al lado equivocado.'],
      ['first', 'La próxima señal va a ser la del Breaker Beam.'],
      ['second', 'La próxima voy a decidir yo cuándo gasto la curación.'],
    ),
    freezeExchange(
      ['first', 'Tu magia puede sostener al equipo, pero no puede reemplazar una defensa.'],
      ['second', 'Y tu aura puede destruir un blanco, pero no cura a nadie cuando el cañón falla.'],
      ['first', 'El núcleo de la Blade falló después del disparo.'],
      ['second', 'Falló porque insististe en cargarlo cuando ya no teníamos cubierta.'],
    ),
  ],
    freezeExchange(
      ['winner', 'Te obligué a defender el aura sin poder terminar la curación. La formación no te salvó.'],
      ['loser', 'Debí escuchar la advertencia antes de cargar el golpe. No voy a repetir lo de la Blade.'],
      ['winner', 'La próxima orden tiene que llegar antes del disparo.'],
    ),
    freezeExchange(
      ['first', 'No lograste imponer la formación.'],
      ['second', 'Y vos no pudiste sostener la curación bajo presión. Ninguna de las dos tareas quedó resuelta.'],
    ),
  ),

  'red|red': freezeMatchup([
    freezeExchange(
      ['first', 'En la presentación de la Blade levanté el hacha hacia el lado equivocado. Vos te reíste antes de que terminara la orden.'],
      ['second', 'Porque después me pediste que repitiera la pose como si el error hubiera sido mío.'],
      ['first', 'La formación tiene que salir bien, incluso cuando uno de los dos se equivoca.'],
      ['second', 'Entonces hoy no vamos a tener un segundo líder para echarle la culpa.'],
    ),
    freezeExchange(
      ['first', 'La sexta Star Piece llegó a la nave, pero el Breaker Beam no aguantó el último disparo.'],
      ['second', 'El núcleo ya estaba dañado cuando ordenaste cargarlo. La nave no podía absorber otra descarga.'],
      ['first', 'No voy a permitir que el equipo recuerde solo el fallo.'],
      ['second', 'Entonces ganá sin una formación detrás de la cual esconderte.'],
    ),
    freezeExchange(
      ['first', 'Los dos sabemos dar órdenes. Lo difícil es aceptar cuál de ellas salió mal.'],
      ['second', 'Yo acepté que el cañón falló. Vos todavía hablás de una mala sincronización.'],
      ['first', 'No voy a discutir el informe otra vez.'],
      ['second', 'Perfecto. Hoy el resultado no va a necesitar una explicación.'],
    ),
  ],
    freezeExchange(
      ['winner', 'Esta vez no confundí el gesto de mando con el momento de atacar.'],
      ['loser', 'Te vi corregir la pose y esperé el golpe que siempre seguía. Cambiaste la secuencia.'],
      ['winner', 'La próxima tampoco voy a anunciarte cuándo empieza.'],
    ),
    freezeExchange(
      ['first', 'Ninguno logró tomar el mando del combate.'],
      ['second', 'Entonces el equipo no tiene una respuesta todavía.'],
    ),
  ),

  'red|violet': freezeMatchup([
    freezeExchange(
      ['first', 'La formación de la Blade tenía cinco puestos en cubierta. Vos te elevaste por encima del cañón cuando pedí cerrar la línea.'],
      ['second', 'Desde arriba vi que el Breaker Beam estaba apuntando a una cubierta vacía. Tu orden llegó tarde.'],
      ['first', 'El objetivo era guardar la Star Piece, no vigilar mi posición.'],
      ['second', 'Y para guardarla necesitabas que alguien mirara el espacio que vos no podías cubrir.'],
    ),
    freezeExchange(
      ['first', 'Tu levitación te deja fuera del alcance de la primera línea, pero no de mi aura cuando termina de cargarse.'],
      ['second', 'Tu aura anuncia el momento del golpe. Un teletransporte bien medido me deja detrás antes de que la sueltes.'],
      ['first', 'Entonces voy a esperar a que reaparezcas.'],
      ['second', 'Y yo voy a hacer que cargues mirando al punto equivocado.'],
    ),
    freezeExchange(
      ['first', 'No te pedí que vigilaras el cielo por tu cuenta.'],
      ['second', 'Tampoco me pediste que dejara libre el costado por donde entró Mario.'],
      ['first', 'La próxima formación va a incluir una posición aérea.'],
      ['second', 'La próxima orden tiene que llegar antes de que el enemigo esté sobre la cubierta.'],
    ),
  ],
    freezeExchange(
      ['winner', 'Te hice bajar para cubrir la carga y cerré el espacio antes de que pudieras teletransportarte.'],
      ['loser', 'Esperé que mantuvieras el objetivo en tierra. No esperaba que cambiaras la altura del ataque.'],
      ['winner', 'La próxima vez voy a vigilar también el punto de reaparición.'],
    ),
    freezeExchange(
      ['first', 'No pude obligarte a bajar.'],
      ['second', 'Y yo no pude romper tu canalización. El cielo y el suelo quedaron divididos.'],
    ),
  ),

  'red|white': freezeMatchup([
    freezeExchange(
      ['first', 'Tu espada abrió la placa que protegía el núcleo de la Blade. Después seguiste cortando cuando el Breaker Beam ya estaba cargado.'],
      ['second', 'El cañón empezó a sobrecalentarse. No había otra forma de alcanzar el cable que lo alimentaba.'],
      ['first', 'Tenías que detenerte cuando el reactor quedó expuesto.'],
      ['second', 'Tenías que ordenar la descarga antes de que el núcleo llegara al límite.'],
    ),
    freezeExchange(
      ['first', 'La espada te da un alcance que el hacha no tiene. No confundas eso con poder atravesar mi aura.'],
      ['second', 'Tu canalización deja un instante entre la carga y el impacto. Mi hoja entra ahí.'],
      ['first', 'Entonces voy a liberar la energía antes de que termines de acercarte.'],
      ['second', 'Y yo voy a cortar el espacio antes de que la concentres.'],
    ),
    freezeExchange(
      ['first', 'No necesito que repitas el movimiento de la Blade. Necesito que sigas la orden.'],
      ['second', 'La orden era proteger el núcleo. Cuando vi que el Breaker Beam iba a fallar, actué.'],
      ['first', 'Actuaste sin avisar al resto.'],
      ['second', 'No había tiempo para reunir otra formación.'],
    ),
  ],
    freezeExchange(
      ['winner', 'Corté la canalización antes de que el aura terminara de cerrarse. Esta vez no esperé el destello.'],
      ['loser', 'Me concentré en cargar el golpe y dejé que tu espada decidiera la distancia.'],
      ['winner', 'La próxima voy a obligarte a elegir otro ángulo.'],
    ),
    freezeExchange(
      ['first', 'Tu espada detuvo el aura, pero no llegó al segundo golpe.'],
      ['second', 'Y tu descarga me obligó a retroceder antes de terminar el corte.'],
    ),
  ),

  'violet|orange': freezeMatchup([
    freezeExchange(
      ['first', 'Vas a entrar con el dash cuando termine de descender. Te vi hacerlo en la cubierta de la Blade.'],
      ['second', 'Y vos vas a desaparecer con el teletransporte en cuanto el hacha llegue al frente. No pienso perseguir el primer destello.'],
      ['first', 'Entonces mirá el segundo.'],
      ['second', 'Voy a cubrir la salida antes de que aparezca.'],
    ),
    freezeExchange(
      ['first', 'Tu combo de tres hachazos tiene un final fijo. Desde arriba se ve cuándo levantás el brazo.'],
      ['second', 'Y tu cañón tiene una línea de tiro fija. Si me muevo durante la carga, no alcanza el suelo.'],
      ['first', 'No necesito que estés en el suelo para alcanzarte.'],
      ['second', 'Entonces dispará cuando ya no esté en esa posición.'],
    ),
    freezeExchange(
      ['first', 'Red todavía quiere que mantengamos una formación en cubierta.'],
      ['second', 'La formación no sirve si el rival puede cruzar por debajo de nosotros. Tu avance en tierra tiene que cubrir esa salida.'],
      ['first', 'Esta vez voy a subir con vos.'],
      ['second', 'No hace falta. Hace falta que no pierdas el punto de llegada.'],
    ),
  ],
    freezeExchange(
      ['winner', 'Seguiste el primer destello y el segundo teletransporte te dejó mirando el lugar equivocado.'],
      ['loser', 'Me apuré a cerrar la distancia y olvidé que tu cañón también cubría la salida.'],
      ['winner', 'La próxima voy a cambiar el destino antes de que entres.'],
    ),
    freezeExchange(
      ['first', 'Tu avance llegó hasta mí, pero no te dejó tiempo para el segundo golpe.'],
      ['second', 'Y tu teletransporte evitó el combo, pero no consiguió abrir el cañón.'],
    ),
  ),

  'violet|pink': freezeMatchup([
    freezeExchange(
      ['first', 'No puedo curarte si te mantenés fuera de mi alcance todo el combate.'],
      ['second', 'No necesito que me cures. Necesito que no me obligues a bajar para alcanzarte.'],
      ['first', 'Cuando aterrices para el conjuro, el cañón ya va a estar cargado.'],
      ['second', 'Entonces voy a gastar la curación antes de que termine tu preparación.'],
    ),
    freezeExchange(
      ['first', 'La última vez que la Blade recibió el disparo, vos seguías en el aire y yo estaba curando a Red en cubierta.'],
      ['second', 'Si me quedaba abajo, el Breaker Beam nos alcanzaba a todos. Tu curación no habría detenido el cañón.'],
      ['first', 'Pero sí habría mantenido al equipo en pie para salir.'],
      ['second', 'Hoy ninguna de las dos va a tener que elegir entre cubrir al grupo y cuidarse.'],
    ),
    freezeExchange(
      ['first', 'No voy a dejar que uses mi necesidad de curar para decidir dónde aterrizo.'],
      ['second', 'Y yo no voy a dejar que tu levitación convierta cada disparo en una persecución.'],
      ['first', 'Puedo cambiar de altura durante el descenso.'],
      ['second', 'Perfecto. Así voy a saber cuándo termina el movimiento.'],
    ),
  ],
    freezeExchange(
      ['winner', 'Esperé a que aterrizaras para lanzar la curación. El cañón te alcanzó antes de terminar el hechizo.'],
      ['loser', 'Me concentré en recuperar vida y no vi que habías preparado el disparo para el aterrizaje.'],
      ['winner', 'La próxima voy a cambiar la altura justo antes de lanzar.'],
    ),
    freezeExchange(
      ['first', 'Tu cañón me obligó a reservar la curación.'],
      ['second', 'Y tu magia me impidió completar el disparo. Ninguna consiguió cerrar el intercambio.'],
    ),
  ),

  'violet|red': freezeMatchup([
    freezeExchange(
      ['first', 'La orden de Red fue mantenernos en cubierta hasta que la Blade terminara de cargar. Vos te quedaste arriba y dejaste un hueco en la formación.'],
      ['second', 'Desde arriba vi que el núcleo ya estaba sobrecalentado. Quedarme en cubierta no iba a detener el fallo.'],
      ['first', 'La formación protege al equipo.'],
      ['second', 'La información también. Tu orden necesitaba saber qué estaba pasando en el reactor.'],
    ),
    freezeExchange(
      ['first', 'Tu aura puede alcanzar el cielo si la cargás lo suficiente. No te voy a dar ese tiempo.'],
      ['second', 'Tu teletransporte deja una dirección de llegada. Voy a cargar el aura sobre ese punto.'],
      ['first', 'No voy a reaparecer donde me estás esperando.'],
      ['second', 'Entonces voy a cubrir la segunda salida.'],
    ),
    freezeExchange(
      ['first', 'No podés cambiar la formación cada vez que decidís elevarte.'],
      ['second', 'La formación cambió cuando el enemigo llegó a la cubierta. El plan que no se adapta deja de proteger.'],
      ['first', 'La próxima voy a marcar una posición aérea.'],
      ['second', 'Y yo voy a avisar antes de abandonar la línea.'],
    ),
  ],
    freezeExchange(
      ['winner', 'Tu canalización terminó apuntando al lugar donde aparecí, no al que dejé atrás.'],
      ['loser', 'Me quedé mirando el primer destino y no corregí el aura cuando cambiaste de altura.'],
      ['winner', 'La próxima orden va a tener que incluir los dos ejes.'],
    ),
    freezeExchange(
      ['first', 'No conseguiste cubrir la altura.'],
      ['second', 'Y vos no lograste que abandonara el aire. La formación sigue sin resolverse.'],
    ),
  ),

  'violet|violet': freezeMatchup([
    freezeExchange(
      ['first', 'Los dos podemos mantenernos en el aire. La diferencia va a estar en quién aterriza primero para cargar el cañón.'],
      ['second', 'No voy a aterrizar donde puedas anticipar la descarga.'],
      ['first', 'Entonces voy a esperar a que uses el teletransporte.'],
      ['second', 'Y yo voy a guardar el mío para cuando creas que ya lo gasté.'],
    ),
    freezeExchange(
      ['first', 'La Blade tenía espacio para un solo disparo limpio desde arriba. Las dos intentamos ocupar la misma línea.'],
      ['second', 'Y Red gritó la formación mientras el cañón ya estaba apuntando. Hoy no pienso repetir ese error.'],
      ['first', 'No hace falta que Red nos diga cuál de las dos va a disparar.'],
      ['second', 'Entonces probá quitarme el punto de tiro.'],
    ),
    freezeExchange(
      ['first', 'Tu levitación sube más despacio cuando venís de un dash. Puedo alcanzarte antes de que estabilices.'],
      ['second', 'Y vos perdés altura cuando terminás el cañón. Voy a esperar ese instante.'],
      ['first', 'No voy a disparar desde el mismo lugar dos veces.'],
      ['second', 'Yo tampoco voy a reaparecer en el mismo sitio.'],
    ),
  ],
    freezeExchange(
      ['winner', 'Te hice gastar el teletransporte para salir del primer disparo. El segundo ya estaba cubriendo tu aterrizaje.'],
      ['loser', 'Guardé la levitación para el final y me quedé sin una salida cuando cambiaste el ángulo.'],
      ['winner', 'La próxima voy a cambiar también el ritmo de la carga.'],
    ),
    freezeExchange(
      ['first', 'Las dos cubrimos el aire y ninguna pudo mantener una línea de tiro.'],
      ['second', 'La próxima vez vamos a tener que encontrar una altura que la otra no pueda copiar.'],
    ),
  ),

  'violet|white': freezeMatchup([
    freezeExchange(
      ['first', 'Tu espada puede cortar el punto donde aterrizo, pero no el espacio que dejo al teletransportarme.'],
      ['second', 'No necesito cortar el destino. Necesito cubrirlo antes de que reaparezcas.'],
      ['first', 'Voy a cambiar de altura antes de terminar la maniobra.'],
      ['second', 'Y yo voy a reservar la estocada para cuando dejes de flotar.'],
    ),
    freezeExchange(
      ['first', 'En la Blade tu corte abrió una placa del reactor. Desde arriba vi que el núcleo ya estaba al rojo.'],
      ['second', 'Por eso seguí cortando. Si el Breaker Beam disparaba otra vez, la cubierta no iba a aguantar.'],
      ['first', 'No alcanzaba con abrir la placa; hacía falta cortar el cable correcto.'],
      ['second', 'Hoy voy a medir el blanco antes de bajar la espada.'],
    ),
    freezeExchange(
      ['first', 'La estocada necesita que te acerques. Mi cañón no.'],
      ['second', 'Tu cañón necesita una línea libre. Mi espada puede llegar antes de que termines de apuntar.'],
      ['first', 'Entonces voy a disparar mientras te acercás.'],
      ['second', 'Y yo voy a cortar la preparación, no el proyectil.'],
    ),
  ],
    freezeExchange(
      ['winner', 'Aterrizaste para preparar el cañón y la estocada llegó antes de que pudieras apuntar.'],
      ['loser', 'Esperé demasiado para salir de la línea de tu espada. La próxima voy a cambiar de altura antes.'],
      ['winner', 'No voy a darte el mismo espacio de preparación.'],
    ),
    freezeExchange(
      ['first', 'Tu espada me obligó a cambiar de altura.'],
      ['second', 'Y tu cañón me impidió cerrar el corte. No hubo un golpe definitivo.'],
    ),
  ),

  'white|orange': freezeMatchup([
    freezeExchange(
      ['first', 'No voy a bloquear los tres hachazos. Voy a desviar el primero y cortar el espacio entre el segundo y el tercero.'],
      ['second', 'Si te quedás midiendo la hoja, el dash te deja dentro de mi alcance antes de que termines la cuenta.'],
      ['first', 'Entonces voy a usar la estocada en el momento de tu impulso.'],
      ['second', 'Y yo voy a cambiar el tercer golpe por una entrada corta.'],
    ),
    freezeExchange(
      ['first', 'Tu hacha golpea desde arriba. Mi espada llega en línea recta y puede detener el combo sin chocar contra el filo.'],
      ['second', 'En la Blade cortaste una placa y después te quedaste mirando el reactor. Yo ya estaba del otro lado.'],
      ['first', 'No voy a perderte de vista entre un golpe y el siguiente.'],
      ['second', 'Entonces no te distraigas contando mis hachazos.'],
    ),
    freezeExchange(
      ['first', 'Red quiere que mantengamos el perímetro de la Star Piece. Tu dash abre la distancia y deja el centro vacío.'],
      ['second', 'Una línea recta no protege una Star Piece si el enemigo ya está detrás. Tu espada tiene que cubrir el giro.'],
      ['first', 'Voy a cerrar el costado antes de que avances.'],
      ['second', 'Y yo voy a obligarte a mover la hoja antes del primer hachazo.'],
    ),
  ],
    freezeExchange(
      ['winner', 'Desvié el primer hachazo y corté tu entrada cuando intentaste cerrar el combo.'],
      ['loser', 'Me quedé contando la secuencia y no vi que habías cambiado el punto de apoyo.'],
      ['winner', 'La próxima voy a variar el momento de la estocada.'],
    ),
    freezeExchange(
      ['first', 'Tu espada paró la primera entrada.'],
      ['second', 'Y tu dash me sacó del segundo corte. Ninguno cerró el combo.'],
    ),
  ),

  'white|pink': freezeMatchup([
    freezeExchange(
      ['first', 'No voy a atacar mientras terminás de curarte. Voy a obligarte a elegir entre lanzar el hechizo o mantener la distancia.'],
      ['second', 'Y yo voy a guardar la curación hasta que tu espada quede fuera de alcance.'],
      ['first', 'La estocada llega más rápido que ese conjuro.'],
      ['second', 'Pero no puede cubrirte cuando el cañón ya está cargado.'],
    ),
    freezeExchange(
      ['first', 'En la Blade te pedí que curaras a Red antes de volver a la formación.'],
      ['second', 'Y vos te quedaste mirando la compuerta abierta mientras él recibía el impacto. No era momento de esperar otra orden.'],
      ['first', 'Si la espada cubría la entrada, vos podías terminar el hechizo.'],
      ['second', 'Entonces hoy no te apartes cuando empiece a curar.'],
    ),
    freezeExchange(
      ['first', 'Tu curación puede sostenerte, pero no puede desviar mi hoja.'],
      ['second', 'Tu hoja puede cortar un ataque, pero no puede recuperar la vida que pierdas por entrar sin mirar.'],
      ['first', 'Voy a cortar la preparación del hechizo.'],
      ['second', 'Y yo voy a lanzar el cañón mientras buscás la estocada.'],
    ),
  ],
    freezeExchange(
      ['winner', 'Te hice usar la curación antes del segundo golpe y la espada entró mientras volvías a apuntar.'],
      ['loser', 'Guardé el hechizo demasiado tiempo. Tenía que usarlo antes de que cerraras el espacio.'],
      ['winner', 'La próxima voy a vigilar cuándo levantás la mano para curarte.'],
    ),
    freezeExchange(
      ['first', 'Tu estocada me obligó a guardar la curación.'],
      ['second', 'Y tu cañón me hizo retroceder antes de cerrar el corte.'],
    ),
  ),

  'white|red': freezeMatchup([
    freezeExchange(
      ['first', 'La espada abrió la placa del núcleo de la Blade. Vos ordenaste cargar el Breaker Beam antes de comprobar si el cable seguía conectado.'],
      ['second', 'El enemigo ya estaba en cubierta. No podía esperar otra inspección.'],
      ['first', 'El reactor estaba sobrecalentado. Una orden más rápida no iba a enfriarlo.'],
      ['second', 'Entonces hoy vas a tener que cortar antes de que termine de cargar el aura.'],
    ),
    freezeExchange(
      ['first', 'Tu pose de líder no desvía una estocada. Si levantás el hacha para dar la orden, dejo la hoja en el centro.'],
      ['second', 'Y si levantás la espada para atacar, el aura te alcanza antes de que cierres el corte.'],
      ['first', 'No voy a atacar desde la misma distancia dos veces.'],
      ['second', 'Yo tampoco voy a repetir la canalización que ya conocés.'],
    ),
    freezeExchange(
      ['first', 'El equipo necesitaba una orden clara en la cubierta. No una pose nueva cada vez que el cañón fallaba.'],
      ['second', 'La formación no podía sostenerse si cada uno corregía el plan por su cuenta.'],
      ['first', 'Corregí el plan cuando el núcleo empezó a fallar.'],
      ['second', 'Y no avisaste antes de cortar el cable. Hoy quiero ver si esa decisión fue correcta.'],
    ),
  ],
    freezeExchange(
      ['winner', 'Corté la canalización cuando levantaste el brazo para dar la señal. El aura no llegó a cerrarse.'],
      ['loser', 'Me preocupé por el momento de la descarga y dejé que la espada tomara el centro.'],
      ['winner', 'La próxima vas a tener que proteger la preparación, no solo el impacto.'],
    ),
    freezeExchange(
      ['first', 'Tu aura detuvo la espada, pero no llegó a alcanzar el segundo corte.'],
      ['second', 'Y tu hoja abrió el espacio, pero no pudo atravesar la descarga.'],
    ),
  ),

  'white|violet': freezeMatchup([
    freezeExchange(
      ['first', 'Voy a esperar abajo y cortar cuando termine tu levitación. Tu cañón necesita una línea de tiro que no podés conservar desde el aire.'],
      ['second', 'Si esperás abajo, te puedo obligar a levantar la espada para cubrir el disparo.'],
      ['first', 'No voy a levantarla hasta que aparezcas.'],
      ['second', 'Entonces voy a cambiar el punto de reaparición.'],
    ),
    freezeExchange(
      ['first', 'La placa del núcleo quedó abierta después de mi corte. Desde arriba viste el cable que alimentaba el Breaker Beam.'],
      ['second', 'Y te señalé que no cortaras el conducto principal. La Blade todavía tenía que sostener la cubierta.'],
      ['first', 'Red ya había ordenado disparar. El daño estaba hecho.'],
      ['second', 'Por eso hoy voy a avisarte antes de que vuelvas a bajar la espada.'],
    ),
    freezeExchange(
      ['first', 'Mi hoja puede detener el teletransporte si calculo el punto de llegada.'],
      ['second', 'Pero no puede detener la levitación y el disparo en la misma trayectoria.'],
      ['first', 'Entonces voy a forzarte a elegir entre mantener la altura o terminar el cañón.'],
      ['second', 'Y yo voy a elegir cuándo aterrizar, no vos.'],
    ),
  ],
    freezeExchange(
      ['winner', 'Corté el espacio de aterrizaje antes de que terminaras el cañón.'],
      ['loser', 'Me quedé arriba para conservar la línea de tiro y olvidé que tu espada cubría el descenso.'],
      ['winner', 'La próxima voy a cambiar la altura después de preparar el disparo.'],
    ),
    freezeExchange(
      ['first', 'Tu hoja cerró el aterrizaje.'],
      ['second', 'Y tu cañón me obligó a retroceder antes de completar la estocada.'],
    ),
  ),

  'white|white': freezeMatchup([
    freezeExchange(
      ['first', 'Los dos usamos la espada para entrar. Voy a dejar que ataques primero y cortar la salida, no la hoja.'],
      ['second', 'Si esperás, el especial te alcanza antes de que puedas levantar la guardia.'],
      ['first', 'Solo si vuelvo a cargarlo en el mismo lugar.'],
      ['second', 'Entonces hoy voy a vigilar dónde apoyás los pies antes del siguiente corte.'],
    ),
    freezeExchange(
      ['first', 'En la Blade abrimos el mismo panel desde lados opuestos y dejamos el cable del núcleo expuesto.'],
      ['second', 'Red ordenó que uno cubriera la compuerta y el otro el reactor. Los dos elegimos el mismo blanco.'],
      ['first', 'No pienso repetir una orden mal ejecutada.'],
      ['second', 'Entonces elegí un lado y no cambies cuando empiece el combate.'],
    ),
    freezeExchange(
      ['first', 'Tu primera estocada apunta al centro. La mía va a buscar el costado que dejás al recuperar la hoja.'],
      ['second', 'Y tu ataque especial tarda lo suficiente para que pueda entrar antes de que lo termines.'],
      ['first', 'Voy a cambiar la distancia antes de cargar.'],
      ['second', 'Yo voy a guardar la espada para ese momento.'],
    ),
  ],
    freezeExchange(
      ['winner', 'Esperé a que terminaras la estocada y cerré el espacio con el segundo corte.'],
      ['loser', 'Me quedé midiendo la primera hoja y no vi que habías cambiado el punto de entrada.'],
      ['winner', 'La próxima voy a variar también la salida.'],
    ),
    freezeExchange(
      ['first', 'Las dos hojas llegaron al centro al mismo tiempo.'],
      ['second', 'Y ninguno pudo convertir ese cruce en una ventaja.'],
    ),
  ),
});

const STAGE_DIALOGUE = Object.freeze({
  'combat-bridge': Object.freeze([
    freezeExchange(
      ['first', 'Los seis tramos están marcados del 01 al 06. No te quedes peleando junto a la baranda del último.'],
      ['second', 'El centro del puente es más angosto de lo que parece. Si retrocedés, no tenés otro carril para corregir.'],
      ['first', 'Entonces voy a llevarte hacia el tramo 01 y cortarte la salida.'],
    ),
    freezeExchange(
      ['first', 'Las placas del puente cambian de color cada dos tramos. El reflejo del metal te hace perder la referencia.'],
      ['second', 'No necesito mirar el reflejo. Voy a seguir tus pies y medir cuándo cambiás de placa.'],
      ['first', 'Probá hacerlo cuando la estructura empiece a vibrar.'],
    ),
  ]),
  'combat-destroyed-city': Object.freeze([
    freezeExchange(
      ['first', 'La escalinata central sigue en pie, pero el acceso está cubierto de cascotes. No retrocedas a ciegas.'],
      ['second', 'El arco de entrada está abierto. Si me empujás contra los escombros, voy a usar el desnivel para salir.'],
      ['first', 'No voy a dejar que uses la escalera como una segunda ruta.'],
    ),
    freezeExchange(
      ['first', 'Las ventanas del edificio están rotas y el patio quedó lleno de piedra suelta.'],
      ['second', 'Entonces no voy a llevar el combate hasta el borde del patio. El centro está despejado y alcanza para dos.'],
      ['first', 'El centro también es donde cae todo lo que se desprende de la fachada.'],
    ),
  ]),
  'combat-highway': Object.freeze([
    freezeExchange(
      ['first', 'Los carteles y las fachadas dejan una línea recta hasta el fondo. No confundas la perspectiva con la distancia real.'],
      ['second', 'Voy a medir por las marcas del pavimento. Si cruzás de carril, voy a verlo antes del dash.'],
      ['first', 'No hay tráfico que te obligue a frenar esta vez.'],
    ),
    freezeExchange(
      ['first', 'La avenida está vacía, pero el borde de la vereda corta el espacio de movimiento.'],
      ['second', 'No necesito ir por la vereda. Voy a usar el centro y dejar que seas vos quien se acerque.'],
      ['first', 'El próximo cartel queda justo detrás de tu punto de entrada. No vas a tener dónde ocultarte.'],
    ),
  ]),
  'combat-lava-crater': Object.freeze([
    freezeExchange(
      ['first', 'El borde de roca termina donde empieza la lava. Un retroceso largo te deja sin suelo.'],
      ['second', 'No voy a retroceder en línea recta. Voy a mantenerte entre la orilla caliente y el centro.'],
      ['first', 'El calor no espera a que termines de cargar el golpe.'],
    ),
    freezeExchange(
      ['first', 'La luna roja ilumina la superficie, pero el resplandor del magma oculta el borde de las placas.'],
      ['second', 'Voy a mirar el terreno oscuro, no el brillo. Ahí se ve dónde termina la piedra firme.'],
      ['first', 'Entonces no pierdas de vista el suelo cuando empiece a temblar.'],
    ),
  ]),
  'combat-lost-city': Object.freeze([
    freezeExchange(
      ['first', 'Los edificios se cortan a mitad de pared y el árbol del fondo está seco. Acá no queda una ruta entera para escapar.'],
      ['second', 'La calle entre las ruinas sigue abierta. Voy a usar ese corredor antes de que cierres el paso.'],
      ['first', 'No confundas una salida visible con una salida segura.'],
    ),
    freezeExchange(
      ['first', 'El empedrado termina bajo los restos de la fachada. Si te empujo hasta ahí, vas a perder apoyo.'],
      ['second', 'Y vos vas a tener que cruzar el mismo terreno para alcanzarme. No hay un lado limpio.'],
      ['first', 'Entonces voy a obligarte a elegir qué muro querés dejar a tu espalda.'],
    ),
  ]),
  'combat-lost-town': Object.freeze([
    freezeExchange(
      ['first', 'La calle conserva las persianas y los carteles de los negocios, pero no hay nadie detrás de las ventanas.'],
      ['second', 'La fila de fachadas deja un corredor largo. No voy a permitir que me encierres contra las puertas.'],
      ['first', 'El espacio entre dos locales es más estrecho de lo que parece.'],
    ),
    freezeExchange(
      ['first', 'Las luces de los comercios siguen encendidas en algunos tramos. El reflejo del vidrio puede tapar tu movimiento.'],
      ['second', 'Entonces voy a mirar tu sombra sobre el pavimento, no el escaparate.'],
      ['first', 'No vas a poder esconder el segundo paso detrás de un cartel.'],
    ),
  ]),
  'combat-town-exit': Object.freeze([
    freezeExchange(
      ['first', 'La cafetería queda a un lado y el árbol marca el final de la calle. Después de ese punto ya no hay fachadas que corten el viento.'],
      ['second', 'No voy a retroceder hasta el árbol. Voy a mantenerte en la parte ancha frente a los locales.'],
      ['first', 'La salida del pueblo no te da una salida del combate.'],
    ),
    freezeExchange(
      ['first', 'El camino cambia de la calle comercial a la avenida abierta. La transición deja un tramo sin cobertura.'],
      ['second', 'Lo vi. Voy a cruzarlo de una vez, antes de que puedas cerrar el paso desde el otro lado.'],
      ['first', 'Entonces no mires la cafetería cuando empiece a avanzar.'],
    ),
  ]),
  caves: Object.freeze([
    freezeExchange(
      ['first', 'Hay hielo sobre el piso y estalactitas bajas en la entrada. Un salto largo te puede dejar debajo de una punta de roca.'],
      ['second', 'Voy a controlar la altura antes de moverme. No pienso usar la misma trayectoria dos veces.'],
      ['first', 'El techo es más bajo de lo que parece desde el centro.'],
    ),
    freezeExchange(
      ['first', 'La corriente de agua cruza el suelo congelado y deja una franja oscura entre las piedras.'],
      ['second', 'Esa franja tiene menos hielo. Voy a usarla para frenar sin deslizarme hasta la pared.'],
      ['first', 'Entonces voy a llevarte hacia la zona donde el agua vuelve a congelarse.'],
    ),
  ]),
  'practice-zone': Object.freeze([
    freezeExchange(
      ['first', 'La cuadrícula del suelo sirve para medir la distancia de cada paso. Quiero que repitas el combo sin salir de esos cuatro cuadros.'],
      ['second', 'Si me obligás a quedarme en la cuadrícula, no voy a poder probar el dash ni el teletransporte.'],
      ['first', 'Primero controlá el alcance. Después probamos la distancia larga.'],
    ),
    freezeExchange(
      ['first', 'El borde azul marca el límite del área de práctica. No uses el fondo como referencia para calcular el suelo.'],
      ['second', 'Voy a tomar las líneas amarillas como punto de apoyo y medir el salto desde ahí.'],
      ['first', 'Bien. Esta vez quiero ver el aterrizaje, no solo la salida.'],
    ),
  ]),
  sunrise: Object.freeze([
    freezeExchange(
      ['first', 'No hay suelo bajo nosotros: solo el horizonte naranja y el sol bajo. La sombra no te va a indicar dónde aterrizar.'],
      ['second', 'Entonces voy a medir la altura por la distancia entre nosotros, no por el fondo.'],
      ['first', 'No te distraigas mirando cómo cambia la luz.'],
    ),
    freezeExchange(
      ['first', 'El sol está justo detrás de tu silueta. Si cambiás de altura, voy a perder el contorno por un instante.'],
      ['second', 'Ese instante alcanza para teletransportarme a tu espalda.'],
      ['first', 'No si dejo de seguir la silueta y escucho el movimiento.'],
    ),
  ]),
});

function chooseVariant(variants, random) {
  const value = Number(random());
  const safeValue = Number.isFinite(value) ? Math.max(0, Math.min(0.999999, value)) : 0;
  return variants[Math.floor(safeValue * variants.length)];
}

function resolveSpeakers(lines, firstSide, winnerIndex = null) {
  const secondSide = firstSide === 'left' ? 'right' : 'left';
  const winnerSide = winnerIndex === 0 ? 'left' : 'right';
  const loserSide = winnerIndex === 0 ? 'right' : 'left';
  return Object.freeze(lines.map((line) => {
    let speaker = line.speaker;
    if (speaker === 'first') speaker = firstSide;
    else if (speaker === 'second') speaker = secondSide;
    else if (speaker === 'winner') speaker = winnerSide;
    else if (speaker === 'loser') speaker = loserSide;
    return Object.freeze({ speaker, text: line.text });
  }));
}

const MATCHUP_CHARACTER_IDS = new Set(['orange', 'pink', 'red', 'violet', 'white']);

function getMatchup(leftSelection, rightSelection) {
  const leftId = leftSelection?.id;
  const rightId = rightSelection?.id;
  if (!MATCHUP_CHARACTER_IDS.has(leftId) || !MATCHUP_CHARACTER_IDS.has(rightId)) {
    throw new RangeError('No hay diálogos escritos para esta combinación de Axem.');
  }
  const key = leftId + '|' + rightId;
  const data = MATCHUPS[key];
  if (!data) throw new Error('Falta el guion específico para el enfrentamiento ' + key + '.');
  return { data, firstSide: 'left' };
}

export const RANGER_DIALOGUE_PRESENTATION = Object.freeze({
  orange: Object.freeze({ name: 'AXEM ORANGE', color: '#ffc17e' }),
  violet: Object.freeze({ name: 'AXEM VIOLET', color: '#d9a9ff' }),
  red: Object.freeze({ name: 'AXEM RED', color: '#ff8585' }),
  pink: Object.freeze({ name: 'AXEM PINK', color: '#ff9fc8' }),
  white: Object.freeze({ name: 'AXEM WHITE', color: '#e8f0ff' }),
});

export function getDialogueSpeakerPresentation(selection, side, opponentSelection) {
  const presentation = RANGER_DIALOGUE_PRESENTATION[selection?.id];
  if (!presentation || (side !== 'left' && side !== 'right')) {
    throw new RangeError('No se puede presentar al interlocutor de este diálogo.');
  }
  const mirror = selection.id === opponentSelection?.id;
  return Object.freeze({
    name: mirror ? presentation.name + (side === 'left' ? ' · IZQ.' : ' · DER.') : presentation.name,
    color: presentation.color,
  });
}

export function getPreFightDialogue(leftSelection, rightSelection, stageId, random = Math.random) {
  const { data, firstSide } = getMatchup(leftSelection, rightSelection);
  const introduction = chooseVariant(data.introductions, random);
  const stageVariants = STAGE_DIALOGUE[stageId];
  if (!stageVariants) {
    throw new RangeError('Falta una conversación escrita para el escenario "' + stageId + '".');
  }
  const stageConversation = chooseVariant(stageVariants, random);
  return Object.freeze([
    ...resolveSpeakers(stageConversation, firstSide),
    ...resolveSpeakers(introduction, firstSide),
  ]);
}

export function getResultDialogue(leftSelection, rightSelection, winnerIndex, random = Math.random) {
  if (winnerIndex !== null && winnerIndex !== 0 && winnerIndex !== 1) {
    throw new RangeError('winnerIndex debe ser 0, 1 o null para un empate.');
  }
  const { data, firstSide } = getMatchup(leftSelection, rightSelection);
  const resultVariants = winnerIndex === null ? data.results.draw : data.results.win;
  const result = chooseVariant(resultVariants, random);
  return resolveSpeakers(result, firstSide, winnerIndex);
}

export function getAuthoredMatchupCount() {
  return Object.keys(MATCHUPS).length;
}

export function getAuthoredStageDialogueCount() {
  return Object.keys(STAGE_DIALOGUE).length;
}
