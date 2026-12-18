const freezeExchange = (...turns) => Object.freeze(
  turns.map(([speaker, text]) => Object.freeze({ speaker, text })),
);

const freezeMatchup = (variants, win, draw) => Object.freeze({
  introductions: Object.freeze(variants),
  results: Object.freeze({
    win: Object.freeze(win),
    draw: Object.freeze(draw),
  }),
});

// Las claves usan el orden alfabético de los cinco Axem. "first" y "second"
// representan a los dos lados del enfrentamiento, no a personajes concretos.
const MATCHUPS = Object.freeze({
  'orange|orange': freezeMatchup([
    freezeExchange(
      ['first', '¿Otra vez vos? Pensé que hoy me iba a tocar alguien impredecible.'],
      ['second', 'Soy impredecible. Vos sos el que repite los mismos amagues.'],
      ['first', 'Los repito porque seguís cayendo.'],
      ['second', 'Entonces hoy voy a dejar de perseguirte y esperar a que te acerques.'],
    ),
    freezeExchange(
      ['first', 'Decime algo: ¿también vas a improvisar mi estrategia?'],
      ['second', 'No. Ya la conozco. Vas a sonreír, hacerte el distraído y cambiar de plan a mitad del golpe.'],
      ['first', 'Qué feo que alguien te conozca tanto.'],
      ['second', 'Peor sería que todavía te sorprendiera.'],
    ),
    freezeExchange(
      ['first', 'Podríamos resolver esto sin romper nada.'],
      ['second', 'Lo decís cada vez que estás por empezar.'],
      ['first', 'Esta vez lo digo en serio.'],
      ['second', 'Y yo esta vez voy a mirar tus manos, no tu sonrisa.'],
    ),
  ],
    [freezeExchange(
      ['winner', 'No gané por ser distinto. Gané porque dejé de anticipar mis propios movimientos.'],
      ['loser', 'Eso fue lo peor: por un momento pensé que estabas leyendo mi cabeza.'],
      ['winner', 'No hizo falta. Te conozco.'],
    )],
    [freezeExchange(
      ['first', 'Ni vos pudiste sacarme ventaja.'],
      ['second', 'Y vos tampoco. La próxima no voy a regalarte el primer movimiento.'],
    )],
  ),

  'orange|pink': freezeMatchup([
    freezeExchange(
      ['first', 'Esa sonrisa suele significar que ya encontraste algo que no estoy viendo.'],
      ['second', 'Y esa tranquilidad tuya suele significar que sí lo viste, pero querés que me confíe.'],
      ['first', 'Mirá qué bien. Nos ahorramos la parte de fingir sorpresa.'],
      ['second', 'No te emociones. Todavía pienso hacerte caer en una trampa.'],
    ),
    freezeExchange(
      ['first', '¿Siempre hablás justo antes de que empiece el problema?'],
      ['second', 'No. A veces hablo mientras el problema ya está pasando.'],
      ['first', 'Entonces voy a tener que prestar atención a dos cosas a la vez.'],
      ['second', 'Por fin una decisión inteligente.'],
    ),
    freezeExchange(
      ['first', 'Te vi cambiar de postura cuando miraste el borde del escenario.'],
      ['second', 'Y yo te vi fingir que no lo habías notado.'],
      ['first', 'No quería arruinarte el descubrimiento.'],
      ['second', 'Guardate la cortesía para después. Ahora quiero ver si reaccionás igual de rápido.'],
    ),
  ],
    [freezeExchange(
      ['winner', 'Tu último cambio de ritmo llegó tarde. Esta vez lo vi venir.'],
      ['loser', 'Lo sé. Me apuré porque pensé que ibas a dudar.'],
      ['winner', 'La próxima no voy a regalarte esa pausa.'],
    )],
    [freezeExchange(
      ['first', 'No salió como esperábamos.'],
      ['second', 'Pero al menos ninguno puede decir que el otro jugó a medias.'],
    )],
  ),

  'orange|red': freezeMatchup([
    freezeExchange(
      ['first', '¿Vas a dar una orden o vas a pelear?'],
      ['second', 'La orden es simple: no te muevas de donde pueda verte.'],
      ['first', 'Eso suena más a deseo que a estrategia.'],
      ['second', 'Probá comprobarlo.'],
    ),
    freezeExchange(
      ['first', 'Tenés la costumbre de anunciar cada movimiento.'],
      ['second', 'No necesito ocultar lo que voy a hacer.'],
      ['first', 'No. Pero sí necesitás que el rival crea que puede detenerlo.'],
      ['second', 'Hablás demasiado para alguien que todavía está de pie frente a mí.'],
    ),
    freezeExchange(
      ['first', 'No voy a seguir tu ritmo solo porque lo marques.'],
      ['second', 'No te pedí que lo siguieras. Te estoy diciendo que no vas a imponer el tuyo.'],
      ['first', 'Entonces dejemos que el combate decida quién se adapta.'],
      ['second', 'Eso es lo único que vine a hacer.'],
    ),
  ],
    [freezeExchange(
      ['winner', 'La iniciativa cambia de manos cuando alguien deja de imponer su ritmo. Hoy lo entendiste tarde.'],
      ['loser', 'No confundas una victoria con tener el control de todo.'],
      ['winner', 'No lo hago. Por eso sigo mirando tus manos.'],
    )],
    [freezeExchange(
      ['first', 'No pudiste imponer tu ritmo.'],
      ['second', 'Y vos no pudiste romperlo. Queda pendiente.'],
    )],
  ),

  'orange|violet': freezeMatchup([
    freezeExchange(
      ['first', '¿Vas a corregirme cada movimiento o vas a dejarme pelear?'],
      ['second', 'Cuando dejes de regalar el costado, voy a tener menos que corregir.'],
      ['first', 'Podrías probar con un consejo que no suene a reto.'],
      ['second', 'Podrías probar con escuchar el primero.'],
    ),
    freezeExchange(
      ['first', 'Vos calculás demasiado. A veces hay que moverse antes de tener todas las respuestas.'],
      ['second', 'Y vos te movés antes de hacerte la pregunta correcta.'],
      ['first', 'Por eso funcionamos cuando no intentamos hacer lo mismo.'],
      ['second', 'No te confundas. Hoy no voy a cubrir tus errores.'],
    ),
    freezeExchange(
      ['first', '¿Notaste que los dos miramos primero el suelo y después al rival?'],
      ['second', 'Sí. Vos para buscar una salida; yo para medir dónde no conviene pisar.'],
      ['first', 'Dos formas de llegar al mismo lugar.'],
      ['second', 'No necesariamente al mismo resultado.'],
    ),
  ],
    [freezeExchange(
      ['winner', 'Tu decisión fue buena. La mía llegó antes.'],
      ['loser', 'No me ganaste por velocidad. Elegiste mejor cuándo dejar de pensar.'],
      ['winner', 'La próxima voy a tener que elegir todavía mejor.'],
    )],
    [freezeExchange(
      ['first', 'Nos conocemos demasiado para sorprendernos.'],
      ['second', 'Entonces la próxima tendremos que cambiar lo que creemos saber.'],
    )],
  ),

  'orange|white': freezeMatchup([
    freezeExchange(
      ['first', 'No dijiste una palabra desde que entramos.'],
      ['second', 'Estaba escuchando.'],
      ['first', '¿Y qué escuchaste?'],
      ['second', 'Que hablás cuando estás tratando de ganar tiempo.'],
    ),
    freezeExchange(
      ['first', 'No hace falta medir cada paso.'],
      ['second', 'No. Solo los que pueden costarte el equilibrio.'],
      ['first', 'Bueno, avisame cuando termine tu cuenta.'],
      ['second', 'Ya terminó. Te toca moverte.'],
    ),
    freezeExchange(
      ['first', '¿Te molesta que improvise?'],
      ['second', 'Me molesta tener que adivinar si eso fue intencional.'],
      ['first', 'Si te lo explico, deja de ser improvisación.'],
      ['second', 'Entonces voy a observar en vez de preguntar.'],
    ),
  ],
    [freezeExchange(
      ['winner', 'Leíste bien el comienzo. No ajustaste a tiempo cuando cambié el ritmo.'],
      ['loser', 'Vi el cambio. Elegí la respuesta equivocada.'],
      ['winner', 'Eso también forma parte de aprender al rival.'],
    )],
    [freezeExchange(
      ['first', 'No encontré el momento para adelantarte.'],
      ['second', 'Y yo no encontré una forma segura de cerrarlo.'],
    )],
  ),

  'pink|pink': freezeMatchup([
    freezeExchange(
      ['first', 'Qué raro. Por una vez no necesito explicarte por qué estoy sonriendo.'],
      ['second', 'Yo sí necesito explicarte por qué no me impresiona.'],
      ['first', 'Te impresiona más de lo que querés admitir.'],
      ['second', 'Concentrate. No pienso perder por mirarte la cara.'],
    ),
    freezeExchange(
      ['first', '¿Vas a intentar adivinar mi siguiente movimiento?'],
      ['second', 'No. Voy a hacer que elijas entre dos malos.'],
      ['first', 'Eso sí suena a mí.'],
      ['second', 'No te atribuyas mis ideas. Ya tengo bastante con enfrentarme a otro Pink.'],
    ),
    freezeExchange(
      ['first', 'Podríamos cooperar. Sería una escena preciosa.'],
      ['second', 'Duraría hasta que una quisiera quedarse con el último golpe.'],
      ['first', 'Yo jamás haría algo tan obvio.'],
      ['second', 'Lo acabás de decir mientras mirabas mi posición.'],
    ),
  ],
    [freezeExchange(
      ['winner', 'Tuviste una buena lectura. Te faltó decidirte.'],
      ['loser', 'Y a vos te sobró confianza justo cuando dejé de seguirte el juego.'],
      ['winner', 'Por eso no voy a subestimarte la próxima vez.'],
    )],
    [freezeExchange(
      ['first', 'No pienso felicitarte por sobrevivir a tu propio reflejo.'],
      ['second', 'No hace falta. La próxima vez hablamos después del último golpe.'],
    )],
  ),

  'pink|red': freezeMatchup([
    freezeExchange(
      ['first', '¿Vas a hablarme como a una subordinada también?'],
      ['second', 'Voy a hablarte como a alguien que no sigue instrucciones.'],
      ['first', 'Entonces, por fin, estamos hablando con honestidad.'],
      ['second', 'La honestidad no te va a proteger cuando empiece.'],
    ),
    freezeExchange(
      ['first', 'Tenés un plan para todo, ¿no?'],
      ['second', 'Un plan evita que el equipo dependa de la suerte.'],
      ['first', 'Qué curioso. Cuando el plan falla, siempre es culpa del equipo.'],
      ['second', 'Cuando el equipo deja de discutir y ejecuta, el plan funciona.'],
    ),
    freezeExchange(
      ['first', 'No confundas que te escuche con que esté de acuerdo.'],
      ['second', 'No necesito tu acuerdo. Necesito que entiendas el riesgo.'],
      ['first', 'Lo entiendo. Lo que no acepto es que decidas por mí.'],
      ['second', 'Entonces defendé tu decisión.'],
    ),
  ],
    [freezeExchange(
      ['winner', 'Tu fuerza no resolvió lo que tu impaciencia abrió.'],
      ['loser', 'Y tu lectura no habría servido si yo no hubiera dudado.'],
      ['winner', 'Por eso no voy a contar con que dudes otra vez.'],
    )],
    [freezeExchange(
      ['first', 'No hubo una orden capaz de decidir esto.'],
      ['second', 'Ni una provocación. La próxima tendremos que hacerlo mejor.'],
    )],
  ),

  'pink|violet': freezeMatchup([
    freezeExchange(
      ['first', 'Tenés esa cara de quien ya decidió que todo lo demás es ruido.'],
      ['second', 'Y vos tenés la costumbre de llenar el silencio para distraer.'],
      ['first', 'A veces funciona.'],
      ['second', 'Conmigo vas a necesitar algo más que palabras.'],
    ),
    freezeExchange(
      ['first', '¿Qué te molesta más: que cambie de plan o que no te avise?'],
      ['second', 'Que esperes que cualquiera de las dos cosas me desconcentre.'],
      ['first', 'No te desconcentra. Te obliga a admitir que no controlás todo.'],
      ['second', 'Eso no es lo mismo que perder el control.'],
    ),
    freezeExchange(
      ['first', 'Te vi mirar mi posición antes de mirarme a mí.'],
      ['second', 'La posición no miente. Las sonrisas, a veces sí.'],
      ['first', 'No todas.'],
      ['second', 'La tuya todavía no me convenció.'],
    ),
  ],
    [freezeExchange(
      ['winner', 'Tu mejor recurso fue cambiar de intención. El problema fue hacerlo demasiado tarde.'],
      ['loser', 'Y vos apostaste a que iba a repetir el truco. Esta vez te salió bien.'],
      ['winner', 'No voy a contar con la misma suerte dos veces.'],
    )],
    [freezeExchange(
      ['first', 'Ninguna consiguió que la otra perdiera la calma.'],
      ['second', 'No confundas calma con falta de intención.'],
    )],
  ),

  'pink|white': freezeMatchup([
    freezeExchange(
      ['first', 'Me intriga cuánto tardás en contestar cuando alguien te provoca.'],
      ['second', 'Depende de cuánto valga la respuesta.'],
      ['first', '¿Y esta?'],
      ['second', 'Todavía no lo decidí.'],
    ),
    freezeExchange(
      ['first', 'No sé si tu silencio es confianza o una forma elegante de evitarme.'],
      ['second', 'Es una forma de escuchar sin interrumpir.'],
      ['first', 'Qué desperdicio. Yo había preparado una interrupción excelente.'],
      ['second', 'Guardala. Quizás te haga falta cuando empieces a cansarte.'],
    ),
    freezeExchange(
      ['first', '¿Nunca te divertís?'],
      ['second', 'Sí. No siempre lo anuncio.'],
      ['first', 'Voy a tomar eso como un desafío.'],
      ['second', 'Tomalo como quieras. Yo voy a mirar tus pies.'],
    ),
  ],
    [freezeExchange(
      ['winner', 'Tu silencio me hizo esperar. Tu último movimiento me confirmó la lectura.'],
      ['loser', 'Y tu charla me hizo mirar donde querías. Bien jugado.'],
      ['winner', 'No siempre voy a tener que hablar para distraerte.'],
    )],
    [freezeExchange(
      ['first', 'No pude hacerte reaccionar.'],
      ['second', 'Y yo no pude hacerte dejar de buscar una reacción.'],
    )],
  ),

  'red|red': freezeMatchup([
    freezeExchange(
      ['first', 'No voy a ceder el mando solo porque tengas mi mismo uniforme.'],
      ['second', 'No te pedí el mando. Te estoy dando la oportunidad de demostrar que lo merecés.'],
      ['first', 'No necesito tu permiso.'],
      ['second', 'Entonces dejá de esperar que te lo dé.'],
    ),
    freezeExchange(
      ['first', 'Conozco esa postura. La usás cuando querés intimidar antes de medir al rival.'],
      ['second', 'Y vos la usás cuando pretendés que nadie note que estás midiendo el terreno.'],
      ['first', 'Al menos uno de los dos está pensando.'],
      ['second', 'Eso todavía está por verse.'],
    ),
    freezeExchange(
      ['first', 'No voy a obedecer una versión de mí mismo.'],
      ['second', 'Perfecto. Tampoco pienso obedecerte.'],
      ['first', 'Entonces no hay nada que discutir.'],
      ['second', 'Por una vez, estamos de acuerdo.'],
    ),
  ],
    [freezeExchange(
      ['winner', 'La autoridad no se reclama. Se sostiene cuando el otro deja de retroceder.'],
      ['loser', 'No ganaste el derecho a dar órdenes. Ganaste este combate. No los confundas.'],
      ['winner', 'No pienso hacerlo.'],
    )],
    [freezeExchange(
      ['first', 'Ninguno consiguió imponerse.'],
      ['second', 'La próxima no voy a esperar a que marques el comienzo.'],
    )],
  ),

  'red|violet': freezeMatchup([
    freezeExchange(
      ['first', 'No vas a decidir el ritmo de este combate.'],
      ['second', 'No necesito decidirlo. Solo necesito reconocer cuándo te equivocás.'],
      ['first', 'Vas a tener que reaccionar rápido.'],
      ['second', 'Ya estoy reaccionando. Vos todavía estás anunciándolo.'],
    ),
    freezeExchange(
      ['first', 'Tu disciplina no te vuelve invulnerable.'],
      ['second', 'Y tu determinación no vuelve correcto cada movimiento.'],
      ['first', 'No vine a buscar aprobación.'],
      ['second', 'Bien. Yo no vine a darla.'],
    ),
    freezeExchange(
      ['first', 'Vas a intentar mantener la distancia.'],
      ['second', 'Y vos vas a intentar cerrarla antes de leerla.'],
      ['first', 'Parece que los dos sabemos qué esperar.'],
      ['second', 'Saberlo no significa poder evitarlo.'],
    ),
  ],
    [freezeExchange(
      ['winner', 'Tu presión fue constante. Lo que te faltó fue cambiar de dirección.'],
      ['loser', 'Tu paciencia encontró el hueco. No voy a dejarte encontrarlo dos veces.'],
      ['winner', 'No contaría con que el hueco siga ahí.'],
    )],
    [freezeExchange(
      ['first', 'No alcanzó con sostener la presión.'],
      ['second', 'Ni con esperar el error. Quedó claro.'],
    )],
  ),

  'red|white': freezeMatchup([
    freezeExchange(
      ['first', 'Quiero una respuesta clara: ¿vas a seguir mis órdenes?'],
      ['second', 'No. Voy a seguir lo que funcione.'],
      ['first', 'Eso puede costarte caro.'],
      ['second', 'Más caro es obedecer una decisión equivocada.'],
    ),
    freezeExchange(
      ['first', 'No confundas precisión con pasividad.'],
      ['second', 'No confundas volumen con autoridad.'],
      ['first', 'Vas a comprobar cuánto peso tiene una orden.'],
      ['second', 'Y vos cuánto tarda una orden en volverse un error.'],
    ),
    freezeExchange(
      ['first', 'Ya calculaste dónde voy a atacar.'],
      ['second', 'Tengo una hipótesis.'],
      ['first', '¿Y si cambio el golpe?'],
      ['second', 'Entonces voy a corregir la respuesta.'],
    ),
  ],
    [freezeExchange(
      ['winner', 'Tu fuerza encontró resistencia. No cambiaste la respuesta a tiempo.'],
      ['loser', 'Tu precisión no fue casualidad. La próxima voy a obligarte a improvisar.'],
      ['winner', 'Entonces voy a tener que estar preparado para eso.'],
    )],
    [freezeExchange(
      ['first', 'No hubo una decisión que pudiera imponerse.'],
      ['second', 'Solo dos lecturas distintas del mismo combate.'],
    )],
  ),

  'violet|violet': freezeMatchup([
    freezeExchange(
      ['first', '¿Vas a seguir buscando el error o vas a crear uno?'],
      ['second', 'Un error provocado sigue siendo un error.'],
      ['first', 'Entonces te voy a obligar a elegir.'],
      ['second', 'Y yo voy a asegurarme de que elijas bajo presión.'],
    ),
    freezeExchange(
      ['first', 'Te conozco: vas a esperar medio segundo más de lo necesario.'],
      ['second', 'Y vos vas a atacar medio segundo antes.'],
      ['first', 'Podríamos dejar de anticiparnos.'],
      ['second', 'Después de vos.'],
    ),
    freezeExchange(
      ['first', 'No voy a concederte el centro.'],
      ['second', 'No lo necesito. El centro no sirve si no podés sostenerlo.'],
      ['first', 'Eso quería escuchar.'],
      ['second', 'No lo dije para complacerte.'],
    ),
  ],
    [freezeExchange(
      ['winner', 'Tu defensa aguantó. Tu siguiente decisión no.'],
      ['loser', 'Vi el espacio y dudé. No voy a repetirlo.'],
      ['winner', 'Espero que no. Sería una pelea demasiado fácil.'],
    )],
    [freezeExchange(
      ['first', 'No encontré una abertura.'],
      ['second', 'Porque yo tampoco podía permitirme dejar una.'],
    )],
  ),

  'violet|white': freezeMatchup([
    freezeExchange(
      ['first', '¿Ya terminaste de analizarme?'],
      ['second', 'No. Pero ya tengo suficiente para empezar.'],
      ['first', 'Qué alivio. Pensé que íbamos a quedarnos acá toda la tarde.'],
      ['second', 'No parecés tener tanta prisa por moverte.'],
    ),
    freezeExchange(
      ['first', 'Los dos sabemos que el primer movimiento no decide nada.'],
      ['second', 'Decide quién tiene que responder primero.'],
      ['first', 'Y quién puede cambiar de idea.'],
      ['second', 'Eso es lo que vamos a comprobar.'],
    ),
    freezeExchange(
      ['first', 'Tu calma puede confundirse con distancia.'],
      ['second', 'Y tu concentración, con rigidez.'],
      ['first', 'Entonces no hagamos suposiciones.'],
      ['second', 'De acuerdo. Mostrame lo que realmente hacés.'],
    ),
  ],
    [freezeExchange(
      ['winner', 'Tu lectura fue correcta. La mía tuvo una segunda opción.'],
      ['loser', 'Y la usaste justo cuando dejé de cubrirla. Buena decisión.'],
      ['winner', 'No fue la última que tuve que tomar.'],
    )],
    [freezeExchange(
      ['first', 'No hubo un error claro que aprovechar.'],
      ['second', 'Eso no es lo mismo que no haber aprendido nada.'],
    )],
  ),

  'white|white': freezeMatchup([
    freezeExchange(
      ['first', 'No esperaba encontrar tan poca diferencia.'],
      ['second', 'La diferencia está en lo que hacemos con lo que vemos.'],
      ['first', 'Entonces no mires mis manos. Mirá mis pies.'],
      ['second', 'Ya lo hice.'],
    ),
    freezeExchange(
      ['first', 'Podemos pasar un rato midiendo distancias.'],
      ['second', 'O podemos dejar que el primer movimiento nos dé información.'],
      ['first', 'No te gusta esperar.'],
      ['second', 'Me gusta esperar cuando sirve. Ahora no sirve.'],
    ),
    freezeExchange(
      ['first', 'Si copiás mi postura, voy a cambiarla.'],
      ['second', 'Si cambiás la postura, voy a mirar el equilibrio.'],
      ['first', 'No te voy a dar una señal clara.'],
      ['second', 'No necesito que lo hagas.'],
    ),
  ],
    [freezeExchange(
      ['winner', 'Tu última corrección llegó después del impacto.'],
      ['loser', 'La vi venir. No encontré una respuesta limpia.'],
      ['winner', 'A veces hay que elegir antes de tener una respuesta limpia.'],
    )],
    [freezeExchange(
      ['first', 'No fue falta de información.'],
      ['second', 'Fue que ambos supimos qué hacer y ninguno quiso arriesgar primero.'],
    )],
  ),
});


// Los cruces invertidos tienen guiones propios: Orange/Pink no reutiliza
// el texto de Pink/Orange, porque cada personaje ocupa un rol distinto.
const REVERSED_MATCHUPS = Object.freeze({
  'pink|orange': freezeMatchup([
    freezeExchange(
      ['first', 'No confundas mi buen humor con que vaya a seguirte el ritmo.'],
      ['second', 'No lo confundo. Estoy tratando de descubrir cuál de tus planes cambia primero.'],
      ['first', 'El que te haga mirar para otro lado.'],
      ['second', 'Entonces voy a mantener los ojos en vos.'],
    ),
    freezeExchange(
      ['first', 'Tenés una respuesta para todo, ¿o solo para cuando te provoco?'],
      ['second', 'Depende. ¿Vas a hacer una pregunta o a distraerme otra vez?'],
      ['first', 'Puedo hacer las dos cosas.'],
      ['second', 'Ya me había dado cuenta.'],
    ),
    freezeExchange(
      ['first', 'Si vas a improvisar, al menos intentá que parezca una decisión.'],
      ['second', 'Y si vas a anticiparte, no anuncies que lo estás haciendo.'],
      ['first', 'Qué exigente.'],
      ['second', 'Qué predecible.'],
    ),
  ], [
    freezeExchange(
      ['winner', 'Tu cambio de ritmo me obligó a corregir. El mío te dejó sin margen.'],
      ['loser', 'Lo vi cuando ya era tarde. No voy a darte esa ventaja otra vez.'],
      ['winner', 'La próxima voy a buscar una distinta.'],
    ),
  ], [
    freezeExchange(
      ['first', 'Ni mi provocación ni tu improvisación alcanzaron.'],
      ['second', 'Entonces la próxima tendremos que dejar de avisarnos lo que pensamos hacer.'],
    ),
  ]),
  'red|orange': freezeMatchup([
    freezeExchange(
      ['first', 'No necesito que me expliques cómo dirigir un combate.'],
      ['second', 'Y yo no necesito que conviertas cada orden en una discusión.'],
      ['first', 'Cuando la orden tiene sentido, la sigo.'],
      ['second', 'Entonces demostralo cuando empiece.'],
    ),
    freezeExchange(
      ['first', 'Tu confianza no reemplaza una formación.'],
      ['second', 'Y una formación no sirve si nadie puede adaptarse cuando cambia el terreno.'],
      ['first', 'La adaptación empieza por escuchar.'],
      ['second', 'Y el liderazgo, por saber cuándo dejar de hablar.'],
    ),
    freezeExchange(
      ['first', 'Esta vez no vas a salirte del plan a mitad de camino.'],
      ['second', 'No prometo eso. Prometo que voy a terminar lo que empiece.'],
      ['first', 'No es lo mismo.'],
      ['second', 'En el combate vamos a descubrirlo.'],
    ),
  ], [
    freezeExchange(
      ['winner', 'Tu iniciativa abrió un hueco. No supiste cerrarlo antes de que lo aprovechara.'],
      ['loser', 'Me concentré en seguir atacando y dejé de mirar el conjunto.'],
      ['winner', 'La próxima no voy a darte tiempo para corregirlo.'],
    ),
  ], [
    freezeExchange(
      ['first', 'No conseguiste que siguiera tu plan.'],
      ['second', 'Y vos no conseguiste que el tuyo sobreviviera al primer cambio.'],
    ),
  ]),
  'violet|orange': freezeMatchup([
    freezeExchange(
      ['first', 'Tu intuición no siempre distingue una oportunidad de una trampa.'],
      ['second', 'Y tu análisis no siempre distingue una trampa de una oportunidad.'],
      ['first', 'Por eso conviene observar antes de actuar.'],
      ['second', 'Por eso conviene actuar antes de que la oportunidad desaparezca.'],
    ),
    freezeExchange(
      ['first', 'Moviste el peso hacia adelante antes de decidir el siguiente paso.'],
      ['second', '¿Y vos ya decidiste qué hacer con ese dato?'],
      ['first', 'Estoy esperando que lo repitas.'],
      ['second', 'Entonces vas a tener que esperar bastante.'],
    ),
    freezeExchange(
      ['first', 'No voy a corregir tus errores durante el combate.'],
      ['second', 'Nunca te pedí que lo hicieras.'],
      ['first', 'Bien. Quiero ver qué hacés cuando no haya una segunda opinión.'],
      ['second', 'Lo mismo que hago siempre: encontrar una salida.'],
    ),
  ], [
    freezeExchange(
      ['winner', 'Tu improvisación cambió el escenario, pero no alcanzó para cambiar el resultado.'],
      ['loser', 'Tu paciencia fue más útil que mi siguiente idea. Lo admito.'],
      ['winner', 'No voy a contar con que vuelvas a cometer el mismo error.'],
    ),
  ], [
    freezeExchange(
      ['first', 'Ninguno logró convencer al otro de cambiar su método.'],
      ['second', 'No hacía falta. Solo necesitábamos comprobar cuál funcionaba hoy.'],
    ),
  ]),
  'white|orange': freezeMatchup([
    freezeExchange(
      ['first', 'Sonreís justo antes de cambiar de dirección.'],
      ['second', 'Y vos mirás mis pies justo antes de dejar de mirar mi cara.'],
      ['first', 'Es una costumbre útil.'],
      ['second', 'La mía también.'],
    ),
    freezeExchange(
      ['first', 'No voy a perseguir cada movimiento que hagas.'],
      ['second', 'No hace falta. Con que sigas el que importa, alcanza.'],
      ['first', 'Todavía no sé cuál va a ser.'],
      ['second', 'Por eso estoy esperando que empieces.'],
    ),
    freezeExchange(
      ['first', '¿Tenés pensado tomarte algo en serio alguna vez?'],
      ['second', 'Sí. Cuando alguien me dé un motivo.'],
      ['first', 'Espero que no estés esperando que te lo dé yo.'],
      ['second', 'Ya lo hiciste al ponerte enfrente.'],
    ),
  ], [
    freezeExchange(
      ['winner', 'Tu último amague fue convincente. El apoyo del pie te delató.'],
      ['loser', 'Me concentré en ocultar el movimiento y olvidé preparar la salida.'],
      ['winner', 'La próxima voy a mirar exactamente lo mismo.'],
    ),
  ], [
    freezeExchange(
      ['first', 'No logré que mostraras una reacción de más.'],
      ['second', 'Y yo no conseguí que dejaras de cambiar de idea.'],
    ),
  ]),
  'red|pink': freezeMatchup([
    freezeExchange(
      ['first', 'No voy a permitir que conviertas esta pelea en uno de tus juegos.'],
      ['second', 'Entonces dejá de responder cada vez que te pincho.'],
      ['first', 'No confundas paciencia con falta de autoridad.'],
      ['second', 'Y vos no confundas autoridad con tener la última palabra.'],
    ),
    freezeExchange(
      ['first', 'Tu talento no te exime de pensar en el equipo.'],
      ['second', 'El equipo también necesita que alguien cuestione un plan cuando deja de funcionar.'],
      ['first', 'Cuestionarlo no significa abandonarlo.'],
      ['second', 'Y seguirlo no significa tener razón.'],
    ),
    freezeExchange(
      ['first', 'Voy a darte una sola oportunidad para concentrarte.'],
      ['second', 'Qué generoso. Yo pensaba darte tres motivos para perder la paciencia.'],
      ['first', 'No necesito paciencia para detenerte.'],
      ['second', 'Entonces no la gastes hablando.'],
    ),
  ], [
    freezeExchange(
      ['winner', 'Tu provocación consiguió distraerme una vez. No volvió a funcionar.'],
      ['loser', 'Y tu disciplina aguantó más de lo que esperaba. Bien.'],
      ['winner', 'No confundas un momento de distracción con una debilidad.'],
    ),
  ], [
    freezeExchange(
      ['first', 'No conseguiste que perdiera el control.'],
      ['second', 'Y vos no conseguiste que dejara de cuestionarte.'],
    ),
  ]),
  'violet|pink': freezeMatchup([
    freezeExchange(
      ['first', '¿Vas a seguir midiendo cada reacción o vas a admitir que te estoy distrayendo?'],
      ['second', 'Puedo hacer las dos cosas sin perder de vista tus movimientos.'],
      ['first', 'Qué aburrido sería que nada te sorprendiera.'],
      ['second', 'No dije que no me sorprendieras. Dije que no voy a demostrarlo.'],
    ),
    freezeExchange(
      ['first', 'Siempre encontrás una manera de convertir una observación en un desafío.'],
      ['second', 'Y vos siempre encontrás una manera de fingir que no te interesa.'],
      ['first', 'Me interesa comprobar si tu confianza resiste un cambio de ritmo.'],
      ['second', 'Probalo.'],
    ),
    freezeExchange(
      ['first', 'No voy a perseguir tus señuelos.'],
      ['second', 'No son señuelos si consigo que mires justo donde quiero.'],
      ['first', 'Entonces voy a dejar de mirar ahí.'],
      ['second', 'Eso quería ver.'],
    ),
  ], [
    freezeExchange(
      ['winner', 'Tu cambio de ritmo funcionó hasta que dejaste de observar mi posición.'],
      ['loser', 'Y tu paciencia funcionó hasta que te obligué a tomar una decisión.'],
      ['winner', 'La tomé. Ese fue el resultado.'],
    ),
  ], [
    freezeExchange(
      ['first', 'No conseguiste que siguiera tus provocaciones.'],
      ['second', 'Y vos no conseguiste que dejara de buscar otra forma.'],
    ),
  ]),
  'white|pink': freezeMatchup([
    freezeExchange(
      ['first', 'Tenés preparado un comentario para cada movimiento, ¿no?'],
      ['second', 'Solo para los que merecen uno.'],
      ['first', 'Entonces voy a intentar no darte motivos.'],
      ['second', 'Eso sería nuevo.'],
    ),
    freezeExchange(
      ['first', 'Tu sonrisa cambia cuando encontrás una abertura.'],
      ['second', 'Y tu mirada cambia cuando te das cuenta de que la encontré.'],
      ['first', 'No voy a regalarte una segunda señal.'],
      ['second', 'No necesito una segunda.'],
    ),
    freezeExchange(
      ['first', '¿Siempre necesitás tener entretenido al rival?'],
      ['second', 'No. A veces alcanza con que se entretenga solo.'],
      ['first', 'No voy a caer en eso.'],
      ['second', 'Ya estás discutiéndolo conmigo.'],
    ),
  ], [
    freezeExchange(
      ['winner', 'Tu provocación me hizo mirar hacia vos. No consiguió que olvidara el resto.'],
      ['loser', 'Y tu silencio me dejó sin saber cuándo ibas a cambiar de ritmo.'],
      ['winner', 'No necesitaba anunciarlo.'],
    ),
  ], [
    freezeExchange(
      ['first', 'No pude hacerte reaccionar antes de tiempo.'],
      ['second', 'Y yo no pude evitar que encontraras algo detrás de cada broma.'],
    ),
  ]),
  'violet|red': freezeMatchup([
    freezeExchange(
      ['first', 'Dar una orden no resuelve el problema que la provocó.'],
      ['second', 'Y analizarlo indefinidamente tampoco. Alguien tiene que actuar.'],
      ['first', 'Actuar sin revisar el riesgo puede empeorarlo.'],
      ['second', 'Revisarlo sin decidir también tiene un costo.'],
    ),
    freezeExchange(
      ['first', 'Tu postura ya muestra qué dirección querés imponer.'],
      ['second', 'Y tu distancia muestra cuánto tiempo pensás darme para hacerlo.'],
      ['first', 'No voy a cederte el ritmo.'],
      ['second', 'No vine a pedirlo.'],
    ),
    freezeExchange(
      ['first', 'No siempre gana quien mantiene la presión.'],
      ['second', 'Tampoco quien espera que el otro cometa un error.'],
      ['first', 'Entonces vamos a comprobar qué método se adapta primero.'],
      ['second', 'Eso sí es una decisión concreta.'],
    ),
  ], [
    freezeExchange(
      ['winner', 'Tu presión fue directa. Cambié el ángulo antes de que pudieras reajustarla.'],
      ['loser', 'Me concentré en avanzar y no vi que habías dejado de retroceder.'],
      ['winner', 'La próxima vas a tener que leer el cambio, no solo la presión.'],
    ),
  ], [
    freezeExchange(
      ['first', 'No alcanzó con imponer el ritmo.'],
      ['second', 'Ni con esperar el momento exacto. Hoy no hubo una respuesta definitiva.'],
    ),
  ]),
  'white|red': freezeMatchup([
    freezeExchange(
      ['first', 'Tu primera decisión ya está tomada. ¿Qué vas a hacer si deja de funcionar?'],
      ['second', 'Voy a corregirla. No necesito que me lo recuerdes.'],
      ['first', 'Entonces no confundas corregir con insistir.'],
      ['second', 'Y vos no confundas observar con tener la iniciativa.'],
    ),
    freezeExchange(
      ['first', 'No voy a interrumpir tu formación. Voy a encontrar el espacio que deja.'],
      ['second', 'Ese espacio no va a seguir ahí cuando llegues.'],
      ['first', 'Eso depende de cuánto tardes en reconocerlo.'],
      ['second', 'No voy a tardar.'],
    ),
    freezeExchange(
      ['first', 'No necesito que levantes la voz para saber que estás decidido.'],
      ['second', 'Y yo no necesito que hables poco para saber que estás calculando.'],
      ['first', 'Entonces podemos empezar sin más explicaciones.'],
      ['second', 'Por fin una propuesta útil.'],
    ),
  ], [
    freezeExchange(
      ['winner', 'Tu avance fue firme. Dejaste de cubrir el espacio cuando intentaste acelerarlo.'],
      ['loser', 'Vi la abertura demasiado tarde para cambiar la formación.'],
      ['winner', 'La próxima voy a buscar el momento en que vuelvas a hacerlo.'],
    ),
  ], [
    freezeExchange(
      ['first', 'No encontré una orden que pudiera anticipar tu respuesta.'],
      ['second', 'Y yo no encontré una forma de aprovechar tu cautela sin arriesgar demasiado.'],
    ),
  ]),
  'white|violet': freezeMatchup([
    freezeExchange(
      ['first', 'Tu cálculo es preciso, pero seguís dejando un margen sin resolver.'],
      ['second', 'Lo dejo porque ninguna medición elimina todas las variables.'],
      ['first', 'Entonces estamos de acuerdo en que hay que decidir con información incompleta.'],
      ['second', 'Sí. La diferencia es cuándo considero que ya tengo suficiente.'],
    ),
    freezeExchange(
      ['first', 'No voy a moverme solo para obligarte a reaccionar.'],
      ['second', 'Bien. Así puedo observar qué hacés cuando nadie te marca el ritmo.'],
      ['first', 'Y yo puedo ver cuánto tardás en elegir.'],
      ['second', 'No confundas una pausa con una duda.'],
    ),
    freezeExchange(
      ['first', 'Los dos vimos el mismo espacio.'],
      ['second', 'Pero vos estás esperando que se abra más.'],
      ['first', 'Y vos estás calculando si vale la pena entrar ahora.'],
      ['second', 'Parece que esta vez tenemos la misma pregunta.'],
    ),
  ], [
    freezeExchange(
      ['winner', 'Tu lectura fue exacta. Cambié la respuesta antes de que pudieras ejecutarla.'],
      ['loser', 'No calculé que fueras a abandonar esa posición tan rápido.'],
      ['winner', 'No podía permitirme que la dieras por segura.'],
    ),
  ], [
    freezeExchange(
      ['first', 'No encontré una variable que no hubieras considerado.'],
      ['second', 'Y yo no encontré una respuesta que justificara arriesgar primero.'],
    ),
  ]),
});

const STAGE_DIALOGUE = Object.freeze({
  'combat-bridge': Object.freeze([
    freezeExchange(
      ['first', 'El puente no deja mucho margen para abrirse.'],
      ['second', 'Entonces no regales el centro. Un paso mal medido se nota enseguida.'],
      ['first', 'No te preocupes por mis pasos. Mirá los tuyos.'],
    ),
    freezeExchange(
      ['first', 'El eco hace que cada movimiento parezca más cerca.'],
      ['second', 'No confundas el ruido con la distancia.'],
      ['first', 'No lo hago. Solo quería ver si vos sí.'],
    ),
  ]),
  'combat-destroyed-city': Object.freeze([
    freezeExchange(
      ['first', 'Estas calles quedaron hechas pedazos.'],
      ['second', 'Y aun así seguimos buscando un lugar donde pararnos.'],
      ['first', 'Elegí uno. No voy a esperarte toda la tarde.'],
    ),
    freezeExchange(
      ['first', 'No sabemos qué quedó firme entre tantos escombros.'],
      ['second', 'Entonces no apoyes todo el peso en el primer sitio que encuentres.'],
      ['first', 'Eso también vale para la pelea.'],
    ),
  ]),
  'combat-highway': Object.freeze([
    freezeExchange(
      ['first', 'Una carretera vacía. No hay tráfico que nos obligue a frenar.'],
      ['second', 'Tampoco hay excusa para perder de vista el camino.'],
      ['first', 'Yo no pienso mirar atrás.'],
    ),
    freezeExchange(
      ['first', 'Las líneas del asfalto hacen que todo parezca más rápido.'],
      ['second', 'La velocidad no sirve si calculás mal la distancia.'],
      ['first', 'Perfecto. Quiero que tengas que calcularlo dos veces.'],
    ),
  ]),
  'combat-lava-crater': Object.freeze([
    freezeExchange(
      ['first', 'No hace falta acercarse a la lava para sentir el calor.'],
      ['second', 'Entonces no te quedes quieto. El calor no va a darte una pausa.'],
      ['first', 'No pensaba pedírsela.'],
    ),
    freezeExchange(
      ['first', 'La roca alrededor del cráter parece firme desde acá.'],
      ['second', 'No tenemos motivos para confiar en lo que no pisamos.'],
      ['first', 'Por una vez, estamos de acuerdo.'],
    ),
  ]),
  'combat-lost-city': Object.freeze([
    freezeExchange(
      ['first', 'Una ciudad perdida y ni una voz alrededor.'],
      ['second', 'No vinimos a buscar compañía.'],
      ['first', 'No. Pero este silencio hace que cada golpe se escuche el doble.'],
    ),
    freezeExchange(
      ['first', '¿Te preguntaste quién caminó por estas calles antes que nosotros?'],
      ['second', 'No. Estoy pensando dónde vas a estar dentro de cinco segundos.'],
      ['first', 'Siempre tan práctico.'],
    ),
  ]),
  'combat-lost-town': Object.freeze([
    freezeExchange(
      ['first', 'Parece que todos se fueron con apuro.'],
      ['second', 'No sabemos qué pasó acá. No inventes una historia para distraerte.'],
      ['first', 'No la invento. Solo noto que ahora tenemos el lugar para nosotros.'],
    ),
    freezeExchange(
      ['first', 'Las fachadas siguen en pie, pero la calle está quieta.'],
      ['second', 'Mejor. Podemos escuchar cada paso.'],
      ['first', 'Entonces escuchá bien el primero.'],
    ),
  ]),
  'combat-town-exit': Object.freeze([
    freezeExchange(
      ['first', 'El camino se abre al salir del pueblo.'],
      ['second', 'No significa que tengas espacio para escapar.'],
      ['first', 'No estaba buscando una salida. Estaba mirando cuánto terreno tenemos.'],
    ),
    freezeExchange(
      ['first', 'Es raro pelear justo donde termina una calle conocida.'],
      ['second', 'El borde del mapa no cambia lo que vinimos a resolver.'],
      ['first', 'No. Pero cambia cómo conviene moverse.'],
    ),
  ]),
  caves: Object.freeze([
    freezeExchange(
      ['first', 'Acá adentro hasta una respiración parece un aviso.'],
      ['second', 'Entonces escuchá la mía. No voy a esconder el primer movimiento.'],
      ['first', 'No necesito que lo escondas.'],
    ),
    freezeExchange(
      ['first', 'El eco devuelve el sonido, pero no la dirección.'],
      ['second', 'Por eso no alcanza con escuchar. Mirá el cuerpo completo.'],
      ['first', 'Eso sí puedo hacerlo.'],
    ),
  ]),
  'practice-zone': Object.freeze([
    freezeExchange(
      ['first', 'Por fin un lugar donde podemos concentrarnos en la pelea.'],
      ['second', 'Un espacio de práctica no vuelve fácil ningún error.'],
      ['first', 'Bien. No vine a que me lo hagan fácil.'],
    ),
    freezeExchange(
      ['first', '¿Empezamos con calma?'],
      ['second', 'La calma sirve antes de empezar. Después hay que tomar decisiones.'],
      ['first', 'Entonces no perdamos más tiempo.'],
    ),
  ]),
  sunrise: Object.freeze([
    freezeExchange(
      ['first', 'La luz pega de frente. Cuesta distinguir los detalles.'],
      ['second', 'No necesitás distinguirlo todo. Solo lo que tenés enfrente.'],
      ['first', 'Eso espero.'],
    ),
    freezeExchange(
      ['first', 'El amanecer hace que las sombras parezcan más largas.'],
      ['second', 'Las sombras no pelean. Nosotros sí.'],
      ['first', 'Qué manera de arruinar una observación.'],
    ),
  ]),
});

function canonicalPair(leftId, rightId) {
  return [leftId, rightId].sort((a, b) => a.localeCompare(b));
}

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

function getMatchup(leftSelection, rightSelection) {
  const leftId = leftSelection?.id;
  const rightId = rightSelection?.id;
  if (!MATCHUP_CHARACTER_IDS.has(leftId) || !MATCHUP_CHARACTER_IDS.has(rightId)) {
    throw new RangeError('No hay diálogos escritos para esta combinación de Axem.');
  }
  const key = leftId + '|' + rightId;
  const data = MATCHUPS[key] ?? REVERSED_MATCHUPS[key];
  if (!data) throw new Error('Falta el guion específico para el enfrentamiento ' + key + '.');
  return { data, firstSide: 'left' };
}

const MATCHUP_CHARACTER_IDS = new Set(['orange', 'pink', 'red', 'violet', 'white']);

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
  return Object.keys(MATCHUPS).length + Object.keys(REVERSED_MATCHUPS).length;
}

export function getAuthoredStageDialogueCount() {
  return Object.keys(STAGE_DIALOGUE).length;
}
