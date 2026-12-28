/* ==================================================================
   CHARLY, GUÍA DEL CAMPUS C.A.E.R.
   ==================================================================
   Cómo se instala: una línea antes de </body> en index.html
       <script src="charly.js"></script>
   (la carpeta charly-poses tiene que quedar al lado de charly.js)
   y otra, igual de corta, en juegos-material.html y juegos-free.html
       <script src="charly-juegos.js"></script>
   No modifica el campus: solo mira qué pantalla está abierta.

   Dónde tocar para personalizar:
     1. CONFIGURACIÓN ... tiempos, tamaños, WhatsApp
     2. LUGARES ......... qué explica en cada pantalla y qué señala
     3. RESPUESTAS ...... lo que contesta el buscador
     4. JUEGOS .......... cómo explica cada juego
     5. FRASES .......... festejos y ánimos
   ================================================================== */
(function(){
'use strict';

/* ------------------------------------------------------------------
   1. CONFIGURACIÓN
   ------------------------------------------------------------------ */
const CONFIG = {
  whatsapp: '',               // número con código de país, solo dígitos. Ej: '5493410000000'
  altoEscritorio: 215,
  altoCelular: 138,
  altoConTeclado: 104,
  margen: 14,
  segundosInactividad: 60,    // sin tocar nada, pregunta si necesitás ayuda
  segundosParaDormirse: 35,   // si nadie lo usa, se queda dormido hasta que haya movimiento
  avisosPorVisita: 2,         // máximo de esas preguntas por visita
  milisegundosPensando: 800,
  milisegundosPorLetra: 14,
  pixelesParaArrastrar: 6,
  /* En medio de los juegos se asoma un ratito, como en Duolingo */
  cadaRespuestas: 4,          // aparece cada tantas respuestas
  rachaParaFestejar: 5,       // y cuando acierta esta cantidad seguida (y otra vez a las 5 siguientes)
  erroresParaAnimar: 3,       // o cuando falla esta cantidad seguida
  segundosEntreApariciones: 12,
  segundosAsomado: 3.2,
  milisegundosDeCierre: 800,  // lo que tarda en convertirse en el círculo
  segundosDeBaile: 10,        // al terminar un juego sin ningún error, baila mientras cae confeti
  cadaAcciones: { oral:4, caso:5, ahorcado:8, cruci:12 },   // juegos donde se hacen varias jugadas antes de saber si está bien
  sinRespuesta: 'No encontré nada sobre eso. Probá con otra palabra o elegí un tema:'
};

/* ------------------------------------------------------------------
   2. LUGARES: una entrada por pantalla del campus
        texto:  lo que dice la primera vez que el alumno llega ahí
        pasos:  recorrido "Mostrame". en = qué señala, texto = qué explica
                (si algo no está en pantalla, ese paso se saltea)
        temas:  respuestas que ofrece ahí (los id de RESPUESTAS)
        gesto:  pose con la que lo cuenta: explica (si no se pone nada), invita, lee, sorpresa, animo…
        breve:  true = se cierra solo, para no molestar
   ------------------------------------------------------------------ */
const LUGARES = {
  ingreso: { breve:true, temas:['contrasena','cuenta','error'],
    texto:'¡Hola! Soy Charly. Si no podés entrar, tocame y te ayudo.', pasos:[] },
  clave: { breve:true, temas:['contrasena'],
    texto:'Poné el email con el que te registraste. El mail puede caer en Spam o Promociones.', pasos:[] },

  inicio: { temas:['progreso','puntitos','modo','introduccion'],
    texto:'Esta es tu pantalla principal: cada tarjeta es una unidad, con tu avance.',
    pasos:[
      { en:'#units-grid .subject-card', texto:'Cada tarjeta es una unidad. El porcentaje es tu avance real. Tocala para ver sus materias.' },
      { en:'#units-grid .subject-card button', texto:'"Introducción" te cuenta de qué se trata la unidad y en qué orden conviene recorrerla.' },
      { en:'#anim-toggle', texto:'Con este interruptor el campus se convierte en una biblioteca. Tu progreso es el mismo en los dos modos.' },
      { en:'#package-topbar-btn', texto:'En "Mi paquete" ves cuántos días te quedan y tu calendario.' },
      { en:'.tab-btn[data-tab="quiz"]', texto:'En "Preguntas" practicás la evaluación de cualquier materia.' },
      { en:'#pomodoro-topbar-btn', texto:'"Tiempo" es un reloj para estudiar por bloques y descansar.' },
      { en:'#sound-topbar-btn', texto:'Y "Sonido" te pone lluvia, melodías o ruido blanco para concentrarte.' }
    ]},
  biblioteca: { gesto:'invita', temas:['biblioteca','juegos','novedades','introduccion'],
    texto:'Bienvenido a la biblioteca: cada estante es una unidad y cada libro, una materia.',
    pasos:[
      { en:'.libro-materia', texto:'Tocá un libro para abrir la materia. El número del lomo es tu avance.' },
      { en:'#anim-toggle', texto:'Si preferís las tarjetas simples, apagá el modo animado acá. No perdés nada.' },
      { en:'#anim-guia', texto:'La pelota dorada abre la guía escrita del campus.' },
      { en:'#est-juegos', texto:'Este estandarte te lleva a la sala de juegos.' },
      { en:'#est-noticias', texto:'Acá aparecen las novedades. Si no hay ninguna, te deja una frase de aliento.' },
      { en:'#package-topbar-btn', texto:'En "Mi paquete" ves cuántos días te quedan y tu calendario.' },
      { en:'#pomodoro-topbar-btn', texto:'"Tiempo" es un reloj para estudiar por bloques y descansar.' },
      { en:'#sound-topbar-btn', texto:'Y "Sonido" te pone lluvia, melodías o ruido blanco para concentrarte.' }
    ]},
  introduccion: { gesto:'lee', breve:true, temas:['introduccion','clases'],
    texto:'Este pergamino te cuenta de qué va la unidad y por dónde empezar. Leelo antes de abrir la primera materia.', pasos:[] },

  unidad: { temas:['progreso','sinacceso','clases'],
    texto:'Estas son las materias de la unidad. Tocá una para ver sus clases, su material y su evaluación.',
    pasos:[
      { en:'#unit-subjects-grid .subject-card', texto:'Abajo del nombre ves cuántas clases, materiales y evaluaciones llevás.' },
      { en:'#tab-unit .back-link', texto:'Por acá volvés a todas las unidades.' }
    ]},
  materia: { temas:['puntitos','clases','material','evaluacion'],
    texto:'Acá está todo lo de la materia: clases, material de estudio y evaluación final.',
    pasos:[
      { en:'#subject-pct', texto:'Este es tu avance en la materia. Suman las clases, el material y la evaluación.' },
      { en:'#subject-video-list .video-item', texto:'Tocá una clase para ver el video. Se cuenta como vista cuando llegás al final.' },
      { en:'#subject-materials-list .video-item .vi-status', texto:'"Ver" abre el PDF o la presentación en otra pestaña.' },
      { en:'#tab-subject .view-dots', texto:'Los tres puntitos son las veces que lo viste. Con los tres prendidos, queda completo.' },
      { en:'#subject-quiz-btn', texto:'Cuando te sientas listo, rendí la evaluación final. Se aprueba con el 60%.' }
    ]},
  tapa: { gesto:'lee', breve:true, temas:['biblioteca','puntitos'],
    texto:'Esta es la tapa de la materia, con tu avance. Tocá "Continuar" y el libro se abre.', pasos:[] },
  sendero: { gesto:'invita', temas:['sendero','puntitos','evaluacion'],
    texto:'Este es tu sendero: seguilo en orden. El cartel "AHORA" te marca dónde estás.',
    pasos:[
      { en:'#ov-sen .s-roca', texto:'Cada insignia es un material. Tocala y te aparece el botón para abrirlo.' },
      { en:'#anim-ov-close', texto:'Con este botón volvés a la biblioteca.' }
    ]},
  video: { breve:true, temas:['clases','puntitos'],
    texto:'Miralo hasta el final: ahí se te prende un puntito.', pasos:[] },

  preguntas: { gesto:'piensa', temas:['evaluacion','nota'],
    texto:'Elegí una materia para practicar. Solo aparecen las que tienen preguntas y están en tu paquete.', pasos:[] },
  pregunta: { breve:true, temas:['evaluacion','nota'],
    texto:'Elegí una opción. Si le errás, te explico por qué. El puntaje se guarda recién al terminar todas.', pasos:[] },
  resultado: { temas:['nota','puntitos'], texto:'', pasos:[] },

  reservas: { temas:['reservas','mentoria'],
    texto:'Acá ves las clases particulares que te agendó tu profesor y las que ya tuviste.', pasos:[] },
  notificaciones: { breve:true, temas:['notificaciones','ritmo'],
    texto:'Acá quedan guardados los avisos de tu profesor y los recordatorios de tu meta.', pasos:[] },
  novedades: { breve:true, temas:['novedades'],
    texto:'Acá están las novedades de C.A.E.R. Se cierra con la ✕ o tocando afuera.', pasos:[] },

  paquete: { temas:['paquete','sinacceso','reservas'],
    texto:'Acá ves cuántos días te quedan, qué materias tenés habilitadas y tu calendario.',
    pasos:[
      { en:'#student-access-panel .expiry-ok, #student-access-panel .expiry-bad', texto:'Estos son los días que te quedan de acceso.' },
      { en:'#student-access-panel .access-grid', texto:'Acá, tus clases particulares y las materias habilitadas.' }
    ]},
  pomodoro: { temas:['pomodoro','sonido'],
    texto:'Este reloj te ayuda a estudiar por bloques: 25 minutos de foco y 5 de descanso.',
    pasos:[
      { en:'#pomodoro-toggle-btn', texto:'Con "Empezar" arranca. Podés cerrar el panel: el reloj sigue en un botón redondo.' },
      { en:'#pomodoro-work-min', texto:'Si 25 minutos te quedan largos o cortos, cambialos acá.' },
      { en:'.chime-preset-btn', texto:'Y acá elegís con qué sonido te avisa.' }
    ]},
  sonido: { temas:['sonido','pomodoro'],
    texto:'Elegí un sonido, tocá "Reproducir" y dejalo de fondo mientras estudiás.',
    pasos:[
      { en:'.sound-preset-btn[data-sound="rain"]', texto:'Hay ruido, lluvia, olas, pájaros y melodías.' },
      { en:'.sound-preset-btn[data-sound="alpha"]', texto:'Las ondas cerebrales funcionan solo con auriculares.' },
      { en:'#sound-volume', texto:'Con esta barra subís o bajás el volumen.' }
    ]},
  ritmo: { temas:['ritmo','sueno'],
    texto:'Este es tu ritmo: cuánto estudiaste hoy, tus metas, tu asistencia y cómo dormiste.', pasos:[] },
  sueno: { gesto:'dormido', breve:true, temas:['sueno'],
    texto:'Es una pregunta por día. Sirve para que veas cómo influye el descanso en tu estudio. Si no querés, "Ahora no".', pasos:[] },
  meta: { gesto:'animo', breve:true, temas:['ritmo'],
    texto:'Elegí una meta que puedas cumplir hoy. Mejor corta y cumplida que larga y a medias.', pasos:[] },

  sala: { gesto:'invita', temas:['juegos','niveles','juegosprogreso'],
    texto:'¡Mi lugar favorito! Son 26 juegos para repasar lo que ya estudiaste.',
    pasos:[
      { en:'[data-juego="material-ruleta"]', texto:'Los primeros usan el material del campus: cada respuesta te dice de qué diapo salió.' },
      { en:'[data-juego="free-atlas"]', texto:'Los "Juegos free" son de repaso general de medicina.' },
      { en:'#tab-juegos .back-link', texto:'Por acá volvés a la biblioteca.' }
    ]},
  juego: { gesto:'invita', breve:true, temas:['niveles','juegosprogreso','juegotrabado'], texto:'', pasos:[] }
};

/* ------------------------------------------------------------------
   3. RESPUESTAS del buscador
        titulo: lo que se lee en el botón
        claves: palabras que podría escribir el alumno (con o sin acentos)
   ------------------------------------------------------------------ */
const RESPUESTAS = [
  { id:'contrasena', titulo:'Olvidé mi contraseña', claves:['contraseña','clave','password','olvide','recuperar','link','mail','correo','entrar','ingresar'],
    texto:'En la pantalla de ingreso tocá "¿Olvidaste tu contraseña?" y escribí tu email. Te llega un link para crear una nueva. Si no lo ves, fijate en Spam o Promociones. A los 30 segundos podés pedir que te lo reenvíen.' },
  { id:'cuenta', titulo:'Crear una cuenta', claves:['cuenta','registrarme','registro','registrar','crear','ingresar','entrar','login','sesion','nueva'],
    texto:'Tocá "Crear cuenta" y poné tu nombre y apellido, tu email y una contraseña de 6 caracteres o más. Después C.A.E.R. te asigna un paquete y se te habilita el contenido.' },
  { id:'clases', titulo:'Ver una clase', claves:['clase','clases','video','videos','grabada','reproducir','ver'],
    texto:'Entrá a "Mis materias", elegí la unidad y la materia. Las clases están primero. Cada una se cuenta como vista cuando el video llega al final.' },
  { id:'material', titulo:'Abrir el material de estudio', claves:['material','materiales','apunte','apuntes','pdf','ppt','powerpoint','presentacion','diapos','descargar','leer'],
    texto:'Está dentro de cada materia, debajo de las clases. Tocá "Ver" y se abre en otra pestaña. En la biblioteca, tocá la insignia del sendero.' },
  { id:'puntitos', titulo:'Qué son los tres puntitos', claves:['puntitos','puntos','puntito','tres','veces','completo','completar','repetir','colores','rojo','amarillo','verde'],
    texto:'Cuentan cuántas veces viste algo. Uno es un tercio, dos son dos tercios y con los tres queda completo. La idea es repasar: la primera vez entendés, la segunda ordenás y la tercera te queda.' },
  { id:'progreso', titulo:'Cómo se calcula mi progreso', claves:['progreso','porcentaje','avance','sube','suma','calcula','guarda','perder','sincroniza','celular','computadora'],
    texto:'Suman las clases, el material y la evaluación de cada materia. Para llegar al 100% hay que ver todo tres veces. Queda guardado en tu cuenta, así que lo ves igual en el celular y en la computadora.' },
  { id:'evaluacion', titulo:'Rendir una evaluación', claves:['evaluacion','evaluaciones','examen','preguntas','pregunta','practicar','repaso','test','quiz','parcial','rendir'],
    texto:'Tocá "Preguntas" y elegí la materia, o entrá a la materia y tocá "Comenzar evaluación". Podés volver a la anterior. Terminala de una vez: si recargás la página, empieza de nuevo.' },
  { id:'nota', titulo:'Con cuánto apruebo', claves:['nota','notas','aprobar','apruebo','aprobado','puntaje','resultado','reforzar','desaprobe'],
    texto:'Se aprueba con el 60%. Si sacás menos te dice "A reforzar" y podés rendirla de nuevo. El puntaje se guarda recién cuando respondés todas las preguntas.' },
  { id:'introduccion', titulo:'La introducción de cada unidad', claves:['introduccion','pergamino','empezar','orden','arrancar','comenzar','primero'],
    texto:'Te cuenta de qué trata la unidad y en qué orden conviene recorrerla. Está en el botón "Introducción" de cada tarjeta. En la biblioteca, tocá el cartel dorado del estante.' },
  { id:'modo', titulo:'Cambiar el modo animado', claves:['modo','animado','clasico','medieval','diseño','aspecto','vista','cambiar','interruptor'],
    texto:'El interruptor está arriba en "Mis materias". Prendido, ves la biblioteca y los juegos, y yo uso armadura. Apagado, ves tarjetas simples y uso guardapolvo. Tu progreso es el mismo.' },
  { id:'biblioteca', titulo:'Cómo funciona la biblioteca', claves:['biblioteca','libro','libros','estante','lomo','repisa'],
    texto:'Cada estante es una unidad y cada libro, una materia. Tocá un libro, después "Continuar", y se abre tu sendero.' },
  { id:'sendero', titulo:'Cómo se usa el sendero', claves:['sendero','camino','insignia','roca','ahora','mapa'],
    texto:'Es el orden recomendado para estudiar la materia. "AHORA" marca lo que sigue. Tocá una insignia, y después el botón que aparece, para abrir ese material.' },
  { id:'sinacceso', titulo:'No puedo entrar a una materia', claves:['bloqueado','bloqueada','acceso','candado','sinacceso','habilitar','habilitada','vencido','puedo'],
    texto:'Puede ser que tu paquete haya vencido o que no incluya esa materia. Fijate en "Mi paquete". Para renovarlo o ampliarlo, hablá con C.A.E.R.', contacto:true },
  { id:'paquete', titulo:'Ver mi paquete', claves:['paquete','vencimiento','vence','plan','dias','calendario','pago','pagos','pagar','recibo','recibos','comprobante','renovar'],
    texto:'Tocá "Mi paquete". Ahí ves los días que te quedan, tus materias, un calendario con el inicio y el final, y los recibos de tus pagos si hay alguno cargado.' },
  { id:'reservas', titulo:'Mis clases particulares', claves:['reserva','reservas','reservar','turno','horario','horarios','particular','particulares','agenda','agendada'],
    texto:'En "Reservas" ves las clases que ya te agendaron y las que tuviste. El día y la hora se coordinan con C.A.E.R. Si no ves esa pestaña, tu paquete no incluye mentoría.', contacto:true },
  { id:'mentoria', titulo:'Qué es la mentoría', claves:['mentoria','mentor','acompañamiento','profesor','privada','privadas'],
    texto:'Son clases privadas con un profesor para sacarte dudas. Vienen en los paquetes que la incluyen. Si querés sumarla, consultá con C.A.E.R.', contacto:true },
  { id:'novedades', titulo:'Dónde están las novedades', claves:['novedad','novedades','anuncio','anuncios','estandarte','noticias','frase'],
    texto:'En la vista simple aparecen arriba de tus unidades. En la biblioteca, en el estandarte dorado: el número te dice cuántas hay.' },
  { id:'notificaciones', titulo:'Las notificaciones', claves:['notificacion','notificaciones','aviso','avisos','recordatorio','recordatorios','alerta'],
    texto:'En "Notificaciones" queda el historial de avisos y recordatorios. Para que también te lleguen al teléfono, aceptá el permiso cuando el navegador te lo pida.' },
  { id:'pomodoro', titulo:'Estudiar con el Pomodoro', claves:['pomodoro','tiempo','reloj','temporizador','descanso','cronometro','alarma','bloques'],
    texto:'Tocá "Tiempo" y después "Empezar". Son 25 minutos de estudio y 5 de descanso, y cada 4 vueltas un descanso de 15. Podés cambiar los minutos y el sonido.' },
  { id:'sonido', titulo:'Sonidos para estudiar', claves:['sonido','sonidos','musica','ruido','lluvia','olas','melodia','melodias','auriculares','volumen','concentrarme','concentracion','ondas','binaural'],
    texto:'Tocá "Sonido", elegí uno y dale a "Reproducir". Sigue sonando mientras usás el campus. Las ondas cerebrales necesitan auriculares.' },
  { id:'ritmo', titulo:'Mis metas de estudio', claves:['meta','metas','ritmo','horas','minutos','asistencia','racha','semanal','mensual','diaria','estudie'],
    texto:'En "Ritmo" elegís cuánto querés estudiar por día, semana o mes, y ves tu asistencia. El botón aparece cuando tu profesor te habilita las metas.' },
  { id:'sueno', titulo:'Por qué me pregunta cómo dormí', claves:['dormi','dormir','sueño','sueno','descansar','noche'],
    texto:'Es un registro de una vez por día. Lo ves en "Ritmo", al lado de tu asistencia, para notar cómo influye el descanso. Podés tocar "Ahora no".' },
  { id:'juegos', titulo:'Los juegos', claves:['juego','juegos','jugar','sala','trivia','divertido'],
    texto:'Hay 26. Están al final de la biblioteca o en el estandarte "Juegos", con el modo animado prendido. Siete usan el material del campus y el resto son de repaso general.' },
  { id:'niveles', titulo:'Los niveles de los juegos', claves:['nivel','niveles','aprendiz','leyenda','desbloquear','dificil','facil','dificultad','candados'],
    texto:'Cada juego tiene 10, de Aprendiz a Leyenda de la facultad. Al ganar se abre el siguiente. Cambian el reloj, las pistas y la cantidad de opciones. Se guardan en el aparato donde jugás.' },
  { id:'juegosprogreso', titulo:'Los juegos y mi porcentaje', claves:['juegosprogreso','cuentan','bajan','suman'],
    texto:'Los juegos no cambian tu porcentaje: ni lo suben ni lo bajan. Son para repasar tranquilo. Lo que suma son las clases, el material y la evaluación.' },
  { id:'juegotrabado', titulo:'Un juego no carga', claves:['trabado','trabo','congelado','colgado','juegotrabado'],
    texto:'Tocá "Volver a la mesa" y abrilo otra vez. Si sigue igual, recargá la página. Tus niveles no se pierden.' },
  { id:'instalar', titulo:'Instalar el campus como app', claves:['instalar','app','aplicacion','descargar','telefono','celular','icono','pantalla'],
    texto:'Si tu navegador lo permite, aparece un botón "Instalar app" abajo a la derecha. Tocalo y te queda un ícono como el de cualquier aplicación.' },
  { id:'salir', titulo:'Cerrar sesión', claves:['salir','cerrar','desconectar','logout'],
    texto:'Arriba, al lado de tu nombre, tocá "Salir".' },
  { id:'error', titulo:'Algo no funciona', claves:['error','falla','fallo','problema','funciona','anda','carga','cargando','roto','bug','soporte','ayuda','contacto','whatsapp','hablar'],
    texto:'Probá en este orden:\n1. Recargá la página.\n2. Revisá tu conexión.\n3. Salí y volvé a entrar.\nSi sigue igual, avisale a C.A.E.R. y contá qué mensaje te aparece.', contacto:true },
  { id:'charly', titulo:'Cómo te escondo', claves:['charly','esconder','ocultar','sacar','quitar','molesta','callate','silenciar'],
    texto:'Tocá la flechita que tengo al lado y me achico a un círculo con mi cara. Me tocás y vuelvo. También podés arrastrarme a otro lugar.' }
];

/* Dónde está cada cosa: si el botón se ve en pantalla, Charly ofrece "Mostrame dónde está" */
const DONDE = {
  modo:'#anim-toggle', paquete:'#package-topbar-btn', pomodoro:'#pomodoro-topbar-btn', sonido:'#sound-topbar-btn',
  ritmo:'#wellness-topbar-btn', evaluacion:'.tab-btn[data-tab="quiz"]', reservas:'.tab-btn[data-tab="booking"]',
  notificaciones:'.tab-btn[data-tab="notifications"]', juegos:'#est-juegos', novedades:'#est-noticias',
  biblioteca:'.libro-materia', clases:'#subject-video-list .video-item', material:'#subject-materials-list .video-item',
  puntitos:'#tab-subject .view-dots', salir:'#user-chip button', instalar:'#btn-instalar-app',
  contrasena:'#view-auth [onclick*="handleForgot"]'
};

/* ------------------------------------------------------------------
   4. JUEGOS: cómo se juega cada uno
   ------------------------------------------------------------------ */
const JUEGOS = {
  ruleta:'Girá la ruleta y respondé antes de que se termine el tiempo. Ganás juntando los 7 sellos sin quedarte sin vidas. Si cae en 👑, elegís la materia.',
  carrera:'¡Acá corro yo! Cada respuesta correcta es un galope y las rachas me dan turbo. Hay que llegar antes que los tres rivales.',
  huesos:'Te muestro un accidente óseo y me decís de qué hueso o vértebra es.',
  edad:'Ubicá cada hito o reflejo en su edad. Si le pegás cerca, suma medio punto.',
  autor:'Te doy un concepto y me decís qué autor lo planteó. En el oral los piden.',
  cloze:'Es una frase del material con huecos. Completala con las palabras del banco.',
  intruso:'Hay cuatro elementos y uno no pertenece al grupo. Encontralo.',
  atlas:'Se ilumina un órgano y tenés que decir cuál es.',
  caso:'Llega un paciente. Cada estudio que pedís cuesta 1 punto, así que pensá antes de pedir. Después decidí qué órgano está afectado.',
  escape:'Quedaste encerrado en el laboratorio. Resolvé los 4 candados para salir.',
  unir:'Uní cada concepto con su definición. En los niveles altos corre el reloj.',
  vf:'Corre el reloj: respondé todas las que puedas. Si dudás mucho con una, arriesgá y seguí.',
  quien:'Aparecen pistas de a una. Con la primera ganás 5 puntos y con la última, 1. Arriesgá temprano.',
  orden:'Tocá los pasos en el orden correcto. Si le errás, seguís intentando.',
  ahorcado:'Leé la definición y adiviná el término letra por letra. Tenés 6 vidas.',
  cajas:'Aparece un elemento y lo mandás a la caja que corresponde.',
  mentira:'Dos frases son ciertas y una es falsa. Encontrá la mentira.',
  oral:'Leé la pregunta, pensá la respuesta en voz alta y comparala con la respuesta modelo. Sé sincero al puntuarte.',
  memo:'Dá vuelta dos cartas: buscá cada concepto con su definición.',
  sopa:'Tocá la primera letra de la palabra y después la última.',
  cruci:'Las definiciones son las pistas. Completá las palabras con el teclado.',
  burbujas:'Estallá solo las burbujas que cumplen la consigna. Tenés pocas vidas.',
  triaje:'Leé el motivo y los signos vitales, y asignale al paciente rojo, amarillo o verde.',
  viaje:'Elegí qué sigue en cada paso del recorrido. Cada nivel es un viaje distinto.',
  simon:'Mirá la secuencia y repetila. Cada vuelta suma un paso.',
  mill:'Son 12 preguntas, con dos pisos seguros y tres comodines. Guardá alguno para el final.'
};

/* Nombre de cada juego, para poder preguntar "¿cómo se juega al ahorcado?" */
const NOMBRES_JUEGOS = {
  ruleta:'La Ruleta del Oral', carrera:'El Gran Premio', huesos:'Mesa de huesos', edad:'¿A qué edad?', autor:'¿Quién lo dijo?',
  cloze:'Completá la diapo', intruso:'El intruso', atlas:'Atlas anatómico', caso:'Caso clínico detective', escape:'Escape room',
  unir:'Uní conceptos', vf:'Verdadero o Falso', quien:'¿Quién soy?', orden:'Ordená la secuencia', ahorcado:'Ahorcado médico',
  cajas:'Clasificá en cajas', mentira:'2 verdades y 1 mentira', oral:'Simulacro de oral', memo:'Memotest médico', sopa:'Sopa de letras',
  cruci:'Crucigrama médico', burbujas:'Burbujas', triaje:'Triaje de urgencias', viaje:'El viaje: 10 recorridos', simon:'Simón fisiológico',
  mill:'¿Quién quiere ser médico?'
};

/* ------------------------------------------------------------------
   5. FRASES al terminar un juego o una evaluación ({n} = nivel nuevo)
   ------------------------------------------------------------------ */
const FRASES = {
  nivel:['¡Eso! Pasaste al nivel {n}. ¡Vamos por el que sigue!', '¡Nivel {n} abierto! Se nota que estudiaste.', '¡Qué galope! Ya estás en el nivel {n}.'],
  perfecto:['¡Perfecto! No se te escapó ni una.', '¡Impecable! Así se rinde un oral.'],
  maximo:['¡Ganaste en el nivel máximo! Ya sos leyenda de la facultad.'],
  sinErrores:['¡Ni un solo error! ¡Esto se baila!', '¡Impecable! ¡Bailemos!', '¡Cero errores! Mirá cómo festejo.'],
  gano:['¡Muy bien! Eso ya lo sabés.', '¡Ganaste! Me saco el casco.', '¡Excelente! Un repaso más y no te lo olvidás.'],
  casi:['¡Estuviste cerca! Con una vuelta más lo sacás.', 'Casi, casi. Mirá las que fallaste y probá de nuevo.'],
  perdio:['No pasa nada: equivocarse acá es aprender antes del examen.', 'Esta vez no salió. Respirá y vamos de nuevo, yo te banco.', 'Tranqui, nadie nace sabiendo. Repasalo y volvé.'],
  tiempo:['¡Se fue el tiempo! Ahora que ya lo viste, te va a salir más rápido.', 'Te ganó el reloj, no el tema. ¿Otra vuelta?'],
  listo:['¡Buen trabajo! Todo repaso suma.', '¡Terminaste! ¿Vamos con otra?'],
  aprobo:['¡Aprobaste con {n}%! Estoy orgulloso de vos.', '¡{n}%! Aprobadísimo.'],
  aprobo100:['¡100%! No fallaste ni una. ¡Impresionante!'],
cerca:['Sacaste {n}% y se aprueba con 60. ¡Estuviste ahí nomás! Un repaso y lo sacás.'],
  reforzar:['Sacaste {n}%. Todavía falta un poco: repasá el material y volvé a rendir cuando quieras.', 'Fue {n}%, y no pasa nada: ahora ya sabés qué temas repasar. Yo te espero.'],
  meta:['¡Cumpliste tu meta! Así se construye un médico.']
};

/* Lo que dice cuando se asoma en medio de un juego. Cortitas, para leer de reojo ({n} = aciertos seguidos) */
const FRASES_JUGANDO = {
  racha:['¡{n} seguidas! 🔥', '¡{n} al hilo! Imparable.', '¡Van {n} sin fallar!'],
  bien:['¡Vas muy bien!', '¡Eso! Seguí así.', 'Se nota que estudiaste.', '¡Buen ritmo!', '¡A todo galope!', 'Esto ya lo tenés.'],
  mitad:['¡Vamos que se puede!', 'Leé tranquilo y elegí.', 'Vas aprendiendo, seguí.', 'Una más y agarrás ritmo.'],
  fallas:['Respirá. La próxima sale.', 'Tranqui: de los errores se aprende.', '¡No aflojes! Yo te banco.'],
  jugando:['¡Seguí, que vas bien!', 'Pensalo con calma.', 'Me gusta cómo lo encarás.', '¡Dale, no pares!']
};

/* ==================================================================
   DE ACÁ PARA ABAJO ESTÁ EL FUNCIONAMIENTO.
   No hace falta tocarlo para cambiar textos o respuestas.
   ================================================================== */
const CARPETA = document.currentScript ? document.currentScript.src.replace(/[^/]*$/, '') : '';
if (window.Charly) return;                       // por si el archivo se carga dos veces

const pocoMovimiento = matchMedia('(prefers-reduced-motion:reduce)');
const LIENZO = { ancho:940, alto:1475 };         // medida interna del dibujo
const LADO_CHICO = 68;                           // tamaño del botón redondo
const limitar = (v, min, max) => Math.max(min, Math.min(Math.max(min, max), v));
const azar = (a, b) => a + Math.random() * (b - a);
const elegir = lista => lista[Math.floor(Math.random() * lista.length)];
const normalizar = t => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const separarPalabras = t => normalizar(t).match(/[a-z0-9]+/g) || [];
const buscar = s => { try { return document.querySelector(s); } catch (e){ return null; } };
const seVe = e => !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden';

/* ------------------------------------------------------------------
   MEMORIA: lo que Charly recuerda en este navegador
   ------------------------------------------------------------------ */
const LLAVE = 'charly_guia';
const memoria = { vistos:{}, oculto:false, silencio:false, conocido:false, fx:0, fy:1 };
try { Object.assign(memoria, JSON.parse(localStorage.getItem(LLAVE)) || {}); } catch (e){}
function recordar(){ try { localStorage.setItem(LLAVE, JSON.stringify(memoria)); } catch (e){} }

/* ------------------------------------------------------------------
   ESTILOS Y HTML (todo empieza con "charly" para no mezclarse con el campus)
   ------------------------------------------------------------------ */
const estilos = document.createElement('style');
estilos.textContent = `
#charly{--globo:#FFFFD9;--globo-borde:#1D1D1D;--globo-texto:#1D1D1D;--globo-realce:#184F36;--globo-hover:#F1EDB4;
  --globo-campo:#FFF;--globo-boton:#ECE9D8;--medalla:#E9F5EF;--aro:#184F36;
  position:fixed;left:0;top:0;width:0;height:0;z-index:2147483000;text-align:left;
  font:15px/1.42 Tahoma,Verdana,"Segoe UI",Roboto,sans-serif;color:var(--globo-texto)}
body.modo-animado #charly{--globo:#F7E9C1;--globo-borde:#6B4518;--globo-texto:#2E1E0E;--globo-realce:#7A3B1D;
  --globo-hover:#EBD79C;--globo-campo:#FFF9E8;--globo-boton:#E5CC8B;--medalla:#1F5A40;--aro:#C79A33}
#charly *{box-sizing:border-box;letter-spacing:normal;text-transform:none;text-shadow:none}
#charly button,#charly input,#charly a{margin:0;font:inherit;color:inherit;box-shadow:none;transition:none}
#charly .charly-personaje{position:absolute;left:0;top:0;padding:0;border:0;background:none;cursor:grab;
  touch-action:none;-webkit-user-select:none;user-select:none;-webkit-tap-highlight-color:transparent}
#charly .charly-personaje.arrastrando{cursor:grabbing}
#charly .charly-personaje:focus-visible{outline:3px dashed var(--aro);outline-offset:4px;border-radius:12px}
#charly .charly-personaje svg{display:block;width:100%;height:100%;overflow:visible;pointer-events:none}
#charly .charly-medalla{display:none!important}
#charly .chico .charly-dibujo,#charly .chico .charly-senal{display:none!important}
#charly .charly-personaje.chico{border-radius:50%;background:var(--medalla);border:3px solid var(--aro);
  filter:drop-shadow(0 2px 5px rgba(0,0,0,.4))}
#charly .chico .charly-medalla{display:block!important;overflow:hidden;border-radius:50%}

#charly .charly-senal{position:absolute;right:-4px;top:0;z-index:1;display:none;gap:4px;align-items:center;justify-content:center;
  min-width:30px;height:30px;padding:0 9px;border-radius:15px;background:var(--globo);border:1.5px solid var(--globo-borde);
  font-weight:700;font-size:18px;color:var(--globo-realce)}
#charly [data-frente=derecha] .charly-senal{right:auto;left:-4px}
#charly [data-estado=atencion] .charly-senal.llamado,#charly [data-estado=pensando] .charly-senal.piensa{display:flex}
#charly .charly-senal b{width:6px;height:6px;border-radius:50%;background:currentColor;animation:charly-punto 1s infinite}
#charly .charly-senal b:nth-child(2){animation-delay:.16s}
#charly .charly-senal b:nth-child(3){animation-delay:.32s}
@keyframes charly-punto{0%,70%,100%{transform:none;opacity:.45}35%{transform:translateY(-5px);opacity:1}}

#charly .charly-ocultar{position:absolute;left:0;top:0;width:40px;height:40px;padding:0;border:0;background:none;cursor:pointer;
  display:grid;place-items:center}
#charly .charly-ocultar span{width:26px;height:26px;border-radius:50%;background:var(--globo);border:1.5px solid var(--globo-borde);
  display:grid;place-items:center}
#charly .charly-ocultar svg{width:12px;height:12px;display:block}
#charly .charly-ocultar:hover span{background:var(--globo-hover)}

#charly .charly-marco{position:fixed;left:0;top:0;pointer-events:none;border-radius:12px;border:3px solid #E3B93B;
  box-shadow:0 0 0 3px rgba(24,79,54,.85),0 0 0 200vmax rgba(10,22,16,.42)}

#charly .charly-globo{position:absolute;left:0;top:0;width:300px;background:var(--globo);border:1.5px solid var(--globo-borde);
  border-radius:12px;filter:drop-shadow(2px 3px 0 rgba(0,0,0,.22))}
#charly [hidden]{display:none!important}
#charly .charly-globo.midiendo{visibility:hidden}
#charly .charly-globo.aparece{animation:charly-aparece .16s ease-out}
@keyframes charly-aparece{from{opacity:0}to{opacity:1}}
#charly .charly-cola{position:absolute;width:16px;height:16px;background:var(--globo);transform:rotate(45deg);
  border:solid var(--globo-borde);border-width:0 1.5px 1.5px 0}
#charly [data-lado=arriba] .charly-cola{bottom:-9px;left:var(--cola)}
#charly [data-lado=abajo] .charly-cola{top:-9px;left:var(--cola);transform:rotate(225deg)}
#charly [data-lado=izquierda] .charly-cola{right:-9px;top:var(--cola);transform:rotate(-45deg)}
#charly [data-lado=derecha] .charly-cola{left:-9px;top:var(--cola);transform:rotate(135deg)}
#charly .charly-cuerpo{position:relative;padding:14px 14px 12px;overflow:auto;border-radius:11px}
#charly .charly-cerrar{position:absolute;right:0;top:0;width:40px;height:40px;padding:0;border:0;background:none;
  font:20px/1 Arial,sans-serif;cursor:pointer;z-index:1}
#charly .charly-texto{margin:0 28px 10px 0;font-weight:700;white-space:pre-line;overflow-wrap:anywhere;color:inherit;font-size:15px}
#charly .charly-texto.largo{font-weight:400}
#charly .charly-texto .falta{visibility:hidden}
#charly .charly-opciones{list-style:none;margin:0;padding:0}
#charly .charly-opciones li{margin:0;padding:0}
#charly .charly-opciones :is(button,a){display:flex;gap:9px;align-items:center;width:100%;min-height:40px;padding:6px;border:0;
  border-radius:6px;background:none;text-align:left;text-decoration:none;cursor:pointer}
#charly .charly-opciones :is(button,a)::before{content:"";flex:none;width:11px;height:11px;border-radius:50%;
  background:radial-gradient(circle at 35% 30%,#fff 0 12%,var(--globo-realce) 45%);border:1px solid var(--globo-realce)}
#charly .charly-opciones :is(button,a):hover{background:var(--globo-hover)}
#charly .charly-buscador{display:flex;gap:6px;margin:10px 0 0;padding:12px 0 0;border-top:1px solid var(--globo-borde)}
#charly .charly-buscador input{flex:1;min-width:0;width:auto;height:42px;padding:0 10px;border:1.5px inset var(--globo-borde);
  border-radius:4px;background:var(--globo-campo);font-size:16px}
#charly .charly-buscador button{height:42px;padding:0 13px;border:1.5px outset var(--globo-borde);border-radius:4px;
  background:var(--globo-boton);cursor:pointer}
#charly .charly-buscador button:active{border-style:inset}
#charly .charly-globo :is(button,input,a):focus-visible,#charly .charly-ocultar:focus-visible{outline:2px solid var(--globo-realce);outline-offset:1px}
#charly .charly-oculto{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}

/* Cierre: un círculo se va cerrando alrededor de la cara hasta ser el botón redondo */
#charly .charly-cierre{position:absolute;left:0;top:0;border-radius:50%;overflow:hidden;pointer-events:none;box-sizing:border-box}
#charly .charly-cierre i{position:absolute;inset:0;border-radius:50%;background:var(--medalla)}
#charly .charly-cierre .aro{background:none;border:3px solid var(--aro)}
#charly .charly-cierre>:is(svg,img){position:absolute;left:0;top:0;max-width:none;transform-origin:0 0;overflow:visible;animation:none;transition:none}
#charly.cerrando .charly-personaje{opacity:0}
#charly .charly-brillo{position:absolute;inset:0;border-radius:50%;pointer-events:none;background:linear-gradient(115deg,transparent 40%,rgba(255,255,255,.7) 50%,transparent 60%) no-repeat;
  background-size:300% 100%;animation:charly-brillo .6s ease-out both}
@keyframes charly-brillo{from{background-position:100% 0}to{background-position:0 0}}
/* Baile: ocupa más lugar que Charly, pero los clics pasan de largo al juego */
#charly .charly-baile{position:absolute;left:0;top:0;pointer-events:none;transform-origin:0 100%;transition:transform .5s ease;animation:charly-entra .35s ease-out}
@keyframes charly-entra{from{opacity:0}}
#charly.bailando .charly-personaje,#charly.bailando .charly-ocultar{visibility:hidden}
#charly .charly-confeti{position:absolute;top:-24px;width:9px;height:15px;pointer-events:none;transition:opacity .6s;animation:charly-confeti var(--t) linear var(--d) both}
@keyframes charly-confeti{from{transform:none}to{transform:translate(var(--x),var(--y)) rotate3d(1,.6,.4,var(--g))}}
#charly .charly-papel{position:absolute;width:9px;height:14px;pointer-events:none;animation:charly-papel var(--t) cubic-bezier(.15,.6,.5,1) forwards}
@keyframes charly-papel{0%{transform:none;opacity:1}45%{transform:translate(calc(var(--x)*.8),var(--y)) rotate(300deg);opacity:1}
  100%{transform:translate(var(--x),calc(var(--y) + 260px)) rotate(var(--g));opacity:0}}
/* Asomado en medio de un juego: no se puede tocar, los clics pasan de largo al juego */
#charly.asomado :is(.charly-personaje,.charly-globo,.charly-globo *){pointer-events:none}
#charly.asomado .charly-cerrar,#charly.asomado .charly-senal{display:none!important}
#charly.asomado .charly-texto{margin:0;font-size:16px}
#charly.asomado .charly-cuerpo{padding:12px 14px}
.charly-anuncio{overflow:hidden}
.charly-anuncio .update-card-top{flex-direction:column;gap:2px}
.charly-anuncio>img{float:left;width:104px;height:150px;object-fit:contain;object-position:50% 50%;margin:0 16px 6px 0}
.charly-anuncio>button{display:block;clear:both;margin:14px 0 0 auto;padding:11px 20px;min-height:44px;border:0;border-radius:999px;cursor:pointer;
  background:#184F36;color:#FFF;font:700 15px/1.2 Inter,system-ui,sans-serif}
.charly-anuncio>button:hover{background:#226B4A}
.charly-anuncio>button:focus-visible{outline:3px solid #C79A33;outline-offset:2px}
@media (max-width:480px){.charly-anuncio>img{width:78px;height:116px;margin-right:12px}.charly-anuncio>button{width:100%}}
@media (prefers-reduced-motion:reduce){#charly .aparece,#charly .charly-senal b{animation:none}}
@media print{#charly{display:none!important}}
`;
document.head.append(estilos);

const raiz = document.createElement('div');
raiz.id = 'charly';
raiz.innerHTML = `
  <div class="charly-marco" hidden></div>
  <button type="button" class="charly-personaje" data-estado="reposo" aria-expanded="false">
    <span class="charly-senal llamado" aria-hidden="true">!</span>
    <span class="charly-senal piensa" aria-hidden="true"><b></b><b></b><b></b></span>
    <svg class="charly-dibujo" viewBox="0 0 ${LIENZO.ancho} ${LIENZO.alto}" aria-hidden="true">
      <defs><radialGradient id="charly-sombra"><stop offset="0" stop-color="#000" stop-opacity=".38"/><stop offset="1" stop-color="#000" stop-opacity="0"/></radialGradient></defs>
      <ellipse class="sombra" cx="440" cy="1432" rx="350" ry="46" fill="url(#charly-sombra)"/>
      <g class="figura"></g>
    </svg>
    <svg class="charly-medalla" viewBox="0 0 100 100" aria-hidden="true"></svg>
  </button>
  <button type="button" class="charly-ocultar" aria-label="Esconder a Charly" title="Esconder a Charly">
    <span><svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></span>
  </button>
  <div class="charly-globo" role="dialog" aria-label="Charly" hidden>
    <span class="charly-cola" aria-hidden="true"></span>
    <button type="button" class="charly-cerrar" aria-label="Cerrar">×</button>
    <div class="charly-cuerpo">
      <p class="charly-texto" aria-hidden="true"><span class="dicho"></span><span class="falta"></span></p>
      <ul class="charly-opciones"></ul>
      <form class="charly-buscador" autocomplete="off">
        <input type="search" aria-label="Escribí tu pregunta" placeholder="Escribí tu pregunta" enterkeyhint="search">
        <button type="submit">Buscar</button>
      </form>
    </div>
  </div>
  <div class="charly-oculto" role="status" aria-live="polite"></div>`;
document.body.append(raiz);
/* Los clics en Charly no llegan al campus: así no se cierran los paneles que se cierran "tocando afuera" */
for (const tipo of ['click','pointerdown','mousedown','touchstart'])
  raiz.addEventListener(tipo, e => e.stopPropagation(), { passive:true });

const $ = s => raiz.querySelector(s);
const personaje = $('.charly-personaje'), figura = $('.figura'), sombra = $('.sombra'), medalla = $('.charly-medalla');
const botonOcultar = $('.charly-ocultar'), marco = $('.charly-marco');
const globo = $('.charly-globo'), cuerpoGlobo = $('.charly-cuerpo');
const textoDicho = $('.dicho'), textoFalta = $('.falta'), listaOpciones = $('.charly-opciones');
const buscador = $('.charly-buscador'), campoBusqueda = buscador.querySelector('input');
const lectorPantalla = $('[role=status]');

/* ------------------------------------------------------------------
   PERSONAJE: arma los dos trajes con sus capas (cuerpo, cabeza, mano, ojos)
   ------------------------------------------------------------------ */
/* Puntos sobre los que giran la cabeza y la mano en cada traje.
   "mira" indica hacia dónde mira la ilustración original (1 derecha, -1 izquierda). */
const EJES = {
  armadura:    { cabeza:[400,450], mano:[725,632], mira: 1, orden:['cuerpo','cabeza','mano'] },
  guardapolvo: { cabeza:[455,400], mano:[118,500], mira:-1, orden:['cabeza','mano','cuerpo'] }
};
function svg(etiqueta, atributos, padre){
  const e = document.createElementNS('http://www.w3.org/2000/svg', etiqueta);
  for (const a in atributos) e.setAttribute(a, atributos[a]);
  if (padre) padre.appendChild(e);
  return e;
}
function crearTraje(nombre){
  const datos = CAPAS[nombre], ejes = EJES[nombre];
  const grupo = svg('g', { transform:`translate(${datos.dx} ${datos.dy})`, display:'none' }, figura);
  const partes = {};
  for (const capa of ejes.orden){
    const c = datos.capas[capa];
    partes[capa] = svg('g', {}, grupo);
    svg('image', { href:c.src, x:c.x, y:c.y, width:c.w, height:c.h }, partes[capa]);
  }
  /* Ojos: el iris se mueve y el párpado baja, siempre recortados por el contorno del ojo */
  const ojos = datos.ojos.map((o, i) => {
    const id = `charly-ojo-${nombre}-${i}`;
    svg('polygon', { points:o.hull.map(p => p.join()).join(' ') }, svg('clipPath', { id }, grupo));
    const g = svg('g', { 'clip-path':`url(#${id})` }, partes.cabeza);
    const iris = svg('image', { href:o.src, x:o.ix, y:o.iy, width:o.s, height:o.s }, g);
    const parpado = svg('path', { fill:`rgb(${o.skin})`, stroke:'#3b1d0e', 'stroke-width':3 }, g);
    return { iris, parpado, caja:o.box };
  });
  /* El retrato del botón redondo, y a qué parte del dibujo corresponde: centro y radio, medidos desde los ojos */
  const cara = svg('g', { display:'none' }, medalla), casco = nombre === 'armadura';
  svg('image', { href:RETRATOS[nombre], width:100, height:100 }, cara);
  const [a, b] = datos.ojos.map(o => [o.box[0] + o.box[2] / 2, o.box[1] + o.box[3] / 2]), u = Math.abs(a[0] - b[0]) / 45;
  const redondel = { x:(a[0] + b[0]) / 2 + (casco ? -19 : 14.5) * u, y:(a[1] + b[1]) / 2 + (casco ? 10 : 17) * u, radio:112 * u };
  return { grupo, partes, ojos, ejes, cara, redondel };
}
/* Imágenes de Charly, recortadas en capas para poder animarlas */
const CAPAS = {"armadura":{"dx":0,"dy":0,"capas":{"cabeza":{"x":148,"y":33,"w":413,"h":451,"src":"data:image/webp;base64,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"},"mano":{"x":707,"y":82,"w":198,"h":635,"src":"data:image/webp;base64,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"},"cuerpo":{"x":31,"y":382,"w":720,"h":1081,"src":"data:image/webp;base64,UklGRtjQAABXRUJQVlA4WAoAAAAQAAAAvQEAnQIAQUxQSFErAAABCUiOJElSFAvQLXL+/+DKzqrKmkEcI/o/AVhp41DrF4Bgd5OE0fYhwOAjxquNYsZuEYDG0vegXRJWDsa1QxFrcmudxh32Ku8C7EXRwYfA9opbDWA+3YXoYWWvQqgF9BAFM9/lzOQTujBRJdQDJoA4QhIAmNmlLsCU+8xecUqonU4hyaF9tKL1QEit+BRf3WADUEiHpM3qjfDpohPfA//x8CZerVi6DuIp1znX9fYwxVMYjTjBPxI/wc8xeAtsxr9SHMMPox2qKQBmMXCOWQCc0BOZxT3DRIWosEBKKtgFFO5kfAgAPzFjVyKJyisj5u1vewd32Ph9YEJyCuSiZ2qIUijxrkhY4p3Zh8D2Fq1gBhhed0USiwDbq+JOWEPZdp/Zi2vi3hfHlEu2B6nd46sJBXLbSJKkkPz3OrNqomaPd0RMQM7yVLHlXmKz9Ds6nFgkyVb2CZKkpC+mWMQJdtlL4gsfTbr/jKytY4ev+Ll0v+K3TBI4AIJJUI5yUGHhYl/kWsjRFXBSdkvSYNk/8zLJXRKyO++kCyuSJMdO9/OGwgP1UIiUYAiJQgTE4Xk3A6C27ztiAiYAG7Zty6W2up7n/dbATEKQ4DHilCT1NnUqqbs3UvfDU3fX7bXtUnePu3uJQRSy8SCBGWAYXet77h/YzPetY62XfxExAb6obTs2R9u2dTvOy6yrLpVTTFJJh/00n+e50Xhs2/acbc4907Zt27b5vu9to5Hr2CeKSfZ9vEfmImICVKZsi+ckDt7WD+scxBVbG4t9GOhgC9BP+wCsUOtgC2/f7XtMOTx8OyQEcTCFocGg4KzB0ak/vrP/1wCNKA+iMLAqUvPNvygTcFv65+W7HwKSRUyUx14MHSRgaFjlWT9tNspIDgz89M6fpXEoCKEDcm+lvZSk8uCAjY6lXz1+aIYSlBgOW/3T/Q/eC9Ao4wBavO9rrYLSr+IgoaD0Ox6zDgEJUKswoP9mP3fXtnFcTmhfi17xYvZ+zFm4HQQAgod/EDL2U5RqgOzqiy5aDtBQuUeDkwjbS/CUFs10MMDoO37E9m9PlRTAwObtn/Bl40DhrPkJ41PZuyI+PBvlP7Fr9yFgTGiUDYDrH9jyjWg1eZDEfhb44e/GPPMZUxoRYsIlRIJdN579tmtubrT2B8TiObQs6yWaY27GJJfh6ef/t2kBBQdoJU9eCpbvKnqNaiqaCwkO2MVjWkSuM9E7x+6NPcMPDFDx2T4rMpw5wZIjEfd5YmrfWERWM0OEmLvkZDL3f4vy5eT34oxPvX4+JgfMOeMokuezWQsPPfyz55753ITho7UoGc9lpgVnPeukFy0kgrZpcNgiPI9hnHzuW1CA1C4w40MNlMeA2Wf/bbebGW00aIkik5k45gW/enBgaLyNYDRKWkWpDIbpsrNOPvlFZ3/sbswNjOY7KCmCyF5gvu363//zc+9Q9gPj6CPeeOUjUNDKXiGSN5YjPLWSt9+/8Rur12JmewtlKojYaghfzZoN4Lubvsc+rdijjAzl+n/aDnjIMVb9/zc9QHYtey3K3CTTijGjTTetYJ+XbjW1il9cTHbioZ2mdgVB7GEq2LN57s8zk9K//StGgKX2cL9pWmE5Kb3plwl1uG/e7pSRUv7J18giUTy2j3ws8UvJCLXsXfxAUi5K+Zm3EExo+HJysaj9UDKCjTnFblceSvmpn1a2YNyfdFUrD4nGd3w4wmJB41eb56H8HjXjlf/+fDBN/92NjchAaTH6AMi/+w9msZTFLR9Pzewj3eHj32JvHvwfE9H6vw2gvCMtbPi+A7DV1xNu2JpfpzLvZEYf/virgcGYgMv49phnHIn2B78PYCJmNTZcl1r5JnP7Ax/GckpEXfLAfa5MI1W3HmmSU0XkwxcSk+IJoswT8tmHUJoIXan8ETEJHlCSC80MMITAaUzrwYzoI67rmzpxqVzwqtb7noNlADOC/VdLMjrB4p8Hx31CLEU89peP4srPq+j6zEvRu+SYmdN8dHRo565dHDUXoyMUA8/rCbMDMbyEv/8EY/aho1re7VkEzzpj8eNOYK9DOwZYZKJDNJ95yjNpWexXKuGQM5ae20z45xDdvRG9Z77gebMBCczYq3UKqMmLTjqMJNsj5FjJEa981+MIl61/lHl35yXnnDkOJY6xpxBGB2ne4hNzV7H3RhOe/67XJpqeZK0vRGDdXGrO/naC0o0ONhnTf/9jLwlfMXT82195cgNFAmj+6UPHJryLY8r8BqUbHa6zz2W3v2E6lIl9v+Ljn5pBFz9zNqUbHXDsLUFpZuzv1GNOLFB3Jg6fhxmddBmFsf+KkmYJ6sZo9dL5m8P6HSnUbZmxewh1fiAbv6Tp0VWZWbBzC0ZXKL/vhs1FAOqOzCKUTnWMLtG44lMle7euxwnS/Le/9xS6RzFy4YbBoa2rVg2AWVdjlMw69ezF4xCpa9jn2K6dm995BLLuxbzF0S948xgQlugiJcwAnn7uW2fTvZax4LWvEkiW6D6FwI571oJuxeh54buAMDe6VY/g2OlYV8Kclx2FZImu1qBHePdhzH20E8nodk00t2HdRtA3i9IT3fHt1mWY09MHRncsG38SqasQhzfoosP/61YvuwcZu6ZgXdU9XzB1DzA0jOii5aPv2eHqFsSWnRhd9s/uAusSGBmg2xYjdgSldQPyoR2o2wLrfdKLZoF1fGLH3XTlwWNfeDRhnZ5x/TDqxgxx6kt6wTo6cfu6JLr0MnHKsUQnF77lekTXHsYznwjWuRGXjDvd/YyFs+jYjetXWnR3YtrTezs23/xbRJdv4pB5HZrzv6tTdHsQzAPryOKfQN2fGc0pqPMy0nUe5MFyK523x7ObrkzAcHResrdYkA1370SdVWqecHLKCAyO0mm/EZENJdY3UydlrSkvI/IB5jzSlDoonQrKCEi719FBm04nyIryoYc6qOCpKC8A999v6pAsDjmG3GhwxU5Th6SjpuCZATR4DR2y8WiUH8zuvtM6I/QEIj8gbthl0QFZOe3JGBnCR86jE7Z4dSnPEMjuuNXU8Vgc/QYiSwA/H3d1PmcSBVkyfMPF1vHw4+UWZMtfr6bD9a3/JSNXyjb9p3lno18tt8gWyP57JR1tGv4+Rr4MW/s/4Z0MK66zMmOA/Yo2Kn+s3Fo6OTNsw3HydpEcYs0Ci6wBdrasTTT6uJvKdUdKeSPsnXPK1A6kifxZ8JEsKJ3280corXaynaU78iYtdq9jpUM2OHIqtZe1ngB/8nuQKZ5mh773g0fVLdn11zyPt1rwzkYBleyoxY6h4B3+BnmTFgcrFFEjuHMdrFn9gzvKfAS5VkJA3PJZMVT7lYazaaH3mCHKaPhPnibs6/+a5Ystlj99g4LyinfMgcR8/Df46uX1x9YxCql4y9TSQHD9j5ErVj5zqzLK6VOOxwRsrcEv46rFojdglFJjvJdayw5+B8wRi95PtlApMYoF1H3+18gTjxfMwyikYuYurF7WePMrcPbZlJTSmPbLeeG1ko34b8wRa/liMuqCDV8ytzrB5N+QJ0CZMkr6ytBHVLP57+Or870XlfkEMb4Mq5HRuJN8SeW7P6iMAqx6gDoPdl6RfbHyyK9KWYVrHklWF9H9hi/dsuQJ8IkFkVOksVui8JpUbFZf9YdbKXninPQ6j4yC0ob7A6wWtXSl+9zqx9/BVel0QxkFY+eblhi1rPI7Un/xKz4h1zwx7J88lFGAO5Z9YS5WvYorT5OwQ+QJ8MkfJ/LqY7+++QNKlRPv8e07JvQWnPX48H+3UE6hxemEVUuqDg4fMwG95Aw2+IkLyKpKtg5UKWPxijZZULfP23kx+aK08xoso8j079+n4uKvXgmJo7Ua3gazUT6Rxn/wya2oSsq8+q845Zu9cR3xipxS2qUf2+1UuTJmb+dk4wnkiss+fKo8n0SaM4MqJ7PxU5fRab7IF8M+/REjq57+7amyqiQyTzz1EKd/c8JRV/rC16fIcor07s9TEWFc/YiPxex0d7IjFny0ENm1dausAmYlS172RLDEadPiyunhbQOducjyi+z+5WCTZEiLPngkhHF65dXT2ojOfCJGjl09RGk2MQbILJjywrNBKjizjdIuPRa+lZIMK6OY2ycdmJnE3vue8a4WQTIOXGXbgMWhlGMwceo/fWEOdgAeQCp8VDMWf+jFM4mCiaz4xiGltYtpJcoyYBz99W8X2H6ZZpw28/CFs6euGXnB6bMJS0yoWDAk2uXa2b2eaaDUq07S/pjpGe9+ms+exl6FMdGZpXh7kK3Y9ILINlhh7KeJt/3DrGYPCEMYE65F7+d724WPf+PMJZFpFFNf1aP9oDEda4DMmHTna2PRFgi/+1dfkfJM2KKmbD/sqFkIjCpGuv56K9sC+M1HWmQZ8cgJZuxdPt60oLKK0a9jbSIWD7vyjA0+L3wf8IvdbtUhimuvarTagcWMcxG5dv0TSXsJv+dnBFU2vtAs24BJ70TkWt1yw5EY5inxLztclYrW5gG3NhBLXpZxOH3NeVPMomzqwX+zoNrR89NV9TP5uUSRb3jp4IeDxS95x1lb+10Vw0f/Aaub4vrdJjKubPOPZz/l2O/71pG455v69+1FvQyKISMHS9yHSrv+IbxmY4eSfYUw0H1A+E9Lq5Nx/Q6UfeocbD/avEYF30Nk/XRtSY0tfuutvKdj3kZRG0OXFrmv+b+PaRV1wflTyny4vtqn2iR94dVR5D3Ge7709QZFsehcPPMptr36VgrOGTMj81Gm256MAR5jZnmPVvkD0qG9HMy16D0y/5Ug4KMvlGW+OhtHXfe5gzji88g5WOt69hHk/+Cgj1IW2a++qfm0w5TI/NIqDHycMvs1G6+nOCcfj5P5w7/zJYrpPUTKfGL7SQMQ16OeSPYfT9/6SoJg70e5r0jnHtqE6a1THpuyX1m8A6+J+BAi87caz6Wgnl4++XhlP17+2JbXBF5JkPlLfVxGPa2cdzq5v0yrRW10hrC8Jw29PYx6uqa8nLLIe83Gv36goOo6bmFPNUkUfRX9X/PmxGiiBGbHTWdPYoUPKwdCEyCMyawazenW1sGq3k7pt+bsb9M4MBnIgZChfUlqLK9e2Jn2eoPZ5oyjKnxgU5jI3s2nd6f3NGy0mbwcGStDhKWF2uO1tVGDY81IPACMA5Pd/PRndplEA0MkUfq1x4HLxt/zbiKjfdjedJJ4QDhqmpBq8X4/QU4c7Ay/8E+miTBeZovEg06l+PcP3W9xYMrpUDz4lN17y8ZPjaQDg6V99CDkgl3Fed8s1DoQsb5OevDhXIT8O1+16QcCe03jgad8x2ZC5Vc+cQGxf+IqD0DCbi5Axj/+kfJArjwAkfNjkhCeOMDMBmVYlvxSNP5YWABEeQDK7aVCJLO2pYLph4mJFfMpKkJ/cxtqRyJgx5peJlrMJ0Uo81tvnA1qI9rbng9cuIZJGNVzCTI6H5q+EWsjtrfx9Tf9123YxEGPTBEevYsNlzVNbUIse+tQ0WrF+NZ712NMvLFKIZ6+JrHh5vUQ7UA2+Lmfss+EJiFzFZUgMXkJYWxYD9EOeOgud+0hBZNp3ChDMHjxoMtZc9EAbbHRFx57THq1XYbEYAam0oe/+6JlqA2MlVRSTDoU4vYhAGH+xNOHUf1WF1W51i1F1dQ9kN36pjGrm1LrWrwSiStVVhEyDt2LlcvvoPay1fehSsAamRKsE0zHj9MOlzmV1IJdivH0PeAzRO1kQ1fgZRWwzjapDBmHI0yHvaANRHHdgAVVFMtbqAzBbACLYW+qXoqeNb/DqwGbk3K0hGG85cu/5oCFdP9EYrSguodVphQPAUw/fOkrnxljMtUiKMZWDqGqiAOsEIkBBpiMd323Jx4DQ5UTiSvPuxOjqsYmKkQwqCPAkhkbL6dzA14xKXH1L4apsHLjAqVYLC1zvEQG/nq9UJWUbNU/DICrQqzuFCOO6BhAycSmFYOgqsho/fdfIEVJlVYmqBj1RpwxjNX34KqGjFv/qUGKFtXeaxqFWDR7ZwHnnpuGIKrAyFXXgDepduYaWYUI6KGzSOy49kF80iQeXrEDF9Xfoxwbfc5Rxs2Xb8JiUpQYuBtHVF1WTVBBGp0Hgi1/uRVDE6ZgcNkQBHUcTijJy9g5AM5tF6zDJZ1LONsvX0tdJ8uoIC2dl2D8zl+sAsykUwmZbf/5Glz1ECuTojTAdC6gxG0/+97nbwAZnSQHLvvyTZioy1rTKMZGT5y7ZNx3ePXd3n3c5LTqv/bnVw2YqO8KBQl61flBmGda02sf9JJBVWHGYrHyl1du3E0qqW1mm6J8d4BEBi13mnUs2wvP7xoGl6itTLtYSWrX7xJIZE7rSNS6uUpBFu0GuktHhY4xEHXv9FA5gm6HUEWvR0EW/UksMBuhcgS9eSxiq2uUY1l9FAusk1WOMPqxGBOKstGLhdIE/ViydtCDGzE8oDAPg5lMUUkSQyyU5SaFeViZ4oB5ozg1CdRYS6bC1IgEZpTmfj0SYwUrTPUWCkQbhUnUO0RaX6Y0t4ahNPqoMLUnKJIBhdk0J9LOABUlZSahLJUmjAkWyKBulOZlIu1TmsQSWXEMKc+TikCXi5MYNyOZFKhJJ5J5cYKlpUjWscIk2j0Ux4wC3SbOxpT8ZPQjEZabYIzCmFKSnY1N4mwoR22gMHrKHDUnzkL5CYZYHORn0SYrikaZn2DQNqKcElhuEuMJimJqkJ3FNJC+Vn4it5YI8xDyszIdFEUf8twE1AizF1mGqseRyNJd7IHOhDAbKD+JS1gUiQwt9skPcGBOmMpRoq8wIkdBuxuG5anmFAWRqdubpCDKPFVbJcpmjlJmgsKw/ERmQJSj5OlRGGNYlpqQw0A5ai5TEKWRnxOzjhHjeIsMLaZdFEOrzFEw7BJkrmqPoxhv5SjRnEUxOo7yE5kwhsfI01MUw8h4plomyOGxLGWMwhhHGQrGWAzRJEeL1VZWCJRZClZHBNHKVEtLBKksJTpDFMNQloLmnCC3ZimZNrEY1mIZiswGQW4gU69hMWzKVaMotucpMW6gEHZgOQqmE2IcGjdlKDGdoxBGtpKnBhNi3LUuS2FaRhHY2MZMxYQQnUfI1JtYBMZaLEcZO2QFIB4iKUPBeo0IxdpR8nS3HcTDQ1lKdFsoANi2HmUoGPSIUDb+IDlajFZQABjrUY7KjU1CNDaSpY1ZDOLBcGUomGERwIOPGFl6nRDF1m0oQ4kNLAIYXJ+lYKtuCkAed2AZSoxHhGjcl6WgOUYRiFXDeaq7HsV9DxD5SbnaimLHGpSfyGwSo3E/eXqGheAsJyk/iTUWigAeGiFDi90eIYq161CO2h6gCMK2LidDywYtYnTdh/ITMAhC3IllKGMjCFg+5MpPsI+CGFhEhjKuEGQaCSI/wRaKwdmslKOWWcQA9w+aspMYjU0ZrH8ZOWq+QcqQ+CORnbD+jCA9/jaWlJuUWUUZsLsetMhNGJewEGnkYvKzuEQOAReQMtSmLMaye4j8NO5hIXz3lfkJxiukNP7SKpSZxHATCxHcdg+5CdN6GPJd55OdjVkYYH8edGWnC5QU0or7FJkJrtazovDRi8wyk9gYEAXwxx2uvATDAWEGy68n8pIYrsdB0q+xvIS1dgMRl6zxyErKbAYSvu08lJWAWSDAz5qel8RuZZFsPoEyK8HlsSmOJDfLSmI6IRDF+vWunAStUST4yP+SmZqrRGr8ot+UkZQ5CEW28ncWGYnMHhYIzv8NeU4SE7ICgduusTIrzRqE6ooTzHLS1iwWWLvIZPlIK+soFBsbnp+RoFoh2tUnmPKR2EKx2GjMM8tIFwl35YkoG8ElsmLxEWZh+WjWMmI11pyEcpExnqNY5LtaM7BMJFZXosFY9RgjFy+qeGSDjT5ZJjLWsGAwHjoFZSKxE49sB71YLnooHuDe+aZcdEkB2eDO6VgWglGPiO+b6cpEnX1SPLb7IvKwrHk9IuyecOUgMntErJM9LBMto3iCpyCysFhioWiMhadguWizkYk2cepxeB5KXBihaJzTksjFqz2iNdnTiUyk3FiJh8MWkJGvoGDgpFE8FxkXidZ4HGWRi2AzHHEK+VisKQcT6XFYNoKNsSkUZ96hGUmM10mhGMeNk5N7Y2I1FhMpGymn9WAy18iUY+MmORLl+i1UkOASFgks3aYqSGLWQoGI/S4lWYwnRCpeSi5JMN9AoTxSlkR3PRLdae+ikoQxI9DElUNSYdrG4hCHzTsqSnC1ygoj8xiiKBtbPeLM3C5NYthDUYjV/fI0mhNm4uEphVnW249DPKSsskTWhTB0R49gFOfVMKB/GZUmcQELQmxslCc46JqieKdBLk5idUSY1ynR7TEKQYv+o0WqsxEFWxdRcVLWThiX+hTozB4WgvFkWqg8wZwcgTIXKdGJjYYpAJhcRAVK7A2JUOzvkYrUfIBCOKgZJdqqEREa70wuU0wjUK5fp1TvoADY2EGF6jIBiquznIqUsReBcQujUC9jETwDy1XDbpZ3ss6SfDXbwD+uzSFX2/KWf4lHppSWp7TQ1L/MDYJMbQzwXrn3OClXiQnmHdtX5Plqm+wcPJpEvtqVOSceJ2etV8g15XSFnD0Z4Lts+wDLWIMt5Bv7U8tXonbBOXhMOV9hrDu34GFKdmaK66K/T8pYMMV8u7ZH2Z6SfbvcMmWtec3kl4zrGFl73MMxcuuRsiVGPRwXky1Utvodz+D6vGxBd9W3m/VF0ZJVu54ZlyncmS3HZMu3UdmCiWesXShdYoQ5drlL8V6u/DKe0EKla9JDTimnQ8r3qO8WjK+hwiWW+ngt9tYtFS7o+gUXZRTvxgA5lXiYAlbN8Nq4SvGWsYL5pMVsB5UujDWcTuxfKGIzTC6JrepO+YIRhsuZhyji3QqvHiOVL9FvOkXrKipf0O/5lDgcU8DFYOjVrYapfHFEHsEOmfItOgM81oKLWAHD1HcJ610klTDouSSmO6iEGQPkEFwcWhGDCR6LWxhlfAVzCPYLmTHD5M+ieQkVMRi+yXA3ceGQUt57Dn/F+hIqZN0XHIKrlVHERROHM7fJKmLQFPJGpk1EIW8Jh0drFHLRxl+xvYnKGLRryJ/NfjlrDHF4jUwZV2bgj3GFYm703FFOh1g567gDnSkFveGOGAzRgxuYT0ta0x2x28nFTDQxZ2CNTDlv460xRg9wYJ2S3sacMS6gouasrLlNORcdb2A4QsUM2pgvYlCnpLdwVkxbRa3pDWw0raQ15Exik6yyI7QXwypROWOsY5RbCZx9S5jujmhWyJkRZVaSzA0oh8Zbpaxo9PYC2Ug6P2jU8HXBMiotkjBnz9UP79xy70Pbdg1HOmTW0Y9bNP3YTWChdBcqZ2jOKLMDm/p37Fh22cpx9t9Pe49ba7fbLLDzqsmb3ioqK7K/XTx1bOf9924cZU8D25sQQOf9bj91C7Kdj5I3ndn/N9npDFSmM3/NXs1A4gAdM9h+35c8L87ZvJnS1xUJme2fauRa6akEgZhQITKt9/uqV2HnIbw1RLcrkQDKkBBmRmH1ifT/DcRkJy1++cs/9I2yc2DhjdP1RjJaWx6+6e71w61QkLyhxX+P6iJbjpeTBqr0R6/mPMbveHMoam/ZjpMUlEiD2zf8aOXI7pL9/jeiPrtIrQqQbWmCziQGnsd8OYx2LpE4OZukgJwr/nvVFACz/fDyTFw1gSFEFUVvcC4rs/B1VjsLh//3v299UanWn0zagOUSZ/x7VwOOEPsTi7YaNXVWUNW1ZJzDCryZ28ZkYxff8et/9jZA/YPDg/natW2ktCTS+GfBRckBGn6doi6xnKjInLPJdZs789uX7MEv/XUEEBhHO5dv3PhnktT6xnCVTGDROs+8HrLmBlQJMeHs8k23Ys7MRW0q0sOfBMc4VkAGjr78kpZCbAsm2nTtNlMtYHAHVZ2eh11jeDuNdh1+E41Wyakl2Z9vP6RkEMQm0ARhq29S1EKsHkUVGWFncn5D8qasToBZlYx7vWQCF+Y2pEWQs3UYY8KT/d6sJveXRkW7nDnStaO4u6M6e4Yk3Suu25jQ8rEmCRXGlo2IiXddvdWjHmvwusjjX3B3VmOVCL/r/qOmHTkTWEi6J4y70ESYXIxPUmLTTY8wuWndjVI9+rFqZHpnivSnhrccqqbSN77c6HvSy56ysQoslO5esPYQJvgNFZjS3VIk2H3rpcNMtv3KrA5GP9WUaXiWKHb8C46767BKkD77HQ/ovf6SS3uPtzBDoLtS/DdeTkwjyYB8jACdxo7YEYcb7r/wj6BJCl2z01U9FbEeVYPeMjqd/Mt4qw2tN1VBxTe+VLSMAMYvefRdbgOYSRNWTrn1Lgsm9gMk+/GyR16+eQwYdgqBOH7gN9dfsRlcTLY/chFlDejfUJHEaMTpy56LVqcWbdf6b1NUAXqWLWchM9h8enb5pdsJwDCBTiWZMThDTPQLiLGvwa136Lbauw/t9sVZy/6V968dGlt+DZiJSZfHJfLqwc5tFYFhD52KaxsL4a/rQnNVosZRA5RYQPNgvvb0e044PqOT5BDf28HEP4hRyuK33nMnA7TXJoNWe9BfGkyfwuiundv7h8ZGd23dMg64hahiyYX9HjUY2k01RbfDaRPDXVwWF28yKtk45kRJC6B2eTrYfcnNQauVOO34mp9ffQM2cTdCVRr7d7RIAsuc7Iky2LcbCioq23ol1Rebm1YNmNVPRfMCPodt/B2qRI+sUwCSWAAMhu3R1Wevj2sSZhq69ad3bsDExF/IDMWvSt7kWEnIMEyAGWYCSVTZ7S9S5YyHMVXCuEDWSdYYI58wfrzTYvLEQMbZJTAD0KBZVcksR3MgwINJPBNrDMr/Iem40xog6ildvj5F1WAjRkU3MU7Ui22yV/I7fmVUcanOeUtA5rSOxGSeFGGWjRsHrMRT2ZbrpOptpaLGmFNWz+O34EebTJMmxq1zO16nEJN99gJxfkJqM84l5tXrR9WAwQlmz7+I5+ErvleJUfcu3cs3Twz56hUE7VXcOmCq3E4qahqiY9R+Dt9dM19BBZf6yIUmDy+Qmb7babPBgzcS1ZK3BisilpoAZvzHc8g30KmPD5skWauNlw9v0gDBsfdi7YakK7FqwWCzMgMhjOrOX4J5B2dMxSYH8OPpTYgxszVsajtww5iralGZ11f9nJJ9z1sQ7ht9S5n8lhtvhRC+ZDVtOFi5kmqJQUOVIL3hj5+teP3Xv4kQLRYumLyeE03ePghlSoOpDcn7b6gYDDWoqr5s9PQv/TBYCMDxR2OTYqwgF0RKAYhdm0Q7NpZhlRIj1eEtX/HHiWSEeWIRk7SPl6UByvRf20ztSFw34qoSjHp1tHgzWhDorGJSYMeNBhAjT8doT5vWUrEm1TVBJk4TBTYpU+QFVrnwi8zUlvCh24lqvYBVJrDvwiajgTlhVN/5b5z2nGIFFX+OTjYGx9HEdWsL+eDVi3T9sNG215CqlTsaY/c4Ey2WZziRVDU5/0tqX38bMlWq1tFgbOsHTdB8wwdTEdVbfR9qW7ZmB9VudDYSOzfhmpBFc+4D9FQOfoe32hbNIVQxdTJ7PnjLFkIHRqaHkz2qmg1dRNs2m/H+o7FKtRIdb/95D1DowKDpRW8Lq1RZXJks2pXrw/86pVJi0NP5uHafchLSgYge5oGpt6TSSvySVLYpC1+KqLJYORzrdHAN6SHSgcAKTk6rGLZmlZW07dQQ1ba14+iEXSsufATFfiVusvBhFtUOPx+PdiVr7bRqyWpHd0Q46867BTedQlyu4+PhRKqSl+cZale4dqFKAUdinRAyVvx1NZbtBBjVkQc2F1mFyuKeXYi2LZyKGyegjohwhi+9fJjKTmot46FYUDHdRNFsX1Y98dgU1hFBGGv/8CcvQj5hG91/Vj7OcSr9O0Q7b6picPQxdErInN/6gd8jkUGWLjrgMferUqqQ7OENRFtbb1atlOc8sXOCbEbrM9/jKbLJqgH3vziDMlHhkl9+k8yx4JdrXZWixVLUOYGUmXzg+78rwB9j953xnHCq7PwaFY7L7/9Ey6oVvLgnrIMCKTN8l0febeXb/lDZgVNRleS8EfMM2cU7UKXg2KfTWYHSAg56f53F/deYRaUt+AgtXEPH9lHxFq/DOyxQyv8C2H2X2BrEqoTx1Bh55jyhT1Yt4+nTSuu0gETm/heXgqoPazj/aEqq7VpyrFIHlvHQeIRIlRL/+ybXrOx9GlYxi8bbrJU6LxeVdRtZpYKfe1syz5h9El4xnA9+7bDSuzHQ/0VU/O+p8EzPoIZG4zFHY12Ykb9/JaqSGq1/JXsmf6mV1UMlx7Tk3Rfir1ZYVMo2/YVr3jrx2KQaYGJ1Ieu+YLLTVSXY9TqZY/BKVAtkzcfKu6+Kl0hUWWxD+G0x7WWIekZ6Neq6tOAl3qpU4gJc19sRtXkOXbjNni6iSip/Oor55eWxbxS18Zmo60p6dpMqR7r9V8gxeBtlUZ8hrOsSL6GskvGvr02G3+IMGdTSf/hEjy7LW8ecQFQJJMP1LUZtw1794dRtwZkEVRZtw3PncqIuonzRnyXrrmLqC2WVggbmmfjLphQQ4O5F04iuKpVLW1St1UCOhW/8vYE1TnvT6Y51UcFbKVPF+m2c//56LxSCntNePAt1TR6LjseoeK/jW9iq8+FgwZxT5uDdEjqHKKol9zB7GLIhTj4RdUdWzngV1e93kWvSEgoIPDhMdMceLyeKynX7uG46/gwMBUZah3VD0fMOKi9qQ+SZ8/g5oiH+thKs6/Hy1Ol41TA2cf45CsEba/oosS4n8RGiepnrZPllZfE4Y4DGac/qQbh3MSmWLJFRw0uV4RhHLMIGAJz8gbPmo5B1L+VrKIvqiZU+rp08v/QhiOnP+Ny5j5+DrEsxZrwEpxYT5BcchRijBT0nvv9/zplHl5rKN4FqgGYdgePGReQEmBn9mx8wIkV0H0b6qwU1tLB5yLOHHYFENvojwJG6i1S++jdOTY/CcdMOviplRjcuW1OCo27C7FdvCKkej8XcEpsj5AqQ2Lp95fJrbxkHrGswNS5dGkYdjcc3srxKPDY0d47feOcVV9+HugZS+blvMrRJNYDZq7iduJgWOCwc2LDhU7O6B9OM9//nO149jCpnHLZG8gq6mEdA4HD60x3vEva8+C+vjBrA1ClySnfYJzkFKGT9I2BdgrnFc2kVlbNWMcVt619BfoEHI3MpvTuA6H05TtVloo2cEr1V3zDnqS+YQVhXYHYCNTAlXoE5BVUH78XJr3wWsm4glecoUtUUhd/9u1q4lV90D5Mtfe5RYB2fM++5VD183ZdmjPe/AnPKeO41mHdY0Lf0CUTHZzqHKCoG/Rc/AjLcftO/BwAeLDpuKtbZuU59mYyKGzN6tnkYXlu68x8hYOKQp8+k03s/ZVE1mFNspJ0nXk2QRqNvBljnZq0ZS43Ki94FXDfegGLASk6agalz0/OaZpUjs4d86xGmGWN9RMem4pWIOh6SfVuNA8TMYbxD83jiPOp5c2DyS8bAAsEYGEadGXoDYbXYGOOYif8rWRyIoXWoE7Py2MdTS9GdeIb4rr9MMhOKAWNtaR2ZXk8UdYDODuZY1l9+yo+/VkBGigBxyy5Tx2Xl3JfLqKWldVw3/cnHvOdXPLs3S5BNCDkXaePvjc5Lr1GkWshY9g1kpMGtJ28e7jc5aoZOkEemwx4ZsI5LPa8irBYYPe8QBrD+9GPz2XQ8bHDaLOQN4oiHsA7Ly8XTceracA+EyECaba1Nl2c7O0u8WHXanTqAgVwx5sdwpwWvJ1Jtaph7xwqMYyfbk9rCmr3h+uHB+giw4+QDshNXh3dU3jrheRi1FXEKIcucXE23bjz86E63fpwhF9CsAayz4l1Eqk8VyPECHZeB7trG5tZ0ZXW8OkyQpfvPRCI6KY8nP1ZOfWvhnFoyA1K7O9s6vLJ7sA4ZgaEwnz5d1kFZ8U6iTs3IACEzjnaXtt/rA3crjhYx42AcTgft5bMOBGz0omhHdcSA+o33e2Sj3+j0gYyO0X2ANbCOycqpS/fEOGIEi3e8wKC/vjKc7t+4vFHjRDMBuqeaLdQxwaMaQjY20kFKZhydXb1y/eq01Ww26zWOtTPp3ESkjdvpmC2Kx4WxRjoJQIBxdHXW7g4H/fW99fGo29aZMDuTATIn8dsdpk4JFj4OMxBSh3GskLJxbH28PBz0RrP5fNRr1Gq1utXbrXqtJs7VYNttf51ldNCvGlMTrrABbHocFTpixvFVq9OsparRqDc73X6/O+j3G7VarW7ZrDk0uHPb4OhYGc2mpoPUKVnMeAFhIGztNXS6EsLMOKNqVa1SSskMi9b4GPvpomM2PWNULlzZTW9ZZjFxTtQRnWAYZ/Z9qaSTeg5l4siGvnStiWmus4iOPNITqLNYfaOR8b1cOBWrEYyNSRnPtCTktTq0gWU8OImoV09BzhfHIKuVkfmOx6h1s8x7Npd6a+coynj4354WXh+PJ/4eJ+Mbf3x8WSOLF78psp7rHa9Ujbx3cQrLeRbzP0TY/SHYTIHI/EuPphbCWXXLGEbmV3G0g91jChnrLr0XI/sbPWNjpHtKcmf0xkvX4sp/wOi6/8lYtntCkjnNh3/173dj4qCgia2P+9hdyNJdkpSAHXf/+ldbwHWQAMPY+ZxnNwdYlnQ+kjCH8Y3bl/3i1jFwxMFDYaw8826P7wFmYIDtIUBgBjC+/L5bL9kwIswRBxdlwI33vLmzN+JEAcbeh9Zu2LJx+ZWbAVwSBx2FzGDz5u5sc+vo+VOcPTW+c9PG1Zt3PXzvyiZghhAHKxNmQGu6cOH0Q/qmMDY0uHP71v7t7GmGRJ4FAFZQOCBgpQAAEDgCnQEqvgGeAj5VJo9Fo6InJCc02+jgCollbtQt0qUJmZ0eb56XH1hj+Z5dAQBrhpgNps0IIX63fvv8jsOZF+T/3f9H6gfHvjV9IyweDfavnFdK/ON81/+l67f6l/vfYb/p3+E/Zj13PXj9QHwj/q3+o/br3Sf+9+5nvm/p//K/6P+V+BX+hf5b1v/WJ/un/c///uX/zL+x+r//5f3K+D/+pf8j9x/gH/lX9x/9n5////6AP/V6gH/Y9hv+Afv/3Wf93/Cv3UeX37X8uv3L9Z/yn7J/g/4L0XcvfaLqifN/z5/e/y3pp/6fGP5s/7v+h9hT8y/t3oIRE+x31P7U+wj7nfbf+9/lPIw/5P9X60/Zv9jPgB/pn9n/7P+L90v9t4uX4X/jf97/Z/AH/Lf7r/4v8R+aH01/4v/z/2X+4/ef3H/pH+k/+f+s+An+Zf3L/vf4v26v//7s/3E/93unfsZ/2Pz/OxAXyTYNfF36xMJt3PrGSYU/2RYQGLBSiYuVSg1TDttWxjIitY3nJTzkp5yU85KWjOEQHqQiQFRxREgiNi+QcaodmdJa68ykHi/FvwyxduHpG8nWPP0zgYmux15bWExzqwqTYVJsKk2FSbBYyYIu/ACpwwoQbrbUtViAieP+r7RRddQh/VwnlvztXtw6zbxMTau/HLQg9DXjbod0kOEISROuN6PLwr/oV/0K8Ew8sOBw2WFPMq99ikhhvPqBg5Ho37m7NMIoxrGLciMLRzKkrkP2Xc7kqExWsWuELQk8P1QL7JAXW0hc9DO623dzo3/rrdwz5r7NixlQ3O6wWs0m+G/G9PUUNf9Cv+hX9wmu7GfxG1Xf2R5fkLwfSd4wflyl3QPvYmudoOvuAU+Vubj/QlxCN8VTCOg+pqbMcxh9nWF1h3AXZ23yhYcvG/UCug8he5ocI1YhtcghLPvTm9R5YCZszEEFD3UrWhnuXp9lRB9rw/YgIC+Sal46fNjE71rFdBtDZZZB4iMyjJLtkQKJgjVCwtty8S3DNPZM409b2xk7Rxd3zVvEpC1v5uQ3u4b95y94dgGqTxQf7lVa8KHyjJ6sUh9ZWJMismdx/IbL2M1xyjgtV81j559rGlb3QCY8MXhX/QryzFsifzbGuWS5vzBIwChLaG9hwqsXPR7AmKQ6dhkEhbRLLXVPbLUMJ4lJeUQtGmZ3nFnQMaO3wKG+wPugXjJqAXNmAbzn7Qw0zsud/B5/KY+RotsDbToTq8JRuvdCi48wMNRd59migeN34lFG8Q4Xeu0VLX0qwjcEt8gDO8oJxHsPhnqRVAufFzx1QTaB8prE5v9rkHKLs7itkQor09gZITmDR540PS+Mnz+AiSQNUGMLD381sSLZ/DOMhzBR/nY27qAY3/9S0S1pVMVijT3v+naXHzsAWewzc9sRSIJdqymo07HTlwUKorz+lxMIbFLkthFkky/5sxA63ikCvZIbykP77WTpcXzxdkSgs4iY9mU80iKqMsE1ns0QWBd53Z+LeNSUatbIdqZPmH4+xO/Td7HRSpye+B58TB9Tip9rU7+GYbVB/p/lbM1I+gzqB0zrXCEc1iw6jKFWPIn55DTvyquojuwUMkIDaVjQ2UdKLPgaH3l+1hovgDNoxr30LVM7gt/PI8zJ8/36rurnAU5gQ6+GgmNLRvgvkDbm+PSewEsN5cFi75rnQ46brJWLZk3VbiGtyPrkrKeFe28XT8vr2Usd9UI0yKwXPpv3kZuwZA31KWKbBDecmjVA/uFLoUlQbT9FHp1FiVW4oDUq5cOCoTyU7UuZuirQ1vzXViDF8//CBj55imOP92XQMHSJk9AJZ3nO/MBB7X6BrV/3m39fr96y3wuIfOeUJfvtx3inrQ6HYx8U49D+L8wxi6iAKt/X8IAgsg4VnfmYhQ4bwygXZTIjVNhQXcbHJAZsGDjXOGD9YlPmNKxyuJxzEV2kmQM+3HNKJ0YAgxfGKFngP9tt0zcznNBqnhIkiWjviq5eLEJ/2a9U3hzbB/tSWO1b5eNC4rOGextLSd+fu3lh+WtVhbSN18rg31As1jzceYdrUqkUtW6l/EmomJjTFO3Q0zMFgBL8vcvtJoFY7oQrub0+CcYHl+D26o3UbGz7NCSZ8BZ8EBpdce9mFYG4dbpQTMCSl609zKcTEM+YVHItPgSCt4f3FiTH8vsNXc98NiZY4we2hIaDN5SocgcnnbugTYorBIokap0sBAwEcjgTaju80/widj34l2/K2rDfXv/0H3Dm1ifZwSTOm76imfueZCzuvZDz3rTXAI/rekjoEdq+nZWMEZsWp1r5/Rm4S6JOKuxAl14ptUE4DGaqG/hELt/aLG0BXhsTCCfuceswqNv+53fplb9O+t0Emc0BT59WdHweFkJiV6nqRi4Tlbs1KxHRnBRrHHh77VDjhRPTm9EExVNWcabd+oNV1IU9eoAQFa/0R9r/8XOwS5CwYnmU6wkUjoMsUGL9FuxJnPog+TREp6ayRLeY9qGgeEX5ntbprhTNxGhVonbbHt+N4oEou72KAsZXmpLD5aDqyOwvoWZGd27ScC3lp8cjTR/7qKB1a3iUbmJJXSye3jgRttYOH26GyCNzcyfq/kPhCsjqpclQjYKchUsJKCb1v3M3M/tNo/cWqYfkixUnQsRuZISDQ2X46GjmXi6D0xJVy6Ft3lXryJeLwNeNfKuKzirJL1dZHo2eHaiEIKXhakc9/SvXiNqT4HYNFJTIqLRf3fAhBUzXZa/gbe78QaT1F8PjPxptHgyb2nPzUXoJAagokGUrsM8QdWIE6BA98XaqXCyHUCbO4AwiR/+E+QRKCL9Fn6VbG+SL3Ygibuo2NdSRe06TT+0OXLb1MBYuB6ro1IU5CXX5UuFonwzIIhZtTz6F2VUHo1cOqllIBoiwr4+DiWxUlK3EJcz81SJeQODmQbCwWw6Wj7l/tB4EKNzQLQoL6pFHcUHUF347r8S90/uwEGO9XCws35EPMo/+hXnfU96kbnJzTX3gGWe0pPM7yyOr8inl6tQloOtdX6E7b06S1hP7DYADQdVlYr5zq16ogZWTphRmS6KvjLZvIG3euhuZ7+Q2UpX/6fE1uXjuSbyuewhqaqNBB7V74R+RdIGC8Ofu0IcF+3mR8lNYar2UyWAI86+QUrI/DygbcgYCtPndFkDsYa9G+MqvwOfrM4IsoLYDbcUU7KQeAcNaMoY5OzEWDaq9UZbBoChTniLhXUFZxAE3HMVVU0geThGOVJd2LQ343UVBllioGMEPFbfY0fdXSz0CCuVplxdJiDxvCWC2fnJxP0h+PEWSZm/uAZHLGj+qfYHH1+lzeK5PHaUTEyLrYYoqOQUoSoqsClOoKYBIhp/0xsMpoOehIKYJTdj0d5CCGhMzfhrhqosBdH50qz///lD1ct83IqPxAhhwUzuuTot/WbrgP9yuVk2EnBTgnzSbBYxCntCTyuQcpFgff45QMbM6ZuszS6mJgjW/JUor/VY2lbfaPaSMvUbM9UJVn4NqVyJv55hh5duA9AlwCP2I5A0l65Z+WaceEry9sLQvXtQwpAwI7Zyc73/TirNZNEoch7JltCiW016k66Lm5KkHLiEJWC55yRTWufqpoyVkQzY3JPb4OFipFzeBGrJds8zMQQ13qFvq5fXwxUznur+c4HePN+ss/eVTV6VbaoUodECejehFcqstfFTVdiL0pkTu8uYJR1nf/xOFLtCF1c+SnBmcErK7wrzcj4ODaDxQ7dMqG29qLdTt/M3GpuwqVbkMtBeBvi9e3gbsNZU3UlxRRYscivct1alqlF/8t//bEuz76XcTU6HI1XKtvALhhyrxERuxpsq2nCQjfIpII6FrCgw1XmoZl5HMh29Dov/ey6IRsOOIbQmLwmpNp2en3El7/NSJpvSONYq9kLI24Gh9fOAs5jpF4Qbbz9GCBtlzJ18i2cfISnoYlerW9hFYYTOaoL/pPJOg1/4hixKHBEq6qHtei1I1Vea873/ubrAepSLznOLyhApS2enunzmRDTQJS7pCzd1c/4i40uE42jVi7Cj8R8HJ+fb6DqGckQSOErM4Rlh3Frd2fs7ILC2NoxhvPbLA9DgVjSapZ/QflrDQU/kDGKsyNBGB241QZKjfE8RnBfxcuGEWJ0gGelk2v85VAt+uLSVcn83dDWNK2DdX+O+2NodX+uaF98L8NQ5LiGTtsa/gWFw+hUmwRF1FwgvQ8V6uOJX6vX1yYV6m46p50XxOzTb/LiKS02D6Yp9vZBS8dol6rzFAb0fszkeDdluCVRuvaTQYZ5fSADC6LzFmQIQxwZeWqOISxRJStiKTni39R41TzFmH22f2FHpoGVLU0w45jeckCTwoC6liTdI9uEG+iZz9h7Mqtfm8lC+Sf/+we47l+fd5nAL9xt49ME8NvUENyYFVAL85E5CX/s4s8xrxOQy76RXLlA85MzTt/0JvBH/0uNbxYNNu/yBucyyyUzOVD6dd9LxqhvNF4vG85Es7nTvIExx0J950dzqumYlzFmiKuBHrPuVE7SObQk6GkKlfgeH7vT8TIbVAfbNyy8FM/AR9sS2+ecKY8c43jzrII+vFxwDffN8yJCR7zMy/O+d4RQ8VhTeJ9/5FRWf/WwV3wkZmRamc73iPT11N8q1byR05gYBUtXe6C47h+Pncyab89b9WJER6E3+oDWHFUoVUQlw9byz3Y+SD85/7bQnYItvZhAVZl1NNLXvT6Ifp/x+6WXFh0n0k641k+q/ViKnZTdiC6Gf6iFVnu6ux3OHUr0XFkCt64d8ePrMRlPMtsJlvuFAd4xGpjWIa3fSwEFULwLFjZQmT2aWbvERK6ksP0+McL/hv+qvEOoIIf77DOrqFviDth2NfGQntoQMXUA8Zt5cHlUcPP2I5fvLtkcdNimdVm5YdqOBoffxVcevTqPLIqN7ajBISJrrpkXU14TVklabXk/UP1QMZhf/wK6P6w7RdZ4VQ6u44t4FoSUCuW/QRJbZUHYXif/kvNj+648oLoMBbFheQS7h+Cu4PyLVgc3lNvKtpwOXQNVtrxFQHdx97Neeg1n4H1GLZmNz4WL+xyW8laPMzbzLYKJ8fqceR4x8cnvu/qF1nXl0XfhDynxidy9DXJf/3z79ERDJGqpEWSJxcQjZGJ2OJc/xTdq+3fZWBDbcQyU0wJJDLE8JyTJ0bHi14h2y/CiXTaTvALduCv0LJHMpxqsZyN9GG3/PoxOEnk0q4nO6Gr1DCh9T/v2L0Pp5QwDxlY0GfOJDfLvM5fZAjTzTDoH33YGTzAZ0jAWBL2Dg/1vcEbY65kiqVz19q/qdKKppMMHyTCIB6M6KLKSR5RvG4fdpBv/1/CLfzInVLPsmGG+q8PP+ZiVNIr8AQpQdzT6lSLX+q9d3wPCjC+U6NANZv408K8hdCidc/DFVP5AtdWC97U85NgxCTExz+Pj2d/uuQCmpyN3xhUhuZQA1W2EIBZKtdbdcYxWPuqNSjT6EFjTT+JAvzq8GQqvals4oFZA4CIgmlRObYgwEBeMws3AFdC5xLR2E1guCSx37Xnta20tN8Q0YR/7t7HsH5PAuD5S/7qHqpF4n3qT9cWO4B09ueSb5DCpPLlhcLRR0Z4Mc8k2FSbCpNPXh1M7Leu9/4KKEtZ4g2k6DxHk+GybT/AimY3kFaT8roSo6/+1MqMk6FPsec2e1X8R6ZzcWCjrvDDwwpcQUrCPU/UMXhX/Qrrmuq2GoWVQZzSP5z9yR8VtLnLy3TXo83ZbpShCwx4y8Jf360iwmssgGTV41sxzgTgc/U25aXQ3P6LDz6lLlB/KfQvtP5zv3tPLUQsVG7uk2FSag/QKcPz+Ec6hf5ur5bD3j8hRCYkBkqAEDyVda8JeU6/JREEiP7R+HCv8b9Gjv2ra1Gd6KmHd49Oh7SKYEePLBTP8poXlI5RH0WN5yU8goH9ss8NfH6CDqoQyjTNyJPDy3JcJYxgUlxNX/0K96oktvraGWR1g9+TUGXbensYg0MuRuAzo77PvPu39075JsKk1Oey6W8Hp7Wfjt47buWmXGpOHV1qTXWM6xnhkYjTw56vA+SnnJTzkp5yNAA/uUlgAn4/oNFUVIuCOgyzfcLt6kWtEIatbmwaCy1kK2CxnCIpgzkXDM8wTq/1QPrLDZSSPP8BjWlgRLEWirHeLYDJEuoeJBBgo50khU+ZtDKuOmXAbDIoY9N2LMkmKJMyRtF/YiVp/NzBCCXPdK42BqOd3vafMUaCWDEIjAbZD/Jmq51BNU7851nLloYUst/4wC1VetjUdrBVVLFP3QwmlmOYVMLyMNFF9z5rZNQWHfGQacCUlvHS484eBh4aNWMxeJQW+1EweeoQyeFjHydO6JIY8JKQxAqVIGySLcIkzWzcSYJKpaUz81VmHtMmsJOKeivpGPZcCNBkAAAABL0ysikuuy6tFax50eAcs/B7x5zYFytcNZ27YsbqenPeLLsnU9FIJ5aR2ULKNT88i3jJeMGb80Xt4rgDamXYpSXi202/JdPyptw66vux1lMbJXsmxfTj69uFy1MTZ7q/sbar7kQkFo2AK/3/Fh16AqI4zVuEXPVNxMlkBcepYf1QGjJoaW4JxFzcUtosfpQYkmOvyQOl+ZlGDL2FVBQMPQ7v6qtEveAaRvzTa+vvdidsCRPH/cj20uogRpoakQCvELKKclThwEoZGtL6I3W8eiLpxQpOmZQPy89ab1n2YPaVJV2ZE0nbYukFJdRTFkxFiFpMDT4u8WP3uzvQnLpoOCT+kcFkaxCa8GZjw7/INZykGhGyXXgyGxR8qe91rEnMxMbCmh+9saejMh4sJ/MqywR7wUCuN9MXxJKRyTVK8wQyLH/1clRe/VFTBwZhD5j94nvOhpvoXwIzAOEw5lFbfLdiHnP7Dm8GoFZClvyYUfroFQb4ltt5soU2k0eGil7mfE93gb2QthKeYHECTi1VfRatYKOeV/bIBRnAcKwfzGqWx82F/I6XO4Jb824D6j/OE58ZC9fboki/bybwd7K/h12lkPec0cTyKHwAAAAJ3I+gX6mRxklTyNodhOs4U4pj1OQ3iXWO9a1Z4hQXrfhNQ8pPhp1B/E0CfVuJaqimg6lFXPJEkSdphNLLu40wuBr1fmnqJl1FWF0E3hC3nIPsGm3YpRmlZmViIIP86wP/oArSPwtzgod4/hkxsq4P1Gab3DZzmFSqYaf1LP0O6oJRRl2URBCXJ8d4zXzPYTKid/27w9VeOvTWckViMuzbvScgm4BXGOHDGsIap5bfDLCtEVnFaNbGc7JEJA+NpaXrtBNQab3SNvCIZXSm21DjrD+l1GqwGB4kIdLg7quZgD/m/7ewx+phPNwdrpuHxj+CLM0MeLv4KfJasfYQzIRYwMc+rECeB+MQ2p152G4JYypYaxTPwr2nrMCgqmhubnZsf2gg+ax2YN/wt5R7L4SqNg83gfnZZejojDOi9DC4BpzMda+NJ5KMjuCtDjXSX29fMQQPU/l/yeXEwcb/h4osBl46YD5C+mrfGnvRAIVOopLGLLk4iV9UzdG6QWnFy1usPHtzai7cCx2iynWlrEJVPyP1rPOFmpyodlYVKsxYKgNBEAtLNwQ++NsnnhduljCKEvVvYSBcnEFcVu1AB2xB1i/s9BslQqrC7cwKYifJrGpJFYFpc+UpDjMqhBFbmfNqSf/T1Z90Ab5AArBtgETvA/r7vyS0Pezb3WuH/LptN08S9GrUtFF/l2gQm6bZIkLDTvvKmEyBV3DUMUVVYYeOR/HNNrDtmzXFyDDaIzyrrl9ynvbvKraDcnkCtp8SN4taaS5N4PkOV7KMWV0V3jBd0gBTEAUDRBE7WcUJoMMEfCXWMpz01cCrN9HUTvfwyqwI7qEPM244pHCSAKHodOTlRrc7kYBVJgj9/MzCglaZphzy4vw14VGHKxSk47I+INd4de29+oGlUyHMRfyLsbC5AU+xcZZjQhZB4pzFz+FfH0mKK3LVTw1wpQmuyAkqBe2W/XystcIk8etgAAAzZEyoLFDDZRpD3+26wmEAHq3nQ6ZJvsG3h5+v4yJKiJjeaNWzk5VgGhsFvF+13PAQH4c1VnWq13b5NwXCJtTDLqekmm8m/z8H+BiKz4alhFOCvqvmPFGU1pBxSS63+a4CKqLz4wBplIQx8xkf0H+5ePn3Y2B0WRmDL4cJzaZWYt2L7thUoK3MSxG+U72ScHLyHW+zu/R6rHc2qaKjZJD50oRKF8b5wFouItBigzHOS9gJOOlAis2dsoeBQLh7JKSbUurzmr8LWF5smFMhvNcEVG/INmRzbBQyTx7OAgQjZT2W9lDXF85VY2HoBSl+BtZpPns1kOvG/NwKB+8ZbSHZh3mN6wjWo1IxYkcAdtACDscz0MiZ1CFUdhQlkMGIbdLsRWFW7ewY1EeIah5aB9gREBKRdxOYttounDlA7+UJp4Rxbc9oLXjALfxwn29IKcBKNH1KgH7AcDYP1dbCJUqPWITSconpFWD7EzoLvzw9j990TLT8Y1mv8dAfw2UsNnK4jc4C1RltsrTH0b9D/t3KFshtE1kk1bE/9ax5QueN4hmwkR6dgjx5LTmMBkmlNt1teWnBPzA8icJOzajt6LL3fBjR3TtwlUS83KzMzR8BESfYqdcD+M+VO2WniVR5YQKmZ64LdeMuvs8kK/zqo3ubS98QW93C65QKK9YgX8okvgKi5jK2m3klBgKgxqXD9iH1m6La1Swhpsab9eP2VOKlCX9g7O6k2wawdQJzupNfv2sM7TCPPc9hOP4B2XcfzrCzsv6rpHcugYqQH528aZW74atI/F1Vu03KGBdw3jOBTvM29liqcOjsbvbN8fblBdzbLMjhuNm2dnj26wmLav9OX/kB+3SkG6Lcay3ndzNqwRNXtlJT4Xof3IN7vazGIfVjbRzOa2Cv4Hg9SbNOdQlZnKDQPNxX1OTc2Z45uOOt0GBHYtjf8g1v5SqjVt/pYljthVk6IpI24zu6aS9TCrOegfQmWhcEd64IBJShMfmQkh29qySlRRlQOC4dox/+engmXgiurXKwcp2zi1lNwBplpcdQMRn+/2xWZCDwNE40wqq/JxFv9sBRqDMnF+sA1sWV23sYPp5IqpgsSPZFW3XL+nr0C9ZWLAaBUgiaNg0JPKlx14JFJGR7Rpy2Js7gJJddReuAPg6ioROlRYRTKUQ7JHphm8kw1tfKPibLmDMhCA3U7NvI9aFPGnO7gEe5F7ILPHZW+WNNs80J52BO4W8U08JIiJMm7Dv3d5dDjBuKqNkzA5/z8z5NxNUPeZ3/1iWc+e1iBQjx71QLLNv3RP/sPvTlfq0wNGP7i+JFOSz3jQvVHJb43GbfrBosqgr1Itf7zp7TGAnmMYiq1tC6oKzk/b2HO7eSn7zgyxHpCwQx8Ugz6kQXb7uMNy0pg8D1ik98dAlAOySlxLOiSc1omqq77JMcIvQlWIzYLTucR+qkMeU4WGCnJbMC1PfOUoyXX5zzQyZXi2N1wJwXlWMG/cProcyrBIWX2jX59Vw/wQ3IAA2Xt1uagkbKv9M3iXkFzeQbldNMek2cgECVNGgrljCy3D0C+gqGtsl0QOpEYppWIw80ObV93j+uyamgz3SAry//HK66nkArLQ7y7cQAX44yjCrgv+e8Nh2kmcRW8DLLzl5LDDAku/EosMZ7p1Qut7ihbANqt5/QtXTX7P++e6vwdnqJ3WjJIElaLykDaxEfFao8GTTIARhsYoj6RCWcukV2BlVx506Jv2Edq+gBvLFjBk1B2YX8hz9O5AZAZA5Ex29j5evPto62OS3hBftZEscKcaVgTw6Cj9bXi4re8qUUykzWYRmCs6xN3XC+4XyvYxxB5PGIZMCTgJXeJO33YJw+IgOyrl4VMysMOfFbZ2dV1j5dw+HqkC0cuC5SYMAxwFT3wBWZZaHQnpfABKIh3+Xr8j4UARpfz1G0+2YyAWaJiaVO6WdIm0zt9ZMt1tEywO9r6ZX+Yru5E/aUdlwTBgqYCWItbDh6kl70Q71fMkwH96HC9wlUl9p1E2RYSQo9DHzMR+XqmkSyK5sdhOh7vK2cGqkn3fVuUKj8fQ0Z0kUncPnVIjWXP/26z1tifKC4ZvC9dkMOSU8PDu/6JyFjlH83Lx3zq25x40tIUtxI95ddG1HgzrM7jNkbOzpd4B2KcShqDp9giz7XFH3HBDzlbVgmH0cO6SV3MWlgegHjaGUojYjknrkb2vwjkXt444y6E4fdIfif3HOWD/l0aGlMPDzyQCCHn4TGJ6UWGxCJIHXaTe4Wjisl53hK9ORnHtKZzSMO7OfylwcH4mFG9nVf7ts/4Q0S9ZUmOyuJYHw3MV/NFWEahfuUNblm7hKOlyjwtopUVyS/3nGuOgYnyuhRZ+b0lpabzCNOCTrUX9o5H9dxXenE6rZF9DrM2wCMw91Q03ZzL1vkxMRSpSxjbNu6+zm94r4LxNwrqgHgjixmXVLaxVc6eGdnX7Iz6I6v6y+qXmjt2XGD4Uqh5u2M1CEjrtl4Jv6GUwx8mIPrv9ccyC2jVkTo+O65GPqJ94VPWl7P1Ffd7MXUzCUGuAWiBLxvLSNDSloXZFEdM8L3HHdGtrQp5WeuKL6WeHsBGXkgsYxD6Pup0QIvzugXk2zFjygvoA9lNI3pn5moBFLhZL6qOcANUdqPQQ/Ii/jO0G0GQmchlV+mL8O5Zkk4XUXFCrS0LqvQxYp08cky/InI6N8OGpk7rjyQ9v0aQ6tuhSVP9zSmD6RxtQ/iEAsYTjcHFRorlTWtyaizhXg14cvLiMsXMEDJzrFDZKqDbHBxd56q3NZFMRfr9j6SDGmZFZ376MtHKoErZy3YaAhhJkEvxzpPAnBE8BcUbH+QTcfJQ4QGaZdwag6aBVzXPaMtE4uLTzm9eEIEfZZ6GNeLq871r/YcrRhCQiT3QzY2ye1lOdcJJLZUoFq1QgN4ZAUJ10qTTEcXvbzeou9NFB+aqzAQ7CVO8Rvej+xAAQl5q4Z+exwKSTU5vTDGUVEXrlM4TC+8wQ8vlSvFheetZ/DCnbSvThZ/kGmxsneD9mH5g6f4hwB3kReI7b3rYHyfpx2eZIN6JV1HwnUJufm/nzFU/bIplZjunpn0T0N+PinOjZemgrAz+4IZ9tFkYlEubWhoBAcYGxuLjE0Va/kgo9k04DRUmLRTPT1kbNZNozaGx52BKYLXyr4LkqYy7HWAG5cVAoRNb5m3d65IwOCUQAJR9CGCt57vLRzfjV+35UZkyLOj6dzO3l+QlIedy0wiqMn2LC5oojVDClNW5MFoXeOixZQzi5yvvPaB3Lif3k3cZDQGpLMD4/5kUBIkCy924gA2Nd3WED2DezEfvvK6leyQ+96C18tGO4DL3QO5E9RUYn0ifegkf/YUzHXKrRGDxWzm9NEeQsHAkUwL4/4RMECGhoOkzkAuRMT5l5YYRWk0XZafQuk+v9hdNkCKfZBVzJCC7wFpwcSBpXoOGSvnH/hjK+blFPxru9CiGQYNIilAWPqUqOWtyceSyZVo+ArN0Elk5wZ1tq4/H0AxeRlKNOcQ1vLMnmJv8pN+K1khiiv0O+daAofMY+ROa+R6YZI+qTIVf/avZxhF8SdEaVbEtUfHeHadwTRST9WbYqgMEU7RxzTK/Itmh3IlE40o7pD0qVjIOvx9d4d7InozHPvrvIBfPuM/GL06nCB4AbW2wkzHFS+nBganpW8iod/fF5GZrDpN2CcyjQPYc11e1afSofR87y3GxWK55HxA0NJ6CheyrlbUtqDyQ4j9JZQxwbHul7c2igdaG1CX0bIY0Fpdbj2MJMt544xM3BbO8eqSDpYD8/1F6vw5o2DeX5Q+c9WraBio9zRtYoL898309LZ9clFc/lMlJSOaH0vDHCqXpb3qVR/IbkfWWYahVdKrZkUFvXw2VqY/XOEo3GzfQQyjmU84Q/X++qzBZ33zQr3dSHQ61s92ukzcmWF6KO/mREv2HfwRFS2z87z/TfzSgFwLPyusGiaggLgcYkRKtlxJt2E5BQEqh4fqeCeRZvMMURgVhm+Cya8ZGOi6enjARxCxYoufcsX1K2g42O51eqz3twrh7k5av3U+vG1abxNBnpFBg44z33q6yAavgtNlwLVSkcKB1SsM2OM0YZSN6kzC53YjN41B0E7AgeVreLg4eSHhV0Sf9WwnURsv9qUuCrMLJh2Cicn/QGV5QffKaKHmgZEQCUcoLh6Ukq4x35g9BFobRTWFls6LQ2yPnoP4R3hR6Fqxl1oN8McuJADpnFbgi3k6Q1bBy3nV0Md+mXox+1CNS8bMTdr6Q0GcLGanF80g6bs0rqpa3q8kmoPM1QGj67S1j63aplrNfvhizkmkB8kEU45Nluh2F5hL1WaSu7z7xRYuaQAUFHz6yNYZ4f71eHT1Js5K8XAAB+yyQFmPA0LUmarim/bT9yPaJDYktLqcB4KMMgf/oAE8erfWBvXG1hjn+hPOBmwO74hwzRFHgRRYo+t7qEzS/6lDsJgZgXa9uaZKemUKgs830Cufhh4ppNepkUW23HFOqP94CwTXhBoCpVCuc61Ud9uUrG2vZ+7xAMlLBwWBnp0SQTsrKDBc3GUCYDG7b33N95SuBPDNd/J9TAQs9IiZcm2iWrIbH1jcTyrLzXVwSGOdBFsELWx/HHhDAsuL5dAo6eckXNJOJFzRvJ4Hs0FeF72NjT0kgXJUAYyyOKCg2zwLrhD26q6kx1Llls7zLaRU6LJF4flVchDn+4ON3L2pHAoHREvQyD0RMyF7t9Egn7X5WWHz2hgCCKPYK3+271Qn3o76Gg8IXiVde6v4LHaHqhsbaho4cZigYLKlzIWsNb/wH5nD688uDfBD29EPiiDFr8MgFYEI4fVAzs3f3PUovYF6m92plJrJa410qYTkRPxmdxdxpS9wVNt7E1D+pUnIybv/ZJtPXkXp4Dhx7SdUdq5iQsaPLcWlkENG+l1z+kKcxpNygBq4fTROP6pxPKyDfY9Ls6306d+isiqwGUJ0ni1tCNePJYdOFRV/3DwvTDVNDqXHJp49oNHh0n/kZZ0w6epb4h7xY2nkoSEgADZrz3b0uohj/7odZZOMKLK+XBuPtxI8UnGmOIr70N5fjLqS3pLfKQAUr8Yvwz3R3lixTPIXRyFJxF36FEC7Cnio0qAZOoX9KOctc7MpwazNB9cgayMRocTRI2XvoAtR1d65K6eI3z71FIMYv5WTiTUKhCLZqzDMDUG7qOcNnigTklCQHDRjJMTwSpxcRHw1c2CI6CzIaxtn97mVONhHEAsI82qNidUCpKWdpnmDwnYPP9gyWmebusHfCf7Kg8ikt3XEWSk6S+Zrpt0Wh0WiH7bqAU6NX72jf9F0PVcKrFgKVCumHaFAreLgHkjvgYPuw96wmOAePNvI8+uOtB3Wdlu5qqIrGyUSm6xdLtI7VwOMLXLSSbNixh05ARCw2DCrQBSw+NMdfba1+B+/psqFfcLasMLzIcCYgF+x55QktlfWQJAlvcOI5Nocy5HdFZPBC7yzUmMNvT78HOxVQhQ311nAQ/Jpvnd30DbTIbka8cDVE/Jr4B8a3Wh0MDPG5Zo26ta5QChFN2I5t6Z7omj5v2dSIl7CYeEOn+RRodRrgH+0fuDc4KSUbWjRWNm50MN7ANlCPM2JjSKsnEZFR6kb6fb7AaW4lr6orzDFR5/j9kXouhCuJaEUdwTH+GHSbd7udCnOjJ/7zQh2HVwuiLkRRgsJZtG02Xx6QEFxgn3hvBIT72u4W58OjTvsbyzMlRp60TykRhP7kTp2RWUKHY2UUBnOtrs0b8ojmhnsF/Z+u+NdU2BmA7rSsbBvmWuVyLLpCs9dSCXXTCWXO7TmDX6GKEWWrLeQzSn1+bWQYNFGh756WhJM87QXKjLw0fqobrQfIF1uiuhJdFkZGIjUbO5KzDogklI3Kp4a/9y4D7sNiXr4/k6F6Kn59vU7uySYCOT0O8mX9wGOr4HGIgmCm427Tj8EjMsPD7D+h7EsImYLhz9q2DCJl81rk/2P+XihP7GSEWmQ6TW6CENxhhoC1XB1zTsdpI7hB56VELnba0LCNf3tW8Bjnwb9CwnMNYKfYYS9CHFkEcYW4++oT/JckBfeshDztodOFN8o2p5ap2B8SHZzdENw0E8cVmsmJRl7CBK/hl39hIRG9gqn/5efAOZYbmT3SGa7H7pI+9XE1S6UKhSKsFYB/yUZye7zavATuY0D9yx+/j9f3oro/hBvtWOKvc/ChDA4h7SJ93QmBDFP5yuN6/JmL3k7OI24jJu3UYuXz9fpr/qLvIAaQ9E4llFRONy9XpX5GGOQPyrG73q0ZZEo0s6aVD/CtYNb4jL3gOiBCZOJt6teuPGTkBVLSs7rFzzxoLBkcWcJEdKC477+aSStBodX51vno5/PZm/cDLIHHCpP2dJIxz5BqhMr4u5nwIQ1oZETQgmxQHuMxNJB/URZRruHIIyjcfpaYwYb0ZVFcpDfMkvjp4MtSwNVGJT8a+S54GVMNTRFnkfsNZkYhbwcltDshx9jLyecY1ylN4MNk/7uXyyuhLVQ9xDsyuyOi1QkeN4dM+zTKWv2nb9JrgoHO/UEh/SfrGQiYv7nbXHe4mg5WXQfb1rOHvWwjwDhp5hq9f+4Pg7t9PeDSEtfQMeSJ5wGwzd4eGUJGWSd5ob4mmShZtGmlXo975RFGFR8qrFxtc14Qw0aFIwdYvem4i7lWRh7ZHWkvNKTO7zJWB8o+asuwwEVPVP+ttYwrltj5GFHvaErc+PxfOwceVT0oZDKio3mxJoI2hSKvKlozors5TSecet0OIYOAs4r0GB7ZjRGfLxZ/6rdmg+Qv2PDQmZiO46FsrsLuUYgqukJ8CrqhXKQQvM0pD6L0h/6mvqT+BToiwdkOHSYVruTHi4JdVNc1vvbO1bYApEWt7q5XQwzqYu+kM9kEwJL4jqzlr9hG9jsaduI6A7QXX3pIblYyPoZDbVfCdOYpPFfev+/ViedqXIyG294Ffh6RSXUUyHTs4a/1ZJer2YicfYWrLRui6RunYdHmMogo49ptOlPY/BgfGyS8DGff0Poih6gSuG9rnz9C/hg99ad5cQrCKsDwCxX59R6QpxRSZfAg6ztOoia9xDsBfqneSwoETLNPvYjlB51MEJxsq60jUUTpAMSV/XeuxT6g+yVOhXnWtW+ew758J6FQ9voPAardbn/r0yP6tmJe/0G4AFIABIkRmfiUem3I6RtuRwIhGrCxYWV+y4oJzNYT/fG6q7rVlxxSpu/s0eC33MJ8aR5M4A1v73+3rHD5dQ3SAAItFAzzlvMREneGyYs0T46aVeJK+K2PRDKfia5gxXf4BrDZPxZI3fR6fGbfhrz91FqUzHLN+pu2axlAmSDXeO5Za+Iuxr8WJbstIoUInxf0XuYX5u3DoQlB56G4ta0w6PnP04eW3q9p+CeaZiBMHlv17nEFj+nbIPmm0pY7+yqH6j4JY8LJ4c9YpdUJqWrL9CI9EhQgKi0Mw8/YgozOCul3b7ehExCqOkGy3A95dh594ohXSNDIWvHxf7ntS5NjN/3gyZUXUYP1QFVAcsisjdPhyZuUDvcAqo/aJl7fZ++YOEPaa51tRFHXgSv7nVlk/R9RSL/JVWMGiY/0+JmfemAHYUcjZByTmSMEGXLtFu5gQUXKd7j8JmJCgf8CRmLC50l0vcXyBvi+HbBhIyVF6RWTEMJGec0wGlLKcSvT48lasjXxNzwyJHgyvTkILAyUDVP1CV1/3cofsD7ZC3tcyO+rxycEHQJRKfhj5OiaJjawDV9WN4NqaODwifM6kg03jUYGLKvdJeM+kPd6socpCRUSbOl7q2nTamU2qNskhdVQ56o8yntrPla5By60N2+/T5Glus5kFZB1ayFCGf3Jbo8LjPAUyfQrNJ5jkKz/8rTi7jN0LM5Sdbc5OE5nrRTCumsiwTJnhe53XSvCXvX097BrpUhDAf/C1CwJPWiuh6SRWcN2vo7+RRuMiISPrPM1xkxwKJ8Si1fdHcCozK85sGd316EVeBhzQq5YQHpMMAm3BoFcSqzkqB97hN92dEc6ATu19A7iH41XDu0L/+Wao5WI6SHCmixjCfw20AD7gJhHigd9hABp4GyfZGLVE3jRgrtYQHDFiYsHvDGlP691BZTshDfWN44BV48afPjA4hDmn0T6tHY5eucqrGhlVH9dmt21l4cXcExDOAFyMba6SpFaX5Q1tDEfHCHH3KEHOa+QfqXXyRh2KH0EFvaeTZsLJBhGbDNQmntKcXPOTjQ1URKzhakniF0ppTwZP072KMA18j/jJeQxhaodOYyBKpNjae+R3YSzrOLxXEZZuJE+rT/bTD7mSRjMCLOA4L4xBIWTPJ3qFUEzS7VlNJRPcCuBn+GyQnVY3TxkW3wXkeZfZmY+fa75PVXXf/DQlr7164eYBSJiauLbas5O1P/1TzR6VS96IbIHRPPpLcJvQadvAE+Tm1PFwFE0WsVm4b7dBFHJn3KxzllF6NQTE6v4mdeT1wzGHDNqQsPAUdjo+1rpIPZAl1vMRVrAq9+0g9ESfOLy4P1MOhNvl2ttCCKfUrvZ4DeDmrJgx8F05Ep/PsPqHwEWCSxlLhJFD8whrpqy6i04e+9rk7kI+Hfj16C6gyykAzES4UJO/fl54mfTjxZ2+tMCnbdFv3Z+It9nNSe+1xRExz/AbWymtRn5rAqecV5PsShq8H6/EGUqy4lRSwg3xZzsfDBf+q7VaBCqKw6FOQ6wDqt2DE06f0GXtL4qzgJ6qR0ikBsjN9Uwu1k8CSIcjCMTzgjS8JGZopcBcO/c1iKNKVkR16B8aSJgijy7mZAJ4jGG1786c45cUHw+sRXmXXRPSlE9yHfgoMIpXeVjoRcUkY/7DepiYOh7qgdUj6kifcSmoDAroisA/0DDluYh6wbKv8eqOKUEZT7J9Pc3j6lxLj5NcLGdmRpXn3KZqqhLS9LUWawqVnLyB5Q+/hThvghoWJexnE4dsP7MiWQBS9MZ4/1PlcvZi6l5smqJmi+DVKkNAco0Q/43mZZdsCF7yIAsytAS5MzwMjltoDHcpw+g8/BUwZMzRAuNMINxMOjyRcGVeVwq979He4x/vmzaBZuF/ypYlcXPqenGJ98vRuCOq9zzM9SrycrRKR6UACeD5+ln+Mu5E7Cwv4xfF+mmh+1cOiJPqIgazow2PE6a3Viz0Xghr/SVYIPBHuEaWVq99xPHX7aYIx7/utCgyOEhjJt8RWB7eSQ0Gl3rk2r4Wz8hHKOjpE6LWtkHEwMa89X+fq8yINPhqQ4hsByjzvTpjB7eEfL/odaafFkJeQLaOjZqxBsIP1zvyotuo5kc4YcXLUKYBk1dH58p4Jnv5ngTle06n6IXERU6DNdYJdw0w8uVYe7tcw6v1acXCfXNnP0OA5FeUiSRvCA+b38R0WeWEqFG/nyMzsI3NCJxrQGG0TEh14spRYr8NhHkefXAQQFNHXqf5o9aK+ll+t6ZM707oUtzWsY7ueT/XQ4VFbKfmdQ96o8G5vFdBobmZFjH+6ILIE6JUGvApwpA9+hmPuA6ao+REPUFh1o/oK6nLDGwrKUBbhjH6Kg63xFMgLBJj68QNt+gHj0mr2f9vogRJojbJfX3DYSpEbuyr+WF2VWCX9qpGRbehdziTSA4+35+fHZEh+l5HB2UVnvAOHMQcIaivgourEl/U/JcGAyY50wOUPXcHNaGhSuDMNEV2teUJaTDb9OTYJiHGuQfPCGB2bk3r/Ixy7lWCf489D+OOQOPy1sofvkasaLZCkC/B6X8mABswcs5lofelyqZg9lDkSkQ+xXelp5MPngZJj3Ci9kbzWYY32agt4rAKH8FDKACQQ21JmaAkf6lQBWies1V2NM2zD4ayGiKG/fnh5W/ylxlrjg+6ndYPOugeMeRn/1NT7yfpFcNI5ExrfnLnCdVtyR4tBhJkCLubwHuZdaeT/TR/l/61o30Z1eybXSM/UPQvI+jia2SLyszrpsRhPDggCvVYLnXE7PPvM0393y3iHpfzFI/7OOMAMMck8J6GRcuvOFDudnhumw995/XtGlDEIUJJtzFq2nibndG0aRuErdvyi1/iCUTo3TVNe06eznTUX+P26fdEZYPlJAZJluOCHHM0ALjXoFQswpSvbgJ9h5xK+k4zAPhnlRoO7jYWNcjI60icNRtY7FPPO4orSH6hradf0K4yquabz4NiGCGwLdTOLX+lViFtq1SIMUTLnU79DxeCnYrBsVMWBrdIfVdM1J4N/UZyYl+qGOitKcl4IApaAdLqkTuaACodrkNhVGl+JMVSTtMqqGU6FRPIwtIimnwSHwQcMOzIvFYb2DsGBGNXowWV33oC663DBQFT6f4zN+GH41ZQcNYDcsIxQ4pxJtAgks0vgaQzMRouiQXec9EDzh9u4cK5zeSFVf2be9ccsoO74r4k8KFidgPu1Svpk6xG39Wod6jvTwKIkUYmMnZopBkYsSpxi/3Z2nTN5I41uhA4ibWRRoKc4wLfgMggpgShiE/ZdaRT9h/WHTXLAiWKy2Tu8lSCb7SvO6dI7BFFcO/hSewHspubJzIAC8s/yPQdsd4Uj/o9gjZHPRY4MKWtq4XekSp1/EywdbbIk+okLN7vyYMcss0efkKqotFfpiBX3zS1RexDEMXeQwNwACdj8s+B4S48ZCX08W23T6h6GDXlirG8dQRiAwVSoklXNIbW/6jFgcv2JyG1DGr85pneYc4FosfuxOP9BWy7dCB3CUZeJ/RwrUMhwD6GT4r4yzsEZ8ILUi/zqQ9aeS4ZbRlLhUCBFaytzR4lPj9s0IOHvPfRtNNLiCq2bpiEbTldvBx1KJ3Ao0jOni40PqGgOyzyV/w3ydzRj+zwBObTbHLRXqxtHCXRW9kq9BdMVWKdVWDz498O4f8s8CQtA+/MxtwM/6hlDv3noeL4OyED1Y55yom1urR12m5yVJwgKib4GOaPvNsH7n5ImGqa3uiN26Ff+K0MzsH10U9pui+yPwP9aFOM6+J7IUTAQCa4WWOK390rgwhjy4p9Jnz4JE/Ca4cmMXSqLez4SfwIo/oIz/iOqAmRK1ux8Bks6gp9YcklbDTuwwpGUr6rX5V8+DsR0PqaP8UZtCPTQIDDsJ68vTpLpFWSUVqgMq7En8jpOuA5gfGSLioWaQfA7yAO2UsEyxds4SDHDcajkZiA1wvpLyeuI2jL14FEm7v1oWu4rhM6xjGnP4Nsc2ViKn+IENC3dM9+qImupKDrk35f8XvrTYTJtRPFWcHZFUSoL5BNUs7133BWle66K2IzYm7s+WGsrbTMy1YCeKuD3g648y+RVTgv9YHHnHmf88is5cIWI5ePcSXtTF8x+LgDCNBBMRxom0W4oxOJP6bIF5Xj+zdtW0+YNhAocbi/2M3tG8H7wp6b/RCETzRxKKLJVkaazCAVLo1+njzB4xTMvx+ZH/0S6TwFcm3RR4CpaoFhy8ZCOk3m47rlmZwLMIODf6NouW/jo5wzX/amWo7RQdbyBVcB5W7PkSQp4IeGVcrJ4zvaQjZGTd10LpzdfpAg8G65SVIFazxZNZXdQpbx1hgnrg88IIJCRe5zuJTaJAd9qCz0sdbR7L4H5K8fBRLOcWcKMkucDZqwSwiuslk2AgKKKZG2+ZraKH1WVXjbRsNqmdzpglbD5Qi6uC3PDSNUAPqE+8nZ/uuE3beNsqJNfRtKMv067+5Nwy3eTCGq6PV/G51WLes2G9XDXu8WRAt+oCb6oczTvBWsNNYeAH2/Q51sW6XYhTq4pzdO24CwFojzCDg/ChSp9wmcG1U3Wf3nVc95tmlsesfPLRxZUhYu9cvYT3+9xPigHHUWc7mDkOl1yurrv5H/iW0TXVKSM3NzDkHHFzpDa7Sa/V+/SEnne4H76iK/GnU7ZMVzx9kl+UONB2e8LB6V4brckgWJd2hNfBv1hk0lZ2QSgLeHuSG2D0ArBMAIrky95WMVAnIfNZFRoruudTd6s/CE71lr8+b6VBttgqiqQTmScPYnakobt8MQSXGXuceNOFj7Cd6pI8TIcCSfZYkXjaRF8k4Vhzntg5ve2lIcw9b8tdo54TPA1DyjXHOzkdzVigt/c6HkULH6tvaGTmo5a8LhBz3PnEeVmkUx+mEFvudKtpkNQCNmpTfgDZbctL+CpinPwC9KontJSDECbC3rP1UPWc+6RZdJbprEZ27AOch1PDqUQ7hVcuKrb8dMno+tBPzkHbsRafptsTJOaSFfChynNo41nlYOL8BZo44CrcLTZsS7YnCjLx9I41dACl7Jo9plCcyoNv8jEDhYz2/oQtIo7RJIoWYYTWRBfdjexyAGoGgfuyguuzjZFkDlOdOR8PNW0Y2XCaW7uku3W2glHgQVyNR3MiLh0SnaZs08sQ2vCxiXpzSS/uAS8jlc85z9bv9/f5FUSFNvPqDNV9e1i0HVtpSYzim3dlcILVhuTSWqs9ukqpPNG+7mnefkwJ62Yr68/SXeQdEWnCS37ZPhZqdmZbJnKBunh4tuUFFztQs/m6CGgMcxiHEsRvnpSLvpca6AB1KQKUquS1vpsQvo1imRvntOw0I9iJz+B8mxMy5cTK16qO+SLThJe/UilNSLztopo8Q4IzIbztxfJoRIwdPP8wuL44zp8Rb5K0zKHiZNnx+1hCQ8Tl6JEilMnClc6LHJeQPH7rAmmcbpkFUk3jns8h0TDDgGirpjF+9m7WSHhKqXiiALSj7YTHIx9tJOuXKNxPaTJtPnN3OorQ+Piu2fR5mCAxMpD0ZCiG/eWbV81ppDvMen1BLr/B2YJrJKpC70w2VlCj5/shMnpQcAu1zWlZIa4xFI9lQNjMUNhGYHa70zAq9hSc6TluDPEmoQJT+ZKgSoxsg/qiKOyp9asDAjeXPYh9UJFuQNzCOlvx44HjU4Yh8YnDhnd5Nt78ahUFXAkqBzUGn6JaelxmKVT3HdZ5wUQwe1/ntvnqnH0MgmB+XpFdtWkaKj165Y+S+JD680lws0hpCa+LmCx+yatHqvLOAfEO91lu38e0fUeuUo5v3Ptoh09cHue+IJ6mZyyPex3GX+z0ICGRAs5Dh1QCu1mqHOHivnsS5JsyxzY0EfsbtOkpx9EWgFdmfJNLZb9Mct+9+7J/c61zeDnNRj95iUfbUnPc+9Ymt9Hqb8FctTwuG2+eXC5EMNUGsPrR9r8De4Sw34WJ1DZdS8bTRc4NX03Pj8D6Ug4tAcIrK+AePfLv9RGeqlEaygDyxdmQSwsb2IWf1yvHiuDsJJO7BSB2hSJe1Fc1njFKIgJb5KSy28qa1D/steMARdkHzeez4ArpmupDG6CEUhmj+wmRezEd7ji+1BvOTCMgiOXFpg0DEbrG5nlIV1+mxurZyzm0ZlChEUiyq4c0dvAMlYG0EKCby31EqBvpzF+rJoCpJYJ6jGQKHt2ORg4g1YJLIoANJdbTWN3835H65gQPPR2vF0sTTxB13dVn3R3TmBHetPy+mz0kNn4Qfhsv8dH2DhiafaQZa1iSX9KW91BU3gfMYCbIdb6N4/aWyYnMGCbXUdguLBRJfaaYTIPzmYdxjq7njKpbLLbF36T49foW3VciQuxxbrqF90qwOAChk8XOxHhz0ky5ngli64XBNM8IsdtOJ9ZgUsjeIlCsjPWRWyd4TChdPRa9Gt6d5AdjKfcbsp6ADcTajf6fLpx8tCndNasrWNJT5DplXgoXDWILBhHZa7k8C4p6jyICiIyLhs6TyyOIeX4n/OWK7y3pwAAY4nSFTkufBVCZsqD+ffekBEFTRfvOANlnZkccFY5dztqxpYSfb0bSaqv7NDV9Qctoxj+1BOcfO9ZALs84RDEdtSEwQvc2aAu/7ihSQBZDOiCyJaGUacEkjKNUdJCbmeLmgJUpkzabqrqqc5PhUBsjErHoqVEG+aejEd02izarOPQvg834LB+GhmnajXrBb3Pq9tUKnQ8UJL4hA5FwecQ9TrCTHCbtQxAPvAEaH60TO4J+mJioK9syboQiG0ZVw+cZQiIqMYWIdcfz9gkHH8FdnP3Oq3CrQQmr/1mbeGXmm8Gx344kF1QOjOcpPFIsGr/YPUJ3To1Veboj4iafsMjTh8Kz2S1TrVuXnAeRPIPKv/GhJpfT8G8mSZZ3XHQttSqOf5dSMLwkTHtIFaOSTLx7f/tYItYnoWv0OL8A0RNqAM8Hl2I3IMHy2L+R8Jd98jLbBduImiYCSYgtT+VBVSc4u1gpoXRrAIBegWLhzkeySppIc9AvgGLZmAUBe+qCIAU+UggdzsnPkeRRplVmlzrXvpbms+H2DsXkQaKi7PtWSJfdt4/V3I7oyztZ5CJzVRo8YOI6AUETSf/XgUIWB8jVgUWrcJ9pr9BgPNQhPbzGj+HOrNk11IXyBcD9JmTiav6vTDPSZAnro7ITjwQaOGWzN6TIFFfVMdvFb57pIvAJEEGmGBXYHsFu8f6DlIGlImVvx3PJgmdGNeOja3FGHRy6kOrqOMgZB1Jz8wJJP2JEzlwJk5aZA06HsuE+5Fy0w3APQ7Fs5j41INmm28MpI3xi/P6gNCWBNrzlLlXnyRlZJAhg+j+kBFs9CkbfhDnzqD9+FEeH/mdvgndYbPuh5O8UOq9+fye6SqHBGP3LG+O/8Hf34pPUy3CzAUyCJWlFdqDUvrBm1vQh78hP71oehNJeWxXVKwuBQUmcdAlVL4S8tKABUQOX45snv5QuXhpO+3jqPztd4UI1+PyTDx1Np6XfZtuvGL4Ui3+U2dZOPiapIUjuJDRDESem1d1CMyA4sMGBu+UtIUsnS7MQ5QY4SzdLyskzAF/HOgblS0RElkomEQK034dtW5KWQTuUPpyae8eyJ5bxccrqkubyftgsKKGjexWp9knqKHPCkPtv+KPtc0rlJVs10Fi+tkEt/EgUWOiRs3osj7z69OwQXX28l8+luZ66cM4cuEhNmxsHA8FbIP7nge/OnoUS9TJ1FlURcpgsfpusRLhjOYIttItEk4ywRqwwy0OVk2evfUoq6OOzzrSxrqpKlncVx/QoDoJqt8AX+C7lbWWGYg6C1MHu0w+jBr1pOB0QRNr37/O88mcfmOKw/L1Sj3ckL4zQofx99vfmCFql7PLaSWH11Cum2inXImsEJItK+O/r4NaQdWd4WhvBWU1oCPht7fWTFE7XTLCO1sng2qbybVLkSnHAsuLiXojcUHHwxhUmpiVJOFwxB0/FsYvOO0ncM/JzroTuwRdeniu0FxVZ+ErGF97RpAspN5urQGA0JPCNfFqyxGvmsbYIm1a9y4dRgupYW6rhau5itoWWbPrkuoXk/zWtv8ajdZ56eSqxO6e+byxaQOI8xFI+orRJ5VOv3qhrjHtY2ujUofI+62SBnelIDRBgAve49SCqoHEP1Z+OWDSyLpalAtMZuyix1gHVHQ3PCsB4GiNoUOsBv0YHMwLesqP1ehLJ4H4hysF+2ligrMSyO8LCbf94/iEe5PMIomiygqBxiVMhzZREiDNlmny//QHsiMT7Ed/6BCy8xCZwWXP9Tq8s9glvc1UNhbUvpNVGvrJl3WumFHNIFIe6YyJ/VydxnmR6KGx3gwdCTJ1sR5PGEzjyQAccYJM2uBQWYbB0fN7J4++d0FO2sOazjGDTp17CWP2WHjC2EnCiED14OHdphTYuNley519Wd7/WLhWmHw1MaGdVeeiHbzwVD81VI6Tua0C93R8N3c5vlqCg2jO1QdGz7wEYXIzGb1qGreFdR2T+bdhUQ4qXGwWX4E6qgVcP8Ui11fI+Q0tkPzcd/4jtdw+65zFYUh/6Js6rjr6czizNBaw/EKPRi0e/dJ/fmRgcX77mAJ0Vg/XjSZk770Q/K7dAeqtVLUoL5MPw+3fChPvu7cdlt2NLF+1Bj9KvLbgOpKAgcQGTEvgMhiqQOTCqYhuPfMM2719FwVsYYGagphJTneY+OL44SzZ4jQK0ab4XXQvjVQ+7NoiFZMwBuF46In2YJk+9wd+eYcBsac4JBtfNluDXBacQd/njx+F7bZbxqTPZF+yoElQL0JVwHk5fysMwdkCux8X0LyMuE251vNEaxCMOYYHEM3gYxAuUKYq68ldbdfZUosOW8/2Gx5t7ufxyhvbRi9gy0zUmQwCUKuLY39yCE0xGcUSGUT5gR1SCj5CFeMobahiDI4tlHUuBe6jl2lFicLo2ghXLDjBCvldpgE8JuwHeL44XsF6hsUG94V8GicMk6najfaZnUCF1v/B7MiEJtOeuUxwPtThUZi6zxz8bA5s4wasYj6LuRrYzcv2oaE8DhQ7J9q6z2BJ/S2jxQOOg7xNYUrl2huByI5xRG8wZfHF48VNt0O26OxJDrjbBXBFmkDsxD/Fh6teQz2s/yc9C5FNlMBjLQEZOJaInw9RuFRp02cG0C/Im5+z+1DlxnFvQ3oBfHYghYYYSZZsxDE7aazD+6MJKwY/e3oDlJvLRElL85AqfzKXP26Xx46XjHs91ex9oCVQoMIb7SZAuRXZBc1vj/462LJ747n+w1tYdp59wkceGTID26zLZhdMt77gJU9hcZYQC3Jr/75uyfdxIcjza8foPnsl6ficRECaMIHKKxv0u4NWchLo2UwDhJyvuPyZTR+2UbkgeW7o/fg8zX/LvFkA1zKIjX+7xjwCdcqKGp6A5ofgMAJBh+mvuR+wZS51wIPBa0VY+v8r91nmJ54rB66OoPjiZRzZTdOh8l38G6YIkeY1xqf8Nqz0g9XTkyTl4CUiIjJ7ygHcXUK+hX3PfVBjr8HVT1jMD4gdOEw1IT9lE7eXCLhTFOquGmcrystnPKPHLXLEhhkprtTjfk1OwUfVPlea5odCGoW7ZUhQzPblsWhHV5uRNjFZgQsTAzmKHy3/74yOYDwSdpUGSk4MbMvYLp6UWmBNMCIt8gNFgvFerXrRJ8+5ChD59L5XJGV0N14fZt6eU7gkU0+a+7TUqJTmT5RXtS1EXuANLZomkpshIHSDw5/g75USyPkxI1XEVQplxV0f0j00saSGfJDO96xZC+GpWv+b0beKNHzlcvNTuV6GYfnbYPN8h1isyw5mb6PXgJo3g17ps8f9+u9ahRkLeuPcuxzJe5E1DlV/P0AsQHA2OUEkT4e6gH6V7qavUhfbxI5MAlrEweDZX3ZNHbKwbQvzv8bgJUkG+RyY5yMCbvzy97Le9MK67BqG961nyVjP0+dNkUONhhzTlm4zsji7wkGnn2XFxD4kfE2aCkPAp++abm1jRM3C+RUZOCX/m+Juu2IX41SpKnxZBYrt1qUQ1OsYO+8yeCxjFiQ7q68skob0iNoDLPgQQGHEozhVVSoE5DhF372DQJz5PuJ762WczXOIEjSUr2waxDrzL8fk9f3G80d89dNl4dKsFIqVeog6ytdoyZEMlvbeD5nIVdLNyRv5nsG/w2obcuSUenyxRKRyFFIcBzRpyfjfVbTjhBewv+6xmC12OeHyMrYhs8ZFOnzADmgoDbhgmjTnk/D7zZ6zSx38gCZeSJy8645nE6yz7mvyaxH5kSjd19OwMrJceKYIzceHWF4p3UP5rRaqUsXzcGIkJxDXW3I5vbi6tdXt5YoXF+C9c8T35joSO5zOqzanNXzQJ5bhZvmEvOAYJ0N15RT8RA3k2Wy2BiKgWysfpuBsf6R1xfRsIdOHM/gXB6NR6JgRNp5h2k3jBzf2qC4Do4hTKqc5Zomyq37hMJATjvH8Cr6/dEn8aNYjGHOoe4TdwTvl6GHB04th0c60scX11uHUMhE5zVdk799czDzGvWfvq4SJ+onn+uG+ODLAY0oyN/M5Fv3GlD1Y9+/8TWBbuy/vQL9zPNhlO/UQlNMzPMVixZcZifXnB9gY9ddRAJlGQLY7PuKRfQSdj/Ne+TEULrLAO41+pyVCn707bIeMrw/nWhichD4wGxzgyGjkK/uUueIyBLCHdFQGIxbnmqj8PSj4OkyPYKQSt/AAPiurYy1tv/QjAeMGiM4R1iaFQudvedKds66wA/pHCWwh9iJ3j3TVcyVzhD3LkNq/VaBHOZcT6TeNNSLm8q2PLq0pfUtZPb+NUuzP8P8zOud8W3IBCM5zImCvI5TdGWDq1BgqcSIzn40cHlwWXWy0He1XY6ebYISgaRVfQKLX2PJRi0SkQcUs1NK/17ByP0JMy1jHjSwT2iqur2V6qzJH3TKpRMRgnWG5EpZCCcSW7iVG/1bkTBPYIbhqyYv6+jDzrOxRvmlZsKLkZ2x3Mt6dHrL/tI31xdLHY6ZxNwFGbA6pXezgSZVUYWk9zsi5g96XYqR73reA1rymIKyU0+s8ebiGPQkqOryKvuxuXjUYyiHQ5RVEvqHdvmfj7ZDSwAk58tiN+hg0rUNAFdvfzDGxLW5uvc2oaYoZSQFnbH/RgcA/CzV6st6jRIgzjkAr9QwQWzzTdbq0DzZhJpnjFWiP6zYQ8RKdfinilhXhqUHQO5s96AZFxuWv2xpNEMUfCAgiwwJRo8UYEmE1f8uS6QOVR8JB9msn9Kk3xr1cMXz12qr91oKa/PHINvrIbacCdJ22coCTxCecldCVrnMi0mD9J5xYOs3wGOufg5Le75rcXu1bq9EEjrKaQvE1gWj6zXXJDLfHSue3j5ACQayzqleXs7cd+ZslXFxpkb7p4sgBrErdnd7WTcaNY9O37rT1hLXriup5Nk2IUaxvcUKaCU1Q/jWJ7icrC4onc03jZ8iV/R06nUAAonKkLsvdfzAHDfTRKhYMjcDPyWgbS+33l2jiq+iokACJUBLH8nSC2DhLYBHBgZoznbUOFY8t3kxOrQ9zB89mBveN0qqOjUUXNIUtfpdvftIa5dNL7UpFBeCK2K5LZ+chvk8C7x48fn+ntIUoOkoAYwQDn+a1tYzycLUSFASPNevO6/1V85ScOfbu0+nkhRjFJGj2zJ6jQngqDaOcqkgVXbxIc/Je0s8rN3z3RVMk+IylDYZSBOQAqfD78/WvygZKZQ13GW+l+FcQ2OdCHKmNv7jXrxUHOMqj33LpiFnx0bVsM/fyQzQmFm/kItHezLzYAT2WjY+lx7pSufNXvoSXBGVfg0AtrxHUGXEQNeNrIJJ/gdBACND1zGTPAGiPA+R2aWZM5/JQulMd6+Gt3TQ0Y2YbxssZHteAbaDQWbgRi7/uHUb3uM29GfxNtzHI0EgVTESeUvgFK3+PRsB7pNHLqtxVDPRNKoG6UDhlHe/fdNSddi658/0lWjpjnub9XwPVCxAPBwCVGhtDEETs/3//RVon+DiKrE771yNVcdo0Ae2tp4cjQMMY27GYHd0VwnJeD1w4rd2d12YzYKQBNl/QkNmwMNTK6/U57CSaFJvxtJPYA+MsCnK6WKu3za/UlzkTjL7OH9wntf3Ef17xd4ZyTiZlnK2rJCC2xzdYWTb+z/L0uqf2v+wT5nG54gXUAl2GED/WHTvfy+IfyKLpFtgmAv2LQN9LSIdQgj37klB3eOdUNTUfcKEaJu2KNLGxDF7dJNX31wafNup6hSOJxB2aT6IwuZfiQmml7TOYy5xDZ+M9Bn7gmN/o+SZQYg0BMpBfYBF503gyIcya/20qK8SexWI+34ElijsjKKuuDBdFX4b49g8aCOoSD3qxHEZqCmlUqs3a2f/L2Xg1Sq8YZGXxXqS873UL5KRBD7mfwei//a/i+mnojS78cIIZKqQD4bvWm5vRszflpFHV3fxRjUe/KEs2zDJt6U8wFytrBeo/5FiDWwNU+XofiVXnT5tpCdpHPC2elKT8wSGyubfCqLW8i6DnLdLIaz/HozVEYyIXTYEFVGKeaRsE3mSusSJwyftZXOOBIn9TpkETBcyl7iwZy2/lV+Qx7Gk5HUmdEbmyLQHwKBfoMkKGMc8oTzNF1+FMBwVmMwVJSOfYB4jMoZnDyqbvLZvohwTd7978S/I45wJKpOVKaWlsF7PBqr3JiWikyRUqTQfWH5NX6jU/gLPt0u0hw1UiGGJGtsAq17dO/yxBOhPa/Ko66+32kChW7GJe3n4PD89+emgKM1JX+I2/ls9tFany7J74P/3kFACxJxBsKBiIzKPw/dfHUG1UUjStB70fjIWXZdHzPxLatiRkve6fYwAJukPHseM2YIqX3l4W8zOuRzWlt2u1ZVVZ80NQMUb4WhvjL+4uZyeICWrjguZupPn9AFjoTPgZ0k30MPsYaHQrJg0E9MXIJF9dTUbWQ9l410QHTD+8L3B0MzMhteXxInfQH7i3PqosPle+YGyBivVXL7lECcYJ5KSBpxXw+w9Ih9Nfz60YfgEPTA2fLzev3Mtx5IT6H0J8mZMqHp7gDmTwY5jRyuvGFOymG4cWJjxINNF1cHb6HtcOsrVNlQ5nLeonSVylROWWeo+6YVvRk2lkG366b7Z0Q8NVoInMQ6h+fQTXdqFkV8qn1qrlenbQKlXTlycALiWyTI1Tpz8ucFWU3V2mtW7YxmLG3yhv3dFelsFK2BcsbcHCSBdR0Jz6Pnfh2Fajm/cIpy3HtGOT9dfOwkha5AAWfK8Sxwz5eiQ8ET2MMyFObdexlSzYlUK3ewsr9B/c+McCsMXfuP/+nUns21j2P0NF/SYS6Jq5ZR8/nHxxUYQSYlTCu6X3n7Qb/vOr992g0HhrIFIqw933EusQ/YyPv/UMa6m5KmaRDC9NqdlEOWqfZK4W0GHVgzcBX1DkTRqy4BDIXvfoI7dLoAy6//34fCZlzTbMNJ6xVspYAXogTAGfPWI6aUvNSEbpLonZ0H+Rb5GDZiSeA9xEGR+FLWR8SavkNoVq0h4MzIzCnKBbKx8rja9d/g9qPz3NAnae4DUxEPJaQzq7/RchstSRMQAjQ79r5LV/czdfyZWLnMv5LNbHOkjF2pk03ILgMCIEWiOxDqU+HD50MaxvetI5T8s8+pDONzlWPe13Kztk9xQeuG6iQjiPWhFHKlhI4zmmQ6tSGY+kWjE0LaSrmGcQdwFNwC4Tx3MV3q4W4rKIXr8Q5Ckx2xJtolR5bs6yj4bnrp/Lvzd6u8iESSZI79HpDgYiwQC1ez+gMIoi3cJwgPtGa9OLou5g07QDtJKsx7d3ERn7Lq8RFpSzC7cp/4nGw4/Gy7cHtEvV087wD693Hyx9ypMEDgrakvG43UPeHN1JCvKjY7/Hga4L+nbbgwYPqVtiRKcp570nrhmNANNI9nHiC9DjSHmrXfIc+GZQhya8BJGFbecsQCtA7zmUCo3P0iTuAxx7+ItS1PPATI7LMuEC04ZfeeacB8ZupQcVEDtjlSLAh4hB6sc4qR8iVGvhgP+DMj6rw+i41qyt38nMTqpEynaMi+3fuM4dA8GTQdC60oc7FMgqHpHrjjr1+FvXGbiZ+vJDpCHcex3UtYQa9sRy3WpIP2A4dtbHh8/VRrWaQTMB56XNjfDpi5eQzWJjAW2OdpgTuPfnR0rc2/acJ5AfjP6z4irL18bC/7CtecBxeIwBmu9dBkr5xixQ5QPqFkpoL8CrZQizMMKCQ3NJwDbO3ivJ1ubPd4RfemyWzxlZJJKoWemkaws8ib4y1swrZ+IeemlJHYpgRyuoJI4FDo7Q9JCVndivTfzdEr8NNIYIik7RgoxNYKE/uuWwpUaE9MECzmp2DPJffrbFJlpEN82xWlqwdc47vG5a1NwEwUFNGEWcqjjm8IGj27Edz25dxSMi96aaRothChQJjXFmRS10lwIl1qsA4MG0ksmTqduKwdcbg5LExyauxjdOjvsdCAg2g27k6+laal8WoQGrRk2hGo/AagO02uRAy2sVsNdHPNlijxJof5ccAiYxvXVJ66duitxbEeAuppP5p/cR4KrPEZwWlWoG01rfQRiRPjX+a0z4/G9LqaqtcY7TRfQE3/hOZEQikqoJiDLRPmITewhXaza1mhU3P/fd+QzjJKOBH3flh4El2HD8G/SK37E+PpJvN5MyKDvLwvdAQsSfwN+MPTepkUaWPTKrgYqwPLekgU/2seLKu92Y+g11gKqQx42Uu8XqHuy9WQgDlFeKSXG1LJtIFDl7pjUY8JZliUt/kIWb3Acc99EWVUxpWX3oT6Wc3gGGEs+Rk4kC4WzDSp8bGSoTTMFSGBYm0D1nucDnqiPDksppCSamVmSTmR0KQwCu0CIdo03wLwkcXszZiiEpfU9BECKm250fOw4HGDVUupxm3G8Xp5emDQBAw2KIyJTFbP24Gi52nweyMD5RNf3uzxjbY5TUkPqbXznkM5f+rpSazQLgxp6IYOl9AkFPiwnbPmExmEoWlmRQpfmLVU71scGaPMetj/kDqFJelyXnYC0hFKhaK0uZ1mwOLFAKggFVIjz95vWiLZlI8MvrtQchTFOMSjTTNBgu7ZpykEoHyQ2ZMUYbrANQn7RMHAkiP1Ye/NQrKdIOGH5/0K5wT6xYuLpf203HMTq8QVPgzAldvBlhmpe3Jxtr9iPGT2Mus970rXEU9IBjN0Q+xhn3G2opkOs82gYH7672hjLLQElfN+CkVLuI9C7XTzpc3VhgumkF2+URmKTAumAJNvy9uycP0zIWyebX9pMGL4bpU8/0q0Rj35zuPYimJew9WWWZUeGyF9GJZvTByK6EtTBqIEiI5s28cyDSM9DPlMgCUYejYY+uvj1vixi+40cGeLaqiY5qCAK7ELJWdcgKnqLo2CJjsGTLYfDJ4NVEJKv+HLTLIrTmikMlVoQ9SjnNTUfQduTvJsLnanuvLGXtkLJqJHL5cjVACL+e0om/UAzckt565BnIn9wCBrtBbm68mIZLl6kYhtgZdcTtvICWfVN7IR6pwWxD4i56R0huXVbwCDL7bfmwFTgFcDI58gTWDQ2T4TKGRZbYYInJRmXwRM/uSI9fjGnGfa9YbYrZy/jGbwmVMWhijuD95P66u6vSNsBZ/wXD5AhssCWRCAF/2MG030WPUIysq0gLY7M9fiIw5c2qStIFePdqFGQfPaOv1b3llnfg0/8rrQGUJ2NWtW1UpouBZWZ9DsV1VYdnOT5r/vTfjV2+aRJCfbM+kKRfxREbpnNM62UZkgPn26WD3eR/EMzfIRpilg+S2IAJ8FsWeUS147Aefw/6GBjVK3MAuBfg0dKhdfd08BJ45rWZz9fWZPWtk164VvliMlDAykE41pJiUktMJD5mIpxbjK4scC4RP4re1bG/DgT/na9a4WdhmcQa18xhNAwvZWQTwj5Qh+XCfYepW0Gx+rWI1zy68yGaD+5bnc3sFalxehXytV9sIZps+Ot0nCrlWhylmosh8s+q2Bzy9jIVrONkQEvLmwtrUdANOaBZCU7nf9nzN04iXutWdXhdzEujDdiCr2ciDAyIo+1HfQqAA9+fx0euXeTOTZJLMK/JFeNbWLGSbAheDkYTp/k0RRYn98oM8vFD8OkiQIR0dXKAISBzD83tLFHn8IKKTe1qvQ0QMZdtR8aod9Z9TKablnrGB7ZCBo8MuWUfOgYjjLcCPh1EW4tEkofzVbnG93+7/TpsgcKlIBVAV047YjWvXtoGKBltPiK54y0N+rUq/n+L2vsO34RtyB9x9nzlke4+wysgyw6nfGQR7FSqYUFeIGCtAPQv2V9QnZVz0Fq4Gab3V34CD8Eny3OrTx0fcOKJ2MsyG5gtoTr+VhSo9GddN2v8PyqA8ct8iETyX/wbj75j15gMfuYGT8EYpbmml4G9F+fBvptMWP3DSMqcFPhvJFdEwepVgMdT0teuoOocDXPOaIfmoLVe1XEUAjK1SlC6nk8P6xXed/GHQHz8W4nGY+14ARlBSz53b0m60IUgy9BI8wZihwdzenA/lh9LqLxaZiY5sU/kdF+Qoxnaxsq8QZaip5FYy5+xpAUMI9d8yvCVVCFLAGbR7O2LUlnY5agwWAcvOgHEkl4fWy1lj0N3KjBKcZbfn27MnnM3Xks+mIeEBRxidzFTmUfh3pd0tAmqQtr6bQwSZKswIcj3bemGZq1yrf+f7o/5e25Kwbv6YduDfA1uQypXcMHZg9fOq0pF5QVZ9tEv8KACTFVcnNg03OqECWaBNfaN2sh6Hkf2ktbbWxJOTfofX/4fwUQb8BJ5/Mfol+Sr0Ev7O8NGGUrokTkSn8YHnAL0y1NOuYA3xMWuvw+r056Ji/xyeKq6Kk6y7b1wYjU/u6RbrWgC3SCBrKEORUS5pJ78FqH54F9UooiXCg/JG0zgM597axWj8zUtmaP9YstgFRZ/Z4xcDQ5DX9aYf4VYDO3eMs13+UJPSoMPY7ObiAah4wwj2wy5/VVfKfLKTn/MJpMM5yKAxq4qIvuNHolH3r+k8/W4pDt9P26nO0TCs1KM6bZb/FyW34DM6Q37UDV1COpmtWND+imK6ocQGbwQUetzZVIK4/AMXNezVWboIVqnOjGLv2HNWyesEUM1M3Tvjm4XuKV4RSh20O4nzjuymAKXqZi3dGx6eEgnifgmk535bF9Lr+lb43CeDfcrDAoh3LTErVQAaP4JhCogTmp7asoKD6FcVvLaMkaDrD1vaTzUKJjOQtc+UvF3BDjEYmY1PkbfHD+aiJtHGZt6Mcew7//27wMgwX2P+LIeJwSqiheRsukQ3dxqC5e92LNHoTzASC/OJ+UNeGOWh6aT1srRL18Qrf6krsojEqHWdho/mzxaRAToBxrFswILaAmEUQyNo/We8Kru2usNeaYnexIIuOKbhXqh92F+macece7+uONBulNRcZGu3vFum9NC8+GMb5L71LR8TYFxaW3D5pgM6AvyeG/zyCs5EXJzzaQLMdVsPN5Y548onIC/C0n/dAwxUjgUVs2VYjFWOfuEqa5br3HT4BEjGMNIRclgfRv4jTBpPoqa8HIqaj4n8WeKUJLdUuxap8in5OxehWe57fUZioaWXOTVmTXRHwDr1NrDrSwKGanUExG0wneM8KWwyc7kVf0G+ZdHxfUADuVHWmwEkXE8ZmPtG22Mcd5R4a9Hs0bmSlxtj2qHp4key2f8Ie0eX3Ct0Wl/4oGR4NxfDc98nlRT+jvmBLoojSgqVrnHE/C+OSRnKNfJs9kFc55tJQgp7wocJHZh8L67D9BrIucXo4FCdumMClfFDLFNkWmfXq1GtGgzyGq1WhHhHqZkuVn9Rt+Oe7zXZh9zwh5jicmVjJ/vpxC5KrOJPbNxE23pOZG8WSsJZ1qKHVF9yYzEo4G0taaqJtFq/6UwId1cS/lbvl3nnaf8J2+iy6TPTqolYW8VRKaS9X8WdYpPtbH0RY+WfOdy7tL+RORyzg52dBM3Foz9WxuVuVcYP0KnkUfZT5jJxSc8cm1pNVj/rHqWjAZlvUd/EDr4o6fWBVozh/ty6BuL1NMDj37BTgjHfQP0nj/oDnbseiMQTcqGHGBVd65YVuIgSLEx+qsLnsT61el7ZFa3cPofGeHtFZ7kkse7Y0y3raJCjXvwbJbcNDI694Wq5uj/WntvkvpCd5mgQv77rVL4HXWn3inh6Fbq3XHJz3065Lhc53FomSJSux3uUBpc9JlmNecCskz7EVGK2ruq9Qo4hquVBDmP1J9XKpH9Fdcgu1W+BMzaz+7/zMCld7KZPM395pUYZMEADCWSEwRYCHf75bZnAHnBLL8+1OMWFBdPnJKS+bgfD/IDcMInQ5XJuBDI9XxlJjsiAbXGZY4tZeMpCNpTEdBqy/4+idj/9jX12veS8fm8YDBKymRVqhPI9GAA+gyP+BhrZOxQcrig7GgTPVk4IqnO9eaXhaxF/9K0+sHFg0lczOXV7ST5q9nm82AC4poP62nn8mbX8O5jzEk3oHzqZHIoeXxN9ECQii+o+zx6O7Mg22IH8yQNe/II7c8UnEsrqRQrTJsOyWW+T3Q8jjo8XF70uN7m7O6OksAhBYgC5eBJGmJm6FxiNK+AoGv4gFLqQ8OtFOmcdFZKRWdAbcE7CkuoRk0Enw+R0AgTe2H9BF+5VEr7OZXAirspMDNwznvHJQDaHFDHReRdhW0Ekha5rMWRfb+VJ0pGbK4V0M5ph0AshWyyB8aPG2Ixz4he+95dUWTwPEzNMEVUNsfrfLmx6wTF9pbqKCB4ZFZXMu6Plf73FdOsNBYRAUu1WT096R18ijDY6U8YEv56O7romXC7PDcE8X64hCjFF9Wi4mHs6K+rd3sJ57GMkIIjVz9BXuvC48q0EA3WUqWqpgw2u3qpM1DPBMVWxN0ROqMuZbEXEpzKAZOeNT+tjFceNAhj09N1suknVx+5YtJW8hOgD5jMf7AT/WD9mf7HjI0fXR16lrgbu2owGheb9NzctdEjM2mT71z2Br79RBGBWqpkhD2McYKjMIasXVRyTPt/nowZdfdxWkzn5xN7k0HvpGUPUgJUtWzsC7HAfYPH9LuIMGSqP+xjOf2f+XO/gVbadJ4mjmgS/4CDqDSMK58C6coZRbYkjjl5pu/yQ0jSqH9rySIzx5Ta+5X7Xg93yjgTWsXsS9amgE+5hTZ0JS/Rv84XeMk5w72+ZDMCrXYWBKvnW+bRd0sGPUheE5A2Q3z3tlBbtr26YsfKshi2dc65hjd5Ts7HQ6OuVHsuoyeGKe/pCLiUqgIXgZkBRqNKfCr3Gl4619mfiPfOGrlyeu+o5PWYknMSv3J0TgTQnBPZkcdrGCCWBwbYNg407vOFfNIH7J7/LYs6Gr0ZV0y22Tp8eMNtursOc+GTd7AUVMhf9mDAHZDsKzj0V7qwTXzdCTzEFrG/rSAiF4MMG6L78dWzfkyUSTMvDzS3ZJqPyUrfvx+7o6VKzsshmTZGHXbYeCysW5nCrlMqZgVkXjfivAVeLVfRPiyHagxBLLetHega+kIFCorJrdSVFR8xYkHdniu40pJISgYZRdgX87zoJJ52vAr+XdE+XIImudGV5EnSXyQ1TJjyOUbhBPAOGTGUsspy/6CBKhHVyVYm/ov2n3irlWWGntsnQvAfOiviCEAkVwE+JO0FTNXnneFwuZW6Cu22K+LMZEuQhIFSaEZh24QGtLqA1bVYnTTpIkEOo4Jg1fPlQ3x/gfFI8LwbfD/1PkVNIVSRvZxpcgqD+8MUdKl/84lUqFv3fd2zE3F4MzCNX+gmsDQl6unMg/YxJzw3TPxAAde5m3XdSbb+ZrGWx5kNgKQhgk8xOqC4Z7BqlpJXxjH+qmR943oa+NtIuOBQ8nfvsbV56cbphCtjjBGx3CbxZoyfKG/2iVQKFYmgJt+TlsXrx1F8ZmLfipD8ec7iJi9JDsURvEMv25JPPUSsqg7gVQY/4Qypvpg8uXCsKMMTwK3CKqi4OKTWXx1IrVLjD/RAYl/M7tg+15sEmRa4BE8ksY7qW6mx+5VozJO1f+B0aIXrRE0H5j0Nx6mn3zW3T8Rq9mo5BPy/O3dYiCp3qjWZ3WSVfkIttWnMEr+dSEtodicwM5eyCytRw1QNhyvVUGfD02fzC7Kmw6LLQf/3z6ifmxx9aLoKQ6QTI2IFmdOSAPL7BSW2i8XCdExF0IMdhQIQ/YlbS4JGeFyeQsXoGF7fgyC/mjJy/COLB4Hlrdu6dFfnkWiCXqbV4SjPWUPXxEXEzDiDt6F6DFUW13hIaECHMT4kqN3WawuHjKnziy4yT2rDHHV4twSsPiEsNjdJfPnlLUklSpg1Kb+AZGwA0o9RD78fOh0OaCHjDEO1kY1smXgX+/vmYbXaPXz6wbQL7ijXz9T2/G0QSG+qlDVNIR7aiJ37DUJOfc+snsV8btXBCfC4b2IawoYAPPnoFrNXszLoH8IPbCQBpFBkLMTsIFhezvELY0nNT9seOyNdTrQSfSbHDBUfZDdSMzFCOf2X2Eh1wLLA3GcYmXk3C5ocWlgFqAvZUEN3/xAIL/QhOVK/L7ROyru8NeBnJLD1aUiEcUqRXFKbPG+hbgWIs+j1Il2FOXMcaSuY/QG3iHDtb2ULn1DtE68MKGQEWHEOj/+2yMhcHzoQqs5lJle063xDGbSxLadswWx2bE+YA6flMmiVBxPqsqiudUrd2zQ7x//gYTrIAnAVegVAhT7FgWqsmMKnQ5eUs4ABvpS47HZn4BN3ufrvTxiSh+q94og804Ue9TtdFjiMl1fFpm4heo+pbm66LFUh/+muWe5KP/SGnEMjscYr0Uw1axY0iAyIIus+HNKskouZ/ypCkypGbW5Lkk3PX61SceYbh+z/0d/SASf/qSSmPVr2YJhSNE1WA+drvQvJPp72BRmhKvdk66wzXCgpd6QCI98+GMrS+v6BawEiHRP6UAKXfuw3v3aop59md2qqnQANwvQa/hb6lRSddUTBbMt47HPnNmWYCjeqd05ujsR0AwuEz9r76xcrVV8HVOlDuvBdz6LDC1jJgQL4nEFiHykbhpbzQ+9o0UWvRYvX9AE9Gjc3/i3fil38kWunD3IwwEMYjQezsvaN5tvwHF4a4MO5m77oFs4ft+fzOcNBEfEPOScwekyBzOGoAA1CIg17o0+tl5lSzvhpEVYRWu36GORcu+QtKYUYY0aYm5fWcKlVSz59b7iw979/fEBrjjXYacx3vqMA6m9dcPHewRJjsLHNG3zIE6dT4WffICTHWvDmjyOufwqkw+Wz/JeqNuxlNNi6WPsHo/HsrUHEBs1g7tlsfDb/i9YOPL+cR010RIKik0a7j7Kh/mgfmNNejDLnACVpjfTY6BZcL8U75ka//rw3C1tkh/bGWBNsuvZp8jk4oXkVj/HDYbXSngelWtRj/3kx/oZVgK01uYf0mwn9R2wiHxfgobzqG3wgrOO1MWlpiICGArCQeYOG6gUPmgGQw3IzkQBElLn76Ze1wNsLH7/ykkqa+MZO9NcuFQx5Tgq3PKnj3DwV6gUvTxsETarfXb4uHQw5kfTDXWIg72DWRc9Lwdc6oDm9gvI9fNLMOrwyM9kNjrflAC12HWCMjIlCLR4Wr/Epcf9lBLqfeXcfLYLU7Hmo2gyjk7V++egO11DbxIpy9j9GJEivDjZ7L39cXFFWYEAn98lxXqlkl3P2i9fmDNylS4CfX0Ed9U5bRB6tNQKVCrb0lfM56ukY6rzRbeU90k1Ma0t232+RNVXIkGIBCRrcR17o735jYAdjk22FAlnLPVHcPw7MpFoQu8iquBbKv+2I6NxJ6mJ4VdRPntRW8i8gaadM+n9kY4sFvwHuk5CuQiy+deY7fi+kMIBb6yah5yNlpIi9YZEb1GaERnQQGSkuuRClKYT+walEeHATOpL59ZcFBWruGAABzUW6SJq12HoEesINzsCdX4zHu35Cq2QTOR7O4/riACqkh8XbbrwYpCH71s6ckXxlGWCliBexfn0Qj88tTR6IHiOxsz9hdmgvJB4uE4gV/103T2dwjhCpFdicT626A278hbgExXJxboHxLWKMLdyZV0jWmL0mp/sOkcHACvY9wvfPQnwqc8wgMrnlY8sy3NeoMRdyIQqfU43IUWazNVFXWgrsg2kZ/oV0q6PJ0GUB+pO8xS27pi6y+iA7zzk/LVsrUpTDiI/HStjjzurHjPX1p92+aooPRVwFA2aODv/X54AT1aH/FXHI/DJt395xOdLCjC9cKxPikyoXhnY2PZaQOUZ8HLDzs7uW3IoCMaxQG+Zi+APjP7iT2toEApGZdvens55NAtpl4QLvX1AUQaH1I0rDzOVmTiu1uCOfJaQ1MF1Oi70aJMtORxIvcxwEVC7rS9gtT0Km3MYgMUkXY5hphmVsHpy6TXnQL0M1wRv5GWe6FCQPPRKQZBB4jpWJzhJlkjlf7gHtN6E09a6IQF91uAWV9efvdO2yUomFVTEmbtDe99Xz6AFaiXRAQmyNJmm/NgIECFSnD1URmqR0rUTDA4rxwoJ2L2sYvO0xhBgUAhlgAX/fu1vCvvhDgIoRD6eU6hiRteFolgwSwrgF8sT5K42TpCo/hB6UEHliCqLOR+8ehbb5HRZWmHwM3GONtSRkBdNTMGZ0TnurQElIi6DmwaGXHJ60gEaJJHlaFhFFyINf5RdtOKdSPKizrFpQMd4cGJ3i58J34+JkjgN1jDYnpwMMr0sqtqWqidzUKQ7RnkzFDOaimkDhxfxW5VylXKitWaici9wj0H6vER83b5N69PDdyaj9unzsC1WCiDzn8kLlmZD57daANE/tivSam7u6oHkGTdJf0Wfc25kwq6MQs6ASV9lhwWLYpn1mEbOPSuu6NE93ooSbJzD/2PGQ1VtegJ5FSzOfGHdRY3PesEmNyQOE+P9bNBkJUU28AO+6LmbOxJN4ztLJUDubvsJYd1fv4mHN8HbyU6vSDw9P0HBEmJi0exUaQumlolwrGSNJOwmncFM+Mq2DZjJIRrblvPLjhJFv4u5vywzyhgGtLXDb3JjcKC9i29yAtcaJw3RHL3FSRFZJg9Wcd49AALXQdWpTlVZKcmnMjDO3e2V5gBe1r726a7j69BJdkJ0vYXxpdUWQDLJiXXrdOEV6DBMysqsiUcHHUlkRmgwPyMdg423CtnfC78zbINqSo0lhMVruW6GccsjuFTZDEzEamXxincOcR0pywrLiOgi5mFETFg2GACsVI0fq3ngX3XIx+tUBhmQoT5OcTti0MWfjl95dmH3s/WlrtDUOoFNPWFwut65aWP2WpbsDPxXSU7X9IKEJXAC1yXxPa/lj6RK3Oe7cB9AuiB/U7zhDA4b27ohjgKZ/jiN6i/Z0KCGHtSRRbc8GToPqWiGguYIG9vJq2O6wG6/90MX+ej1VbyyHtJKLpCApSZksSnk4xlZOjGOv9mM8TVjTfqOjK/3t0Yoewh7xkY2vEKVnz6f0AtXOn3WxwLrBWMFODzDnl6m2wJniFf0kBSHukDfcKTfvwJLj394lLq/bKL1JYsHob74VkIbvwRQ/IKtVEiDIWY3cl30JXu8N+BfZZslMHKQZES6Gl24rJaLuhmKbVdYXjzG2yBVTW2OX8WloQ9Ix8yzspnGV/4m3bnNbDVI98+p5s6ZpaYzWTfy1UjI7FrHjTAvezj6NbGCbPAeaW+pJpZaEdKYuAtSZ5ZSfdmOZ6g/Qd1BsgJXMYIZ6m1Rzlq6KM+hPpTcZaqDTmZctgYQ0s3EXPu0BqWu70ikIR8pvh5kZ3h69PxVMO1tPrG9eS150RM7pno7mZM6pc3MppErVGbp6WBKzJ4s7pTyg4MRWFu21EJdvj2Ol/pRPtrVtfCxBeN5dcZj7Uqbr7RzGNYqWWg9Xqi3R4Bo4PzBQBI5LfN4tFe15t6Ra9AfA6+0j3PJdwwi36yYKMvBO2kQVYFjpcBBy1eD1S3sg6yErlSEziFy8nYEd9TAffILjB9fr0E94Htlas0DiV/toQTsPFswz6K6W1AxTCYa6mnd/p4YOT8Ws+RKQfawsClLxbowqgism0k3nnQUEDAL3FZ+Hv6v23erTV0tx6Mj1++QRZZaFbS9SJMa9ZOQEOLxM+R415FE+4HCWr3lg1FLg/+q9G/Qy22f7kV0NHH8gdruZtDLYzfXmplzI5Qe1x4+rJ2/kUs3JPARNPf5FwRcN2wtj7vcX6/sP9cV+b4SiqQWzqt6eslaYGYRHs4cuegO/y1lXAzq+NluF4xW9jql7hOaMb2nKvOAWH7lEsvE4AxJSxYQDwc1NrnplzaEtsCus+p9YTijm9/YH+RpNhnCmjO23hjSKO5lRL8Jm3bgBhD1fzMgJEymzLIdmhZJ5yAOF+YVyMQ8xRnKGwHnKSC50S9pWoT216AmvsXn/07uWCJHOmQtsfcatc488OOwSuhdOANcVs8hd5RUm6g3OQNDGQWlN2+QmiXmoVpLJhfTxRiC/eM3NSa/0Fil0zurfWNRrNWR2AKmAIKUzPNemL9ZqEPqCltITu51ICycgnxeHGrnGV7v68oXZaVcFgqeV4llFkAMPGd1vY0UHxu7L17ZTNPtUEjQR+HldO1A6BuIX4LXE5CHcEc7aaioF9T5TLCgv2kF1jqW1ZfwnF15Z6g68efpFrtkHJRPRlrtg+AeEjkZCtpk1BQ5ZJ+Vpl235xfz/AQhpcph2yNoWa72oTSQxEGRaHtGWm+BzO1f+3aKrCj2umFWBs0cS8y3ETDk1QbyTcY8vWFUxen7u3G15T4we1v7cU7DDrBqRQSt4KOWIqqXMiGfBGnGq1HgyEQpf09QRyaNRBR2gElck7c5Ak5y8oLL8BmsFrwaSWOJ2ZduCGFGPsuiXcMJfqmvvkGjpc5oN2BfRn+f5ToIQoM4a9cdgOl8G8jxu86wHQ74C0Ukb7E71267Et2f0NSqcTCW9CdXFAiZlvPH4VUwDCOFouoVMwc3DZR91GL+6iJIUcXlGcJGCFQCV1eXdzRGMgdkDXla2NTj02hW4Cpi23o8xNr12DpLmMNyim6wTaBc2yTt5Jv0hDJCTKt81iu1gVLOmutaPmKCG07fT6VFPMbGZVkeeUSSfm8rdFKMoR7ozMWoTJP7yh6g9c9NnciyD+XCqaqbMrKFKOGnZJowtDmUbtvGt11WhoAKeZGn53PjM6OvOzF1nXqOogDRcLeOCIc5siBWyVsz2h7huUaeo3Jdt+VLeSGvv/R/+eEWvsNTe/wJjR3iAiwKcDcmy/P6Ino+neK1NAtNHuwzct30rbk6kJjpbqxUVSDIVoYkpKfN2rOwdL4+Q9FJXZarOeXssk5lJI84xnmd4uOZz27eumkSDSpd88a1fiTnN+lfPDIxbuohnKMAFguyMq1/YlVQ3JQegV9/AFIfpThjfnANxTefv09+u4EfOWIIOCNnj8uOTuL4H1wIoel9Zql92Mz6DQTrevS7NeAu3VaWRvxejvhYP9U/S7l/S5+u26KRpWmuXye/0aaLrQMSBzlmjPiHYbDws3hlp1DRIciBjI5KSt+UK5TIQZLbXP29Xod+IuQhE36HOWwOIsWAS0RGfTjpah9a3GO/hz9PPByy3yUiWpz0kAAJnn8aHvcR58lYq/jDybjlnOMF7Q3UNOJVqyM3VxB9JLvOO8hMF1zj+7Y9F/fGGXKym9iwpe6NKJXsGApn79xj/0EFv2PfqkpCtTagpgyNuo7/SRxmVUk7HQC9YjCOM/isgPLr8T+n/E2IfRihrDYwt6W7JG73rthcKvkUoHfS60/Og1oMjMBpHK2p6IZi5qkc+O0Vi08N6ELpfBXCXSzHjmqyfewDcyEkM62F2nw3imNBQnjldpBlaWSY/++zY5mYHTfMjHr0yAJkyegPeQU+EAF0b3tWDVe3MgAaYgUGd6T0jfM3XNiJZg93yUYodyMsVuGKHwe0Qaivw+9jf5fFtMMJeAVypTNWZh7C5pleNBry+8BzAD1abBEtb82LjitFn21agd0LC6XPF9bpOxHQjK+DM5KBToEjEjwjpAvhrM9kzLgwKX/UfgrMtDc9v72STIhFgLrh2JsfHMmKiy73LGbv++v2kGGn5WEoetpNr3nMZMfSUh24GRptQX1tX/N5a0ccYp+9FmTPa98peQxHB91fOVWB5vYZgECdlk35IBwTpdwvsjk6/FOM+V7sAq8o/fXhI8afrLPdEpk6ISkxrjYgwVPC2NMDLoLp0hj3sw9VZ/zfuhmtZ2VxuPoMvq73aKkvPlEQ3stYH/u4ZAZnqVd6h+j+DvNDyrQSsNKBvnpgSzdvkKlgGWrF2bQG871z/NzeyVS3IBDsMEIkMTZKgIUmmcHOXc6Ffav7kc2NUdnvAW+Tn47ongLT3ghuzvhGH28gN3eg7ciD1GnRQz+ltfBmxay3O4HQPHX9SFmBoIjrQ46sJ3Zn3kBBr5W8q9bMsMNlySHtJ/SYZpoyAt/8yT0ZmpbSLTwF48fycYioTkGwCMI4gk6H0ByKTRcOftuCQwRc1OL6waHAQW39TGNZy653SvXVAMEREwONMUdlDmHshb5xP9yeK/8bDN22lDzhIbeYcAMVQyJfrPucm7Hwk8c9RTQa4xlwxYkBtdq642Zs49te0eZsrnD5U+q7G2aOdGk+6sBbtXC0EQanjnYyBLWfynjM+9DEx+3r9L2bjHA3itCov8ngOGy4L7oAFkttM6oQZLQjH44qiuQ1LbPhte+I2CEfLiybf6l3eSdDjoOUHFqnUgp4ciMnW8xj9rlXscpcoIpg2ez3wmeKfQtBrCsOFr/bj/Wgu4DaUoYG2xhZQzspXklDrHSHXg7jq4xbD0awioFQ6BwWzN5Ek0sz3dl6WOdp065Y0jCRTXiW7eICho/F1okNLE0DRvYIHvjPnZEVm8STtN/Ou3ZbV7sNYcTYpwUz9VukOghkkS4wkWgWhC0Sijw5LgeqKL5ZmgYDs9uc3sA0oIpqImKcm3qIVgafODgLjBtyoZ5njqKDgJtNP6fOCyYYg9Rb6hiPv0okWQZlg6y51wBpLKrzvQHxs/DGT8xV22UlOC0txA6MMGUBhK/NXjg0p3gAEHmt8Oznm35OlPRiIZR16g8ZHPJG9a2NFUCtoj6Np7it2JW5iEm1k7tjxvVoe8lTZBL8ghJHQsAFi4lIzTgGwKu8J2OQkZcShjOZ4hf1TpxImA95tugKY+FgQv0owOg2TCFEaMlUMq1neNJ6Z6GkSztI4fKq20KnOwIqYll3Ovm/YhBhWuVc1Kw4ZYvd7vCRisvQkrRhxFl6bB4S4zDCcYQVNjkxOlXwNQsT/fXBr/+53LZWkc6qaXC4JJTn9PWSDIw5IXBBBiRjSKryZwhz7FAn8YMTxlr39tcbxpFn2Bwq+l4pBaPRdH1P4OBAyCi62KTkp997p6TBml6VTtiiabRomfJSKRGGIp0AqY6Wnm0i5vfYqCp5bDgoK+exn4sNyRBZb0wClBjRsk07BVaHIIplM8oeByNUoeRCR9kyb30Wfu1qFGkIGb3iFa2eYd3TOqsKVlZU4JMC2O4y0+TXZGAla8dIjfgJi5YJ+bcLqrJrg+KyF3luoxliagrcu0AQ7YvLgn6qWknptDmyNtvBIAij2nF6Y1qtFocrKXcFH+pV/gwdjkIdJcMW2D7WioisXWYe7KKmqClVFWAwhWS+jCCG4dmBVT2HM2iFZp52M2aBhyJk4A/KEeh+eeMOUDCK9W7gBUr/b0u7KehmnFm/Jnutv9sNqM3Yns50Bq1O+1qAa4cPRmvQQXsVKm9Bjq8sSWlS1ARfNvQcqZuS4VSMh1IMzjyGbz9WPZa6kSwH7Qd8HKqC3QcAvnTuHkBnVRsvRlKLYVxJYWwAGbooVFDwJ9QS8qNbWSqruWEjq04N8VcgArcZkc1BWPL8+RAvWpDLANlNZ1ZRCnihr0J6qPYMpVIsIvhIcOTpIUllFq/puFEycTNJgTEWy9knA0vwBDDcjwEfnVmZT9fBowDA62CqcKdvpav4mp1NoVzGUfXIKD3TIc5X3Mw0ZzyXP1f+Yla36WKcSH1bkmJPhBkUS1E/Ol7KMcqbKnCgreRLG2hO2Pdv13E4iGe7QePGn7u72KFhbdU3SszOoHCHFMBO/m3rAeq+z87TxK7s1CkJXBZh9k7jFtbVAskVbZNnR3EtAuMh28ZYyJKSte1HOSRXh85sqRIOVlrIvLqAhVzGK8e66ddoQdH+rsYukI0S1ZO8XJ2ijY6Msp47PtjWwDum43+jeA9Q4OvyBo2KfvVuEON6QBfX+tqCNqh8lQuH/ElAC/fJmDDS/+fy/bBqVhP9/Mv68DnVgikcxl/+qOJZElkLVGqQ4hwwbB5f485pzgpEL2pwdaFJcD9SvjwIBeSwJUpV73ert7/Vr6A2oMnb7LDJcFAH6ZQ1WmMCkGnMfrYM1MRU0E48e2hs5eII/ihOlP80tAZu7qQLGJw4Zj4CbRbgfOxkLaUO+QLygX5Mk2PdiMfgo46VeMYBQyfKPYJaU2n78vQlmiqS8LfAYHzhNKfFqkpuvz8xUecSan/2TbcYYFn9PiL9R/7AAOTZusvvCFkyx52R16+5REpECL3gjZ6S82zflMgN7qeVUCEATH7X247Zu30fq7ivaDEJDmE4Z9nftUemwnDdGvXhRO3+vr4tzMqCrWw8OmINcKIudHlUJWvNmDKKGj95tyT+FPzF2zzQxyx8O/fWcNcEk9LSINrUe9ziKy7nKnSGtulFT8mntany8l0XSTYBzmh674n/TLmNMFJd1hVo65TSf5R2GKRgssWbBVnA4l8MZ7wJUQC5kK3JRq5MuweXABcHURObDpmRhq5KqeojbD4zY56z8wAytDJt4Q1lAHDlkoNqmzKE2azeAjw3+j3WHKtff5cUkg5s3+CkAwi3cmJjwhzkQgQURIA9r1JDe6a7gjCdaLXcHq0cLZLxkiwL7jzFgMwY5rQMaUwxp8WD1aHvFf6RXepO5X6W9yNNBSzkE2iEoV8mER6tZsybb1G0jEMY3AZMQPcZ6nNNkHFpbSoaFYRsd/S4NpN2OF6IgNHEUhtcTqCnK+6SROccV5AgVYjq//8pmmPvuvtmBHVjv+9MDAtInaNsAPOVXjVW3ZXq4+21arS69dzNYwrY3Io5bvQiaEALtpYkC4rq4yqcPCk7iG/03ASdORBYTreDsfTXg7i0oAkMCXMkwOiH8CM5ffuJNxdH94DnvWCFSr81eaWfV8SY7laE0sneR/BbAuAOLr/81xqCO4q45Hw8lTmqONZI2vaIuX0EtTGJKfwfL7drs16YYVuUl6G9H2hjSo300U2x8AB+JDsFmDfokuEWhp1flS3AQQP3JOi0SUPftxFJRsA89xxhSaeN46jJJjxmJEGLdMti+QoCNzW6OJGEzCTyYzppSXb2c+BlqkqnvkmWqEe/IAFQAumUkkNASwkaWgQVnxW3iZa/tHr0U8pXM9LUh9SwfgkVN98o+H/GZS5V8tyPaOInCP7r+juzyFysGGMnf5MIxmCBzZJpWo8iCC8QOHI9mtQKaqqBzuwvENtACN3cqmRKYnZGnD8bThU3rBNIk++d9DLe8BVu7UnGOPyxeuQq0m8q+R1ffAfnzLmwidHwbjjSNrbuRI5zMalwcgCKwHJRAu/PZyJnX3H935Zpk9SCYO6yURgGh4/9cJU+dYAGBrQfviaRyMjEhduXVd95zdHCmKxMEJCGAAnPBbmQus3gLi0bkWLo2U8xdJYn5zNWgr5Ck9BZJu1Keoa1CFyf0/411vhhvxJMrot7t7VAwP7Qv/sy9WgCVxfKWfTHVFKlRQ1jTFctK9WmKE+z9TmOXXlneiIh/4FSNmhkJOHHm7Lm63eBn1g5IpxeVRODT9YCiSpu3FY7//h0Uda7CuEEICTrX84iSSkR2JHUd4UulDRYlqG7efgz7RGstyWOzOILZgzKJrKQmPc4JsuYSlkvOW0RvtgYueLo3rtkFwLNLHjgm5i3jZNNU9LSbFDbqUputN4Aig0iD21lL9cOWLTufo/x4iHv4k7bs2uL7eNEcHvoHraGv7llOCnMf35UkIn9v6kNEz3a8WqVZl049zvU2xwAp3zMbF4u13w2nLJRkVfwsExfniOApFOfQiZS1k9mq/KlleABZSL9GSX9lDrzC8lvPPren9RHMeLMzgNEC4TwaFdo13SrakT51LKeLjXI/foPfPD0/2bJMefqOC8dLMt6om1R4TmeX4+CPef8bn2B7Hmy4ooG1exwK+snncRAAEWXSS/aaXdL7pR0FdV7C2LDYgVlHKQ+vQjIZn2qMnoTOx53dg+wDRJyVbZF1kyzCChf8PRQiC9e+5VQqhowYL3gpcOIMrJiNLMi/7EwnYFTTppZa8iZEm/R/QwBHezw/FUzW0SHkcnajaAPCI7qG2wdN4Xg3/G7QUitfQz+pHFJ+/te2q5HeOFjMXrHmUMQ7/TnLhRVA2n+hyg/ObSzPi9Lto4h3NkJ9VeFctFhc70OXHM8ybMWdNyb1z2gSudKxb152d/ghUzybE4b/VcIIAomtRCsIqTizT7X955A2uvS3qV4N+fuBvlrNlfjWc2FgEZZ6coijPMJ5aT+rZXngm2dUVLo7adnQZvGZ9jQVc7z5pwgags16+VqFS4F1B397WOSDnlQLuUu/oOAsBPuePZIlMqwDjzYYtW9USM2OXUnEe+PQTbx5yhVf1AM0+cU/QhVXrGWRXkJGohNs5LI2ZtM3Oqz67XHHCd0F80MWQR+uGHReOWjISEhZib3RosX9FrVFx9WmeBu6YhUGmuWzCwC8zlOV2sk7Xili80oYnQKET2PnKgZ6dbtoWArKIA59sUsv8bBEd+D2pV+/coRGLqw+nxSd6CtrI94dyOUuZOwG4UEOyFubLM4G+lhdrzyn5KFRuK4YgUU/ZBC36M9m/VTQqopn00Q3XdzVkzxWrjraaKsHNmQD2b1PNTPXNfn8fKgKDpffmdaibjWk0N3nWkKmaeRYMMpmYLtJWCbedXg5F1/zBwHv9BztwkQvLGSukCDx8sBkYNXlww6gmDgDDipBemVyP6SH+ORWtwc2pEKeIJYdqjyVrmCOj+K72irbvYxNvy1Hy3yTJkcDYUPMGGtWTfpnFliQufk03vkUAjqcQWQ+2txNlHIcShZp4o5pMPpkCzM2aeOLNpPGly8LzAyl4BfuEVY97BQ+W8J+SiQ4JgBE9knPjaoXk7XJWe4hEuvRwcf25Zac+/+oNwQVmvjsQ1n+Pvy/nqvmOuAIH89ogelmz9cShWtJUII0HeCSa9ywIS0zu/B3kl8Ba9IyjdnSVp5fXYE01mMImc9cWZVXyM2BQ1MmjrMkRDTNw13MlxotOKXZQpC2HBaqdO58OQcFI2exJrhYjO8xqFZGkVRZBduHHv2BH664z/PaqKjOFyUrbmzyAJmZh5VODAfGdAt0lMgvIUp0sce7R5c7zD+/OpvkbA9lGhd/1DvC42C7o8Iw/lMeVjVFQ0r0/XoPUH3iRlZZiRw5oOsaZlmEMm9iDo6BpXzMyBgClcnjFq5RPXmvl9tOvi9+vQiNl6F6jMlJiQWh3mivT8lMwcnB3tdUOOj5BNT/IPv19gmofqIF0wOC0eJLe9DB85B291lHZMz6EJLYGHPTQpsxmT7Gtia+R9zv0w21Zi25Mn4pDiHDrtE9YlXyhvi13d0BnkTC7u314o42ni4Cpvc5FF5INWt/q04h/QYfiqlY1/df0URLLhT0NAGY09GlxjHR7lUy0UQemBridGxLKMMVK1tYZ4ZzJYzRdliy8o8GpiH8842c7tiCXGkP9e2CM592PncPu37pCs4kODs9+tAJI0tzbNuk0VKOSz3jfZOrCNL/it9D/S0hpf0IeLitWDSrRoIKPWKr5KZoOyCf7PLYBj3IqyBw5ez6g017eTWfBg0lIZuHh9wvSSG34AYULUYeF9Gi6IM3TKICvq5io8hsRHpt7TBOWjMSOTcPdBV0COfoHZ7oj6y8cB8iUKYdcvClgvYkf8TKE2i6osTUARp1u6Kl3bgMZdyxW9cSniPXaAjloCuJc6QjFrx7pr8MN1uB//QZ2Nb+hFc9YV7foog33CfLvEZiq4IQT6a8HAmy0OIJVk+UiYNagH/cMRcfKPA0O1DTddYpvS9EH2w36cN67MkiqtcFMFb8neaBBha5KLn4a6wa7mSTdGzcxqwiFqI6R9hSrJlHLUaTIF7m/unhzjmKMqqSBU40qyA0MjCEjF4iCY0FAQxJj/6vBoJYOh3ulbCfkPHkhYtxEKxHRYrZplKlbz2qaZ44AGwpzwUBMUpxUZh0WekwDr0B0+wG0sG8KDT373si7JvKUqH4yymet8bnNS0Y4Nb9ivl4Yr3GDg62cqgFrS7jNXmlawqh4JRxmlK162J64DPcsYQAqPrbXF+2fnDiKmIpMvi/CzEkfCUhj8QTwyX3Th0HNsHTubV+q/9n8KvtZcR4l1KoHLMi8CZJfP96Y6gTp/qNGir9dZZa03ZezHQBwztFP9zmSImcOF1xL5izgGzyRhGpzKQmD9aS6fo1SjrXDhxmDOv/YABQbtN9dTMzaYw3zlX3nglnReBmy41r3QEuAKB8kJI7mVePOGhye6gOZHWf4z4QZ6Jy607BOuz0wjGAxwVyPxEt/H1wq+6mJ9wLQBj4u+NZUTyeIaZJnv89xiaxh5i5VYc0ECMGzeNm0m3mQ/bUTGbUH46lfoToIh0jNycZt/AiZ5/2fIc6OcwSDbwONJohlMiJN4GojTBT/E4FLXvbS3H2H4SVWJOW/+Y0qoOOM3NB7SA+WmYYlw32yrj4AWKe0lTj3aeg9flvytN0ExnboFF5DEPUiSK9KgCSpd2MtpsHg/GLdfGjQMiYYXVLhzrvrpUGwp8EA//LiOnV2tGH6kbdThDhQCYG5yv47yPzUr1qcKJFiYxf8hIVn9cK00G0SnEF4qHgmG4hQuJzF4k1OHoV+40rm3j4N/bZoZ/+gEzc0dWjgixeCYLACdx8W9F1CoZd44j3SnExkfWj292De8FXQnEI/32y8JAOMDq2SNOzENdNjkyI6ps+zrTn2obqMQI+BsowiqTrpF/jeScSllYveiRXH7Ik9GOFAhy08Ih41NFnPz/FB6U2LLAjgn11aRxXIncXQubUX/d6wxkeYgYHbFG8n+lXwjjRCcCdIfF5n0xCd4XUgJVpqze4xYpNgMdhAeP4Ffg1i2iBq3NBt8MuEWO/HEgFODqp0BqLEFWG+SKm6icZk8LTh+ItqVOfAuV/PKZ7mG8AFthdFS+jP1MUy1z3kHR4xKtw7ItRpCCfvf82Ww2/9DBDkexPUVYPHFOsNhvb+qdRcVYOjsR5rd0zTP2jSteQaXdGoFkaJFfY/63LXwzageSPVtgJb22d+cG7WUJrtJgaXGvL0uPxr8R4vAY/gyHFhg2DOtIqFrpwEMgsBXMpIFQDoZMIggy5YN0vNGPBjQuX13XE4sjvgGEM/VrTxWYBowqeurQyeBd3RUJjwmV1nhv/jwgZtll6YGotFoilRa6nicA8qN2DdhwRygtnetJvB7hnSgrHYvSsxgswyuZ+zVkNhvMEmWiC3xQ1cu21hcpph2CDCrsAxh+00tEVVZi/LCm2bisfz++ssxCdpLdVI5pGNL/EuYvpJMLbx9LJbQcmgSArUW/y7gfqsHLzBpHX183c7DuNJlto878kch9CLSc5+26NDp4L63LRfa6noZYQT+WLKAWmPXgBfTmTtWAZMbfLB7HWkHgxz1RtBxziCiIfxU039RLT8EYAYJTZxJkVx6bFlUCAJLmCiCLERfGknwVCErgdUAU1QwBBhzSWnDnr+pq6iGxJP3sOIswPb2o8TpkY/KMSOKBFFJ3jYTtjzdLp7bracv1BhUMEHBrKO9K5/vsS+4IfkPeqAyNzuASYf7uCCBpsJQfsnVYsrcVkQhVnPxqLLX0LOpgtWhbj1AjzaqLXLiH2HWvRD2yE5UFPVAYwGq2KUUdeAS7Z0kjvyycyUKIj/gsagXB6FWgqSfG4DtJT2Y3RYY4J+VbvBHFW+V+GhHgIOJ6+G+/pC/AVYDEZhUG77xiN5Rzz+ll+3osNzNM1UNecmuZj35H9yw5JzY/VOF5fFIBsEzVvgTheCMn394a0Fok9ry4cdFWrb1aCc+i7yhbk3ocMAFedue1IbZtg03EUEU9U/l32ftsHf8V2zZyybIG+0SRYx/HDfUAXk1ETcBa1fiOiRsdlUzD1yC3O9m6jkCKtJOHLT7tsilDD3gCUmosnepzV3ujX2ys+trrQT5ENQxJCTspFSMP3lUJ1Yhcw/AM1q0gifMS0abQWxmlSTH97lVbZWlseUImSVo63nyhDzwB77H0oHaVD3i+m88UdeDmPiaGGZuD8gZnBll9W/k+cThnY02U32PPIRXUB7cbYLGCWyLOn6yzDYF/ZwxKKGzXoyN6Ut+sRLYm2o36kxNGGrf0rom+HboscwbiqKLEccA+gOtbZaTfiKJ3qJPB7UKTo1m5sjRZnqv42StGwzCyuf+9fnSUt0AMiv2E41KIaLuaT3rgZtLtrcOm3L+Gp0l75dv77YAGP1Dm3TtpHrREGQsBIXwyG0rnnzDwKPZ5tuYP+dl37f8LYG7af5NHXtUHPtjgKEovPvrhQEQzfwpWifjELP5fv9whfl9XfiWHPIEyJiCeQHHZzfKa5mxBCZC7SOD/5Yp1N2LWCBX3H5zn5E90+GTbpIX778H8IjehI9O0lzL04XWYEhazTYZQxb5X1ijKTKNvpqbXTU6idzdPeVBbuexC1d4Z3A/PF4eGrpLMA9/uFkWwhn8b1f/WfXP8YtK1Kd1mjvzsulfEUF9SFg0v9LsmRHdzLgvE+l0KjTOSllI/p3BMKyfy3qRPTh41u8m65DXi5DY+b4ZZZOtQfhI98bmvuI5xZnxHGQeG9Eni/3WLRvumvf1mxWmRy2N5fsR4rBWuWosc9RJAlmozd+M6WI7ZEs1H7g+uEyHoKX24YlCWZGxw65Dhq1dy+Tas6Od345cphZ/e/SXemz4VEAZCe55VPrxZp3oki6sPHP+Atjm4mQqaVPcvGEvOXyyDiAymeFnN/0o+8tYjikKiqZlQCIVTZBFfZvIN/BcrNQuRDQW/E0liJYPlToiqc0R00Fq6lu5NKY9jm23F+DDOwMkl2ghtlxzSHo/TCs6RQK64Ngtre7uxVqB/LosZhLXQaqhy9rhpoCfI+mFpJkLtviZvJchk7sU1OijiL8FqGQuTWmEX4XU/8WewbadRjU1+YExfdBN2sak8Oj1TY17AmsJOzBDC/3mcDFFGwZ/SVN6P1XOZHqqR5pFDjgY70o0uRO/oGw/13/83//9xg8kLLBy5RBUN619AaKm4kETmMyjKl7MHgUBhUN5C/OBkvJAEHD1LlEeudJ6MaIXGlSbnRx80O7HXS0qHfrwwkdYWEEA+SFI8S8ijlOxqEj/E8iV4DpbQrQD9RV8Tob9TP4V8xC5KD1UAWnR+u/9awKiBNo36aZ1zEXzPWpD7yqM0ZgFoMNWTZzktCx24FsTmnJCIpHLL+0uEGQK6NN7RxmOkc54cbEyopj8DSQVIbLsWiIfc9e8sktFtFbDe0rZJVfJ/lcUDew4sLT/jlrd9rpTiCRPJe05Cq0Eir3ItL2k4fY7pycjcqrUzKQBTNEnNSn9JkRPrpnTfE98Zcgb1fG3htaT/d40CfXjF/8B5VV/9BwW8zvOOPISwX6W+vFuzWua+ksNR9bleIPWeHFfnG699x4NfMI8g3zSThR9R6j8XXSNM1plImS+0TPD0Osh6AgBYlCYXA9OI78njHGdVHPhy5cNjfrsrCEiKE+W4Sm3u+EwBRCO5cSGolWOYwFDU6FdQLSAREh364hgh/lUnDG1uobvYA2BiG54CtHi1Ar+S81vmDao3aJe21sSw1k6Etmnx2re/G2x1fi5x08EMbO23RnugwlSxvciHCoT7TQHzTSfqV4dh4AUsc9S8+uV8skfTbmOKVvQXZqgzWwiv22VQVq8+wkr7hFxzPUUKmmue5FFOsyGV/vVCQj/d7fKGaukvMIN5BIm3MasdOUdJSjrNfXsha3MXJgHuo0CCkuUhbP7wJ5t01nzb+ySytn63MIEXPwaWVX5eZ53h/OJfgVD5+BsvLZz7ysYNqs/QQPran89UP3TlcGoyyjSOHmbfiLK6k1qX3wH/bZBNUeG832qhNuV2BGkqKorv3atNLMjsHOW4duCrISainV/vz13AlJk7CKNGYQUGAJhlnfe3LbNI5d4hIYnQI5MO+Wqy7R0RhFUbpgt6NJy5CEqzQKkO15AagqYq2ygUBPZL1ChlDlVxPDcvdlnEoZMzR3oI2PCmo5hf2M8kcMhY/1mwKRvA1e0EMVMzTsVLXl3aarilrxexuH6C7TKGsK5xmpmlEM/rCr/KRLnFKqi8GulrBV8WRvZ4ZEWgyzCJvgsT6gC5DpQNz11euxAYXiSBUCfUE+MEHigV9yya5pqY5IYWSlDxrYOpcW/o5vterDWmLdggN0QrdcUNUN8E6iiktseDx/++5RkJAS8p2uH9XmzCs9sDXjLajcv6OdWdYXN7HZAH+RUfuLK6uGEMOSQTPmDTTA45d+SD48XaQneLZIfTLS8FbVKXvzWVdPPa71pRuuzdAVPIcAOqP7F+ZBltJaytAAE0zepgJvW2ZvaIW/IsM1aVBsCI/GZts4ScR0qV+6J/fvJUyrJ77YDQuMdKd695nXbB7MznBZ4SMxV1IyUlObGZ+r21ONbORSLPsEzxFeYNSsVkS5gk4ffyKp6kdIMk99mpFeDwQcSqweZqeeZWuJJzLljV+qPl2momMCTj9g8rxupcB6ZhKIOND8uS9WHAuQAAAAGVIdEwSwBMDCwKvF8vZ5u0Ec4rah+m183jxVvUFgF1X7eZRC/yl1eKCBdbv8QFq65oJe8elfYBuLpq5/MhOP/MtiUHXdskd9IJizY7/Q5dyepp2IljT4ljGYRYRQw8lvSTmwkh/ueXWnDjwIlkwDPRmF7SMJFlgnCos1ETGlUhGPo0KQEvF2U/Odt0cHqnTkgmrdU2smEgdRMKhOQSAoP0DeoJ0Dbz0EfS+X5+d+/w/YvRJkXbZklu9xOD3gTTrp7DDgt19UTzGFaGF51XONK8MONklzPtV/qkYQ1+8UMDx8Ufhqrw1IrycCujMaFpBLEbgbTT9Fg6QaDPhbW5ruOxuS39k6tk8hYFIcFHo+GRkh/d5MGfAAqUzbbM1g8LPpbT59O8S7BNnY+NK22teGzHZiA9r9dvwcoT9Ytv0Hb2gcrnn59temxAk6mG4cNYqvHZs+3DRk0bQbBCdov/bN6rUO2Sn/16hlAwm/HdrHIMPslrkmbxHc4lc/ft0HqmGYuDh3QkDnpZgVDng1PfwIB0yWbMafN+r007NsgMoRV32iptXcdoNUVBoK9ACU3cd4grKCeSk8Hk5jfAuiqJ30daSIZHB7QrpNtuduEqQdTeEnCAfV50zdewj7h/XP85fw5Zn/aHDoTdkZIQIu4+ap3jyfL+NWP5jdrSMMFtiIBieepKAgwAAAA/U13hMAr2ouzT+QvuPmnCe7nNTPHWcm9VrzR5wFF7TH9bfVANOXUxZ2nTI6oXu5BatCTPdXz2FqbMfPZl8X2abS4qkVysBiTC/E/EbK3OpgeeJ//6hE7wkD2vCCkX+ciNZDO3maRvVEXXUHY/5SsL30XE76mO+vMU/ogfoWMuXZ5ja+cg1yP9nz4qBmRCVnpvQDsQAcOVeiLRGZA4CQ909do2nmiIx/gxhNdEwMIruls2VzFhJg550tRvku/fZJNraIJ9VrBsJrTp19nOoMS+0jzlFj1b/V0S+bURz5ZV+jvn87kZXSTkdom0py/HJXqZNRXcgGPX0EyWvwSQK8J/xvsuT7cjN5GqyZJUZyuLvno/Z4+AsFbW4HPshq0EBlISjyNbQSAEc2+9ewL6lxh8Oo4/iLyPVlo9EHSeyfdT6/c9ILz+aZOQ9JC7rUVo4NyPjV3aok+koFfDyqjvpOgU+XI5SGhhjK1XJ7VnrvT7hTFbDz9AZs0PUPYgYTAGcSNMqGrY1I4KD7GbRqgTnh0YBrL73wf7jNHO7oVdf0NhsBz0/PwdpivZXJDlI21aY/vnqmfAMg2QQZrzsa2Slrro99L4frhtLQ5CUA/Fc6MmKpTodFU5LH8jfy8wEpr4ZGRCGGGQlcnc2CCuOywkxSZ7nAtGjGogdnWnKAbZc346cd9bU0psr8u0Z8sVZTypAtgm29BJVLNIYeugOia4tjwOMx7BMLEb7MRbXqYj1uIk/6Ig+i6nzfcakVwN/1+dueSkcEez+qTk2sN/Ha/F5lQPB2317ZXQkfy6sa//AmLeWPG4Iu+yrCdLUH3/B0S+QKAAB994fm70MOdfHHDGWlr9d6vkUFmXbmTh9iglqi+N8nC67TKaONqgMtq+/M0MroENF+TiT5S9ENMQO4m/rXsWIl7rms7ednS3vKKrnTD8i9bWON02pJL3a7/7kcl7sv+9pkGiPtpjHrhWuBYmQps7ozTioPvcpuRiaSQkVNJYBKN79NrHgdU14MBUCKHAmuyTCiCkaA5jtCGXL9DUqhq+xZaI0028QFIkFdyyccxcNHjiqd5AONF2IqKT2lLgo4Xs77EHrK8/YwyB5Mb5fk2OJ8r8wLffNfh+VOMrZCSzQJdlTmGRKqldyzHPXicR10QmTbm3x3q9uPBug3uWxAOzZkLZ2NoR5WB17N4ZknTntRAgkg0QD92TnT3hbzc4LevbnvQ9gxZyd0htnIXep3BzAJvR3gPmR4SG7L1ewpkykctMabqoNXdLvqTQbcvFULTmMsc+oYNmEN4PK3wsBLnoI1cT9aK/7tlJkKgNj2CYBVZkrwF7RCgUGbH+gO88jGEsWyPEEHj+vyPJ/BU1wArLC1dIse4CjV4jKjzP8fJR6nD7U0y48Zt91e8ZyQXlyA5bcSv+lR9ES98kd8iSrzUAfCXBoxobcIS3ZUqu9kh2PLeoKF0pGrOrrl3rwsCZYYDhRcSOzQWlXA10SPhyfI+9oHuiVmKQgn3cypQ8mJk1KUEYqJ6KlMPRS3UsbFnMlBiltXIyMrCQg9ilvHABMFrQk8MjxNWgzi4IeaYRYN2cKwV21tPz6FeNM+uRwxQd44vMzBW7uoL+ZNdlK2m1Xpxdpd5w3qxnsRyhOEYT64utYqvUATobcikfcIBdUorIl1NsIFALBw+Vpt/EGGcxgy6GwnLMZQ5wgoSK7TpMhT8Z0O7D3YnhTE/IQuwe6pwvz2yfi4m7Fg/ElaTwxbu8jTxe4ELWQRJfX241O23PQZwFhMkaRycneP/SdTOVbfpwVjxyBiyEfQwnqXfxlpAgAC/97UnjoNMeWbWWTg2LzYcF8JfvxtwRRQWjH3dRxflYx4jAUTsxXLfJ36F7d2hKvkwWjaWCDBNWBdfYyZoetE0vlpTrky0fyuIVc6MRPaaSzaKosLBbwfFl+BfwFKuPJ0sRkoR7iRpwDSczc+u2S1XcxAg9j933KSD6UC1wJgLIQmiSB46Wju4jbK1FIKTEKO8lA/qjoHMqLvRnnuHik3LI6yiPT/gQMCC4eJMKk/64WhydheKX7vZxvbsyouFjNu93q7xnUdJPLxzOI1AU/wiDh1zuEyoyGrk8za69kJj1kQad2TAadb1LXaWslte1QyufqipKnCFJ+eXB0cN4bcNRj0psyx2czJfc/NP9jR8SOGGIrJKgc97E8e+wG3DBkt6bESP6vk56dFTcMQdHKVe1oJKLDmOK8ycZFAW0URRlcyCdYGP+4TJjYjGXQU95+s3/dfiQwbJcvwa+OVzW1+F5hm6SoRYEZneuI0tcAyyJvUXsXnzxW38szL9KzbXc1tMvKrdE2qCLoaPFfv3VSZQtQepuRM6ZNW5hTdeVwYw9OPGcNCiXaU2Gyu3JowXc84wZx72emialivthz3Xyyg5KrdSgRozaiFghQqO5xcCCkQ/yBNhXWWbRE8Vk5jVF9NXTHvc10F+/Tps3hXk5Y2QKJxvZfKAPb70dCVl8GSPrp5iUH8lQPi3+eRKGtWSWMYBSGb33jOg9FsoM4whMrWAWh9yPz2XztvPEPW2NcRgztgCi1LJvA2BHiyI0e4CnzDSo0VQ395M6K4Bw2nXJC9Bf43KkRF2qT/bBVOm9AfBZjM4FHGAnUOHhBrTtE9sHcRE2GPHhL3sgZx8P4M+zO3h+D7xc6VwuIHlBFYeI7m89jK6KXrcyDD2Ym95pMj27PVan6CfUsqwiQJeKkz31L3ad58F5c1zGSrCXTtlTjyDy4GxsnkHyGfDwchE++z93q+WEJ+QZqW7a9XbbJGl2oyPh9/aeIhBPRAfwAMjcpj4qxdeKA3dByiLUHSIep2SA8aTrLIzgWf1M2EwUipMUqIwX9g4+cs2xjUtf/tNscWVY5s/mBtNwTWxbGHuGT0QdlOWcqBod+RIhDe71CrZoq3y+1Nq2adehC4zUT4i7xPJXbOaLbTGkT82mSZ5nunH/AwvzSHY5gq/O6/IfpP0LNcApLbhsxynL4n9GwaXSNEotNNyM4VoDtvansw4iJXMf/6RT4q296LNNNMFofydFn+kMX7A+5ai6ww8TUX2vtre75MnH6VPz86bCG9qkNvwLGA1aE4+ZUjIKAWE7eFVDeYIL2VJ5ic8z+mLSa9qK/u3FlNSwvKUyz6wAAABlyJDf0zYbIpK081Av+n6wE5Aw654MbiZALvV65H4s+nwHvARIVkG77+sx1Btv+uPWrqpETUHwljcMHd2TdMGgTffYCriq5BMASvM2nrxexkJw6s5eheYEhEgnO4w8Ttrgjp7m2L5sm+4Rpf3h8gyGv6HppCRcvl9Mhvz28IqzuEJADWXhkpX3Tdfml9dNKMv0gD21iV3g8EuWgo/g1fHGKDbQF8J6jOmreaYN6xluZwaKFEcUPRo1XbRuLahJKbXhdYZxlJ4IUgENhWAADBrBOTeK5HhedxCUJx/ySRP6viQlpwN/Aj3olUUOga/FeRZxTIFzXesoyzs+h6FJX/iQ++RGbwL1enqi4bXeIMOviJvQu9DptLEgVel3iBRRkMlWqxeHnwPUkOAj74A7EYiS8cTzeXeHLC+qn9WwEPlUo4BouWePgi28WB2n4fc+8PBhrC1kjdrjq82VXBw77FxqK6mPSnwWzmjpoaR6jhJRHi0QsxZo/zVpx13Rh+a6pwtAuWrTTEv1m7B7/5cJDekZFwZpFQlEE3dj0JmuJH51kDBAyh2jZqHEtGarJIL7bvPS4KheC9mSYlkUtPRyI+ZsqCfPv2bhXaTGavnxIAAAAAAAAAAAA"}},"ojos":[{"hull":[[434,274],[436,280],[436,287],[433,293],[431,295],[424,298],[419,299],[408,298],[400,294],[394,287],[394,279],[396,275],[402,269],[409,265],[413,264],[422,264],[428,267]],"box":[394,264,43,36],"ix":397,"iy":269,"s":27,"skin":[148,83,47],"src":"data:image/png;base64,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"},{"hull":[[497,269],[501,270],[505,273],[508,278],[513,290],[513,292],[501,308],[491,308],[485,302],[482,288],[482,281],[488,272],[492,270]],"box":[482,269,32,40],"ix":480,"iy":273,"s":25,"skin":[138,76,42],"src":"data:image/png;base64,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"}]},"guardapolvo":{"dx":60,"dy":101,"capas":{"cabeza":{"x":295,"y":32,"w":278,"h":407,"src":"data:image/webp;base64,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"},"mano":{"x":33,"y":236,"w":136,"h":294,"src":"data:image/webp;base64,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"},"cuerpo":{"x":87,"y":345,"w":652,"h":1018,"src":"data:image/webp;base64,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"}},"ojos":[{"hull":[[458,160],[461,164],[464,171],[463,179],[449,189],[437,189],[428,186],[423,181],[422,176],[423,167],[426,161],[431,156],[439,153],[444,153],[450,155]],"box":[422,153,43,37],"ix":432,"iy":160,"s":29,"skin":[146,78,39],"src":"data:image/png;base64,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"},{"hull":[[358,155],[363,155],[367,157],[372,162],[374,170],[374,177],[368,191],[350,187],[347,184],[347,165],[349,161],[353,157]],"box":[347,155,28,37],"ix":352,"iy":162,"s":25,"skin":[159,92,52],"src":"data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABkAAAAZCAYAAADE6YVjAAAHTUlEQVR4nEWWS2xdVxmFv733edx77ttOXduJY6eJn23spo8kCsIKUqWqTdSCCAgBSngIlSLaAQwYVCAoZMY0g4pKNJGAFiIBIpVKiyhNIQKpaROXpK6bpHHjpHnYvnau7z2PffbeDFzUwZr8w7W+tfSLjz96B195+EGEUD7OOYQQ+L6PMQZjDIUgoN1uU6/WEEpBbsA6UIq4uUKaxjTXVnBWM3f6NL/82U/57NS9hM5yR1cFTwlJGAZ4foBxAuMsDrDWIq1DWPCtoKQ8Zs+8zezseS5duEi7HdNoNLhnYjsTExPUaxWufHiR8bER7rl7glZrleqGbgpREU8RoFNDnnYQSuIVQzKtyTsJtaiMCsI9b7761wNHn39u+v3Zd0d0HlekdK3M2rlO25wMnDw+Pb331FM/fIqKgpXrV5kY2cp7p09TiEKKlTJi5doFpAQJOCEwngNjKUhv0nbSw88+8+P9/3j1Veq1MvVagU7aJstT1pKUwAuphRWWbi2fGNy2+Zmnnv7eTLqyyvv/neHmwgK1UsTQXVuQ//fdGhBCoRONL8XBtaXFs9/++pf3v/Haywz0d9Pb00WS5VQbPeQiJLWSNLfEcUylWto/Pz9/9siRIwettWRZhhCCRnfXesa35s+hlEI6RZallGrFg1JnR588+DU+eHeGrUODBEFAqxPzyONfZHT7FB8uLPDzw7/g9mKH0U1dbKiWUaHPwsI8dw8PH9o+NnIsbbUY3rqFer2OtNZirUVrTRgEk4ETR4/96jnO/PttBnu7aZR8sCkP73uUe3fuZDU2bLxrgoGt44hAIKRHlmuEg65Gg7Nn3jt67dq1yVqthjGGzGTIPM/JswxjDIHyDr9//hy/feEFJrb20qhGJOkaUa3CluFhmp0U4xdYaWuu3lwh1o5rNxcxFgCUkMQxLC0tHa7Wa9S6GgghkPITXD0l9+gs2f/HF1/CdxZfCEI/wKmADy5/xIm/v0HiFIkRHHnueWbnLmKcoJ1ZWnEGQBQWKBeht7d3f71e35NmGdJTeMYYnLEYKw8s325y8vW/0V2vU6sUEUKR6JTzl5r8c+5PvPjKv0hix9paByV8pJKgDJ1M0+l0CIShWBSMj48jPHXAmOxUWCziaa0RzoJU09cWrrB88wZbxkdRShGnmusrbZoJrAFri0sI7YFzKHK0FqwllpaKaQeSNI/p7+ujWq2SaT3tBf46ws45hHN4nhw59+4M5aiAkA6tNUlmuXJ9CQ0oX+Dyde+rpYii75MbiwHasSZNU7TW7N27l0IhoLmyNNLb10elVv2ULmfzSpJ00FpTLJQIwiLWyU8Ezgmk5yOFI09irM4QgFIgJGRJytDmQUbHxlheaVKt1SoDQwOsdTpIYzTGGNI0bQVBgBcEWBy+HxJFEfVymYKE0FOESiJsjjUZxTAgEBAFEl9Cp2OZnp4mCAJuLN7iwd27Wn4Y4ARImxvyPCPNsrnegY04T5K59ZvAUC0EVALwtUZmMQEOAWRZRuhDqeCBhR2Tw+zYsYOZmRl27dpFVC7Nra618ELv01lJdXZyeHSccqXGcrNJqVwkUI6h/h42lBQyB2mg6HkUfI9iwcP3wOmMnlrAN79xiIsfXmJwcJDtU5Noa04q3yO35tNM8twe9wKfRx97nNvtDnmu6aqWGbyziwfGtrGpDhUFgQdh4OGEJU2hVJDse+QhfCXQWrN7927a7TZ5nh83xgCs05VbcEKcyo098djnv0BvXz+zFy4A4AvL+LbNfO7BKYZ7S3QFjopI6SkH3D+xic8+sIPP7HqAq1fnefjRh/FCH631Ca31qSAIcE4gzr75CsZZrM1RkslS6J9dvfExP3jiO+wYG2Vocx/kGomludqi3Y5xSPywSKozdt53P8VSift272RgZBuL168Tx+2pQhTOdOI1isUi0ljQxuGcwFo702yuHurpH+BHP3mWt86/x8WPrhKVS5SjiDvqZUYHexnq76KnViDyodGocPf2Cfo29rO8eIssTw8VouKMUopSVCHwfGSWZegkxSQZ8e0OJrfHlpq3D41MTvGt7z/NzIXLvHVujmZiKNS66FhBamH+xg0e2rePbVPbGRwbJtEZSSc+JIQ4JoRYH0ylSHWGeP3lP2CMoeR56CxBa43yPYphYbJY8A/Pnn1n/+9/c5Qrly4zuHED1mjC0OeJJ79L9529bBzYhO/7J5ZvLj8TRdGMEA6LQ0rQWmNdjnjtz7/D4sAaAs9j7XYLkERhgSRuU6tGe3TaOXDmrf9MX7t6eSSJ25WvfuVLrWq1Otfd6DpZLkbH4zg+ZbIUz/NwziE9hbU52uR4nkT85aVfo3yPLEsIwxCd5mit8aVHrjOks4SBpFCQlIo+WWcNTwo29vfSd2cPq80V0k5MoCTOGIRSCAXOOZxYr4eXdmKk72FcTpIkKD9Yf4mcIYwKJJ02Oo0RBNy8coUNjRqj94wRBh5Lt5YwxhBFEXmaEIY+TgpyY1BK4YRAW8P/AL9ir82VhZFRAAAAAElFTkSuQmCC"}]}};
const RETRATOS = {"armadura": "data:image/webp;base64,UklGRlxJAABXRUJQVlA4IFBJAADQ4wCdASogASABPj0aikOiIaEVq+2oIAPEpu3/1oAOF1GOZ4XK83/wPy+9prkPuR9y+SPaj3UdpeZN0d/0v8H+0H+N+a3/W9bPmDfrX08PNJ+637d+7F/3fXh/V/tA+RL+Zf5Xrgf3b9g/9pfTo/c34aP3C/bb2s///rIUsvmP+68Gfx/6f/Uf3//Nf8//G+43k39N/n//F6Cfyr8S/q/7/+63+O+CPAv5if6XqC/l/9T/1H5j/BTCA03/7HqEe3P2j/df4H91f8p6kn+n/k/Vz7OewD/NP6j/nf79+9/+a9rHxLPw/+s/7f+q/MD7A/57/ZP+F/mf9H+yX01/3P/c/0H5je4/9H/y//a/yv5d/YN/Lf6r/rP7//n//d/lP///+/vP/7Huq/bz/1e6T+0v/xHgAgZRVtvLEumsE/T+TcBH/M/D1VoqBwsgL+xvXO1qyHNFag4qFM5Axkwqqv3rdtsaYgXzOkfGtMui/WdDlq02Z4iQvGLXT1glVAYdrJ/w33Id4pmKxVeaeMhOJTyWXCnxYnDQfZCl6N+7/+xQWM6G4ExnFirFWeA8M6QDNF5pYsPmcRf5dV/06kDyG70OwMTU6fP+gvN7IZT9BPjxX7AAP4QDzHgONOfI8z28ZcGrzsBTnMPR9hBZ06CqP/gRNrZadqDtChWRHVIS1z4/NwgAxlUJzCGTS+4Xy8kKbit495duOnFAEgHdelqxVTkTgSq4usfztmBu6Znky5cYV3uhCx5unGAhyHUzSR7sfIgz8gO83xAsaWBzbxzReDcje24tfwz/NbM3ayD5SqT7Iti7j5QXLI8Fbs7ThqTxKuKAzr1IBDZdA5bub3AaFYg2w0xwO2/8+fpdluy/q45k+b1g9ElgVt2IeA5mjq3vQ+3tEx2yBeVWoj18GKiOLgOt0h/QBNSG7YLjFsSvJg2HSxwMQumT4VBxeftgTNaajERBqViE3nNV5MgkXfl12QUNyQ5kuDnymP9LLum2P/uo/L88IW6BCrBzzbMYVdR7UCnYih8tNnTUuAE6Z0KeYmTuOr4NLenY2QVSk1PgFfg6JN5VXMLaYhrXLjxD0eGP1+8jXq29uHThX//jacwUyfZdw9+nl/oAxd5JY8h+JMSsc5FTAnNNy8vKxecK+XcbrekpcPvHvnd329VE5xgOMmRhr96A0IPx+kRNbfEWmwdQIgAjt+EVeVZ8LUOv+55v5vhSpP/hzVnRlI0ZJXJmCukhnm87lVv7EYdhyJcpY6Fa6shfLF5Z5yE+VY5SqvX4rgBdSqtwlvC45oDN9+5fkLqAopCxpGj3/LSupk0HS8MzEPnhYxsdGUEtI2OMNY0C7cw6wN3lnh229J0aJa9ln4ciXZiBRC6Jfba3xv3cj3LSNKcPmoTv5C8Yuxo9XSr02uezqp/RiIBUd1A0WQCqCEgktJBdTLP2c4BmDvzn3uIBz7uCH6hbHft7Hfi8u1+zhP67BS3+ZZEd48MoH26zGwmmU2WuJASz/ctb6rmXVx6Qn6CYHBgzBGKBceq4U7hbdm2yxBI4Z6bqnNGAvfP590af5/Rbtjk/ZKtNLUYysOxEAfbooH1sX8qwG4GsRnMvh1gxHr+gqjE1CrgefLVR2nT7+g8Z//eT7VBbvZst6uEIvpHizUbmjps59EGrg4U7kyztTp3qRm2sSOaI2AJLYDeKEtyYNRco3t8KHYqUX+8A8t6lrYqXhbQvk1pOI9z2xiXvvxylif2tAfXO95pOvGv2w6RqhU5HZxScUEdPvNxoL3z3VuHSLkG5MWNMLF3f/TrRARoz2uHjYxYycsrIp2mygQyVNjXaHXuO3wnvbe5BSx/+vamFGjxbpSrVhPnDKGdlerrDy8+lwsKSbAjdL37BEZHRKhM9dUTBapxjpDJjGjxLfap3EXVHD/2zpmo7wk/gc/+tknEHXFiEjVfRuSqiDe/k8lqs9fc7YQoqbHuO5NB+GyZFZc8WW63B1Z71DHYEiJXM4VQY5fArpPSV0ios2oDm6mq1OXXhzjomN8ck17dAN3m9/1YeizVv2k4IBNc+l0loAOKbESLi1uY7qozp5+5x0Tqfb3ouMiOAGh+BCDKl/HCIWnsndc+DxMA7Fzr8YlXKd9iyxdrWxmsVYH+xX/icvaiydjv4YFvaUmnp6EWMIf1/FH1SMtY3WRAgtCKfNP14zR4VVR8iTNUw/0r0bscqgprjNkIX/rBILrLd9h9F+5Z8OdyDpX4vMCAy5RPFbsufZoIDxIl87kui1mAHw8KKDRRzIGszbT9uNE07ERSOBulhcuDjKzwdRiJQ1V/c/MtQwqxHtJ8JScWbdMHRhOVFOq4jquVzlLWYRkPBsemF3gYL3mN+sDh6pjzMYirtpmAhCsdxZLhhZ4Pk5SaULwL6S8kRQiEoSR7xnK1Z2zgXzIeIqmVB2+WSWnp3uNqovboj/lwAAP76e2gvWQSPI9d5KNT22SVXf6XIFn6p3XCpLofVMSly0OEzp5RRO5xwTX9naD9/PTpVwcO7l46wgYySk+GoqCCP3/kWhGj0uQ7lCUdQoFlgsdrz2RIPa3jEqRiv/gF7U+mn//7aXRF+o97H+XWuiTzxMlWhCC/oiETaKRg0QRS2W3NVwN2Lqm6pfrusP2ygXmsyHipbGDHWbWkOl4KXrUy7fGIDZvnGWsgJysBWL/gkw52oiY/L2K0ph1rHr5rV+I18ezLIK4/ytrf5Vrog2Moc/0DMefl/KehVgB0KMwVBxQ0z+sRfxsvVaFlkvIT9P4eTtaKPnikX7BTBfCv9cQ7IaBqA6+UV5O+EJnTtNZrTdCsQcQ3J6QYXFEBbuKzXUsw6ehzu8Tr6yL5dVIvCWij3nshliCqsmpF58p0z/qt/j1vaz5cCraYwsFvlGF7lkygsAzZUmLOy0h8vnrvurpKm9+MTPF9bGDy24u31Z8I5ZlwGzqgmWQ9Nhqk9Kyu+WjANmeZU0YSGD3uE03EisXzs/hrVAbFcw0PeiWiNWc77nEA1hfZJ4jmy9iJODPXCJ5fv+tsNB4pILfU0CkEhewnZa8+dSKGujTXWwE3dx6GJgsUxnQ3jHm5avhDzyYS1HYIf6RRa/f7Yw8fLZ0IG/AmmTei54OUGaK1WEy96/G8d63zb+WtWmqJ8TeaQ7FJpwgEymuMTU3eg0H2gndJbz8CMzfAN8kEaHlRYD3Og50ks7V3S1oIzmMCRmB9zpEklVZyKXYo5aNpQWf2CD3C+VSUFfVAYbgeFMbik+6QxcQSSdyRI1KtbSCKbVU0vfS31egAPmFXopljERmTajLUGlEbA4yVh66rA+P1ER0Fo05wC5fTFLl+IwwOx7SfOskD7AeTq9Qm8PUjN57lY4J1PrZzJr+5qs17I5vLHk3qobSBkm07f91CtzP86oMjGf66CsMCWx1Wdj/8cNPBadDplmAS3iqNgFwAHeNZwGxTyGLK5/EYLvDRtGFFLCv2OS8tI4OYqJWwUFydTVlLXiUoG1L18drcv0D65bo1f3HCiyG1PYjLLNxrCtTC+XD2q3AI4PIfK/B2TqFiSFoFtiy/lUOQptWyjq46/LaCRTMWG0iePwpM8rcq+fgUaaVUIqzGVOWSJRM7GRyXSNwyXUtSor4yGJbUIglryafdWAfQlnUMsdyatokqd8IPAW8MVgsPgupeCFrB7joX0MctOngM2vPXxsEoUJkeBqOFphDPv+iT3WnvLkERnrun8v+XrC5H9wHi/tg4zSXXRHIm0T0jrKb7HD7y7SZK7hAXKUTNftlQXfdl1do90dTeiJ+E8wds7LSAa5Xuo+Hhanj/47LBUfuS4a1Oj5kPhE3t6sg4eP5Fey8Ig1y30MazkSnf144I1CfzJ6pU76bxvdl5D0+IzqAhRW/WF9s0eWpx6iCISD+MM5xBBOkbuN+fcdTMgj8MyQqkDyj6R/eRZQ3IHOYeCrWsSY3hM41WHvxmMwqnQNNRU5T8qhzZIuL3ozTy3gPV3DaWigxa3m0Ctym4dONz8jmnT70dL51XiPFLmZepL9OLQ7Fy1of1K9UFHtnJtXGIKKM34OfuL3Uji79hl18qeg6NxesqSQ0YWh9SQVkkYAvQV2kB0e19BoyEfCy0oFKSBSS0ySkn2r9T5Djy73w3atVy/o57isRKrYTlXfzLFRAT1SSue6qZBJKioBlpYH+6pDYEjjZR4VWGiu4Xx1uIwvAy7j/DJs8wLnsYDl9a0Tl8YV2fUTzfyJrIYxyIlb9Oxw2bgEr1szNldX8QEg2qFFhGFo2CBDPhTL7QYMM6Q9txgu32Kcawjh+CaAOygcLJpFQ+0F1R8STYKfjJ4I8G7LtRHYw8J/yXDngXBMm+oqkot5C+/RWABvOcM/3A1jm/mKAdfTWlAaC0uSloewPwieFs4dHdIe39HYTrOS2Evwpu+lXmpCCg+N95cDkFQ3ZA7gUvNA2k/p8fqKSybpHw0x8rlFsBKwMFb5uFxSi21j8YIm4XpdjhWSDmTqbKuEb9o2Q4dHfc6gkg5Y0nNUuOFQoiLFxKoANCnxX81NAg3T3jTwA80DtXxPQ/Hg1DpV8rNwheGXiPRMHd5GGWYcN9HnuB8IctEfQ2JPF65u1Vz9gP2NqD5mRh7UEhYoCCStWSb6uwvWGSBQwWadc6Co52stNoigvmThAW38CcAsaRh12F9sneolafRZw/736GlJPqcW2uP8TXEc2AW1IHbqZquqEU/Fil5TzkVh/GwxLeDFg/VbYhQmkmLMM65TuKPOZ1LK3FrSfd7AymawegwU3e1M0ipbXeUbTWqvXG/bMs9GfezRr2+2+423GbyH+b1mL6AX03haVBDvUd9X48ntwaMA3Y4wA12v6DmpjFPeWnmuc6otUjAAP/YfnEpjwtBY1aBbqzQlJ65vFfQU0Q2wSkPwy53YcI84dIQzMkt5fR3U1QK6647JQDn1vpudqpfZZTLB/AlZeJLTrmWHukxrlaQrcWfs7HRHKFC66dT7AKIVPgOBrjgrhDPteCIiNXoFRTLQDotLU1mR/N6L8lWCMLsn36hVLlM79RAjQOtc9mteHWBYkf0rkHycV16w+9K1GRsv+CJiQus0EflbRgYafpo6aNPQJltDz9DtZwKnMl0EoApPuqVD8Zwma3uBjFCzZZLtcopUdc90UtfnjMRoepnw/+hvY9P2bNxrY97tlsfZaItUsncclIqN4rDtAtl6DZfI+6Z18rLDaDVFiZ/UhpYxj67czDfDqOlubw6lmCdzeR9lhZETYY4LJPq/O0uqLInjftm8uRTTrJYtnyqoENXG2hhCpyB/WgAS0fzzvJYPQnqUJUSzAcYDvQc17d5l5+ocpy5jajJGwDsrlSGi0DrNdaSfnSLxIygQSWBDnaCM1xBexmfQtOzDdW3NjULIdFiK2eQio0Ik3zdwmjKCTXzupjuiJtO5q37yKmkIRv/bwDjtL/BP/z7srh2T9FAkaiPVu+BztJHyicz2RKO1Lmho/68wE4NGp553Gkb0oN50tOyTq6xf3S3+3rifd40YqU3oJLOx05WAo695XiA+t9XSjx27Mpxht8rb8+xRHmhpjuhxPdTgSizEM41qkXgu3VsXTofGI1bYgCrGdixCDOMJUYa5pWM7aiqgrMBSkWDf93XOf1GqvjlERnnLv6sev2c5kVf0dFWbqoNal7sM+15B1af5YrBZ/L0e4hRd/6Ti8OHhMo+sxDLZXWSluROhLZ8HZX1pHfQRUWV5xauUEbsapyaZXCd5Ab2yiMHr41VLqLm5aMY2bGPPKQYyFEjt6dxSHUStYkCkpZUdpGsS1Z/PTZ99FVohoZe4jscb+VY1TPnQGUXR1z0krHapFRZokZRgGJgRnRBYgGzGumv12d6SLS0gcAC4X12md4Px5cGNRkn1SM/uX+MNgSGji26PZLqZeGA9Qeg2PTM1ItrUTeD4gxzgZO4q4FD8D0wJjngpOYtBp1SnyAbHZBVWjwwRIKxaql31GbVRawzUTF6LgxqpYHuOIRdh9y/t8RIs+NP3XlvGXDCof42koeiqJI6BG5PYGLXrfJTUa2s0LbjIkMLX/z0PaKSUbwb4rJ8v/xhhw/hkVTQ68AJiayNmS8kZi/3QqCnPzdqefPjs4l4SpnrVPC5Aefqrn25HqpfqYJqIxKsI5zM7U96Kzel6ReLxvuzDkYbHMEjohw0FDL8K//Ark0fxzMZtuXxH8UrRSqcxaxrkdV7WukYeQgv4jiYZ4xKlapi91gvMTw6B9Yd0/bukoSpZY2sl5LjWFOU2kooYsp6w3ZsgxDHGjwbFxr68F2QKpLsMlqrIDaHm/kg3OIVyi1UBe1qcdfxOxu/MRPpOoLxr7VeJfxD3e44mZWSpSKJBaNH+UXg6b6Hc11sQhcANIWGI/W3v1HpXfQM3aI4VKjOr7m1L7iXRdTOgLMafMXSwOdcHw3IshNGCDuLyB5AhZO5ZCK2CxLesRx6Uukm7Ev3pQRwLBPYJN7CrPsmyf0vLZexHda/xSIpod37VS0SfAyr52tgpXYTC1td2cDDj2Tukl7tAZCG657JbEb2dAUaMga8gm0j25dF2+hKpzgFHieJhtDONx47o7Jsql64x2Lt0Y84zIyyPJUUdrPc0SJ/Ot31l5GP7+L/+/3joaUgUYFNQHkdUQTJLAeR9I7gEvbG0NRa+U5gigTQTeWeIDG/hFZb9GoqAyJG5zKA3ofr5kIm1L8o/KpGEvqBaBTXdlhkVQ9CoqQD9ahqU3oTwKAmamymjhlAm+1PtCoNKnywnh4VitMe5GltYGQF1SfNUW7bQETgx+zeZOIIu48Cs9RkiUV6Agm5J8NWPwA04nXb7AiI7VXU+Q7s3uRYg6+LYD+4pGcFOAFuzRC+Hg+Yo29cYNvAhyaPGgIpz8ilMAEsEVgneeYlO5+KcrzYcGXTiL+1WIdHm2FYB9MZAf12qks30Yf/sG8uoU6RqlfQcRgw+SyGMyXZ3+1tFwxbcMqVHjcyuKd8RIxNTGgJWtkkX9+gXpHEudk1g4U8INPNArcOpEElF3FvmFrqzI7S+EVQt6a/FchUN4AvMPvXJvaEfAcdJXh3mNBDO3UgFYuTDkyKR+VuVB3VM7SEw/bLF9Kx/7pGO9J4sSdeueeXgezzQBkKJPiP0hy4o0uX0wyGvflHapVirs4KMzir9oz1WR2oRnAqhQ9DP4n/r4Gjs/J8FTVnqiofyrV0R6eMNjr+ggBRIPe/Li5iGpX1LiOptzWk8yQNFfLqdycbyLrxB9jMKVbc4mPVflx12nYr7VuUzoaED5p9lYtvoahI73SUQ+W0Fp+3pmc9gIhhk5rc6400gzbrszUzl4CcUQmLEraF6Ca8FZfHRN1zRzKvTmX87to9W2E5G9VtQW7KxhsyR46L3es5jl3MC75Ivwnv4lC6nA+uJoDL4kJRpNbhncmjNSP0frbDFe2nusHU5oX2j15T883hBfqq6PavLYGbQqjYFDEvc43SS94rL4uRlaiBYrypkvBEj/wp0mxQiLomOwzflxrHXUrq2eXlz9+ZziYdfLBlP781nYVYVE8wmo3vLdwrKgR3XWAeNuR4ngTCeLWmVe5WM/kF3c5wVrTu4/dhN91QSV+F1eRnxWOGp3Zizu6LPHJgBPMIG7MfqDpqQQKvWh0CzbRYGjlP2zLNbm+dl85EpeTvZhYw6kzhKOMwHXMMbJYOYezmr1ftiQIO5Q/4uQkV038W4OaIE7aC8rxQD5FnCm9buiVah2vdjd4WeikCKw5zeVxNJjcuNti9Gf4ps+SAIiz6ZEELTCG9nFpTXRK7xXH8vDj5Xq9G1cgjj9633WH4UH7bqEDqgVo57CoTFwnRAt1lVQnpuKQbEt+WJ6vg9DcQdbeFBQ0nMWPv5OeimOZk9b+2yOAdeD4brsOjlJcuJhYPUeEFbZQHxFYomgAWaTLHGBkgBVM7hKF+gWOxbQmJJbKyf7JKQkLdTdEFRhDrYL31FtmguqgijJqV39XSvqUvim2wp9XHHFAciLHeBjqzJVgtltnFsudElToNvNlqbI9uK0bjlf1bfN1bed2zIpHUvpHQauOGVYKJuwCTVdN/n0+U0oESBm49v8b0PEKzTCovLrf1wJQjcWtTNCHfbCI/AI3P6RHUw7x8bsJoRYGRMVHdtwRV8bNNE11/dly2P7QzwI3RYRHJg1SHzDDRVjbJ2JdpZ3eE7pElvooZ4xpw6HUwNOllYTGLORE2lwP7WVj5cc7PmF9rMnpAtW6vG92TkBsgw6yiNsOFIB6yAkaSoDdLJaGxr0tZKJyY8aUgNYedRvAL1uKYkoh5GNVeicRuBh+mghLahY0VuGGx98RjZDx6NSL0ZyAu9num0jQgegdnmDtB8mrb5cvHsxGYvSSebIEqBVNqAk52Awqu+SpZ1R92ajmho7C4mIcXJPhcxLacf/LiT/wDWZP6esLYN7xfibJmB+4AAVnGJOSHYBQ9GqvujO/JUtN4abamNsKpFWUicnXJ7bFo4qvaJabU7M436ZjPAnCJu51m2zmwTyDyonj9Yvkd6WOIQl3sF6o9QN8A1LnGWn+XzAaqRQ9hq2A2CxHgMzEFjO2s2EUBotI28eq8iqG7JcHTWXayhzwKt+r/m7a/4U4gxNVgdpIMkapjmc4+5++Bk2u3kaituabqVVSRygzhaeHuOlTbRkF3vmrNVZj933FuCIN9Fh8BKy9dykuwIG8VFbYyRHJ8fQLOxLgySpL/yo8arl16piiMVyVsBBDFp9OCWq/6e0WIhzpbw9jkQByJgJPKwtqCH5bCxG13g9AkM2WHW/ukJAkwt+lpT5fGvaVawFz4Wln/cpQWrD0X+XjgHVWRoYk/BgArNkzjlU5rssHvfiv3w9rrAkXND1+b0aFVx4goF/rUDeGcNRuax9qc2KjYRcH26hctqVVZrGeIptqIJ6lJObLaAlSps1+Idzvic2S764/Ruhs5atXFUKKM0z5vQNx9s1Fp7oMdSbPP5LcbnuTY89bIaKtIuqou2DOdIOnvnYvuLjJkuwwJ2BICJes2WWzC96pz1NTmUOXche2tUZhjIpx3tQGNVgqhD+zVvXw5S8wTuVZLSDG+cjRhC1orscnPSm7aTVNsQgXahmnZnK9H2Xz50k3G//HO2AJlHhwHR17o9IzYXyzqwI+ewAyXgjEzr+Dtje1jhRPZkA3j0+Jv/uykjbALWP3N8+kyIiZUCYSfdOKMWFgJgIOr9oYrWjWAKbyUb4sbC1GyoAWKdUSlRgKhoC1/3c/WVf+i4EeXGdWg1dOncyS0Baj6dYVa3IWWUYEyeBIDH7RrvvoJmajL48y40T9sPS2qwHJ+C4HRjfpNmG8ME3hLZFTOoJvS45hUd7PADouIOuJ0yi+g+pxvlSnaUZ3pRAWmqC9nYaibHYk/drr1ob2zdTpvnENAFDRaFR6+DR2xBBj87eaKRsYSODd6KDACtnuiSE+NNFAX18tmhM46wkHuxIhJTDaRbELK7/6GVj68y4Dbgjcjw24gcOv/FyeWPusEWcbVLwiOdhf3VLTQSgRIlCtyU0T2exlJSETiIX42DD0EtGfbs5ZGbamdYQ68qWB5FYxi0CmXH72PzQ6JX8yQE2k77B0bGZ1KdNEW9UPDDx2NxqS5wZUV4B37Ol7DfO6BJW6GFfQx1/m5Z9We6Mu3nxr6eDTBorE9+183CtpctdUt8ULCDNwGLZmzg6SygXmKN1VButX3+DRa6MjbHheJ5Fgdw2nUU8ugePn1m06kdOSUvdRoFL4rIzVO0J+SU9jqxMyuCdMspyMfrRkuttZ371V0zdZopGJYaOG8VvFSjfmtJa0I/I4oOP+FmEjxlIsXIT+1mN17F9nZm4stTuhpc0U3FzoMJYkaCwqBQ+oP4yGsWJ+Aex8CJokBAZt5tY+vpEopeJhixXLwbs8mquAYHKTep+ax3ZC2YGhLKRqtG5S0eu8z2EPw6nXeI3Rr/AwcSMqa7mj7CBAWA4xUBxbbfbAJzbnjgXv88MM5z+Gkxb0uz3RJ0EZlwlSNtxHTODEIfiQjcrWcMxvneBVh8CNBEoeI/1uVhEBwT2seflQAlF30/4Xnb6CH+EVApc+FtMzvlmBRg9nS3oto6Yxnaj4Dn9q0aSwcEuiDl+PBABnrblyBM2mlZXTZ+6kl68Ptdq1JfxNQYVW/JytRAtJ9Y2iRhIb2HApdAOZuopNo+3U1viX0P9+5lve0W7F1ZPQD0152PtiO8OIPhC6odg4R5nOmou+FRqTFNRJEtIl5OP/ZpoMNDDzQZ3360jU1Yj44iviWKbs/6PWAl6x19xSe/B6kBWVxVUu2chX3kVwHDhfMXKf38MjbR7XuTYC1Z+XwbHTda1tMLNpbcLTcoPFxwtvbhddnmXiyEzsCqlU1MhUkexzuXkxDXTBOXTdb/FZzmRcjiaSr2jTu2t8uLUiyZwE3vKWMlpPgf5FuQYP9lzJD/nStMSb/Ie46P9D78pCXIB+Bw7qsYOLvDkqM19KIEDbqSO9HODlKf5qXcQuOi6owJY8yLFuYH0cQMLFtrLQRIvJJzUvvYsaSiRIL0wbvffFvLcGYZPyS71NZ6zj4rra/kV/Vf9XK1eEAAacj+m/Wt3CgZjUPFc0fK5JenVP4+7wi/9MTpuScm63bh3dqperu4zOKeTlf5K9cnEm38TvNkjQrDDS+vwcpmQb8aWcwRLYCBof3quvPjd6js90ge7n38Ii+Xmyl+tpUTHKSQgU90JvjAomFtt8SYvdo4JY9mAjA571ImIrKAKLp/AbcVbUudGyAr8+CLJ5r6o8JRZ/APoS6o+4cWox8RH/x2DH2n5qigrAX70Arrimy2o37uolynDmxZjs9QLhiUyDuN3E3c+vl7FSV04zdtGPDRGlZnZ3IemGFvBYWOJSdvOnkBCvlejwS60bD0OdxBfVWyaqin2D5wn2WRGn/cJtULqqMablyvjAgtLUJLmvu7QoKN6uJ8gXuec+2sTcpBdfJ5CK/lwhUZOWNBRcrtDv7UnpeBajI4sIWZ0c7jNNpZp0QKFgGCqdws/zNgSMnJ80JbgCx28irPsRZ5ACAxcgBKWHZ/FlFL10kMCg0+PJrqNVLXul1NbOyNJ/4NXc6ifYK/08+4cHLziznPbfp7ZN4qm0ILtcsVOTaFCuno+ozr7i6vWX7ewtGZMjDtT33dE7kGIXSPc7gpt3a2ARvfPcCBRc4LHrkCl2K+ENyy95KR4XwCVFOCfszab8LJnKjrAHDhaV4SVJFDJH2fziYOsRCP7Kd8ou2rn30J7vHhQEEYH/av9rqLBBTGfxLHGNrJSPUugeN04Jn5khP2c+cxkOsXTDm5s3e6K+TYZRTsew7Ltwf/NVvU3W/590tb0gTdeLosAEnyV2hBXo9MktXt43l4klBjBwdCK67gReTxip0v37YwOst+iTIuk7xyr2t5kr/cIJ1UU7lAhJi6S3j5xe4BVi/KAaVIaQRYIlCLZaE3zjp6M31qrFTGNPDhmn8/NRTTXaM4OXj4rtwokoXr+OAFZl3Jv0TkqlrtCHu+7QXYbUvz7ODW6qZ09MHh1xg8qdb4VzkYcxLbnZnkEFMxcBlwt+uERBBNU4DQNCVvuzOQ6qnUFd+LQ1UVw+yAWuVe83MGTtcI3muwn5J9c7GiqzuKM1pUR7Pvi/14JUVfed1hOO0sh17jI5dBcJw/BrgeI8DzKyasMCoXki0+gH5FbguRECs3znsS2ql8VYecIURAjjVRcah3jeuEjaojaXFOJlcFleG0v0wQGne3IrAnK4MvWHxWSwXrSN5zwb9cvRQpPa/oFe4soafQR8izh1ulRUaCsSnr3NYBsas5kxgiogPrv0DjtacOPlgNgAjhiGWbInXDtgP2ud3Be7nGhYGdzz6avzwlJ7HzYYtqZLyetKC7+f/qt/7OO7E3UmgNtUtToJjahQV7mIcBQaIHQ8lcpxaUyrEHW03vWf6fKOCLofpaWepkm0oFCov+rJcMPUif87Nyz+xUAILDmLfgNH1iLBObVEVF3y+rVthphtTivhEb0BFc5YVgDqfqaxWGA4qrsWgDgatXP+XT5+/jDC2+SUK+9PYHpC29wM8f8hjHQaYmpmZSyjM1/JjXTCIpgY71Ft+2KtanpAabguJF7xGzPaxF/2dDDD5SlWUi1yHANqa8pqbseFZuTET114JW1eYz6Bw0tPEYH+MxZfbCfB6RTZEfdSMEXrdEzBbqlf0W5c+tnWl3m9tJyCENZoCupbvHT/JfstFx37zacHOUmDJpGfazX+lNSnJN7ARMOakBUgHuZaMyfEVTSxb/MNZjpJNJBEB5uj8zZ57I4P25xOf+5f+rINqdcOwmhwnoNqRouann3WeNfP7F9pXxbgUHcnjU/+V7ujkIn2zSbz861I5MG0k6GDuASe/B2bBqPFPesn2/NH23IYDpVXRdj3KeomYiA3jS+7ZNqdN/zCqh7am6daMXDZAi7kBN7Jltge2pl1tqy8R6gx4pjN7GRP2fqImhaUO4j45+CfVyU2mZzwt24TjfhObQpWPvt9HkM2wuaBJCICxVxa+wNnVBUb5+VVjTkJJoCZOI+ybeuEKPO24aA7MuCBe5dJjVFEg+gi+td5hhidWVesEcAf+8fO4v8QIHDkP1X/OYZ3aN4O1NCFvLxM/DQAOrQtnHz0+zb0z01lD6R9Jf9lJIXkC1/wc4uLPo7a/1XMPHvQULHTmip4AyT6JYe9Bnfk10mO13n+Rd0K9wAvHVVAUmBL8QczlK8gL9255qiVEIpu7YR2mwDFyTukM8lmhkoRFRGJFE/i+YUJJpriIh/2t5dFYIVhOSQ/asKTTBXFde6SAxtMxazu2I9ibT2BBUl94rFKYQVjkHt0emybmjfZD6tAolXI9xJdto/oNscF0KIYp0FPe1v4r+6e8pYWdXO4nSVhEMTyTKN2NsRzsiL3G1XSwnTzuH/mVftg2CK+7Hi+N6MUVlqbdJkYiCowABTdzEFWSEMrsT117lG4Vn4Lj3m+pkSvvxi8AfL8ZYWFw6CYiiBBQcYh5mbNYhV338QZ+kSjVVeOa7OCGkdkForfftC7DqIxPhfx3jYXI4O++dyr5SZHhW3Z2jjK1hf/bIdk7hxJGJNIm9SfFInKGb1jXHWCWy9c3OWKRQvwX27pO3Z+AuUCK2rw9p5/eHW1msXOTMLw0gMwlmSIpcS/q9WHJmUP5iHDBbQxxjxa1sf/N2vHE004iYrzB+NId3M/SJxBZnLPAQuoiM2bx7lG/9WQGRD+PPj4OGv2fJ4jEOWikNjMY0szthtvPwn5182v1gd1FCYrduVmXusyPtE99dAZWmyAAw8V1Oj8N2VOMT+PyB/gEf/8UDpp1JM2fG168JssHxZYIi3/1EPRKkft0XvMiLKljrrtrdnxIT1N4WuV+GdWdp6xOXYg3H4RRCYB+IjZk85iN49oH4Ulp+eannaE9MMGbBM184DfyQ7Gm9mgO+wrLvfoEzLU1Mf3+kAKAbLS0G3ocgudQHlzFoLP9RUJNKQoplb0hWZsjv7fACI+wf3PSYoI/tXo1lqM5CsraEdccsuR3zi8jlhS2tJ9YKEkpLBxbUiqfHyr4SEAI79QeibhbPP/lSrsuS1jM+r94MVXfXCiVUCpSucDbTyX406Ge3v/Rb6LB4WpJPDXvzkbuUIJJ17jIzrL1iLcMBA5UrOEJ5DoBnG/3IIq/952PdqDxuobfPWujhtO+a9abJiz/lm0AwndxL/w0eEpu8fcVEWrOPMu3v4HNtEpUo0NpbKtqqPfNwK5iT7NqLLY+9euOki2nXsI6iGApOmwnwvz7Q0OUUElI1GVlF6yEKnVeAbAbJUBksW0u38I++2V/uD8rHrZALxz81jE0RYgimnWVhCwdacI/8M+mzbHNz1XboY/pPzbajHeTgtDSvX2xC5vt638/wF+W3GvyIG4X0+FqO8yPHWgKXEYMSIWuHOl88Kpa/OHpvUvivNxFCPgglWPuJDSVsmO1WBlmEWIILXA79wQE5GgLXRwbCPf9FXaY9Skny2MI7WmdFLCaC5oeVYg4kc6gCDqeVV5ZO+rNL0mdPt1ZYJQNcieOHAlHf571wUiEJl+bJA+Q6jnNjyBSq4xy6BDA6ZrjktJVZ1+7qOT36wyr8B++0oogqPbHNpt99BKsaT9IzFqWtsYNGjl2Iv8vIiFMRODJbtyNjGp07GJ6i1BdRDTfGPBXqYP/9uNSld7+fH6LKNaV33VYAVXVG9nMvS+Yf1xRljIdCod5cpnPz8AvzRxuUcmYJunlArjhCA1auGhMKcIA4XFQODo3dt595K3hpnuOcr2rGZ9HLwBs4Yj/2/LkrIZ4CdZUaSsh4WxIUTCUR9rREpxRGXXJJlSbOVLux8UAYzfPjWu2Y2gelu1OMUhLl/kbsqi+1zv8rfYORH2/i71eKsl9WBOkWRKRHgIh3feLj8XpJUWSWTilDMlWPEsC8rctIOQpUbKkcr8cOo05sleNmXCBm0xVsADePNuXQwfRxfZgepIUkEubMo/pJpqYIEThQqjdnMcbJUEYWu9W/aHWt8PF1SolJa9LsfrZzNxQ2UXLvGSHG2ZR8PmVCX9fXke8mkStKCwuF5GFm1ogH+ZjX6FWg/bEuVfPgSV1fhfePiaJTO0+/NM4DFujKpJH/OLtd9A01wva0ua38Tvgl3TbNdJbOhrvKrRZyFz8dAwyogSkU8OB3ncwSFhwJPRMIk1M1zSEBfCCHPhuxFS9/znGqK1BokQ8mKbCZPEzh8EciFRHD4eyTi9sI7dJZfn6yuaTE5tHSgc4GmtSPVlSvUrf0agOnoZdxOLXuVKkcYsBFFHzLA0jUjRVpsIHAbpRCT1lqeCYRiIkfdFaVLkqUHGlp3orq1+uzqGM0A1WB8xhxSMr0ejC4hHTQ+wSBmawdJpKo/+ghv+YYggK8+67aaatRs1UgHJhp2jbIdQzO3wM+yKc9slDaEBt0U6F5+RopnBhrX041zMLPV2RrZhOK+N+CyKIdIkhvWNDVfTNqqfLpqIBIC2ADeNnFjZOfOA6YSlMIERUkjn2ttjYbf8M+JYpUzG8rllO7m20CQcfPMaUC8S2i1c8bielsLey+iDo1OcLC/Bs/ftOC1Iqubd0PONcidld9Bt/pj+3Of/Hx8qvjoDz36lRRDjdMtztc76EPb3b34tW4hQF0r5GccOD4GOfN7YcADIw5aBodk0cAbWnao0KWcdsqaliWUtzmTpw+3QuiOdgmcvETW+e0W1HEe3Y9rCQg7Z/NcaHFdSw8ozcU+ZNKmq/7glpkqV8s0JV+mAqssE0VC5d/kd8D/4LMUFyaN75kmPD2ZTofFqcMHUY/eob3Egq9CtZJk7lbPn534oKZ71SXraLVjECKnGtbEB+IfT1tHfenuE8i3O4nPD2zdTBMBN+Wza1uXF6cOe9B8xW/yfrYNnNDSuDGu2uk9ZYLLozkovjcs0QAKunCNcmZSFsH9B2bPdHGQs0rkpXnhXzxZvVIbJGlFl/PbjD3kUupIw+k69ESYXFPouHeTXLTOWPVz0kwGavX8kuw/aLE0ZV7jNz3Yle6AWRB0o+UiCXaMUsSlRH0g2e9lt6wOHwfP6OaqcDfJEhe5vj3qm++LkOcqaqm+2PRAHaRIKYZ2rKXidH3PqcJY7IgFaQxR3dJVWOlllVjfp3jfDcXccqWofzGmeHyKCCYW75WG6kp1itey78updZTh8NiOCKoCmeWC+RivJm/qJ49f574YtBkUhyHCKXtsVOWkSFr0x4jsP/gYFEf1fLTCmhIS+bG0qL+30OLDkv0MbbYTjFVy2mRX+DfH+eVCHbSFy0UvRKBdemhRLkKxMb7IlXbR5HrwGA8BN+EKPyPYfxY8lYa+ioWIAvsXq+Z2mQx8BrRgVweSdhIfnXdp7C/bcnkqppFK1YZgUR5wLs1C8cbj1EtvKkuJEFr6udcgCuYFpmPhtHUruTBNjPSWzQ+PH2aGh8cGi8GhyBcYFIskJxbxhSa/Us1XLZQlAxafeOkLDLFFrAI00arI00x2Gt4eXp24itmbNSzU85zraVZoqSL3Lpn+GbehenoyyBNlg1iAnmZFo2ID2M0HnIphaRz9r6TNS01k3PGebMOxDpJ4K2zhMh3+AyDDAct7SsHToFedvC5ZZXErNfXBdZGz3+ZdNCIcIZGRM5G/0G+oGseqiEdv3g/Fi5YtENDQr6LLm3hb9lK7OHDuh1Hyk9VJkfkb2glXaw38gbjxy2N4pLkdL+66YWNU1IdYijVRrYdIpABt2gspuy93x5oOhXffgcPUk7FhhZyJ54e7Y7DjEKcefz+YOX0+jkW7UaNTkYw/MpL2lIDpIGEERAZkME64gU33mjeaiKxsjdkmhR+3hgikPh3VUIFInj5H0u9jwY7ReaYS7NjrhYJseYrcJtXBBKsdqYBQlw0uJj4dJGxF+Uc21/135arq9vF1/eG+iU08kWeQsGUNbdkl6mfHe19MBMBrutXWxo80Nx7SaWptsSx/dkwSFSLTRDchOSICzJK0xsHrKO1FZMbgUb+p/q8qkusS2NR6TkknWySMFYWEYgcqXh+ELSkOwoOhXvpH0O6/yb48lF25olG/VtSThR1O+znd5MjoSvPRYXSt+ys4MmEmVNN32fPjTpvp2n+3XlV7xwVGI2FMJtYisNDmqz09EV3eeigJ+YRneK8U0mRituFjCFjOFvVtBMka//aXfINylpBDbKQO55J/5dRg+Sp8gLyONE2oqcMubyq5S3ejaBEGQyEBsq6dwRNi7LunpIhVHlU/YVV9IIJrZIxpljtTbqcftRNv68ZqfVfDit8vCoJ6DBoHQg8qo4YPZP1TfcgXHiaOnmVm5HLHSWSFTCAAW6kA7Aqs6PxNGULfW99ugTKdB9NfVrFDNA84q6B9ohN5DMDR2dDZP2l3OSukdR+ji7EWl7ftPxM9ipWvRTD+C6VaoKhR42nu681gE9pWNNJZH59YhW15oDP/EFFusK0pHR50fDgJKnokr+IWptqIgmJMqy6+bPDAUvNs0zgHJTBBYl0nLQUgC3cND7IxG9sHYP9WvfQXMY6m+2JxBpQOVdqWb1FFdv3zApl7EU/OruQkU8D9H3JEyArj8yYi6qV5MsjApmIVXQC+1Pk7gUaw20rOaenLjTL16BWSrWz6Rm72VoZRnZm1778ttt1xIe16XTRf56R8WbbgJBNZQXoU7/Sac4XzBFfK9iupTqzXecNw4HGWnakaVi7MCp9xq5vZUexYdeWV6S52EDEuiVqHOUK6xmdqOSF09tdUYf3x/R9+lthyz9jO5sbPj6T+ey+mHS5L7kVrXo1T4Y7Jl8c2S6AsuXqLgasZrDrJRa9wbC8aj9B9R3f+5r0BFNSRklRGAmnftBMyvRnCSDhJaB6g9kpe7lin3qO2+EH41Q6wbsFKISKYRd6y/UzZT74t6UGf90I1+dgBx/LMVbrCNPB4W8hH8T+qiy7NyFd8kbiK1cfN0VdibVYPYAFSFq9JOknBH+L2nVSJuh+V1/izicqEcMCiTabonRckm+937l+cU00gESLSPpVBgeWaxhBDkPmNjXBO5pHjPxpv9OElhfFmUiChSYfMRInVPUiN1BqIE7aWDr56+1/wsz6blnkzdvm92vManejWQsuZaz0oo+Hz5Y/o0X7f8NR3IVt4+x2gTvpRsLr2PjAUp1BaT6EkHoaEorAF0rhcl757oH05KiowaCUl8IqYp2C5bf3cbZpDP8ye5Dy1+FQc3vuRjH/NS3EAwU14aA3WgG22IEFmMdjoOCRpayj9AhW4TYo6I5C9C3ieEb6tAbogHY+jr0KkiWQNqpIO919WHEEdVzJmI1sVgqMMMECa/2hyfw/7mq+2NJ7FVmO9HKWM71SQ2CpDtJEZJaki7VXo711HAHhgb8JoVIm6aDw+GMgfqFfr99w5UvUaeQz4lwQTabw/46hzT37PKLbwBJ20o/VMQ1bwibj9ouXXDk5jJlbcnBDUHKPZbZMxDuqRCjwIiMpPT84j8fQKnBlnWguTJK8CSusDaFg4mk9GAmEABjzeb3In0D/SVADGGO+ZvmnNRwOkcy7YP2FepZj9lQWjVy/neMSBiwSNO8B8DlFnsnSPMfdO/i6fegTY0lge23XQz1Cx9tn+QG50wUy5Zoe2kgBO2MMXf6X6V+AHXg9A5l9nTvHRDgK0wOF/nlugO7q/0e2DmE+EoY3KNNKn9D/GjLI09z1+PoVbRJDUWiDJR+NqZrs14bvqmmGbFO6Ua8YZTSp1LiZoCg/BaZsF6WbEf45CuusIsZzugKTeYymEPtjkamvNvSmx6DyLUcmLP+W9UT4uMqp4ULf7TlWXLGbYdVW0PFnaIHqUGNfnNUJAfz7Q+2Veb3eCvWd5eD4zjiz4GBI6M3ejp/nW9NghdrmLIHj7/zYNe8dx+BInpEHQmpGHc0CkWc6VtMh9EXr5jb/F1Fb5TGGhP9fkF0iU99dQrQoRaRol3tqhROTx6EZCMIf9DUEFxPhyhWPUkjiEJxHx2zwQVP51fM/RIC9Zuouc3b9Zc2+1Z6utyLbSmdaGIQPyPV8BqJOUeY2NQgjnTt6w7a3bkXurVhE8MQKcAKL6e5vlu98WzY3MNWA9gLy58z5GZCxJrfUYwkuOxHPOKo8XpNojf9ODpXbi3YvwYbrIx3gkwHcSjyKZ05KHhNPtjDTSyT8JE84dot+Ah1uEaIwVRnpdWcF0Itg/GWT52f1Ti0O4jvq4xzb1ECs19W8xnV4TpvU36H3dADdcRiz2sM0Cw8SKvCwWgCl3vBi+4hnZ3WKD0PrVYUHIyBCxkC/rOLd09YRm4j2cpn5aWbyYRlGSwSL7H+cC8xqmbz/Kd59W4HILvJTneybmaJCaK048i86kb1GFx3Pz2WyaWFWHN7XH83oyS+XlKJmbIWWPOOy7R0P1OjMhIn7x5RGxYeYRlDO2RfrFUgO9hh0XS7gsjC/DI/3OkjocRoN5ldLhr/yTLd6tDhjp+W6nUYKWkeHaeOmiIRTErACawaT8RWgJlBwzct9U/ffxhUdDZPMSj9gGmO+BCASYUAos52Qz/EP5IDwgalIW2ApuFXannOD/OyDqiuztaxslEu2IDB3n2j9xGXg4Q8iwqJ7ibxJ1bOX0QATN99+jKKIYxXXre6bHH4exolG1N4C5m4v2GxifxXXmPqugaIMqGv+Xo/lsZ84naerxzJ8wl2XIJv178fnzPTIb1QcPvrrvTL42XrVqN3u4Ss85Gm/hR1P4G8FoJD4UwSsrgC707nlICjnV4/dxVMcMTNVAKyIrJmRzzE8Jqar0DZA4sAnyQ6G7X74bl5acixspyZodD9q/ljKXvGd9Jg8JCVWkpaV0Pp3VFLNQ7q8YpqTtEx6kngRACElre9Gxm/WyVL/Ath1Qa8cu2B8nhc6WJzQBg1mfWph7s8pQhOF5C7q8ySABNRF9Vyuq+pOZ43nh2H43+xKbXyXOuGZtiGzEZF61OLgaPv/YlMiHYeLfPFL/bn2NTucQ+BVKSUTmHT/4yZIawuea8CCzYrm6YfPYggYRWYXFfu4x5Us/pbjVbH/gWHqqZiqG5Yyka+N4KRqcNI+EBU6mngC5LxVaoAD3IDTruFoaJz0W+UxJQb1XM7hzHvbcSESDRWxp7MJiK/jVs+RydtjV0tccOMhf5i0a9H1uWIOiB2Op6tWGh/+Dsy2eARkkQhzNBOEhYCdv4sc7Huh1IZ1hyj3sU7fyGycwT7FHa3IJ3i7BB+iRdef+sGt5q1584VYK6k6uj29bCMkdave0qg006zOfr1HcB77E6PEy6vS8QksJOyyngJPEnZ1hHs1XKs2ZvlUsnF2HK9/M51k+Tl+gDypn+lrkP9bhB59Vkz79ivk9GzMkx5eCyYEc5qV+HCaGQKo8aoui9d+k+Yl0uQmfoeZ/Vg5ZtxqW2bHHYotIp4a13f6EE3Auz/6/UiNsQ/Xp815XSc6N2eYyr8bpL4oCTRtByDy3NOdrGru32bieVXcfsfcqJQYYhvq1o4Js3ojqFhVWExEbtTbz7Dz3a7gbUS//aR1R6Gbpi/8dYUreDj+55zs0NretSAvDpZAyqmkfc4V7SgiiuXPzyl1geLyL5jgexy5joKew6tzhPK7BTp0rE8P9yif8XMnEl/JExsTVke1llAnQPNG8G8IcwDxcNs3P4q6zO8vfE2Lg7Hgqyh0Rp4u3lZRI3uv25hf0JLajbB4SVjQ/gURkAZ4LxgKqp/rRYW+f07JPrDCOMDqJ7ku/UhI7C6AuyJeliGmlq66MFePWqudL/aQYgH2bjnLvdPT4jP+PdZnJFh7Na+0GOw5b7lMA49+85XHfSQPKcmwou+l3+7M6BLPl88uN63IicVWq1My8FxTinLL3YB7I+iS0H/xOj7GvpZGSaTsKlulHctq4f12sFmbZfcc8KxaY9fwhn9bH/GdkCXHUz8llrlrmrEoOOBXqylrJSKArMiYaq+sy7G/RoA0mMxOFroT21CtXxLPhItBbezwaCccqnXQvKfK/LS6MuPWGgR8lFQEphItIKI9ztkj+W07jP2iJzvufaszpqblJdSrGAl2C7ejNYd76U/iH85/uzcMvl7W8wELlKG/ZDKYKRmNpckUpR+kKg9dDD6UOSnByBohfcuO3Gi2FdQmEEIlVvag3Um1lgpBR/oFdOEGP/WW1Ao/QWP7Qa1uEsWTIRyLTH8BKfBEsFSTIixOjugEWz3kwNxLFJG1Wb3XH+K6h0MeJtfCUJkFB+0/fHK+I6EhIBLKs4gS9ipmut8AJr8mVvSQTMNCJzSPfPz9L0T1+yI+3vIyAiNiK5l3prvartejlu5SlqbxLZCqMHUdWPqENifrowkzLJY84QJr9E89G2nSJ1U5wWXhrZ1AGIbrW8yex8oFW0DZ05q2tW0ZYARp4/1yrqxzTkFtnCRziY8ZYj/aG2Y78LABEML44ViGlat8f9SR02ZEg2MBjg2TXpR+Bn7Em9galmmNAp9GWYoMLiWacRqSNZZTvc7zBt0Qm2qn8pOrK5+2T+G1mxy7B6xI4jAKlocqjA2UPL6KiSKoeaqE9N/137nLCkMpbWDWQ4GpAAaq0lTcAXEJY2pAn5suy30DfEyGAyQV1k/bbUSM1DDnlmUs9Ha46Qq4PI9uqSdp/Bo8+8A4npVdP8aYb+O3QO/QsbQox3eV6OTXkh390ucilqXa/DqU84WIgNfUev/gWTt0H/sGjQn+3EwgLuhFd6LqD0B4YPNslQUBabKgweETr69/5/h5mdgL8s0HTf42BZy6Por+4Huvynkpat0TNPB0UFjTXzesVwc1wtMR8a7tFZakwW59sR1ExxJJ2lQkG0o75SkRFNx3VkrErPrYN9N5WagaP/q5s995qOgLTuhL+MTeMDxgnQeKDMhNUdAyC+FtCLq+Sbq4UV+KJt3ecgM4chG2MBLNDzSwSWPXP9qwKwull9B9ugVVXqNr3J42lp4TjxG4z2kJzx7Jqf/qyLkE0eDddwYa1aHGxSXLXhGbLzSszItabG2MoVgqI5EoQy2dt+junW2VBvJXoctjmcrSa1QFEp/P6KeJ0PjOoLNLEr6AIwjH+aNHJEI6flHD6KqYI/s7xoVS09UXfYT5Npytmi3l25aMh4oVTeCelzw4VxdqncLi8ObAqLDQJPyxzBkFl3bA7c1v2pD0T0pLVxXEbUULDG0u5bFs22NCwuSaZxGWYuR/kZC3o9UHuy3Ahk4MfuncZijaQ7lqOcZHX4/1UyR17iImU9WrWANxpLohokn9Jl/qR8YFZetsWVPyXmLtDE6hpxCwNAP5voyvr8As/5B6S2WGyhdmQqkhVkZlvRYIBrD2YoF2obMWWGuqtDGeQbWF1ElG7zkBOXdj757qLgJ/suUhXc7g8GOnupyjT2qIjC7mPXiGJ7tg9kcZQgMTH8H41LC8SJAZvAbyUjN5a/dfWO1Ngg6FoC79geUa5OmdBBlaL5N7v5lbrPjhjphLzJ/gsJpJ1HMNd+VSylfTgcgMqaqD/yJ3XzpLj29uKT/k/G33n92l5pmSE7LzrNfQqYZGq3ovxAWRoz7LhER0cPXqVv6VsSgsxuPPoKvb9sO4c/EgphL04qJKd4/SlgHRwz6QX+AOLgV0Arv8f+sAlAeZEFLOEKUkRkf/4JYkcDmxLvmM0KXO4Qo57yT4/Y3xpCnNZwD56c94FZyNJAKtZ9SDewv4TWN4ASNotS7LkJtkqu4n5XiacwKxABCjrEVuQPZ2YSD8DQ+DLG0DOqBS615/6ZlTN3pFA4N7mFDnjp2yxlg7U3demMCCF+3cruUFshH46K3sgEQXOE10+lNDkTlmQs1r6di2DcwOChCz8Apf3qevOWFQLIQkc6g0ka6JwtqIcpeN1kmLhMoWRqoF6JBqlwmnZfJhz4QFVSZfxIC7fZwu6oW+cILx9SIPfmxDuZb7f7IeE4BoyUDgXiN6l8uKdOcL6Go0wrGEWEZjT8uO+rXfh9kH1+wCI482qdneVV3hGEDrXz4FL+pXGmTlZuvPpnSA7/oyGd968/SHE/BrGgA9u0Bj3UFc60gfrfSJEjNZXf4nABceBJrPKM8zLr22AsnSOuYt6D3KhAfeypn6kwi5WmLuAt2p9sTLOG5fQWcrJgZatx1995q0uK7L8/KkcW826ty9hCSTeDGWQOpSjUax/4uAhJ4giSC3voYBUS4IP2yufLpy1MfiK0JAFj2fw+DuTFrdEfef1fzFUylzqajB2t+jP0FLHTiRiBjUFwdplWFs3tsfL1HpMsqyw8OA1ZrRJBrFVOkhhKNGxJ1Ujl4MsCz4TLvLfv+7w5dmM7FRIjyXB/A/ZNIw6nrrTAs9Gp/CBb9mSYh2+cSops4/8RjDzf4QAEyaDTwo2E2eKIL5wKLK6Qn3gR7WsB2tquNq8sR8nJ7Of3x37MfXmO+ylGLf3l5AAJgCplLepdTl/mjfY4qGVT3mv0Y4D+aOVSauDzOF63imNMZYo1mf9uOz+ST01eZwTa/9s/lbFFGokvZGJ3B1o3w2UIh3d9OxcpA+elqK+cHvZ7a+l2cUf19Q3gNbaKJBfGi1aWoxkwCQJJpH54t8ucA7+PYhflcoCV2+6Kwt0f6UED5xauJnOR8YM+Zr3bQvYhY+6s6/7v2udrDQz7KUXsqkr5M9yrwGwRh5Mnc1RCnMy135zo43ZAiYA/SO+7ehvvwbWaguoTouLfGOLEF883FXj5ytDuKkbvgLGAvV3H5mW3vapZf4UiSHtqGTxlJQ+WHkuPjH78nzkDqtKbB/KTJvbmFamZ/yb4r47U2h63Hy5/HonnhBUVrj90g9cg0pg0Ds0LxzPHtOTL7M4RRQ+idVKqEz436OgYhMFEyszfQB2NYclqq/JgehTVEHN5K/2wHvGP0wK22mao+dvwAyMRKUYy1687LbBP7XXodjv+PobWgL8juwo7o+N5wtnZgOojy2UIpXVsoN25bvhQCnu6TK37vB1ztb80fk0/y/fajgkSRJ0zi7eYcsO1F8OXir0BuU5IQ3qCpoYZn5hcQV6jlBNq83yEHa8cgF+UnmNtI/lyqickSWpNMvDygUFSq7PCejhvfkyA6H2wkAT4sipBp87twane2vyifrhWqhZw/DXFEm31YSr51282/T3gOj1O5bh+7P0c6sr8MQBCbJAV/hq/K9HFdc7o2IimQ5fJlGg6j5a0exYicGesWbcb9d0xNXtew/+MYtdHhKG8X+idXMQeWMZ6P0YNWI6d6ohnXh74PE0/saehgUGXAiugGc1id1AlfQ0QUYu6IQwt/SAaE8uslP7Vscx77dELyCgmB49cjEzrcuXHUxGWfqmIUdnsCf8388O7zGcqLemu9NbaU/PkwAMn1hTbd8+raDpD5tpf5TxZWXLZfqdTxMYYnApt3fDR9eDLwQOWHDLOPTwVKo6JZl3LjlFxmvlnzKLhQbPs6f5WICqB4F8cjOKssBdYB0ln6rNv512IEuI/km+VnigfTxYnoCeviVc1jFFr5HkItapIq1edV+1rO8rDiArh/iIGsqycQZXZVBBsM6qHchSjAH8XeOhBbgHlUzCWv87EBfocw3973wZuWvluBzbVM9XUjO/0zGr7vn84cGs1CQMLBAfmEOH9QIUKPBXZzxLFdUgo/JCZKs3VuzI/8rRUPyV2c7hOnDnVK5vc87VUXCz8kdE4sLJOGgTLEauZ/UEB5IoiPPAApm2XdTSKgWmABFFEXhW9h+5DeGwFY9o6oNCtV3YxeCgbuAR8Ym2HaUdsEOkrQe5dLgKahjUNZZxP9Aq/32NK5b8nWdPHfIOG9FAkVlCfUcp2P3FUwRnKZlVjSYXlG6eXa8fkP4jeJ4/kbKsAelUhI+eK18y6zIlP92JwWtVwJWfPQXVzoxuwHBwPARGKw6au7EzaBz6n/nXqyuPyJYN3Q2eoRh5D1l2mfIwg7tWDgDXLq1ybTzF6x4IVTg0OEbH0IZTh4gSyUyRD5YvRdYt+H15Sx3pb+VaKSJApsbME1qAS5b3pXABg1Spsw790EcMtVhyfEna7JnKGhWXaT9qzSLVXtxfid912WTS7vDcA0fE9SIfk3wx30C5X7zFzwBxu+KjWWvYYTLU3aVKArKHDEaOG9nhHcLyFBpL38EZIVmFNDsUUPlZfYWYlm0vE5Zwxfcj3lDOFP/ATk+FuCpQ47FXzY7e8wqV/VvkS29vsF6rX0PJ8UXAvqovmABFKUe7e6xP4UH4nBDgfQowHSTrMcwl7AnIKHCdr7I5muwYeRlqK1R+rmFP0qv6h/DPcdrV10kiQIZsC2KQeTFQS5bxwHvXnZGVzt4Y9aW8V40hNZ9zKKkbVZzv0NvRssraKDGfZ5zQQPxjIFpEUn43tHmoePcI3bBTILTKnDul2oFUNqIj9ognj0fuz95IWgdXOIGiPOmPXdbPDiMzAVLuiJ44WgiOwygCf4wW27SFot07YPhrz0xk053bCsAzWxk5aHhp44YhRQkg53H11Rh48v74PZOzYRECGeXD/T/gE9O1KOKnS427dhsmj81hcrHTLDNW+3tpC075xnrlHjwzpi7V2B83jSQLkKF+nthwAAAAA=", "guardapolvo": "data:image/webp;base64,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"};
const trajes = {};
for (const nombre in EJES) trajes[nombre] = crearTraje(nombre);

/* Poses: imágenes enteras que están en la carpeta charly-poses, al lado de este archivo.
   Cada una dice dónde va en el dibujo: [x, y, ancho, alto, hacia dónde mira].
   Se cargan de a poco y solo las del traje puesto. Si alguna falta, Charly usa su postura de siempre. */
const POSES = {"armadura":{"saluda":[31,30,876,1435,1],"senala":[-120,96,935,1369,-1],"piensa":[55,86,663,1379,1],"festeja":[-30,143,860,1252,1],"apenado":[68,74,625,1391,1],"animo":[40,72,846,1393,1],"explica":[30,80,866,1385,1],"campeon":[96,100,687,1365,1],"sorpresa":[23,76,750,1389,1],"lee":[67,70,722,1395,1],"dormido":[68,76,621,1389,1],"despide":[-91,138,941,1329,1],"invita":[-86,120,955,1347,1],"choca":[31,31,791,1433,1],"racha":[-40,125,927,1340,1],"aplaude":[62,35,640,1429,1],"guina":[69,73,674,1393,1],"respira":[58,26,818,1439,1]},"guardapolvo":{"saluda":[68,134,758,1333,-1],"senala":[-30,177,830,1288,-1],"piensa":[259,171,474,1294,-1],"festeja":[95,211,744,1184,-1],"apenado":[278,209,490,1256,-1],"animo":[70,171,782,1295,-1],"explica":[55,177,742,1288,-1],"campeon":[160,102,599,1365,-1],"sorpresa":[182,175,647,1290,-1],"lee":[171,183,603,1284,-1],"dormido":[274,181,446,1286,-1],"despide":[104,231,696,1234,-1],"invita":[68,187,754,1278,-1]}};
const cargadas = {};
function cargarPoses(traje){
  if (cargadas[traje]) return;
  cargadas[traje] = {};
  for (const nombre in POSES[traje]){
    const src = `${CARPETA}charly-poses/${traje}-${nombre}.webp`, prueba = new Image();
    prueba.onload = () => {
      const [x, y, width, height, mira] = POSES[traje][nombre];
      cargadas[traje][nombre] = { mira, dibujo:svg('image', { href:src, x, y, width, height, display:'none' }, figura) };
    };
    prueba.src = src;
  }
}
let poseActual = null;
function ponerPose(nombre, ahora){
  const nueva = nombre && (cargadas[trajeActual] || {})[nombre] || null;
  if (nueva === poseActual) return;
  if (poseActual) poseActual.dibujo.setAttribute('display', 'none');
  if (nueva) nueva.dibujo.removeAttribute('display');
  trajes[trajeActual].grupo.style.display = nueva ? 'none' : '';
  poseActual = nueva;
  anim.cambioPose = ahora;                       // un aplastadito disimula el cambio de dibujo
}

let trajeActual = '';
function ponerTraje(nombre){
  if (poseActual) ponerPose('', performance.now());
  cargarPoses(nombre);
  vestir(nombre);
}
function vestir(nombre){
  if (trajeActual) for (const g of [trajes[trajeActual].grupo, trajes[trajeActual].cara]) g.setAttribute('display', 'none');
  trajes[nombre].grupo.removeAttribute('display');
  trajes[nombre].cara.removeAttribute('display');
  trajeActual = nombre;
}
const trajeSegunModo = () => document.body.classList.contains('modo-animado') ? 'armadura' : 'guardapolvo';

/* ------------------------------------------------------------------
   ANIMACIÓN: un único bucle que combina reposo, mirada, caminata y emociones
   ------------------------------------------------------------------ */
const anim = {
  estado:'reposo', desde:0,           // estado actual y cuándo empezó
  miraX:0, miraY:0, cabezaX:0, cabezaY:0,   // los ojos miran y la cabeza los sigue con retraso
  puntero:null, punteroEn:-1e9,
  parpadeo:0, proximoParpadeo:1500, cierre:0, inclina:0,
  mano:0, frente:1, cambioTraje:-1e9, cambioPose:-1e9, hablandoHasta:0, gesto:'', gestoHasta:0, ultimo:0
};
let temporizadorEstado = 0;

/* Qué pose corresponde a cada estado. En reposo usa la postura animada, que parpadea y sigue el mouse */
const POSE_DE = { atencion:'saluda', pensando:'piensa', senala:'senala', festejo:'festeja', campeon:'campeon',
  triste:'apenado', sorpresa:'sorpresa', animo:'animo', dormido:'dormido', despide:'despide',
  /* En medio del juego. La segunda es la que usa mientras no exista la imagen de la primera */
  choca:['choca', 'animo'], racha:['racha', 'festeja'], aplaude:['aplaude', 'saluda'], guina:['guina', 'animo'], respira:['respira', 'apenado'] };
const posePara = estado => [].concat(POSE_DE[estado] || []).find(p => (cargadas[trajeActual] || {})[p]) || '';
/* Pose para acompañar lo que está diciendo; al rato vuelve a la postura animada */
function gesticular(pose, milisegundos){ anim.gesto = pose; anim.gestoHasta = performance.now() + milisegundos; }

/* Estados: 'reposo' y los de la lista de arriba */
function cambiarEstado(estado, duracion, despues = 'reposo'){
  clearTimeout(temporizadorEstado);
  anim.estado = estado;
  anim.desde = performance.now();
  personaje.dataset.estado = estado;
  if (duracion) temporizadorEstado = setTimeout(() => cambiarEstado(despues, despues === 'animo' ? 3200 : 0), duracion);
}
const llamarAtencion = () => cambiarEstado('atencion', 1900);
const suavizar = (valor, meta, mediaVida, dt) => meta + (valor - meta) * Math.pow(2, -dt / mediaVida);

function cuadro(ahora){
  requestAnimationFrame(cuadro);
  const dt = Math.min(50, ahora - anim.ultimo); anim.ultimo = ahora;
  if (!activo) return;
  seguirObjetivo(ahora);

  if (asomado) moverAsomado(ahora);

  /* Caminata: va hasta el destino dando saltitos */
  let salto = 0, balanceo = 0;
  if (viaje){
    const k = Math.min(1, (ahora - viaje.desde) / viaje.dura), s = k * k * (3 - 2 * k);
    lugar.x = viaje.x0 + (viaje.x1 - viaje.x0) * s;
    lugar.y = viaje.y0 + (viaje.y1 - viaje.y0) * s;
    const paso = k * viaje.pasos * Math.PI;
    salto = Math.abs(Math.sin(paso)); balanceo = Math.sin(paso) * 5;
    colocar();
    if (k === 1){ const f = viaje.alLlegar; viaje = null; if (f) f(); }
  }
  if (trajeActual !== trajeSegunModo() && (ahora - anim.cambioTraje) / 420 > .5) ponerTraje(trajeSegunModo());
  if (personaje.classList.contains('chico')) return;

  const t = ahora - anim.desde, quieto = pocoMovimiento.matches, traje = trajes[trajeActual];
  const centroX = lugar.x + lugar.ancho / 2;

  ponerPose(viaje ? '' : posePara(anim.estado) || (anim.estado === 'reposo' && ahora < anim.gestoHasta ? anim.gesto : ''), ahora);
  const miraDibujo = poseActual ? poseActual.mira : traje.ejes.mira;

  /* Hacia dónde se para: al caminar, para donde va; si señala, hacia lo que muestra; si no, al centro */
  const meta = viaje && Math.abs(viaje.x1 - viaje.x0) > 30 ? viaje.x1 - viaje.x0
    : recorrido && recorrido.caja ? recorrido.caja.x + recorrido.caja.ancho / 2 - centroX : innerWidth / 2 - centroX;
  const frenteMeta = meta < 0 ? -1 : 1;
  anim.frente = quieto ? frenteMeta : suavizar(anim.frente, frenteMeta, 60, dt);
  personaje.dataset.frente = frenteMeta < 0 ? 'izquierda' : 'derecha';
  const espejo = frenteMeta * traje.ejes.mira;

  /* Mirada */
  let mx = 0, my = 0;
  if (anim.estado === 'pensando'){ mx = .75 * espejo; my = -1; }
  else if (anim.estado === 'triste'){ my = .8; }
  else {
    const p = recorrido && recorrido.caja ? { x:recorrido.caja.x + recorrido.caja.ancho / 2, y:recorrido.caja.y + recorrido.caja.alto / 2 }
      : anim.puntero && ahora - anim.punteroEn < 3500 ? anim.puntero : null;
    if (p){ mx = Math.tanh((p.x - centroX) / 260); my = Math.tanh((p.y - lugar.y - lugar.alto * .2) / 220); }
  }
  mx *= espejo;
  anim.miraX = suavizar(anim.miraX, mx, 45, dt);   anim.miraY = suavizar(anim.miraY, my, 45, dt);
  anim.cabezaX = suavizar(anim.cabezaX, mx, 170, dt); anim.cabezaY = suavizar(anim.cabezaY, my, 170, dt);

  let y = 0, giro = 0, estira = 1, giroCabeza = 0, mano = 0, vuelta = 1, inclina = 0, parpado = 0;
  if (anim.estado === 'triste'){ inclina = 11; parpado = .42; }
  if (anim.estado === 'senala') mano = 14;
  if (!quieto){
    y = Math.sin(ahora / 900) * 7;
    estira = 1 + Math.sin(ahora / 900 + 1) * .006;
    mano += Math.sin(ahora / 1300) * 1.6;
    giroCabeza = Math.sin(ahora / 2300) * .8;

    if (viaje){ y = -95 * salto; giro = balanceo; mano = Math.sin(ahora / 90) * 7; estira = 1 + .04 * salto; }
    else if (anim.estado === 'atencion'){
      /* Saltos con aplastado al caer, sacudida y saludo con la mano */
      const activa = t < 1100, alto = activa ? Math.sin(Math.PI * (t % 560) / 560) : 0;
      y = -70 * alto;
      estira = activa ? 1 + .05 * alto - .06 * Math.pow(1 - alto, 6) : 1;
      giro = activa ? Math.sin(t / 45) * 2.2 * alto : 0;
      mano = activa ? Math.sin(t / 75) * 11 : 0;
    } else if (anim.estado === 'festejo'){
      /* Salta alto y da una vuelta entera en el segundo salto */
      const n = Math.floor(t / 640), fase = (t % 640) / 640, alto = Math.sin(Math.PI * fase);
      y = -170 * alto;
      estira = 1 + .07 * alto - .09 * Math.pow(1 - alto, 6);
      giro = Math.sin(t / 60) * 3 * alto;
      mano = 10 + Math.sin(t / 55) * 14;
      giroCabeza = -5 * alto;
      if (n % 2) vuelta = Math.cos(2 * Math.PI * fase);
      parpado = .5 * alto;
    } else if (['campeon', 'racha', 'choca', 'aplaude'].includes(anim.estado)){
      const alto = Math.abs(Math.sin(t / 210));
      y = -45 * alto; estira = 1 + .025 * alto; giro = Math.sin(t / 420) * 2.5;
    } else if (anim.estado === 'sorpresa'){ giro = t < 700 ? Math.sin(t / 28) * 1.6 : 0; }
    else if (anim.estado === 'dormido'){ y = 0; estira = 1 + Math.sin(ahora / 1200) * .014; giro = Math.sin(ahora / 2400) * 1.6; }
    else if (anim.estado === 'pensando'){
      giroCabeza = 4 + Math.sin(ahora / 420) * 1.2;
      mano = Math.sin(ahora / 130) * 5;           // golpecitos con el lápiz o la espada
    } else if (anim.estado === 'senala') mano = 14 + Math.sin(ahora / 260) * 3;
    else if (anim.estado === 'triste'){ y = 4; estira = .985 + Math.sin(ahora / 1100) * .004; giroCabeza = Math.sin(ahora / 520) * 2; }
    if (ahora < anim.hablandoHasta && anim.estado !== 'festejo'){
      giroCabeza += Math.sin(ahora / 95) * 1.3;
      if (poseActual) giro += Math.sin(ahora / 230) * .9;       // la pose entera acompaña la charla
    }
    const pop = (ahora - anim.cambioPose) / 210;
    if (pop < 1) estira *= 1 - .09 * Math.sin(Math.PI * pop);
  }
  anim.mano = suavizar(anim.mano, mano, 28, dt);
  anim.inclina = suavizar(anim.inclina, inclina, 130, dt);
  anim.cierre = suavizar(anim.cierre, parpado, 60, dt);

  /* Cambio de traje: gira sobre sí mismo y aparece con la otra ropa */
  let ancho = Math.abs(anim.frente) < .06 ? .06 : anim.frente;
  const c = (ahora - anim.cambioTraje) / 420;
  if (c < 1) ancho *= Math.max(.04, Math.abs(Math.cos(Math.PI * c)));
  ancho *= Math.abs(vuelta) < .05 ? .05 : vuelta;
  const vivo = trajes[trajeActual], ejes = vivo.ejes;

  figura.setAttribute('transform',
    `translate(470 ${1440 + y}) rotate(${giro}) scale(${ancho * miraDibujo} ${estira}) translate(-470 -1440)`);
  const altura = limitar(-y / 125, 0, 1);
  sombra.setAttribute('rx', 350 * (1 - altura * .4));
  sombra.setAttribute('opacity', 1 - altura * .5);

  if (poseActual) return;                        // las poses son un dibujo entero: no hay ojos ni manos que mover
  vivo.partes.cabeza.setAttribute('transform',
    `translate(${anim.cabezaX * 5} ${anim.cabezaY * 3 + anim.inclina}) rotate(${giroCabeza + anim.cabezaX * 2.6 + anim.inclina * ejes.mira} ${ejes.cabeza})`);
  vivo.partes.mano.setAttribute('transform', `rotate(${anim.mano * -ejes.mira} ${ejes.mano})`);

  /* Parpadeo: cierra rápido y abre más lento */
  if (ahora > anim.proximoParpadeo){
    anim.parpadeo = ahora;
    anim.proximoParpadeo = ahora + (Math.random() < .15 ? 330 : azar(2200, 5600));
  }
  const p = ahora - anim.parpadeo;
  const cierre = Math.max(anim.cierre, !anim.parpadeo || p > 290 ? 0 : p < 80 ? p / 80 : p < 120 ? 1 : 1 - (p - 120) / 170);
  for (const ojo of vivo.ojos){
    const [ox, oy, ow, oh] = ojo.caja;
    ojo.iris.setAttribute('transform', `translate(${anim.miraX * ow * .15} ${anim.miraY * oh * .15})`);
    const b = oy - 8 + (oh + 1) * cierre;
    ojo.parpado.setAttribute('d', `M${ox - 6} ${oy - 12}H${ox + ow + 6}V${b}Q${ox + ow / 2} ${b + 7 * cierre} ${ox - 6} ${b}Z`);
  }
}

/* Papelitos de colores para los festejos */
function tirarPapelitos(){
  if (pocoMovimiento.matches) return;
  const colores = ['#C79A33', '#2F7D57', '#D13C3C', '#3DB8EE', '#F3E3B4'];
  for (let i = 0; i < 26; i++){
    const p = document.createElement('i');
    p.className = 'charly-papel';
    p.style.cssText = `left:${lugar.x + lugar.ancho / 2}px;top:${lugar.y + lugar.alto * .3}px;background:${colores[i % 5]};`
      + `--x:${azar(-190, 190)}px;--y:${azar(-190, -60)}px;--g:${azar(500, 1100)}deg;--t:${azar(1.5, 2.6)}s`;
    p.addEventListener('animationend', () => p.remove());
    raiz.prepend(p);
  }
}

/* Lluvia de confeti en toda la pantalla */
function lloverConfeti(segundos){
  if (pocoMovimiento.matches) return;
  const p = pantalla(), colores = ['#C79A33', '#2F7D57', '#D13C3C', '#3DB8EE', '#F3E3B4'];
  for (let i = 0, total = Math.round(limitar(p.ancho / 9, 50, 120)); i < total; i++){
    const c = document.createElement('i'), tarda = azar(2.4, 4.2);
    c.className = 'charly-confeti';
    c.style.cssText = `left:${azar(0, p.ancho)}px;background:${colores[i % 5]};--x:${azar(-70, 70)}px;--y:${p.alto + 50}px;`
      + `--g:${azar(700, 1900)}deg;--t:${tarda}s;--d:${azar(0, Math.max(.5, segundos - tarda))}s`;
    c.addEventListener('animationend', () => c.remove());
    raiz.prepend(c);
  }
}

/* ------------------------------------------------------------------
   POSICIÓN, CAMINATA Y ARRASTRE
   ------------------------------------------------------------------ */
/* La "casa" de Charly se guarda como proporción de la pantalla (0 a 1),
   así queda en su esquina aunque cambie el tamaño de la ventana. */
const lugar = { x:0, y:0, ancho:0, alto:0 };
let viaje = null, activo = true;
let chicoSolo = false;       // se achicó por la pantalla actual (un juego, un video), no porque el alumno lo escondió

/* Parte visible de la pantalla (descuenta el teclado del celular) */
function pantalla(){
  const v = window.visualViewport;
  return v && v.scale <= 1.01
    ? { x:v.offsetLeft, y:v.offsetTop, ancho:v.width, alto:v.height }
    : { x:0, y:0, ancho:document.documentElement.clientWidth, alto:innerHeight };
}
function medir(){
  const p = pantalla(), chico = !asomado && (memoria.oculto || chicoSolo);
  personaje.classList.toggle('chico', chico);
  botonOcultar.hidden = chico || !!asomado;
  raiz.classList.toggle('asomado', !!asomado);
  lugar.alto = chico ? LADO_CHICO : p.alto < 470 ? CONFIG.altoConTeclado : p.ancho < 640 ? CONFIG.altoCelular : CONFIG.altoEscritorio;
  lugar.ancho = chico ? LADO_CHICO : lugar.alto * LIENZO.ancho / LIENZO.alto;
  personaje.style.width = lugar.ancho + 'px';
  personaje.style.height = lugar.alto + 'px';
  personaje.setAttribute('aria-label', chico ? 'Llamar a Charly' : 'Charly, guía del campus. Tocalo para preguntarle. Con las flechas lo movés.');
}
function casa(){
  const p = pantalla(), m = CONFIG.margen;
  return { x:p.x + m + memoria.fx * Math.max(0, p.ancho - lugar.ancho - m * 2),
           y:p.y + m + memoria.fy * Math.max(0, p.alto - lugar.alto - m * 2) };
}
/* Pone a Charly en pantalla según lugar.x y lugar.y */
function colocar(){
  personaje.style.transform = `translate(${lugar.x}px,${lugar.y}px)`;
  const p = pantalla(), entra = lugar.x + lugar.ancho + 36 < p.x + p.ancho;
  botonOcultar.style.transform = `translate(${entra ? lugar.x + lugar.ancho - 16 : lugar.x - 24}px,${lugar.y + lugar.alto - 42}px)`;
}
function acomodar(){
  medir();
  if (bailando) ubicarBaile();
  if (asomado) moverAsomado(performance.now());
  else if (recorrido && recorrido.caja){ recorrido.ubicado = null; }
  else { viaje = null; Object.assign(lugar, casa()); }
  colocar(); acomodarGlobo();
}
function irA(x, y, alLlegar){
  const dx = x - lugar.x, dy = y - lugar.y, largo = Math.hypot(dx, dy);
  if (largo < 12 || pocoMovimiento.matches || memoria.oculto || chicoSolo){
    viaje = null; lugar.x = x; lugar.y = y; colocar();
    if (alLlegar) alLlegar();
    return;
  }
  const dura = limitar(largo * 1.5, 380, 1100);
  viaje = { x0:lugar.x, y0:lugar.y, x1:x, y1:y, desde:performance.now(), dura, pasos:Math.max(1, Math.round(dura / 280)), alLlegar };
}
function volverACasa(alLlegar){ const c = casa(); irA(c.x, c.y, alLlegar); }

function moverA(x, y){
  const p = pantalla(), m = CONFIG.margen;
  viaje = null;
  const libreX = p.ancho - lugar.ancho - m * 2, libreY = p.alto - lugar.alto - m * 2;
  memoria.fx = libreX > 0 ? limitar((x - p.x - m) / libreX, 0, 1) : 0;
  memoria.fy = libreY > 0 ? limitar((y - p.y - m) / libreY, 0, 1) : 0;
  Object.assign(lugar, casa());
  colocar(); acomodarGlobo();
}

let arrastre = null, ignorarClic = false;
personaje.addEventListener('pointerdown', e => {
  if (e.button || arrastre) return;
  arrastre = { id:e.pointerId, x:e.clientX, y:e.clientY, dx:e.clientX - lugar.x, dy:e.clientY - lugar.y, movio:false };
  personaje.setPointerCapture(e.pointerId);
});
personaje.addEventListener('pointermove', e => {
  if (!arrastre || e.pointerId !== arrastre.id) return;
  if (!arrastre.movio && Math.hypot(e.clientX - arrastre.x, e.clientY - arrastre.y) > CONFIG.pixelesParaArrastrar){
    arrastre.movio = true;
    personaje.classList.add('arrastrando');
  }
  if (arrastre.movio) moverA(e.clientX - arrastre.dx, e.clientY - arrastre.dy);
});
function soltar(e){
  if (!arrastre || e.pointerId !== arrastre.id) return;
  ignorarClic = arrastre.movio;      // si hubo arrastre, el clic que sigue no cuenta
  if (arrastre.movio) recordar();
  arrastre = null;
  personaje.classList.remove('arrastrando');
  setTimeout(() => { ignorarClic = false; }, 0);
}
personaje.addEventListener('pointerup', soltar);
personaje.addEventListener('pointercancel', soltar);
personaje.addEventListener('click', () => {
  if (ignorarClic) return;
  if (memoria.oculto || chicoSolo) mostrar();
  else if (globo.hidden) abrirMenu();
  else if (recorrido) terminarRecorrido();
  else cerrarGlobo();
});
personaje.addEventListener('keydown', e => {
  const paso = { ArrowLeft:[-24,0], ArrowRight:[24,0], ArrowUp:[0,-24], ArrowDown:[0,24] }[e.key];
  if (!paso) return;
  e.preventDefault(); e.stopPropagation();
  moverA(lugar.x + paso[0], lugar.y + paso[1]); recordar();
});

/* ---------- Esconder y volver a llamar ---------- */
/* Cambia de tamaño sin que se note el salto: se achica o crece desde su esquina */
function cambiarTamano(){
  const retrato = retratar();
  cortarCierre();
  medir();
  viaje = null;
  Object.assign(lugar, casa());
  colocar();
  if (retrato && personaje.classList.contains('chico')) return cerrarEnCirculo(retrato);
  if (!pocoMovimiento.matches && personaje.animate){
    const chico = personaje.classList.contains('chico'), t = personaje.style.transform;
    personaje.animate([{ transform:`${t} scale(${chico ? 1.7 : .3})`, opacity:.3 }, { transform:t, opacity:1 }], { duration:220, easing:'ease-out' });
  }
}

/* Dónde está la cara en cada pose, en proporción a su imagen (ancho, alto) */
const CARAS = {
  armadura:{ saluda:[.485,.2], senala:[.55,.2], piensa:[.61,.195], festeja:[.6,.175], apenado:[.65,.205], animo:[.51,.2], explica:[.505,.2],
    campeon:[.495,.26], sorpresa:[.595,.205], lee:[.575,.2], dormido:[.695,.2], despide:[.625,.185], invita:[.625,.185],
    choca:[.575,.2], racha:[.665,.21], aplaude:[.645,.195], guina:[.59,.195], respira:[.52,.195] },
  guardapolvo:{ saluda:[.535,.145], senala:[.6,.145], piensa:[.44,.135], festeja:[.49,.135], apenado:[.36,.125], animo:[.51,.145], explica:[.545,.145],
    campeon:[.56,.275], sorpresa:[.51,.145], lee:[.47,.155], dormido:[.35,.155], despide:[.54,.155], invita:[.52,.155] }
};
/* Copia de cómo se ve Charly ahora y dónde tiene la cara. Nada si ya es el círculo */
function retratar(){
  if (pocoMovimiento.matches || !activo || personaje.classList.contains('chico') || raiz.classList.contains('bailando')) return null;
  const original = $('.charly-dibujo'), dibujo = original.cloneNode(true), caja = original.getBoundingClientRect();
  dibujo.querySelector('.sombra').remove();
  const { x, y, radio } = trajes[trajeActual].redondel;
  let px = x, py = y;
  const pose = poseActual && Object.keys(cargadas[trajeActual]).find(n => cargadas[trajeActual][n] === poseActual);
  const enPose = pose && CARAS[trajeActual][pose];
  if (enPose){
    const medida = a => Number(poseActual.dibujo.getAttribute(a));
    px = medida('x') + medida('width') * enPose[0]; py = medida('y') + medida('height') * enPose[1];
  }
  const cara = new DOMPoint(px, py).matrixTransform(figura.getScreenCTM());
  return { dibujo, caja, x:cara.x, y:cara.y, radio:radio * caja.height / LIENZO.alto };
}
/* El círculo se cierra sobre la cara mientras viaja hasta su lugar; al llegar hace un rebote corto */
let cierre = null;
function cerrarEnCirculo({ dibujo, caja, x, y, radio }){
  cortarCierre();
  const disco = document.createElement('div'), fondo = document.createElement('i'), aro = document.createElement('i');
  const cara = medalla.cloneNode(true);
  disco.className = 'charly-cierre'; aro.className = 'aro';
  cara.classList.remove('charly-medalla');
  dibujo.style.width = caja.width + 'px'; dibujo.style.height = caja.height + 'px';
  cara.style.width = cara.style.height = '100%';
  disco.append(fondo, dibujo, cara, aro);
  raiz.insertBefore(disco, personaje); raiz.classList.add('cerrando');
  /* Arranca tan grande que contiene a todo Charly, así no se nota el corte */
  const lejos = Math.max(...[[caja.left, caja.top], [caja.right, caja.top], [caja.left, caja.bottom], [caja.right, caja.bottom]]
    .map(([a, b]) => Math.hypot(a - x, b - y)));
  const desde = performance.now(), dura = CONFIG.milisegundosDeCierre, final = LADO_CHICO / 2;
  const suave = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2, tramo = (k, a, b) => limitar((k - a) / (b - a), 0, 1);
  const propio = cierre = { disco, cuadro:0 };
  (function paso(ahora){
    if (cierre !== propio) return;
    const k = limitar((ahora - desde) / dura, 0, 1), cerrando = suave(tramo(k, 0, .72)), viajando = suave(tramo(k, .22, 1));
    const escala = 1 + (final / radio - 1) * viajando;
    const r = Math.exp(Math.log(lejos) + (Math.log(radio) - Math.log(lejos)) * cerrando) * escala;
    const cx = x + (lugar.x + final - x) * viajando;
    const cy = y + (lugar.y + final - y) * viajando - Math.sin(Math.PI * viajando) * 16;
    disco.style.width = disco.style.height = r * 2 + 'px';
    disco.style.transform = `translate(${cx - r}px,${cy - r}px)`;
    dibujo.style.transform = `translate(${r - (x - caja.left) * escala}px,${r - (y - caja.top) * escala}px) scale(${escala})`;
    fondo.style.opacity = tramo(cerrando, .45, .95); aro.style.opacity = tramo(cerrando, .6, 1);
    const cambio = tramo(k, .7, .95);
    cara.style.opacity = cambio; dibujo.style.opacity = 1 - tramo(k, .82, 1);
    if (k < 1) return void (propio.cuadro = requestAnimationFrame(paso));
    cortarCierre();
    const t = personaje.style.transform, brillo = document.createElement('span');
    personaje.animate([1, 1.13, .96, 1].map(e => ({ transform:`${t} scale(${e})` })), { duration:320, easing:'ease-out' });
    brillo.className = 'charly-brillo'; brillo.addEventListener('animationend', () => brillo.remove());
    personaje.append(brillo);
  })(desde);
}
function cortarCierre(){
  if (!cierre) return;
  cancelAnimationFrame(cierre.cuadro); cierre.disco.remove(); cierre = null;
  raiz.classList.remove('cerrando');
}

function ocultar(){
  clearTimeout(explicacionPendiente);
  dejarDeBailar();
  dejarDeAsomarse();
  terminarRecorrido(true);
  cerrarGlobo();
  const primera = !memoria.oculto;
  memoria.oculto = true; recordar();
  if (primera && !chicoSolo && !pocoMovimiento.matches){
    botonOcultar.hidden = true;
    cambiarEstado('despide', 850);
    setTimeout(() => { if (memoria.oculto) cambiarTamano(); }, 850);
  } else cambiarTamano();
  if (primera) lectorPantalla.textContent = 'Charly quedó escondido. Tocá el botón redondo para llamarlo.';
}
function mostrar(){
  memoria.oculto = false; chicoSolo = false; recordar();
  cambiarTamano();
  cambiarEstado('atencion', 1500);
  abrirMenu();
}
botonOcultar.addEventListener('click', ocultar);

/* ------------------------------------------------------------------
   GLOBO DE DIÁLOGO
   ------------------------------------------------------------------ */
let escritura = 0, cierreAutomatico = 0, busquedaPendiente = 0, alCerrar = null;

/* Muestra un mensaje.
   opciones:   [{ texto, accion }] o [{ texto, enlace }]
   buscar:     true para mostrar el buscador
   detalle:    true para respuestas largas (sin negrita)
   duracion:   milisegundos hasta cerrarse solo (si no se pone, queda abierto)
   despues:    función que se ejecuta al cerrarse
   gesto:      pose con la que lo dice
   midiendo:   uso interno, arma el globo sin mostrarlo */
function decir(mensaje, { opciones = [], buscar = false, detalle = false, duracion = 0, despues = null, gesto = 'explica', midiendo = false } = {}){
  clearInterval(escritura); clearTimeout(cierreAutomatico); clearTimeout(busquedaPendiente);
  if (anim.estado === 'pensando') cambiarEstado('reposo');
  alCerrar = despues;
  const teniaFoco = globo.contains(document.activeElement);

  listaOpciones.replaceChildren(...opciones.map(o => {
    const li = document.createElement('li'), b = document.createElement(o.enlace ? 'a' : 'button');
    if (o.enlace){ b.href = o.enlace; b.target = '_blank'; b.rel = 'noopener'; }
    else { b.type = 'button'; b.addEventListener('click', o.accion); }
    b.textContent = o.texto;
    li.append(b); return li;
  }));
  buscador.hidden = !buscar;
  $('.charly-texto').classList.toggle('largo', detalle);

  globo.classList.toggle('midiendo', midiendo);
  if (globo.hidden || midiendo){
    globo.hidden = false;
    globo.classList.remove('aparece'); void globo.offsetWidth; globo.classList.add('aparece');
  }
  personaje.setAttribute('aria-expanded', 'true');
  cuerpoGlobo.scrollTop = 0;

  /* Efecto de escritura: el globo ya tiene su tamaño final y las letras van apareciendo */
  let n = pocoMovimiento.matches ? mensaje.length : 0;
  const pintar = () => { textoDicho.textContent = mensaje.slice(0, n); textoFalta.textContent = mensaje.slice(n); };
  pintar();
  if (midiendo) return;
  lectorPantalla.textContent = mensaje;
  if (anim.estado === 'dormido') cambiarEstado('reposo');
  gesticular(gesto, 1600 + mensaje.length * 45);
  acomodarGlobo();
  if (n < mensaje.length){
    const inicio = performance.now();
    anim.hablandoHasta = inicio + mensaje.length * CONFIG.milisegundosPorLetra;
    escritura = setInterval(() => {
      n = Math.ceil((performance.now() - inicio) / CONFIG.milisegundosPorLetra);
      pintar();
      if (n >= mensaje.length) clearInterval(escritura);
    }, 32);
  }
  /* Si se estaba usando el globo con el teclado, el foco sigue adentro */
  if (teniaFoco && !globo.contains(document.activeElement))
    (listaOpciones.querySelector('button,a') || $('.charly-cerrar')).focus({ preventScroll:true });
  if (duracion) cierreAutomatico = setTimeout(cerrarSiNoSeUsa, duracion);
}
const tiempoDeLectura = texto => 2600 + texto.length * 60;

/* Cierra el globo, salvo que tenga el mouse encima o se esté usando con el teclado */
function cerrarSiNoSeUsa(){
  const enUso = globo.querySelector(':focus-visible') || (matchMedia('(hover:hover)').matches && globo.matches(':hover'));
  if (enUso) cierreAutomatico = setTimeout(cerrarSiNoSeUsa, 1000);
  else cerrarGlobo();
}
function cerrarGlobo(){
  clearInterval(escritura); clearTimeout(cierreAutomatico); clearTimeout(busquedaPendiente);
  if (anim.estado === 'pensando') cambiarEstado('reposo');
  anim.hablandoHasta = 0; anim.gestoHasta = 0;
  const teniaFoco = globo.contains(document.activeElement), despues = alCerrar;
  alCerrar = null;
  globo.hidden = true;
  personaje.setAttribute('aria-expanded', 'false');
  if (teniaFoco) personaje.focus({ preventScroll:true });
  if (despues) despues();
}

/* Calcula dónde entra el globo si Charly está en (cx, cy): arriba de él, a un costado o abajo */
function calcularGlobo(cx, cy, ancho, alto){
  const p = pantalla(), m = 8, separacion = 20;
  const arriba = cy - p.y - separacion - m;
  const izquierda = cx - p.x - m, derecha = p.x + p.ancho - cx - lugar.ancho - m;
  let lado = 'arriba';
  if (alto > arriba && Math.max(izquierda, derecha) >= ancho + separacion) lado = izquierda >= derecha ? 'izquierda' : 'derecha';
  else if (alto > arriba && p.y + p.alto - cy - lugar.alto - separacion - m >= alto) lado = 'abajo';
  if (lado === 'abajo'){
    const centro = cx + lugar.ancho / 2, x = limitar(centro - ancho / 2, p.x + m, p.x + p.ancho - ancho - m);
    return { lado, x, y:cy + lugar.alto + separacion, alto, maximo:alto, cola:limitar(centro - x - 8, 16, ancho - 32) };
  }
  if (lado === 'arriba'){
    const maximo = Math.max(150, arriba), real = Math.min(alto, maximo), centro = cx + lugar.ancho / 2;
    const x = limitar(centro - ancho / 2, p.x + m, p.x + p.ancho - ancho - m);
    return { lado, x, y:Math.max(p.y + m, cy - separacion - real), alto:real, maximo, cola:limitar(centro - x - 8, 16, ancho - 32) };
  }
  const maximo = p.alto - m * 2, real = Math.min(alto, maximo), boca = cy + lugar.alto * .24;
  const y = limitar(boca - real / 2, p.y + m, p.y + p.alto - real - m);
  return { lado, x:lado === 'izquierda' ? cx - separacion - ancho : cx + lugar.ancho + separacion, y, alto:real, maximo, cola:limitar(boca - y - 8, 16, real - 32) };
}
function medirGlobo(){
  const ancho = Math.min(300, pantalla().ancho - 16);
  globo.style.width = ancho + 'px';
  cuerpoGlobo.style.maxHeight = 'none';
  return { ancho, alto:globo.offsetHeight };
}
function acomodarGlobo(){
  if (globo.hidden) return;
  if (bailando) return acomodarGloboBaile();
  if (asomado) return acomodarGloboAsomado();
  const { ancho, alto } = medirGlobo(), meta = viaje || { x1:lugar.x, y1:lugar.y };
  const g = calcularGlobo(meta.x1, meta.y1, ancho, alto);
  cuerpoGlobo.style.maxHeight = g.maximo + 'px';
  globo.dataset.lado = g.lado;
  globo.style.setProperty('--cola', g.cola + 'px');
  globo.style.transform = `translate(${g.x}px,${g.y}px)`;
}

$('.charly-cerrar').addEventListener('click', () => recorrido ? terminarRecorrido() : cerrarGlobo());
/* Escape cierra primero a Charly y recién después lo que haya abierto en el campus */
addEventListener('keydown', e => {
  if (e.key !== 'Escape' || globo.hidden || !activo) return;
  e.stopImmediatePropagation();
  recorrido ? terminarRecorrido() : cerrarGlobo();
}, true);

/* ------------------------------------------------------------------
   RECORRIDO "MOSTRAME": camina hasta cada cosa, la señala y la explica
   ------------------------------------------------------------------ */
let recorrido = null;   // { pasos, n, objetivo, caja, ubicado, quietoDesde }

const pasosVisibles = pasos => pasos.filter(p => seVe(buscar(p.en)));
function empezarRecorrido(pasos, alFinal){
  const visibles = pasosVisibles(pasos);
  if (!visibles.length) return cerrarGlobo();
  chicoSolo = false; medir();
  recorrido = { pasos:visibles, n:-1, alFinal };
  siguientePaso();
}
function siguientePaso(){
  if (!recorrido) return;
  cerrarGlobo();
  let paso, objetivo;
  do {
    paso = recorrido.pasos[++recorrido.n];
    if (!paso) return terminarRecorrido();
    objetivo = buscar(paso.en);
  } while (!seVe(objetivo));
  Object.assign(recorrido, { objetivo, paso, caja:null, ubicado:null, quietoDesde:0, dicho:false, subio:false });
  objetivo.scrollIntoView({ block:'center', inline:'center', behavior:pocoMovimiento.matches ? 'auto' : 'smooth' });
}
function terminarRecorrido(sinVolver){
  if (!recorrido) return;
  const alFinal = recorrido.alFinal;
  recorrido = null; marco.hidden = true;
  cerrarGlobo();
  cambiarEstado('reposo');
  if (sinVolver !== true) volverACasa(alFinal);
}
/* En cada cuadro: el marco sigue al objetivo, y cuando queda quieto Charly se acerca */
function seguirObjetivo(ahora){
  const r = recorrido;
  if (!r || !r.objetivo) return;
  if (!seVe(r.objetivo)){
    r.objetivo = buscar(r.paso.en);              // el campus pudo haberlo redibujado
    if (!seVe(r.objetivo)){ r.objetivo = null; return siguientePaso(); }
  }
  const b = r.objetivo.getBoundingClientRect(), p = pantalla(), borde = 6;
  const x = Math.max(p.x + 4, b.left - borde), y = Math.max(p.y + 4, b.top - borde);
  const caja = { x, y, ancho:Math.min(p.x + p.ancho - 4, b.right + borde) - x, alto:Math.min(p.y + p.alto - 4, b.bottom + borde) - y };
  const antes = r.caja;
  if (!antes || Math.hypot(caja.x - antes.x, caja.y - antes.y) > .5) r.quietoDesde = ahora;
  r.caja = caja;
  marco.hidden = caja.ancho < 8 || caja.alto < 8;
  marco.style.cssText = `transform:translate(${caja.x}px,${caja.y}px);width:${caja.ancho}px;height:${caja.alto}px`;
  if (ahora - r.quietoDesde < 140) return;
  if (!r.ubicado && !r.subio && estaTapado(r.objetivo, caja)){   // quedó atrás del encabezado: se ve con la página arriba
    r.subio = true; r.quietoDesde = ahora + 300;
    scrollTo({ top:0, behavior:pocoMovimiento.matches ? 'auto' : 'smooth' });
    return;
  }
  if (!r.ubicado || Math.hypot(caja.x - r.ubicado.x, caja.y - r.ubicado.y) > 30){ r.ubicado = caja; explicarPaso(); }
}
function estaTapado(objetivo, caja){
  const arriba = document.elementsFromPoint(caja.x + caja.ancho / 2, caja.y + caja.alto / 2).find(e => !raiz.contains(e));
  return !!arriba && !objetivo.contains(arriba) && !arriba.contains(objetivo);
}
function explicarPaso(){
  const r = recorrido, ultimo = !pasosVisibles(r.pasos.slice(r.n + 1)).length;
  const opciones = ultimo ? [{ texto:'Entendido', accion:() => terminarRecorrido() }]
    : [{ texto:`Siguiente (${r.n + 1} de ${r.pasos.length})`, accion:siguientePaso }, { texto:'Terminar', accion:() => terminarRecorrido() }];
  if (r.dicho){                                  // la pantalla se movió: solo se reacomoda
    const l = mejorLugar(r.caja, medirGlobo());
    irA(l.x, l.y); acomodarGlobo(); return;
  }
  r.dicho = true;
  decir(r.paso.texto, { opciones, midiendo:true });
  const l = mejorLugar(r.caja, medirGlobo());
  irA(l.x, l.y, () => {
    if (recorrido !== r) return;
    cambiarEstado('senala');
    decir(r.paso.texto, { opciones });
  });
}
/* Prueba varios lugares y elige el que menos tapa lo que está mostrando */
function mejorLugar(caja, g){
  const p = pantalla(), m = CONFIG.margen, c = casa();
  if (caja.ancho * caja.alto > p.ancho * p.alto * .5) return c;
  const minX = p.x + m, maxX = p.x + p.ancho - lugar.ancho - m, minY = p.y + m, maxY = p.y + p.alto - lugar.alto - m;
  const medioX = caja.x + caja.ancho / 2 - lugar.ancho / 2, abajoY = caja.y + caja.alto + 14;
  const xs = [caja.x - lugar.ancho - 14, caja.x + caja.ancho + 14, medioX, minX, maxX];
  const ys = [abajoY, caja.y + caja.alto / 2 - lugar.alto / 2, caja.y - lugar.alto - 14, caja.y + caja.alto - lugar.alto, minY, maxY];
  const pisa = (x, y, w, h, c) => Math.max(0, Math.min(x + w, c.x + c.ancho) - Math.max(x, c.x))
                                * Math.max(0, Math.min(y + h, c.y + c.alto) - Math.max(y, c.y));
  const tapa = (x, y, w, h) => pisa(x, y, w, h, caja);
  let mejor = null;
  for (const x0 of xs) for (const y0 of ys){
    const x = limitar(x0, minX, maxX), y = limitar(y0, minY, maxY), b = calcularGlobo(x, y, g.ancho, g.alto);
    const dx = Math.max(caja.x - x - lugar.ancho, x - caja.x - caja.ancho, 0), dy = Math.max(caja.y - y - lugar.alto, y - caja.y - caja.alto, 0);
    const recorte = Math.max(0, g.alto - b.alto) * 60;       // no elegir un lugar donde el globo quede cortado
    const costo = tapa(x, y, lugar.ancho, lugar.alto) + tapa(b.x, b.y, g.ancho, b.alto) * 1.5 + Math.hypot(dx, dy) * 12 + recorte
      + pisa(b.x, b.y, g.ancho, b.alto, { x, y, ancho:lugar.ancho, alto:lugar.alto });   // ni que el globo lo tape a él
    if (!mejor || costo < mejor.costo) mejor = { x, y, costo };
  }
  return mejor;
}

/* ------------------------------------------------------------------
   CONVERSACIÓN: menú, buscador y respuestas
   ------------------------------------------------------------------ */
/* Cada juego también se puede preguntar por su nombre */
for (const id in NOMBRES_JUEGOS) RESPUESTAS.push({ id:'juego-' + id, titulo:NOMBRES_JUEGOS[id], texto:JUEGOS[id],
  claves:separarPalabras(NOMBRES_JUEGOS[id]).filter(p => p.length > 3 && !['quien','medico','dijo','caso','edad','quiere'].includes(p)).concat(id) });

const buscarRespuesta = id => RESPUESTAS.find(r => r.id === id);
const opcionTema = r => ({ texto:r.titulo, accion:() => responder(r) });
const opcionCerrar = texto => ({ texto, accion:cerrarGlobo });
const opcionPreguntar = { texto:'Tengo otra pregunta', accion:() => abrirMenu('Contame qué necesitás.') };

function abrirMenu(mensaje){
  campoBusqueda.value = '';
  const l = LUGARES[lugarActual], opciones = [];
  if (l && textoDelLugar()) opciones.push({ texto:'Explicame esta parte', accion:() => explicarLugar(true) });
  const temas = (l && l.temas.length ? l.temas : ['clases', 'evaluacion', 'paquete', 'error']).slice(0, 3);
  opciones.push(...temas.map(buscarRespuesta).filter(Boolean).map(opcionTema));
  opciones.push(memoria.silencio
    ? { texto:'Volvé a explicarme solo', accion:() => { memoria.silencio = false; recordar(); decir('¡Dale! Te cuento cada parte nueva que abras.', { duracion:4000 }); } }
    : { texto:'Hablá solo si te llamo', accion:callar });
  decir(mensaje || '¿En qué te ayudo?', { opciones, buscar:true, gesto:'invita' });
}
function callar(){
  memoria.silencio = true; recordar();
  decir('Listo, me quedo callado. Si me necesitás, tocame.', { duracion:4000, gesto:'animo' });
}
function responder(r){
  const opciones = [], ahi = DONDE[r.id] && buscar(DONDE[r.id]);
  if (ahi && seVe(ahi)) opciones.push({ texto:'Mostrame dónde está', accion:() => empezarRecorrido([{ en:DONDE[r.id], texto:'Es acá.' }]) });
  const numero = CONFIG.whatsapp.replace(/\D/g, '');
  if (r.contacto && numero) opciones.push({ texto:'Escribir por WhatsApp', enlace:`https://wa.me/${numero}?text=${encodeURIComponent('Hola, tengo una consulta sobre el campus: ')}` });
  decir(r.texto, { detalle:true, opciones:[...opciones, opcionPreguntar, opcionCerrar('Listo, gracias')] });
}
/* Compara las palabras de la pregunta con las claves y el título de cada respuesta */
const VACIAS = ['como','donde','cual','que','para','hago','hace','una','uno','los','las','del','con','por','esta','este','estan','mis','quiero','tengo','sirve','son','hay','muy','sobre','puede','pasa','ver','veo','usar','uso'];
function consultar(pregunta){
  const palabras = separarPalabras(pregunta).filter(p => p.length > 2 && !VACIAS.includes(p));
  return RESPUESTAS.map(r => {
    const claves = r.claves.map(normalizar), titulo = separarPalabras(r.titulo);
    let puntos = 0;
    for (const p of palabras){
      if (claves.includes(p)) puntos += 3;
      else if (p.length > 3 && claves.some(c => c.length > 3 && (c.startsWith(p) || p.startsWith(c)))) puntos += 2;
      else if (p.length > 3 && titulo.includes(p)) puntos += 1;
    }
    /* a igual coincidencia, gana lo que tiene que ver con la pantalla abierta */
    if (puntos && LUGARES[lugarActual] && LUGARES[lugarActual].temas.includes(r.id)) puntos += 1.5;
    return { r, puntos };
  }).filter(x => x.puntos).sort((a, b) => b.puntos - a.puntos);
}
buscador.addEventListener('submit', e => {
  e.preventDefault();
  const pregunta = campoBusqueda.value.trim();
  if (!pregunta){ campoBusqueda.focus(); return; }
  clearTimeout(busquedaPendiente);
  cambiarEstado('pensando');
  lectorPantalla.textContent = 'Buscando';
  busquedaPendiente = setTimeout(() => {
    campoBusqueda.value = '';
    const hallados = consultar(pregunta), iguales = hallados.filter(h => h.puntos === hallados[0].puntos);
    if (!hallados.length) abrirMenu(CONFIG.sinRespuesta);
    else if (iguales.length > 1)                 // empate: que elija el alumno
      decir('Encontré más de una respuesta. ¿Cuál te sirve?', { opciones:iguales.slice(0, 4).map(h => opcionTema(h.r)), buscar:true });
    else responder(hallados[0].r);
  }, CONFIG.milisegundosPensando);
});

/* ------------------------------------------------------------------
   EN QUÉ PANTALLA ESTÁ EL ALUMNO
   Solo mira qué está visible. No modifica ni reemplaza nada del campus.
   ------------------------------------------------------------------ */
const marcoJuego = () => buscar('#juego-ov.on .jv-if');
const juegoAbierto = () => { const f = marcoJuego(), m = f && /#e-([a-z]+)/.exec(f.src); return m ? m[1] : ''; };

function lugarDe(){
  if (seVe(buscar('#admin-shell'))) return 'admin';
  if (seVe(buscar('#boot-loading'))) return '';
  if (seVe(buscar('#reset-modal.open'))) return 'clave';
  if (seVe(buscar('#view-auth.active'))) return 'ingreso';
  if (seVe(buscar('#sleep-checkin-overlay.active'))) return 'sueno';
  if (seVe(buscar('#goal-reminder-overlay.active'))) return 'meta';
  if (seVe(buscar('#video-modal'))) return 'video';
  if (seVe(buscar('#unit-intro-modal'))) return 'introduccion';
  if (buscar('#juego-ov.on')) return 'juego';
  if (buscar('#anim-ov.on')) return buscar('#ov-stage.abierto') ? 'sendero' : 'tapa';
  if (buscar('#est-pop.on')) return 'novedades';
  for (const [id, nombre] of [['pomodoro','pomodoro'], ['sound','sonido'], ['wellness','ritmo'], ['package','paquete']])
    if (seVe(buscar(`#${id}-panel`))) return nombre;
  const activa = [...document.querySelectorAll('[id^="tab-"].active')].find(seVe);
  switch (activa && activa.id){
    case 'tab-dashboard': return document.body.classList.contains('modo-animado') ? 'biblioteca' : 'inicio';
    case 'tab-unit': return 'unidad';
    case 'tab-subject': return 'materia';
    case 'tab-booking': return 'reservas';
    case 'tab-notifications': return 'notificaciones';
    case 'tab-juegos': return 'sala';
    case 'tab-quiz': return seVe(buscar('#quiz-subject-picker')) ? 'preguntas' : seVe(buscar('#quiz-options .access-panel')) ? 'resultado' : 'pregunta';
  }
  return '';
}

/* En estas pantallas se achica solo, para no tapar lo que el alumno está haciendo */
const SE_ACHICA = ['juego', 'video', 'pregunta', 'introduccion', 'sueno', 'meta'];
/* Charly vive adentro del campus: en el ingreso, la contraseña y la administración no aparece nada de él */
const SIN_CHARLY = ['', 'admin', 'ingreso', 'clave'];
let lugarActual = '', candidato = '', candidatoDesde = 0, explicacionPendiente = 0;
const claveDelLugar = () => lugarActual === 'juego' ? 'juego:' + juegoAbierto() : lugarActual;
const textoDelLugar = () => lugarActual === 'juego' ? JUEGOS[juegoAbierto()] : (LUGARES[lugarActual] || {}).texto;

function vigilar(){
  const ahora = performance.now(), nuevo = lugarDe();
  vestirAnuncio();
  const clave = nuevo === 'juego' ? 'juego:' + juegoAbierto() : nuevo;
  if (clave !== candidato){ candidato = clave; candidatoDesde = ahora; }
  /* espera a que la pantalla se asiente antes de reaccionar */
  if (clave === claveDeAntes || (ahora - candidatoDesde < 600 && !(activo && SIN_CHARLY.includes(nuevo)))) return;
  claveDeAntes = clave;
  cambiarLugar(nuevo);
}
let claveDeAntes = null;

/* El anuncio: si una novedad del campus tiene "Charly" en el título, él sale al lado y se puede empezar el recorrido */
function vestirAnuncio(){
  for (const tarjeta of document.querySelectorAll('#student-updates-list .update-card, #est-pop .update-card')){
    const titulo = tarjeta.querySelector('h4');
    if (tarjeta.classList.contains('charly-anuncio') || !titulo || !/charly/i.test(titulo.textContent)) continue;
    tarjeta.classList.add('charly-anuncio');
    const dibujo = document.createElement('img'), boton = document.createElement('button');
    dibujo.src = `${CARPETA}charly-poses/${trajeSegunModo()}-saluda.webp`; dibujo.alt = '';
    dibujo.onerror = () => dibujo.remove();
    boton.type = 'button'; boton.textContent = 'Conocer a Charly';
    boton.addEventListener('click', e => { e.stopPropagation(); conocerACharly(); });
    tarjeta.prepend(dibujo); tarjeta.append(boton);
  }
}
function conocerACharly(){
  const hoja = document.getElementById('est-pop');
  if (hoja && hoja.classList.contains('on')){       // cierra la hoja de novedades y espera a que Charly vea la pantalla de atrás
    hoja.classList.remove('on');
    setTimeout(conocerACharly, 1000);
    return;
  }
  clearTimeout(explicacionPendiente);
  if (memoria.oculto){ memoria.oculto = false; chicoSolo = false; recordar(); cambiarTamano(); }
  if (!globo.hidden) cerrarGlobo();
  const pasos = (LUGARES[lugarActual] || {}).pasos || [];
  if (pasosVisibles(pasos).length){ darPorVisto(); empezarRecorrido(pasos, invitarAPreguntar); }
  else abrirMenu();
}

function cambiarLugar(nuevo){
  clearTimeout(explicacionPendiente);
  dejarDeBailar(); dejarDeAsomarse();
  partida = nuevaPartida();
  lugarActual = nuevo;
  activo = !SIN_CHARLY.includes(nuevo);
  raiz.style.display = activo ? '' : 'none';
  if (recorrido) terminarRecorrido(true);
  alCerrar = null; cerrarGlobo();
  const achicar = SE_ACHICA.includes(nuevo);
  if (!activo) return;
  if (nuevo === 'resultado') return festejarEvaluacion();
  if (nuevo === 'meta' && /Cumpliste tu meta/i.test(buscar('#goal-reminder-overlay').textContent)) return reaccionar('festejo', elegir(FRASES.meta));

  const conocido = memoria.vistos[claveDelLugar()];
  const suAnuncio = document.querySelector('#est-pop.on .charly-anuncio');      // ahí ya habla el anuncio
  const habla = !memoria.oculto && !memoria.silencio && !conocido && !suAnuncio && textoDelLugar();
  const antes = chicoSolo;
  chicoSolo = achicar && !habla;
  if (chicoSolo !== antes && !memoria.oculto) cambiarTamano();
  else { medir(); if (!viaje) volverACasa(); }
  if (habla) explicacionPendiente = setTimeout(() => {
    if (!memoria.conocido && (nuevo === 'inicio' || nuevo === 'biblioteca')) presentarse();
    else explicarLugar(false);
  }, 300);
}

function presentarse(){
  /* queda como presentado recién cuando el alumno le contesta o lo cierra */
  cambiarEstado('atencion', 1900);
  decir('¡Hola! Soy Charly y te acompaño por el campus. ¿Te muestro cómo funciona?', { despues:darPorVisto, opciones:[
    { texto:'Dale, mostrame', accion:() => { darPorVisto(); empezarRecorrido(LUGARES[lugarActual].pasos, invitarAPreguntar); } },
    { texto:'Ahora no', accion:() => { darPorVisto(); decir('Todo bien. Te voy contando cada parte cuando la abras.', { duracion:4500 }); } },
    { texto:'Hablá solo si te llamo', accion:() => { darPorVisto(); callar(); } }
  ]});
}
function invitarAPreguntar(){
  decir('¡Eso es todo! Si tenés una duda, tocame y preguntame. Con la flechita me escondés.', { duracion:7000, gesto:'animo' });
}
function darPorVisto(){
  const c = claveDelLugar();
  if (['inicio', 'biblioteca'].includes(c)) memoria.conocido = true;
  if (c){ memoria.vistos[c] = 1; recordar(); }
}

/* Cuenta de qué se trata la pantalla actual. pedido = lo pidió el alumno */
function explicarLugar(pedido){
  const l = LUGARES[lugarActual], texto = textoDelLugar();
  if (!l || !texto) return;
  darPorVisto();
  const achicar = SE_ACHICA.includes(lugarActual);
  const despues = achicar ? () => { chicoSolo = true; if (!memoria.oculto) cambiarTamano(); } : null;
  const opciones = pasosVisibles(l.pasos).length ? [{ texto:'Mostrame', accion:() => empezarRecorrido(l.pasos) }] : [];
  if (opciones.length || pedido) opciones.push(opcionCerrar('Entendido'));
  decir(texto, { opciones, despues, gesto:l.gesto, duracion:pedido ? 0 : l.breve || !opciones.length ? tiempoDeLectura(texto) : 0 });
}

/* ------------------------------------------------------------------
   FESTEJOS Y ÁNIMOS
   ------------------------------------------------------------------ */
/* emocion: 'festejo', 'campeon', 'triste', 'sorpresa' o 'animo'. Si el alumno lo escondió o lo calló, no aparece. */
function reaccionar(emocion, frase, { papelitos = emocion === 'festejo' || emocion === 'campeon' } = {}){
  if (memoria.oculto || memoria.silencio || !activo) return;
  dejarDeBailar(); dejarDeAsomarse();
  if (recorrido) terminarRecorrido(true);
  const estabaChico = chicoSolo;
  chicoSolo = false;
  if (estabaChico) cambiarTamano();
  const dura = tiempoDeLectura(frase);
  if (emocion === 'festejo') cambiarEstado('festejo', 2560);
  else if (emocion === 'campeon' || emocion === 'animo') cambiarEstado(emocion, dura);
  else cambiarEstado(emocion, 1900, 'animo');      // se apena o se sorprende, y enseguida da ánimo
  if (papelitos) setTimeout(tirarPapelitos, 250);
  decir(frase, { gesto:'animo', duracion:dura,
    despues:() => { if (SE_ACHICA.includes(lugarActual)){ chicoSolo = true; cambiarTamano(); } } });
}
const conNumero = (frase, n) => frase.replace('{n}', n);
/* Con qué emoción recibe cada final */
const EMOCION = { nivel:'festejo', gano:'festejo', listo:'festejo', aprobo:'festejo', meta:'festejo',
  maximo:'campeon', perfecto:'campeon', aprobo100:'campeon',
  casi:'animo', cerca:'animo', perdio:'triste', reforzar:'triste', tiempo:'sorpresa' };

/* Los juegos avisan cómo terminó la partida (ver charly-juegos.js) */
addEventListener('message', e => {
  const d = e.data, f = marcoJuego();
  if (!d || !d.charly || !f || e.source !== f.contentWindow) return;
  if (d.charly === 'sigue') return achicarBaile();
  if (bailando && d.charly !== 'fin') dejarDeBailar();      // ya está jugando otra vez
  if (d.charly === 'respuesta') return anotarRespuesta(d.bien === true);
  if (d.charly === 'accion') return anotarAccion();
  if (d.charly !== 'fin' || !Object.hasOwn(EMOCION, d.tipo)) return;
  ultimoFinal = performance.now();
  partida = nuevaPartida();
  if (d.sinErrores === true){
    if (bailar(elegir(FRASES.sinErrores))) return;
    reaccionar('campeon', elegir(FRASES.perfecto));                            // con guardapolvo: levanta la copa bajo el confeti
    if (!memoria.oculto && !memoria.silencio) lloverConfeti(5);
    return;
  }
  const frase = conNumero(elegir(FRASES[d.tipo]), Number(d.n) || '');
  reaccionar(EMOCION[d.tipo], frase, d.tipo === 'listo' ? { papelitos:false } : {});
});

/* ------------------------------------------------------------------
   EN MEDIO DEL JUEGO: se asoma por el borde de abajo, dice algo corto y se va solo
   ------------------------------------------------------------------ */
const nuevaPartida = () => ({ respuestas:0, buenas:0, racha:0, festejada:0, fallas:0, acciones:0 });
let partida = nuevaPartida(), asomado = null, ultimaAparicion = -1e9, ultimaFrase = '', ultimoFinal = -1e9;

function anotarRespuesta(bien){
  const p = partida;
  if (bien) prepararBaile();
  p.respuestas++; p.acciones = 0;
  /* Si ya está respondiendo, la explicación del juego quedó vieja: se cierra sola */
  if (!globo.hidden && !asomado && !recorrido && performance.now() - ultimoFinal > 2500) cerrarGlobo();
  if (bien){ p.buenas++; p.racha++; p.fallas = 0; } else { p.racha = p.festejada = 0; p.fallas++; }
  let logro = true;
  if (bien && p.racha >= p.festejada + CONFIG.rachaParaFestejar){
    logro = asomarse(p.racha >= CONFIG.rachaParaFestejar * 2 ? 'campeon' : 'racha', 'racha', p.racha);
    if (logro) p.festejada = p.racha;
  } else if (!bien && p.fallas >= CONFIG.erroresParaAnimar){
    logro = asomarse('respira', 'fallas');
    if (logro) p.fallas = 0;
  }
  else if (p.respuestas >= CONFIG.cadaRespuestas){
    const parte = p.buenas / p.respuestas;
    logro = parte >= .7 ? asomarse(elegir(['choca', 'aplaude']), 'bien') : asomarse('guina', 'mitad');
  } else return;
  if (logro){ p.respuestas = 0; p.buenas = 0; }    // si no pudo aparecer ahora, prueba en la próxima respuesta
}
function anotarAccion(){
  const cada = CONFIG.cadaAcciones[juegoAbierto()];
  if (cada && ++partida.acciones >= cada && asomarse(elegir(['guina', 'pensando']), 'jugando')) partida.acciones = 0;
}
/* Devuelve true si apareció */
function asomarse(estado, grupo, n){
  const ahora = performance.now();
  if (lugarActual !== 'juego' || memoria.oculto || memoria.silencio || !chicoSolo || !globo.hidden || asomado || arrastre) return false;
  if (ahora - ultimaAparicion < CONFIG.segundosEntreApariciones * 1000) return false;
  const frase = elegir(FRASES_JUGANDO[grupo].filter(f => f !== ultimaFrase));
  ultimaAparicion = ahora; ultimaFrase = frase;
  asomado = { desde:ahora, hasta:ahora + CONFIG.segundosAsomado * 1000 };
  medir(); moverAsomado(ahora);
  cambiarEstado(estado, CONFIG.segundosAsomado * 1000 + 400);
  decir(conNumero(frase, n || ''), {});
  return true;
}
/* Sube desde el borde de abajo, se queda y se cierra en el círculo */
function moverAsomado(ahora){
  const a = asomado, p = pantalla(), sube = 280;
  if (ahora > a.hasta) return dejarDeAsomarse(true);
  const k = pocoMovimiento.matches ? 1 : limitar((ahora - a.desde) / sube, 0, 1);
  const rebote = 1 + 2.2 * Math.pow(k - 1, 3) + 1.2 * Math.pow(k - 1, 2);
  lugar.x = memoria.fx > .5 ? p.x + p.ancho - lugar.ancho - CONFIG.margen : p.x + CONFIG.margen;
  lugar.y = p.y + p.alto - lugar.alto * .74 * rebote;
  colocar();
}
function acomodarGloboAsomado(){
  const p = pantalla(), derecha = memoria.fx <= .5;
  const ancho = Math.min(230, p.ancho - lugar.ancho - CONFIG.margen - 34);
  globo.style.width = ancho + 'px'; cuerpoGlobo.style.maxHeight = 'none';
  const alto = globo.offsetHeight, x0 = memoria.fx > .5 ? p.x + p.ancho - lugar.ancho - CONFIG.margen : p.x + CONFIG.margen;
  const y = Math.min(p.y + p.alto - lugar.alto * .62, p.y + p.alto - alto - 10);
  globo.dataset.lado = derecha ? 'derecha' : 'izquierda';
  globo.style.setProperty('--cola', '14px');
  globo.style.transform = `translate(${derecha ? x0 + lugar.ancho + 16 : x0 - ancho - 16}px,${y}px)`;
}
function dejarDeAsomarse(achicar){
  if (!asomado) return;
  asomado = null;
  cerrarGlobo();
  if (achicar === true) cambiarTamano(); else medir();
  cambiarEstado('reposo');
}

/* ------------------------------------------------------------------
   EL BAILE: cuando termina un juego sin ningún error. Es una imagen animada, solo con armadura
   ------------------------------------------------------------------ */
const BAILE = { armadura:'armadura-baile.webp' }, FORMA_BAILE = 0.6071;   // ancho / alto
const CARA_BAILE = { x:.51, y:.215, radio:.12 };             // dónde tiene la cara al terminar, en proporción a la imagen
const baile = { imagen:null, datos:null };
let bailando = null;

/* Se baja recién cuando el alumno acierta algo, así no demora la entrada al campus */
function prepararBaile(){
  if (baile.imagen || !BAILE[trajeActual] || pocoMovimiento.matches || memoria.oculto || memoria.silencio) return;
  const src = `${CARPETA}charly-poses/${BAILE[trajeActual]}`;
  baile.imagen = new Image();
  baile.imagen.onerror = () => { baile.imagen = null; };
  baile.imagen.src = src;
  fetch(src).then(r => r.ok ? r.blob() : null).then(b => { baile.datos = b; }).catch(() => {});   // para que arranque siempre desde el primer paso
}
/* Devuelve true si pudo bailar */
function bailar(frase){
  if (!BAILE[trajeActual] || pocoMovimiento.matches || memoria.oculto || memoria.silencio || !activo) return false;
  if (!baile.imagen || !baile.imagen.complete || !baile.imagen.naturalWidth){ prepararBaile(); return false; }
  dejarDeBailar(); dejarDeAsomarse();
  if (recorrido) terminarRecorrido(true);
  if (!globo.hidden) cerrarGlobo();
  const dibujo = document.createElement('img');
  dibujo.className = 'charly-baile'; dibujo.alt = '';
  const url = baile.datos ? URL.createObjectURL(baile.datos) : '';
  dibujo.src = url || baile.imagen.src;
  const dura = CONFIG.segundosDeBaile * 1000;
  bailando = { dibujo, url, chico:false, fin:setTimeout(dejarDeBailar, dura) };
  raiz.classList.add('bailando');
  raiz.prepend(dibujo);
  ubicarBaile(); lloverConfeti(CONFIG.segundosDeBaile);
  decir(frase, { duracion:dura, despues:dejarDeBailar });
  return true;
}
function ubicarBaile(){
  const p = pantalla(), b = bailando;
  b.alto = Math.min(p.alto * (p.ancho < 640 ? .46 : .62), 480); b.ancho = b.alto * FORMA_BAILE;
  b.x = memoria.fx > .5 ? p.x + p.ancho - b.ancho : p.x;
  b.y = p.y + p.alto - b.alto - 4;
  b.dibujo.style.width = b.ancho + 'px'; b.dibujo.style.height = b.alto + 'px';
  b.dibujo.style.transformOrigin = memoria.fx > .5 ? '100% 100%' : '0 100%';
  b.dibujo.style.left = b.x + 'px'; b.dibujo.style.top = b.y + 'px';
  b.dibujo.style.transform = b.chico ? 'scale(.5)' : '';
}
/* Arrancó la partida siguiente: sigue bailando, pero chiquito y callado, hasta que el alumno juegue */
function achicarBaile(){
  if (!bailando || bailando.chico) return;
  bailando.chico = true; ubicarBaile();
  alCerrar = null; cerrarGlobo();
}
function acomodarGloboBaile(){
  const p = pantalla(), b = bailando, derecha = memoria.fx <= .5;
  const ancho = Math.min(250, p.ancho - b.ancho - 24);
  globo.style.width = ancho + 'px'; cuerpoGlobo.style.maxHeight = 'none';
  globo.dataset.lado = derecha ? 'derecha' : 'izquierda';
  globo.style.setProperty('--cola', '14px');
  globo.style.transform = `translate(${derecha ? b.x + b.ancho + 8 : b.x - ancho - 8}px,${b.y + b.alto * .2}px)`;
}
function dejarDeBailar(){
  if (!bailando) return;
  const { dibujo, url, fin } = bailando;
  bailando = null;
  clearTimeout(fin); if (url) setTimeout(() => URL.revokeObjectURL(url), 2000);
  raiz.querySelectorAll('.charly-confeti').forEach(c => {      // el confeti se desvanece, no desaparece de golpe
    c.style.opacity = 0; setTimeout(() => c.remove(), 700);
  });
  const caja = dibujo.getBoundingClientRect();
  dibujo.remove(); dibujo.className = ''; dibujo.removeAttribute('style');
  raiz.classList.remove('bailando');
  alCerrar = null; cerrarGlobo(); cambiarEstado('reposo');
  if (personaje.classList.contains('chico') && !pocoMovimiento.matches && caja.width)
    cerrarEnCirculo({ dibujo, caja, x:caja.left + caja.width * CARA_BAILE.x, y:caja.top + caja.height * CARA_BAILE.y, radio:caja.height * CARA_BAILE.radio });
}

function festejarEvaluacion(){
  const dato = [...document.querySelectorAll('#quiz-options .access-stat')].map(e => /(\d+)\s*%/.exec(e.textContent)).find(Boolean);
  const antes = chicoSolo;
  chicoSolo = false;
  if (antes && !memoria.oculto) cambiarTamano();
  if (!dato) return;
  const n = +dato[1], tipo = n === 100 ? 'aprobo100' : n >= 60 ? 'aprobo' : n >= 45 ? 'cerca' : 'reforzar';
  reaccionar(EMOCION[tipo], conNumero(elegir(FRASES[tipo]), n));
}

/* ------------------------------------------------------------------
   INACTIVIDAD: pregunta si hace falta ayuda, pocas veces por visita
   ------------------------------------------------------------------ */
const PUEDE_PREGUNTAR = ['inicio', 'biblioteca', 'unidad', 'materia', 'preguntas', 'reservas', 'notificaciones', 'sala', 'tapa'];
let ultimaActividad = performance.now(), avisado = false, avisos = 0;
function huboActividad(e){
  ultimaActividad = performance.now();
  avisado = false;
  if (anim.estado === 'dormido') cambiarEstado('sorpresa', 700);    // se despierta de golpe
  if (e && e.clientX !== undefined){ anim.puntero = { x:e.clientX, y:e.clientY }; anim.punteroEn = ultimaActividad; }
}
for (const evento of ['pointermove','pointerdown','keydown','input','wheel','touchmove','scroll'])
  addEventListener(evento, huboActividad, { passive:true, capture:true });
document.addEventListener('visibilitychange', () => huboActividad());

function revisarInactividad(){
  const quieto = (performance.now() - ultimaActividad) / 1000;
  if (quieto > CONFIG.segundosParaDormirse && anim.estado === 'reposo' && globo.hidden && !recorrido && !viaje
      && !personaje.classList.contains('chico') && PUEDE_PREGUNTAR.includes(lugarActual)
      && (quieto < CONFIG.segundosInactividad - 5 || avisado || avisos >= CONFIG.avisosPorVisita || memoria.silencio)) cambiarEstado('dormido');
  if (document.hidden || avisado || avisos >= CONFIG.avisosPorVisita || memoria.oculto || memoria.silencio) return;
  if (!globo.hidden || recorrido || !PUEDE_PREGUNTAR.includes(lugarActual)) return;
  if (performance.now() - ultimaActividad < CONFIG.segundosInactividad * 1000) return;
  avisado = true; avisos++;
  llamarAtencion();
  decir('¿Seguís por ahí? ¿Te doy una mano?', { opciones:[
    { texto:'Sí, ayudame', accion:() => abrirMenu() }, opcionCerrar('No, gracias'), { texto:'Hablá solo si te llamo', accion:callar }
  ]});
}

/* ------------------------------------------------------------------
   ARRANQUE
   ------------------------------------------------------------------ */
/* Cuando el campus cambia de modo, Charly se cambia de ropa */
new MutationObserver(() => {
  if (trajeSegunModo() !== trajeActual) anim.cambioTraje = pocoMovimiento.matches ? -1e9 : performance.now();
}).observe(document.body, { attributes:true, attributeFilter:['class'] });
addEventListener('resize', acomodar);
if (window.visualViewport){
  visualViewport.addEventListener('resize', acomodar);
  visualViewport.addEventListener('scroll', acomodar);
}
ponerTraje(trajeSegunModo());
acomodar();
activo = false; raiz.style.display = 'none';     // aparece cuando reconoce la primera pantalla
requestAnimationFrame(cuadro);
setInterval(() => { if (!document.hidden){ vigilar(); revisarInactividad(); } }, 300);

/* Funciones para usar a Charly desde otra parte del campus.
   Ejemplo: Charly.festejar('¡Completaste la unidad!') */
window.Charly = {
  decir, preguntar:abrirMenu, cerrar:cerrarGlobo, ocultar, mostrar,
  festejar:frase => reaccionar('festejo', frase), animar:frase => reaccionar('triste', frase),
  gesto:cambiarEstado,
  mostrarDonde:(selector, texto) => empezarRecorrido([{ en:selector, texto }]),
  donde:() => claveDelLugar(),
  reiniciar(){
    if (recorrido) terminarRecorrido(true);
    cerrarGlobo();
    Object.assign(memoria, { vistos:{}, oculto:false, silencio:false, conocido:false, fx:0, fy:1 }); recordar();
    chicoSolo = false; cambiarTamano(); claveDeAntes = null;
  },
  config:CONFIG
};
})();
