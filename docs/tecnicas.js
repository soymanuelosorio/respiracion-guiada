/* Datos de la biblioteca: las técnicas, los momentos y las fuentes.
   ev: 1 muy limitada, 2 preliminar, 3 moderada (ninguna llega a sólida). mix = los estudios no coinciden.
   tipo: 'libre' se guía directo, 'aviso' muestra el cuidado, 'puerta' pide contestar el aviso antes, 'leer' solo se explica. */
(function(){
'use strict';

/* fases: [tipo, segundos, desde, hasta, lado] · tipos: in, top, hold, ex, rest */
function inEx(i,e){ return [['in',i,0,1],['ex',e,1,0]]; }

var SRC={
  meta:['Revisión general de respiración y estrés (2023)','https://pmc.ncbi.nlm.nih.gov/articles/PMC9828383/'],
  resp:['73 ensayos en enfermedad respiratoria (2024)','https://pmc.ncbi.nlm.nih.gov/articles/PMC11522968/'],
  coh:['Respiración coherente contra placebo (2023)','https://www.nature.com/articles/s41598-023-49279-8'],
  sigh:['Suspiro cíclico contra meditación (2023)','https://pmc.ncbi.nlm.nih.gov/articles/PMC9873947/'],
  tsst:['Caja y exhalación larga ante estrés (2026)','https://pmc.ncbi.nlm.nih.gov/articles/PMC13321280/'],
  nadi:['Narinas alternas y zumbido en presión alta (2023)','https://pmc.ncbi.nlm.nih.gov/articles/PMC10388195/'],
  prana:['Revisión de pranayama (2019)','https://pmc.ncbi.nlm.nih.gov/articles/PMC6470305/'],
  qi:['Qigong, ansiedad y estrés (2014)','https://pmc.ncbi.nlm.nih.gov/articles/PMC3893407/'],
  s478:['Caja, 4-7-8 y 6 por minuto (2025)','https://link.springer.com/article/10.1007/s10484-025-09688-z'],
  box:['Revisión de la respiración de caja (2026)','https://pmc.ncbi.nlm.nih.gov/articles/PMC13790381/'],
  but:['Buteyko y asma, 7 ensayos (2026)','https://pubmed.ncbi.nlm.nih.gov/41930853/'],
  fast:['Respiración rápida, energía y atención (2024)','https://europepmc.org/article/MED/39444672'],
  hvb:['Riesgos de la respiración de alta ventilación (2023)','https://doi.org/10.1016/j.neubiorev.2023.105453'],
  neumo:['Caso de neumotórax con kapalabhati (2004)','https://journal.chestnet.org/article/S0012-3692(15)32198-X/abstract'],
  ret:['Rondas rápidas contra placebo (2024)','https://www.nature.com/articles/s41598-024-64254-7'],
  sincope:['Ahogamientos por retener el aire en el agua (CDC, 2015)','https://www.cdc.gov/mmwr/preview/mmwrhtml/mm6419a3.htm'],
  tummo:['Temperatura en meditadores de tummo (2013)','https://pmc.ncbi.nlm.nih.gov/articles/PMC3612090/'],
  grof:['Contraindicaciones de la respiración en grupo','https://groflegacyproject.org/programs/health-considerations/'],
  sky:['Curso de respiración y estrés postraumático (2022)','https://pubmed.ncbi.nlm.nih.gov/36008059/'],
  trad:['La respiración en las tradiciones contemplativas (2018)','https://pmc.ncbi.nlm.nih.gov/articles/PMC6189422/']
};

var MAREO='Si te mareas, sal y respira normal. No fuerces el volumen.';
var CONSULTA=' En embarazo, epilepsia o problemas de corazón, consulta antes.';
var RAPIDA='Puede marearte o hacerte desmayar. Siempre sentado o acostado. Nunca en el agua ni manejando.';

var T={
 diafragmatica:{n:'Respiración diafragmática',que:'Llevas el aire al abdomen y casi no al pecho.',tipo:'libre',ev:3,evt:'Moderada, en enfermedad respiratoria',
  como:['Una mano en el abdomen y otra en el pecho.','Inhala por la nariz y deja que suba la del abdomen.','Exhala lento. La del pecho casi no se mueve.'],
  estudios:'Una revisión de 73 ensayos (5.479 personas, sobre todo con EPOC o asma) halló que, junto con los labios fruncidos, mejora la calidad de vida y reduce un poco la falta de aire, menos de lo que se considera importante.',
  cuidado:MAREO+' Con EPOC avanzada o tras cirugía abdominal, solo con guía.',src:['resp'],arte:{cuerpo:'normal'},ritmo:inEx(4,6),min:[3,5,10]},
 coherente:{n:'Respiración coherente',que:'Unas seis respiraciones por minuto, parejas.',tipo:'libre',ev:3,mix:true,evt:'La más estudiada, con el efecto en duda',
  como:['Inhala por la nariz 5 segundos.','Exhala 5 segundos.','Suave: sin llenar del todo.'],
  estudios:'Es el ritmo que más sube la variabilidad cardíaca en el laboratorio. En un ensayo con 400 personas no hubo diferencia frente a respirar 12 veces por minuto: los dos grupos mejoraron.',
  cuidado:MAREO,src:['coh','meta'],arte:{rostro:'nariz'},ritmo:inEx(5,5),min:[5,10,3],placebo:'Los dos grupos mejoraron igual (400 personas).',pulso:true},
 suspiro:{n:'Suspiro fisiológico',que:'Dos entradas de aire y una salida larga.',tipo:'libre',ev:2,evt:'Preliminar',
  como:['Inhala por la nariz.','Cuando estés lleno, toma un segundo sorbo corto.','Suelta muy despacio por la boca.'],
  estudios:'108 personas, 5 minutos al día durante un mes: el ánimo mejoró más que con meditación mindfulness. Es un solo estudio y midió la práctica diaria.',
  cuidado:MAREO,src:['sigh'],arte:{rostro:'suspiro'},ritmo:[['in',3,0,.75],['top',1,.75,1],['ex',6,1,0]],min:[5,3,1]},
 exhalacion:{n:'Exhalación prolongada',que:'La salida dura más que la entrada, sin retener.',tipo:'libre',ev:3,evt:'Moderada',
  como:['Inhala por la nariz 4 segundos.','Exhala 8 segundos, sin apurar el final.'],
  estudios:'66 personas ante una prueba de estrés: igual que la respiración de caja, atenuó el pulso y la ansiedad del momento, sin retenciones.',
  cuidado:MAREO,src:['tsst'],arte:{rostro:'nariz'},ritmo:inEx(4,8),min:[3,5,10],pulso:true},
 labios:{n:'Labios fruncidos',que:'Exhalas como si soplaras una vela.',tipo:'libre',ev:3,evt:'Moderada, para la falta de aire',
  como:['Inhala por la nariz 2 segundos.','Junta los labios como para soplar.','Exhala suave 4 segundos.'],
  estudios:'En 73 ensayos en enfermedad respiratoria redujo un poco la falta de aire y mejoró la calidad de vida.',
  cuidado:'Si la falta de aire es nueva o fuerte, busca atención médica.',src:['resp'],arte:{rostro:'labios'},ritmo:inEx(2,4),min:[2,3,5]},
 narinas:{n:'Narinas alternas',que:'Nadi shodhana: respiras alternando las fosas de la nariz.',tipo:'libre',ev:2,evt:'Preliminar',
  como:['Tapa la fosa derecha e inhala por la izquierda.','Tapa la izquierda y exhala por la derecha.','Inhala por la derecha, cambia y exhala por la izquierda.'],
  estudios:'Un ensayo con 100 personas con presión alta midió una sola sesión de 20 minutos: mejoró el tiempo de reacción y no cambió la variabilidad cardíaca. Sobre presión arterial hay estudios pequeños de baja calidad.',
  cuidado:'Sin retenciones. Con la nariz tapada, déjala para otro día.',src:['nadi','prana'],arte:{rostro:'narinas'},
  ritmo:[['in',4,0,1,'izq'],['ex',4,1,0,'der'],['in',4,0,1,'der'],['ex',4,1,0,'izq']],min:[3,5,10]},
 bhramari:{n:'Respiración de la abeja',que:'Bhramari: exhalas con un zumbido grave.',tipo:'libre',ev:2,evt:'Preliminar',
  como:['Inhala por la nariz.','Con la boca cerrada, exhala haciendo «mmmm».','Si quieres, tapa los oídos con los pulgares.'],
  estudios:'Estudios pequeños. En uno con 100 personas con presión alta, una sesión mejoró el tiempo de reacción.',
  cuidado:'No fuerces la garganta.',src:['nadi'],arte:{rostro:'abeja'},ritmo:inEx(4,8),veces:[8,5,10]},
 ujjayi:{n:'Respiración del océano',que:'Ujjayi: un sonido suave de ola en la garganta.',tipo:'libre',ev:2,evt:'Preliminar',
  como:['Cierra un poco la garganta, como al empañar un vidrio.','Respira por la nariz dejando sonar el aire.','Lento y sin apretar.'],
  estudios:'Casi siempre se estudia dentro de programas de yoga, no sola.',
  cuidado:'Si sientes tensión en la garganta, suéltala.',src:['prana'],arte:{rostro:'oceano'},ritmo:inEx(5,5),min:[3,5,10]},
 refrescante:{n:'Respiración refrescante',que:'Sheetali o sitkari: entra el aire por la boca y sale por la nariz.',tipo:'libre',ev:1,evt:'Muy limitada',
  como:['Enrolla la lengua como un tubo, o junta los dientes.','Inhala por la boca a través de ella.','Cierra la boca y exhala por la nariz.'],
  estudios:'Muy pocos estudios, casi todos de fisiología.',
  cuidado:'Con problemas de dientes o encías, no uses la versión con los dientes.',src:['prana'],arte:{rostro:'boca'},ritmo:inEx(4,6),veces:[8,5,10]},
 nasal:{n:'Nasal y suave',que:'Solo por la nariz, con poco volumen.',tipo:'libre',ev:2,evt:'Preliminar',
  como:['Cierra la boca.','Respira tan suave que casi no se oiga.','Si no te alcanza, respira normal.'],
  estudios:'Que la nariz filtra y humedece el aire está bien establecido. La evidencia de los programas que venden esta práctica es escasa.',
  cuidado:'No fuerces la nariz con congestión o en una crisis de asma.',src:['but'],arte:{rostro:'nariz'},ritmo:[['in',4,0,.6],['ex',6,.6,0]],min:[3,5,10]},
 taoista:{n:'Respiración taoísta',que:'Del qigong: abdominal inversa, sin el movimiento.',tipo:'libre',ev:3,evt:'Moderada, solo para el qigong completo',
  como:['Inhala y deja que el abdomen entre un poco.','Exhala y deja que salga.','Suave. Si te confunde, vuelve a la diafragmática.'],
  estudios:'El programa completo de qigong, en 7 ensayos, se asoció con menos ansiedad y estrés que estar en lista de espera, con fallas de método. No hay estudios de la respiración sola.',
  cuidado:MAREO,src:['qi'],arte:{cuerpo:'inverso'},ritmo:inEx(4,6),min:[3,5,10]},
 cuatrosiete:{n:'Respiración 4-7-8',que:'Inhalas en 4, retienes 7 y exhalas en 8.',tipo:'aviso',ev:2,evt:'Preliminar',
  como:['Inhala por la nariz en 4.','Retén en 7.','Exhala por la boca en 8.'],
  estudios:'En 84 estudiantes subió la variabilidad cardíaca mucho menos que respirar 6 veces por minuto y no cambió el ánimo ni la presión. Se promueve mucho y se ha estudiado poco.',
  cuidado:'La retención marea a algunas personas: si pasa, sal y respira normal.'+CONSULTA,src:['s478'],arte:{rostro:'narizboca'},
  ritmo:[['in',4,0,1],['hold',7,1,1],['ex',8,1,0]],veces:[4,8]},
 caja:{n:'Respiración de caja',que:'Cuatro tiempos iguales: entra, retén, sale, retén.',tipo:'aviso',ev:3,evt:'Moderada, para la ansiedad del momento',
  como:['Inhala en 4.','Retén en 4.','Exhala en 4.','Retén en 4.'],
  estudios:'Una revisión de 9 estudios: puede bajar la ansiedad del momento; en atención y rendimiento los resultados no coinciden.',
  cuidado:'Tiene dos retenciones y es la más incómoda de las lentas. Nunca en el agua.'+CONSULTA,src:['box','tsst'],arte:{rostro:'nariz'},
  ritmo:[['in',4,0,1],['hold',4,1,1],['ex',4,1,0],['rest',4,0,0]],veces:[6,4,8]},
 reducida:{n:'Respiración reducida',que:'Método Buteyko: respirar menos y por la nariz, con pausas cortas.',tipo:'aviso',ev:3,evt:'Moderada, en asma',
  como:['Respira suave por la nariz.','Después de exhalar, haz una pausa corta y cómoda.','Nunca aguantes hasta sentir falta de aire.'],
  estudios:'Un análisis de 7 ensayos en asma halló una mejora pequeña en el control del asma, no en la calidad de vida en general.',
  cuidado:'No suspendas tu medicación. En asma grave, solo con tu médico. Si tienes trastorno de pánico, sáltala.'+CONSULTA,src:['but'],arte:{rostro:'nariz'},
  ritmo:[['in',3,0,.55],['ex',4,.55,0],['rest',2,0,0]],min:[3,5]},
 fuelle:{n:'Respiración de fuelle',que:'Bhastrika: entradas y salidas rápidas y parejas por la nariz.',tipo:'puerta',ev:2,evt:'Preliminar',
  como:['Sentado, con la espalda recta.','Inhala y exhala activo por la nariz, una vez por segundo.','Descansa entre series respirando normal.'],
  estudios:'Estudios pequeños sobre lo que pasa en el cuerpo justo después, no sobre resultados de salud.',
  cuidado:RAPIDA,src:['prana','hvb'],arte:{cuerpo:'normal'},rapida:{n:10,periodo:1.2,descanso:25},rondas:[3,2]},
 kapalabhati:{n:'Kapalabhati',que:'Exhalaciones cortas y fuertes; el aire entra solo.',tipo:'puerta',ev:2,evt:'Preliminar',
  como:['Sentado, con la espalda recta.','Saca el aire por la nariz con un golpe corto del abdomen.','Suelta el abdomen y deja que entre solo.'],
  estudios:'En un estudio con 30 personas, la respiración rápida de yoga subió la energía y la atención justo después.',
  cuidado:RAPIDA+' Hay un caso publicado de neumotórax (colapso de un pulmón) en una persona sana.',src:['fast','neumo','hvb'],arte:{cuerpo:'normal'},rapida:{n:20,periodo:1,descanso:30,soloSalida:true},rondas:[2,3]},
 rondas:{n:'Rondas rápidas con retención',que:'Respiraciones profundas y rápidas, una pausa sin aire y una inhalación sostenida.',tipo:'puerta',ev:2,mix:true,evt:'Mixta, con un ensayo grande en contra',
  como:['Acostado o sentado en el suelo.','30 respiraciones profundas y seguidas.','Suelta el aire y quédate sin él solo mientras estés cómodo.','Inhala hondo, sostén 10 segundos y suelta.'],
  estudios:'El ensayo más grande (200 personas, 3 semanas) no halló diferencia frente a respirar 15 veces por minuto, ni en estrés ni en ánimo ni en sueño. Los dos grupos mejoraron.',
  cuidado:'Es la de más riesgo de la biblioteca: puede hacerte desmayar sin aviso. Nunca en el agua ni en la bañera, ni de pie, ni manejando. No intentes aguantar más cada vez.',src:['ret','hvb','sincope'],arte:{},
  retencion:{n:30,periodo:3,maximo:90,recupera:10},rondas:[2,3],placebo:'Los dos grupos mejoraron igual (200 personas).'},
 co2:{n:'Tabla de CO2 en seco',que:'Entrenamiento de apnea: retienes lo mismo y descansas cada vez menos.',tipo:'puerta',ev:3,evt:'Moderada, solo para aguantar el aire',
  como:['Sentado o acostado, fuera del agua.','Respira normal, sin respiraciones rápidas antes.','Retén el tiempo marcado. Si cuesta, respira ya.'],
  estudios:'Mejora la tolerancia en quienes practican apnea. No hay evidencia de beneficios para la mente.',
  cuidado:'Nunca en el agua ni solo cerca de ella: el desmayo bajo el agua mata. Esta práctica es solo en seco.',src:['sincope','hvb'],arte:{},
  tabla:{descansos:[45,40,35,30,25,20]},aguantes:[20,15,30]},
 atencion:{n:'Atención a la respiración',que:'Observas el aire sin cambiarlo. Es la práctica budista de atención.',tipo:'libre',ev:0,evt:'Tradición',
  como:['Siéntate cómodo.','No cambies el ritmo. Solo nota el aire al entrar y al salir.','Cuando te distraigas, vuelve sin regañarte.'],
  estudios:'Práctica tradicional. Para esta app no revisamos estudios propios.',
  cuidado:'Si prestar atención al cuerpo te angustia, abre los ojos y para.',src:['trad'],arte:{},libre:true,min:[5,3,10]},
 tummo:{n:'Tummo',que:'Práctica tibetana de calor interno: respiración, contracción y visualización.',tipo:'leer',ev:2,evt:'Preliminar',
  estudios:'Un estudio con meditadores expertos midió hasta 38,3 grados en la axila durante la versión forzada con visualización.',
  porque:'Se aprende con alguien que enseñe en persona. Una animación no puede corregirte.',src:['tummo']},
 grupo:{n:'Respiración intensa en grupo',que:'Sesiones de 2 a 3 horas de respiración rápida, con música y facilitadores.',tipo:'leer',ev:2,evt:'Preliminar',
  estudios:'Casi todo son estudios de observación y series de casos.',
  porque:'Puede remover recuerdos difíciles y descompensar a personas vulnerables. Quienes la organizan la contraindican en varias condiciones. No es para hacerla a solas con una pantalla.',src:['grof']},
 circular:{n:'Respiración conectada en círculo',que:'Respiración continua, sin pausas, durante 45 a 90 minutos.',tipo:'leer',ev:1,evt:'Muy limitada',
  estudios:'Prácticamente no hay ensayos controlados.',
  porque:'Tanto tiempo de hiperventilación puede dar calambres en las manos, desmayo y ansiedad. Necesita acompañamiento.',src:['hvb']},
 secuencia:{n:'Secuencia rítmica de curso',que:'Varias fases de respiración y canto que enseña su organización en un taller.',tipo:'leer',ev:3,evt:'Moderada',
  estudios:'85 veteranos con estrés postraumático: tras un taller de 15 horas y 5 semanas, al terminar no quedó por debajo de la terapia de primera línea. Al año sí quedó por debajo en depresión y ánimo.',
  porque:'Se aprende en su curso. No es nuestra para copiarla.',src:['sky']},
 musculos:{n:'Entrenamiento de inspiración',que:'Inhalaciones contra la resistencia de un aparato.',tipo:'leer',ev:3,evt:'Moderada, en EPOC y falla cardíaca',
  estudios:'En EPOC e insuficiencia cardíaca mejora la fuerza para inhalar y la falta de aire. En deportistas los resultados son mixtos.',
  porque:'Necesita un aparato y una carga ajustada por quien te atiende.',src:['resp']}
};

/* respaldo por uso: 3 con ensayos, 2 pocos estudios, 1 costumbre o tradición */
var MOMENTOS=[
 {n:'Estoy acelerado',s:'Ahora mismo, de 1 a 5 minutos',r:[3,6],t:[['exhalacion',3,'Probada ante una situación de estrés.'],['caja',3,'Ansiedad del momento. Tiene retenciones.'],['suspiro',2,'Su ensayo midió un mes de práctica, no el momento.'],['diafragmatica',2,'Una sesión lenta, sin grupo de comparación.']]},
 {n:'Me voy a dormir',s:'En la cama o antes',r:[4,8],t:[['coherente',3,'Respiración lenta: la gente dice dormir mejor; las mediciones objetivas no lo confirman.'],['exhalacion',2,'Estudiada como parte de la respiración lenta.'],['bhramari',2,'Estudios pequeños.'],['cuatrosiete',1,'Muy pedida, casi sin estudio para dormir.']]},
 {n:'Calma de todos los días',s:'Un hábito de 5 a 20 minutos',r:[5,5],t:[['coherente',3,'El ensayo grande mejoró igual que el placebo.'],['diafragmatica',3,'La base de casi todas.'],['suspiro',3,'Un solo ensayo, de un mes.'],['taoista',3,'Estudiado el qigong completo, con movimiento.'],['narinas',2,'Estudios pequeños.'],['fibonacci',1,'La de la portada. No tiene estudios propios.']]},
 {n:'Antes de algo exigente',s:'Una reunión, un examen, competir',r:[4,4],t:[['caja',3,'Atenúa la respuesta al estrés; en atención no coincide.'],['exhalacion',3,'Igualó a la caja sin retener.'],['narinas',2,'Un estudio pequeño de atención.']]},
 {n:'Empezando el día',s:'Despejarte. Es lo menos respaldado',r:[.6,.6],t:[['kapalabhati',2,'Más energía justo después, en un estudio pequeño. Con aviso de seguridad.'],['fuelle',2,'Estudios pequeños. Con aviso de seguridad.'],['rondas',2,'El ensayo grande no vio diferencia. Con aviso de seguridad.']]},
 {n:'Meditar',s:'Prestar atención, sin buscar un efecto',r:[4,4],t:[['atencion',1,'Observar sin cambiar el aire.'],['narinas',1,'Preparación clásica del yoga.'],['ujjayi',1,'Su sonido sirve de ancla.'],['taoista',1,'Respiración del qigong.']]},
 {n:'Aprender a respirar',s:'La base, con calma',r:[4,6],t:[['diafragmatica',3,'Estudiada en enfermedad respiratoria.'],['labios',3,'Para la falta de aire; consulta a tu médico.'],['reducida',3,'En asma, sin dejar la medicación.'],['nasal',2,'Poca evidencia clínica.'],['refrescante',1,'De la tradición yoga.']]}
];

var TODAS=[
 {n:'Guiadas',s:'Lentas y sin retenciones largas.',t:['diafragmatica','coherente','suspiro','exhalacion','labios','narinas','bhramari','ujjayi','refrescante','nasal','taoista','atencion']},
 {n:'Con aviso',s:'Tienen retenciones o una condición que avisar.',t:['cuatrosiete','caja','reducida']},
 {n:'Con puerta de seguridad',s:'Rápidas o de apnea. Se contesta el aviso cada vez.',t:['fuelle','kapalabhati','rondas','co2']},
 {n:'Solo explicadas',s:'Una pantalla no puede guiarlas bien.',t:['tummo','grupo','circular','secuencia','musculos']}
];

window.BIB={T:T,MOMENTOS:MOMENTOS,TODAS:TODAS,SRC:SRC};
})();
