'use strict'

const icon = (() => {
  const icons = {
    book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
    settings:'M10.3 2h3.4l.65 2.54a8 8 0 0 1 2.94 1.7l2.53-.71 1.7 2.94-1.88 1.83a8 8 0 0 1 0 3.4l1.88 1.83-1.7 2.94-2.53-.71a8 8 0 0 1-2.94 1.7L13.7 22h-3.4l-.65-2.54a8 8 0 0 1-2.94-1.7l-2.53.71-1.7-2.94 1.88-1.83a8 8 0 0 1 0-3.4L2.48 8.47l1.7-2.94 2.53.71a8 8 0 0 1 2.94-1.7ZM15.4 12a3.4 3.4 0 1 1-6.8 0 3.4 3.4 0 1 1 6.8 0Z',
    help:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM9 9a3.1 3.1 0 1 1 4.6 2.7c-1.1.6-1.6 1-1.6 2.3M12 17.5h.01',
    folder:'M3 19V5a1 1 0 0 1 1-1h5l3 3h8a1 1 0 0 1 1 1v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1ZM3 10h18',
    save:'M5 3h11l5 5v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V5a2 2 0 0 1 2-2ZM7 3v6h9V3M7 21v-8h10v8',
    duplicate:'M9 9h12v12H9zM15 6V3H3v12h3',
    paste:'M9 5H5a1 1 0 0 0-1 1v14a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1V6a1 1 0 0 0-1-1h-4M9 3h6v4H9zM8 12h8m-8 4h6',
    trash:'M3 6h18M9 6V3h6v3M6 6l1 15h10l1-15m-8 4v7m4-7v7',
    plus:'M12 5v14M5 12h14',
    minus:'M5 12h14',
    arrowRight:'M4 12h16m-7-7 7 7-7 7',
    arrowLeft:'M20 12H4m7-7-7 7 7 7',
    undo:'M9 5l-5 5 5 5M4 10h10a6 6 0 0 1 6 6v3',
    remove:'M6 6l12 12M18 6L6 18',
    search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6',
    grip:'M9 5h.01M15 5h.01M9 12h.01M15 12h.01M9 19h.01M15 19h.01',
    planner:'M8 5H6a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2M8 3h8v4H8zM8.5 14l2.5 2.5 5-5',
    warmup:'M12 22a8 8 0 0 1-8-8c0-3 1.5-5.5 3.5-7.5 0 2 .5 3.5 1.5 4.5 2-2 3-5.5 2.5-9 5 3 8.5 7.5 8.5 12a8 8 0 0 1-8 8ZM9 19c0-2 2-3 3-5 1 2 3 3 3 5a3 3 0 0 1-6 0Z',
    wod:'M14 2 4 14h7l-1 8 10-12h-7Z',
    dumbbell:'M2 12h20M5 8v8M8 5v14M16 5v14M19 8v8',
    play:'M6 4L19 12L6 20Z', pause:'M8 4V20M16 4V20',
    hourglass:'M5 3h14M5 21h14M6.5 3v2.5c0 3.5 3 4.5 5.5 6.5 2.5-2 5.5-3 5.5-6.5V3M6.5 21v-2.5c0-3.5 3-4.5 5.5-6.5 2.5 2 5.5 3 5.5 6.5V21M9.5 7h5M10 18l2-1.5 2 1.5',
    reset:'M4 10a8 8 0 1 1 1 7M4 4v6h6',
    edit:'M12 4a8 8 0 1 1-.01 0M12 8v5l3 2',
    pencil:'M4 16L16 4a2.8 2.8 0 0 1 4 4L8 20l-5 1zM14 6l4 4',
    sound:'M3 9H7L12 5V19L7 15H3ZM16 9q3 3 0 6M19 6q6 6 0 12',
    mute:'M3 9H7L12 5V19L7 15H3ZM16 10l5 5m0-5-5 5',
    palette:'M12 3a9 9 0 1 0 0 18h1a1.5 1.5 0 0 0 1-2.6 1.5 1.5 0 0 1 1-2.6h2a4 4 0 0 0 4-4C21 7 17 3 12 3ZM7.5 12h.01M9 8h.01M13 6.5h.01M17 9h.01',
    full:'M4 9V4H9M15 4H20V9M20 15V20H15M9 20H4V15',
    exit:'M9 4V9H4M20 9H15V4M15 20V15H20M4 15H9V20',
    chevronLeft:'M15 5l-7 7 7 7',
    up:'M6 15l6-6 6 6', down:'M6 9l6 6 6-6',
    repeat:'M4 10V8a3 3 0 0 1 3-3h13m-4-3 4 3-4 4M20 14v2a3 3 0 0 1-3 3H4m4 3-4-3 4-4',
    repeatOff:'M3 3l18 18M4 10V8q0-2 2-2M10 5h10m-4-3 4 3-4 4M20 13v2M16 19H4m4 3-4-3 4-4',
    check:'M5 12l5 5L20 6',
  }
  /* Hugeicons Free · https://github.com/hugeicons
  MIT License

  Copyright (c) 2024 Halal Labs

  Permission is hereby granted, free of charge, to any person obtaining a copy
  of this software and associated documentation files (the "Software"), to deal
  in the Software without restriction, including without limitation the rights
  to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
  copies of the Software, and to permit persons to whom the Software is
  furnished to do so, subject to the following conditions:

  The above copyright notice and this permission notice shall be included in all
  copies or substantial portions of the Software.

  THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
  IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
  FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
  AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
  LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
  OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
  SOFTWARE.
  */
  /* Streamline · CC BY 4.0 · https://creativecommons.org/licenses/by/4.0/
     Stationary Bike, adaptação de fitness-bicycle-1 · https://www.streamlinehq.com/discover/ultimate
     Thruster, adaptação de weightlifting · https://site.streamlinehq.com/set/guidance
     Formas e espessuras ajustadas à grade de 32 × 32 do catálogo.
  */

  // A silhueta usa traços mais largos que os acessórios para continuar legível em miniatura.
  function stroke(d,width=2){
    return '<path d="'+d+'" stroke-width="'+width+'"/>'
  }
  function disc(x,y,r){
    return '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="currentColor" stroke="none"/>'
  }
  function ring(x,y,r,width=2){
    return '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" stroke-width="'+width+'"/>'
  }
  function athlete(x,y,torso,legs,arms,equipment=''){
    return disc(x,y,2.7)+stroke(torso,4.3)+stroke(legs,3)+stroke(arms,2.6)+
      (equipment ? '<g opacity=".84">'+equipment+'</g>' : '')
  }
  function bar(y){
    return stroke('M1.5 '+y+'h29')+stroke('M4 '+y+'v-2.6m0 2.6v2.6M28 '+y+'v-2.6m0 2.6v2.6',3.2)
  }
  function dumbbell(x,y){
    return stroke('M'+(x-4)+' '+y+'h8M'+(x-4)+' '+(y-2)+'v4m8-4v4',2.4)
  }
  function dumbbells(y){
    return dumbbell(6,y)+dumbbell(26,y)
  }

  const overhead=bar(4.5)
  const highBar=stroke('M2 2.5h28',2.5)
  const floor=stroke('M2 29.5h28',1.8)
  const forwardLeg='M14 19h9q2 0 2 2v7h3'
  const lungeLegs=forwardLeg+'M14 19l-4 7H4l-1 2'
  const squatLegs='M10 19l11 1-2 8h4M10 19l5 2-4 7h3'
  const squatTorso='M15 10l-5 9'
  const overheadArms='M8 5l3 9 5 1 5-1 3-9'
  const standing='M16 19l-4 10M16 19l4 10'
  const box=stroke('M17 29V19h13v10z',2.3)
  const suspendedRings=stroke('M4 2v11M28 2v11')+ring(4,16,2.6)+ring(28,16,2.6)
  const ropeArms='M6.5 16l5.5-5h8l5.5 5'
  const ropeArc=stroke('M5 13Q5 6 10 3M27 13Q27 6 22 3',1.8)
  const exercises={
    // Cardio e estações do HYROX
    bike:stroke('M14.8 17.5a4 4 0 0 0-3.2-1.6H8a6.5 6.5 0 1 0 0 13h19a3 3 0 0 0 0-6h-5.5a4 4 0 0 1-3.2-1.6zM17.5 20l2.4-8.1q.6-2.1 3-2.1H26a3.4 3.4 0 1 0 0-6.8h-7M7 10l3 6M8 22l3.5 3',2.35)+
      stroke('M3 10h9M11 25h3',2.7)+disc(8,22,1.4),
    runner:athlete(21.5,4.7,'M17 10l-5 8','M12 18l8 3 3 8M12 18l-4 6H2',
      'M17 10l-7-2-5 5M17 10l5 6 7-3'),
    jumpRope:athlete(16,5,'M16 11v6','M16 17l-3 6M16 17l3 6',ropeArms,
      ropeArc+stroke('M4 17c0 17 24 17 24 0')),
    ski:athlete(14,8,'M11 13l-5 5','M6 18l5 4-3 7h3','M11 13l1 6 6 3',
      stroke('M2 30h28M27 30V3h-6',2.3)+stroke('M21 4l-2 16',1.6)+stroke('M17 23l4-3',2.5)+disc(21,3,1.7)),
    sledPush:athlete(16,7,'M13 12l-6 7','M7 19L2 28M7 19l6 2-2 7','M13 12h8l2-4',
      stroke('M23 5v21m5-9v9M16 27h13l1-2',2.3)+stroke('M20 23h8',3)),
    sledPull:athlete(5,6,'M6 12l5 8','M11 20l-5 8M11 20l5-1 1 9','M6 12l6 1 5-3',
      stroke('M16 11q5 4 7 13M21 27h9M26 27v-9',2.1)+stroke('M23 23h6',3)),
    broadJump:athlete(17,5,'M14 10l-6 6','M8 16l10-2 4 5M8 16l5 5h4',
      'M14 10l6 1 7-6M14 10L5 8',stroke('M3 27h26m-4-4 4 4-4 3',2.1)),
    rower:athlete(5,7,'M6 13l4 9','M10 22l6-6 5 7','M6 13l5-2 6 1',
      stroke('M2 28h28M5 24h7M17 12l5 1M22 23l2-4M8 24v4',2)+ring(26,15,4)+disc(26,15,1.4)),
    carry:athlete(16,5,'M16 11v8','M16 19l-5 10M16 19l5 10',
      'M5 17l4-7 7 1 7-1 4 7',stroke('M3 20v-2a2 2 0 0 1 4 0v2m18 0v-2a2 2 0 0 1 4 0v2',1.8)+
      stroke('M3.5 22h3m19 0h3',5)),
    bagLunge:athlete(15,5,'M14 12v7',lungeLegs,'M14 12l-6 4-3-6M14 12l6 4 4-6',
      stroke('M5 11Q13 8 24 11',4.6)),
    wallBall:athlete(10,11,'M12 16l-2 5','M10 21l-6 8M10 21l7 1 1 7',
      'M12 16l6-2 3-5M12 16l-7-1-2-6',ring(19,4.8,3.2,2.3)+stroke('M27 3h2v26M26 8h3',2.4)),
    airBike:ring(22,21,7.8,2.4)+stroke('M22 14v14M15 21h14M17 16l10 10M17 26l10-10',1.5)+
      stroke('M2 11h8M6 11l3 10h5M9 21l-5 7M2 29h27M9 21L20 6h6M21 13l-5-10h-3',2.3)+disc(22,21,2.3),
    shuttle:athlete(19,3.5,'M16 9l-5 6','M11 15l8 1 3 5M11 15l-4 5H3',
      'M16 9l-7-2-4 4M16 9l5 4 6-3',stroke('M2 27h28M6 24l-4 3 4 3m20-6 4 3-4 3',2.1)),
    doubleRope:athlete(16,5,'M16 11v5','M16 16l-4 5M16 16l4 5',ropeArms,
      ropeArc+stroke('M6 17c1 12 19 12 20 0M2 16c0 18 28 18 28 0',1.85)),

    // Agachamentos, avanços, saltos e levantamentos
    lunge:athlete(15,5,'M14 11v8',lungeLegs,'M14 11l-6 2-3 5M14 11l5 4 4-4'),
    squat:athlete(18,5,squatTorso,squatLegs,'M15 10h13'),
    frontSquat:athlete(16,4.5,'M14 10l-4 9',squatLegs,'M14 10l6 5 3-4',
      stroke('M14 10h6')+ring(24,10,4,2.3)+disc(24,10,1.15)),
    backSquat:athlete(18,5,squatTorso,squatLegs,'M15 10l7 4-3-5',
      stroke('M12 9h5')+ring(7.5,9,4,2.3)+disc(7.5,9,1.15)),
    walkingLunge:athlete(17,5,'M16 11l-2 8',forwardLeg+'M14 19L3 26v3',
      'M16 11l-7-1-5 4M16 11l4 4h7',stroke('M2 4.5h7m-3-3 3 3-3 3',1.8)),
    stepUp:athlete(12,5,'M12 11v8','M12 19l-6 10M12 19l8-4 2 6h3',
      'M12 11l-6 1-3 6M12 11l6 1 5-5',stroke('M17 29v-7h13v7z',2.2)),
    boxJump:athlete(12,4,'M9 9l-4 7','M5 16l10-2-3 6M5 16l4 7',
      'M9 9l7 1 5-6M9 9l-7 1',box+stroke('M26 15V9m-3 3 3-3 3 3')),
    deadlift:athlete(16,5,'M16 11v8',standing,'M7 19l3-9 6 1 6-1 3 9',bar(19)),
    row:athlete(22,7,'M17 10l-10 5','M7 15l4 6-3 8H5','M17 10l-1 6 5 5',
      stroke('M13 21h16',2)+stroke('M15 18v6m12-6v6',3)+stroke('M27 14v-5m-2.5 2.5L27 9l2.5 2.5',1.8)),

    // Trações e empurradas
    pullUp:athlete(16,9,'M16 15v6','M16 21l-4 8M16 21l4 8',
      'M6 3l1 8 9 4 9-4 1-8',highBar),
    rings:athlete(25,13,'M20 17l-8 5','M12 22L3 28h4','M20 17l-10-6M20 17l-1-8',
      stroke('M10 2v5m9-5v3')+ring(10,9,2.6)+ring(19,7,2.6)),
    pushup:athlete(27,15,'M21 17l-10 4','M11 21l-8 3','M21 17l-6 1 5 6h4',
      stroke('M2 27h28M9 14V4m-4 4 4-4 4 4',2.1)),
    kneePush:athlete(27,11,'M21 14l-11 9','M10 23l-7-6','M21 14v9h4',
      stroke('M5 27h25',2.2)),
    bench:athlete(27,17,'M21 17H10','M10 17l-5 3-2 8','M13 17V8M21 17V8',
      stroke('M9 22h21m-18 0v6m15-6v6M6 7h23',2.1)+stroke('M8 4v6m19-6v6',3.1)),
    strictPress:athlete(16,11,'M16 17v5','M16 22l-2.5 7M16 22l2.5 7',
      'M9 5v9l7 3 7-3V5',overhead),
    pushPress:athlete(16,10,'M16 16v5','M16 21l-5 3 1 5m4-8 5 3-1 5',
      'M9 5v8l7 3 7-3V5',overhead+stroke('M4 24v-9m-2.5 3L4 15l2.5 3',1.9)),
    dip:athlete(16,5,'M16 11v9','M16 20l4 5-8 4',
      'M7 19l-3-5 7-4 5 1 5-1 7 4-3 5',stroke('M2 20h8m12 0h8M5 20v9m22-9v9',2.5)),
    burpee:athlete(27,13,'M21 13l-10 4','M11 17l2 6H4','M21 13v11h4',
      stroke('M2 27h28M9 3v10M5 9l4 4 4-4',2.1)),
    fullBurpee:athlete(16,6,'M16 12v6','M16 18l-6 6m6-6 6 6',
      'M8 3l3 8 5 1 5-1 3-8',stroke('M9 29h14M4 22V12m-2 3 2-3 2 3',1.9)),
    press:athlete(16,10.5,'M16 16v5','M16 21l-5 8m5-8 5 8',
      'M8 5l2 6 3 5h6l3-5 2-6',overhead+stroke('M1.5 3v3m29-3v3',1.7)),
    swing:athlete(10,6,'M10 12l-2 8','M8 20l-5 9M8 20l8 2-1 7',
      'M10 12l9-2',stroke('M23 13l-4-3 3-5 5 3',2.1)+disc(26,12,4.3)),
    snatch:athlete(13,8,'M13 14v6','M13 20l-6 9M13 20l8 9',
      'M3 19l6-5h9l5-10',dumbbell(23,4)),
    clean:athlete(16,5,'M16 11v8','M16 19l-6 3-2 7m8-10 6 3 2 7',
      'M9 10l-2 6 9-5 9 5-2-6',bar(10)),
    slam:athlete(12,7,'M15 12l-5 7','M10 19l-6 10M10 19l7 2 1 8',
      'M15 12l6 3 4 5',disc(26,24,4)+stroke('M23 29l-2 1m8-1 1 1M26 4v9m-3-3 3 3 3-3',1.9)),
    jumpOver:athlete(20,4,'M15 8l-6 6','M9 14l10-1-3 5M9 14l-5 4',
      'M15 8L6 6M15 8l8 2 5-4',stroke('M10 29v-8h13v8zM25 14q5 4 4 10m-3-3 3 3',2.2)),

    // Variações com barra, halteres e bola
    overheadSquat:athlete(16,10.5,'M16 16v6','M16 22l-9-1 2 8H6M16 22l9-1-2 8h3',
      'M6.5 5l4 11h11l4-11',overhead),
    pistol:athlete(17,5,squatTorso,'M10 19l10 1-3 9h4M10 19l18-3 1-3','M15 10h11'),
    rackLunge:athlete(16,5,'M15 11l-1 8',lungeLegs,'M6 10l2 5 7-4 8 4 3-5',dumbbells(9)),
    dbDeadlift:athlete(16,5,'M16 11v8',standing,'M6 19l4-9 6 1 6-1 4 9',dumbbells(19)),
    highPull:athlete(16,5,'M16 11v8','M16 19L6 29M16 19l10 10',
      'M12 15L6 8l10 3 10-3-6 7',bar(15)),
    jerk:athlete(16,10.5,'M16 16v5','M16 21l-8 2-3 6M16 21l8 2 3 6',overheadArms,overhead),
    splitJerk:athlete(16,10.5,'M16 16v5','M16 21L4 28H2M16 21h9v8h3',overheadArms,overhead),
    wideGrip:athlete(16,11,'M16 17v4','M16 21l-7 8m7-8 7 8',
      'M6 5l5 12h10l5-12',overhead),
    hangClean:athlete(17,5,'M15 11l-3 7','M12 18l-4 5-1 6M12 18l7 5-1 6',
      'M8 17l2-7 5 1 6-1 3 7',bar(17)),
    dbThruster:athlete(16,10,'M16 16v5','M16 21l-6 8m6-8 6 8',
      'M6 5l2 8 8 3 8-3 2-8',dumbbells(4.5)),
    ballClean:athlete(16,4,'M16 17v5','M16 22l-9-1 2 8M16 22l9-1-2 8',
      'M5 11l2 6 5 1M27 11l-2 6-5 1',disc(16,13,4.6)),

    // Pranchas, abdominais e estabilização do tronco
    plankHold:athlete(27,15,'M21 16l-9 4','M12 20l-9 5','M21 16v9h8',floor),
    sidePlank:athlete(26,10,'M20 13l-9 6','M11 19l-9 7','M20 2v24h4',floor),
    plankShoulderTap:athlete(27,12,'M21 14l-9 5','M12 19L3 25','M21 14v11h4M21 14l-5 8 9-5',floor),
    plankUpDown:athlete(27,13,'M21 15l-9 5','M12 20l-9 5','M21 15v10h6M21 15l-5 9h5',
      floor+stroke('M9 4v11m-3-8 3-3 3 3m-6 5 3 3 3-3',1.8)),
    sitUp:athlete(6,8,'M8 14l5 11','M13 25l8-9 6 9h3','M8 14l8-1 7-3',floor),
    vUp:athlete(5,10,'M9 15l7 10','M16 25L27 5','M9 15l14-8',floor),
    tuckUp:athlete(5,9,'M9 14l7 11','M16 25l4-11 8 5','M9 14l12-5',floor),
    hollowHold:athlete(5,15,'M9 20l8 5','M17 25l12-11','M9 20L2 6',floor),
    hollowRock:athlete(5,12,'M9 17l8 4','M17 21l12-10','M9 17L2 3',
      stroke('M4 24Q16 33 28 24m-23 4-1-4 4-1m16 0 4 1-1 4',1.9)),
    archHold:athlete(6,15,'M10 20l8 4','M18 24l11-12','M10 20l-8-1',floor),
    deadBug:athlete(4,23,'M10 24h8','M18 24V12h9M18 24l11-6','M10 24V10M10 24L2 13',floor),

    // Movimentos sem equipamento
    mountainClimber:athlete(27,11,'M21 13l-10 3','M11 16L2 25M11 16l6 5-8 4','M21 13l3 12h4',floor),
    jumpingSquat:athlete(16,4,'M16 10v7','M16 17l-5 4 3 4M16 17l5 4-3 4',
      'M5 4l5 7 6-1 6 1 5-7',floor+stroke('M5 23v-7m-3 3 3-3 3 3',1.8)),
    jumpingLunge:athlete(15,4,'M14 10v7','M14 17l9 1 1 7h3M14 17l-5 6H3',
      'M14 10L8 9l-4 5M14 10l6 4 4-5',floor+stroke('M5 28h5m11 0h5',1.8)),
    gluteBridge:athlete(4,24,'M10 23l7-5','M17 18l6-5 5 12','M10 23l10 2',
      floor+stroke('M14 13V4m-3 3 3-3 3 3',1.9)),
    standingBroadJump:athlete(21,5,'M17 10l-6 8','M11 18L3 23M11 18l9-3 6 6','M17 10l10-1 3-5',
      stroke('M2 28h27m-4-3 4 3-4 3',1.9)),
    pikePushUp:athlete(24,21,'M21 16l-8-9','M13 7L3 25','M21 16l7 1-1 8h-4',floor),
    handReleasePushUp:athlete(27,21,'M21 22l-10 2','M11 24l-9 1','M21 22l-5-7 10 1',
      floor+stroke('M9 17V7m-3 3 3-3 3 3',2)),
    jumpingJack:athlete(16,5,'M16 11v7','M16 18L7 27M16 18l9 9','M4 3l6 9 6-1 6 1 6-9'),
    standingJumpingJack:athlete(13,5,'M13 11v8','M13 19v10M13 19l10 10',
      'M3 4l5 8 5-1 5 1 6-8',stroke('M22 21h8m-3-3 3 3-3 3',1.9)),

    // Ginástica, suspensão e inversões
    toesBar:athlete(6,12,'M11 16l7 10','M18 26l9-22-3-1',
      'M11 16l3-13',highBar),
    chestBar:athlete(16,5,'M16 11v10','M16 21l-4 8m4-8 4 8',
      'M6 10l2 7 8-6 8 6 2-7',stroke('M2 10h28',2.3)),
    ropeClimb:athlete(10,6,'M11 12l3 9','M14 21l6-4 1 8M14 21l-3 6 7 1',
      'M11 12l10-9M11 12l4 4 6-5',stroke('M22 1.5v23q0 5 5 5',2.2)),
    muscleUp:athlete(16,5,'M16 11v9','M16 20l-4 9m4-9 4 9',
      'M7 19l3-9 6 1 6-1 3 9',stroke('M2 19h28',2.4)),
    ringMuscle:athlete(16,5,'M16 11v9','M16 20l-4 9m4-9 4 9',
      'M5 16l6-6 5 1 5-1 6 6',suspendedRings),
    kneesElbow:athlete(16,9,'M16 15v7','M16 22l-10-5 3 11M16 22l10-5-3 11',
      'M6 3v9l10 4 10-4V3',highBar),
    handstand:athlete(16,24,'M16 18V10','M16 10l-3-8M16 10l3-8',
      'M8 29l-3-7 6-4h10l6 4-3 7',floor),
    wallWalk:athlete(21,25,'M18 19l-6-8','M12 11L4 6V3',
      'M18 19l-6 10H9M18 19l7-1 4 11',stroke('M3 2v27h11M24 29h6',2.2)),
    ringDip:athlete(16,5,'M16 11v9','M16 20l5 5-10 4',
      'M5 16l2-7 9 2 9-2 2 7',suspendedRings),
    handWalk:athlete(16,23,'M16 17l-1-7','M15 10L7 3M15 10l9-8',
      'M2 29h4l4-11 6-1 6 2 5 7h2')
  }

  const trainingIcons={
    legs:'<g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"><path d="M5.002 2c2.691.314 8.897 1.896 11.64 5.746c.337.47.69.804 1.27.95c.724.18 1.324.666 1.542 1.4c.232.798.66 1.64.524 2.494c-.052.327-.212.628-.532 1.23L15.099 22"/><path d="M4.002 12c1 1.726 4.164 2.596 8 1.726a10.1 10.1 0 0 0-2.685 2.225c-.559.646-.797 1.544-.836 2.452c-.052 1.212-.232 2.53-.854 3.597M5.002 7s1.959.29 3.5 1.5c1 .786 2.916 1.31 3.5 1.5"/></g>',
    upper:'<g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"><path d="M15.5 10A1.5 1.5 0 0 1 14 8.5M8.5 10A1.5 1.5 0 0 0 10 8.5M14 2v.643c0 .587 0 .88.065 1.13a2 2 0 0 0 1.16 1.336c.237.1.527.141 1.108.224c1.162.166 1.743.25 2.218.45a4 4 0 0 1 2.318 2.672C21 8.954 21 9.54 21 10.714V22M10 2v.643c0 .587 0 .88-.065 1.13a2 2 0 0 1-1.16 1.336c-.237.1-.527.141-1.108.224c-1.162.166-1.743.25-2.218.45A4 4 0 0 0 3.13 8.454C3 8.954 3 9.54 3 10.714V22m9-9v9"/><path d="M18 11.5s-.545 2.864-.497 5.727C17.535 19.127 18 22 18 22M6 11.5s.545 2.864.497 5.727C6.465 19.127 6 22 6 22"/></g>',
    // Adaptação do tronco de Hugeicons Free com destaque para o abdômen.
    core:'<g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"><path d="M4 2c0 5 2 6 2 11s-1 7-1 9M20 2c0 5-2 6-2 11s1 7 1 9M4.5 6q4 2 7.5 0 3.5 2 7.5 0M12 6v12M9 11h6m-6 4h6M6 17l4 4m8-4-4 4"/></g>',
    body:'<g fill="none" stroke="currentColor" stroke-width="1.5"><path d="M14.5 4.5a1.5 1.5 0 1 1-3 0a1.5 1.5 0 0 1 3 0Z"/><path stroke-linecap="round" stroke-linejoin="round" d="m19 21l-.456-3.47c-.254-1.928-.38-2.892-1.053-3.4c-.672-.509-1.619-.357-3.513-.054l-1.838.295l-.507.081c-1.386.222-2.08.333-2.441-.081c-.362-.415-.169-1.099.217-2.467l.668-2.372c.222-.788.333-1.182.638-1.388c.304-.206.705-.158 1.508-.062l1.755.21L19 8.89m-5.022-.6l-1.838 6.08M10 17l-.553 1.106a3 3 0 0 1-1.341 1.341L5 21"/></g>',
    cardio:'<g fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5"><path d="M10.41 19.968C7.59 17.858 2 13.035 2 8.694C2 5.826 4.105 3.5 7 3.5c1.5 0 3 .5 5 2.5c2-2 3.5-2.5 5-2.5c2.895 0 5 2.326 5 5.194c0 4.34-5.59 9.164-8.41 11.274c-.95.71-2.23.71-3.18 0"/><path d="M20.001 13h-3.972c-.212 0-.318 0-.41-.036a.5.5 0 0 1-.137-.08c-.075-.063-.122-.154-.217-.335c-.273-.521-.41-.782-.605-.844a.52.52 0 0 0-.318 0c-.196.062-.332.323-.605.844l-.62 1.185c-.473.903-.71 1.355-1.046 1.328c-.338-.026-.493-.51-.804-1.475l-.465-1.442c-.335-1.042-.503-1.563-.852-1.581c-.348-.018-.573.483-1.023 1.485l-.166.372c-.126.28-.19.421-.314.5c-.126.08-.286.08-.605.08H4"/></g>'
  }

  function icon(key, css=''){
    const exercise=exercises[key]
    const shape=exercise || trainingIcons[key] || '<path d="'+icons[key]+'"/>'
    const size=exercise?32:24
    return '<svg aria-hidden="true" class="'+css+'" viewBox="0 0 '+size+' '+size+'">'+shape+'</svg>'
  }

  return icon
})()
