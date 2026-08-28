(function(){
  "use strict";

  /* ---------- nav scroll-spy ---------- */
  var navButtons = Array.prototype.slice.call(document.querySelectorAll('nav.map button'));
  var sections = navButtons.map(function(b){ return document.getElementById(b.getAttribute('data-target')); });

  navButtons.forEach(function(btn){
    btn.addEventListener('click', function(){
      var target = document.getElementById(btn.getAttribute('data-target'));
      if(target) target.scrollIntoView({behavior:'smooth', block: window.innerWidth <= 900 ? 'center' : 'start'});
    });
  });

  if('IntersectionObserver' in window){
    var obs = new IntersectionObserver(function(entries){
      entries.forEach(function(entry){
        if(entry.isIntersecting){
          var id = entry.target.id;
          navButtons.forEach(function(b){
            b.setAttribute('aria-current', b.getAttribute('data-target') === id ? 'true' : 'false');
          });
        }
      });
    }, {rootMargin: '-40% 0px -50% 0px'});
    sections.forEach(function(s){ if(s) obs.observe(s); });
  }

  /* ---------- hero network canvas ---------- */
  var canvas = document.getElementById('net-canvas');
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(canvas && canvas.getContext){
    var ctx = canvas.getContext('2d');
    var w, h, pts = [];
    function resize(){
      var rect = canvas.parentElement.getBoundingClientRect();
      w = canvas.width = rect.width * devicePixelRatio;
      h = canvas.height = rect.height * devicePixelRatio;
      canvas.style.width = rect.width + 'px';
      canvas.style.height = rect.height + 'px';
      var count = Math.max(18, Math.floor((rect.width * rect.height) / 26000));
      pts = [];
      for(var i=0;i<count;i++){
        pts.push({
          x: Math.random()*w, y: Math.random()*h,
          vx: (Math.random()-0.5)*0.15*devicePixelRatio,
          vy: (Math.random()-0.5)*0.15*devicePixelRatio
        });
      }
    }
    function step(){
      ctx.clearRect(0,0,w,h);
      var maxD = 140*devicePixelRatio;
      for(var i=0;i<pts.length;i++){
        var p = pts[i];
        if(!reduceMotion){
          p.x += p.vx; p.y += p.vy;
          if(p.x < 0 || p.x > w) p.vx *= -1;
          if(p.y < 0 || p.y > h) p.vy *= -1;
        }
      }
      for(i=0;i<pts.length;i++){
        for(var j=i+1;j<pts.length;j++){
          var dx = pts[i].x - pts[j].x, dy = pts[i].y - pts[j].y;
          var d = Math.sqrt(dx*dx+dy*dy);
          if(d < maxD){
            ctx.strokeStyle = 'rgba(232,163,61,' + (0.16 * (1 - d/maxD)) + ')';
            ctx.lineWidth = 1;
            ctx.beginPath();
            ctx.moveTo(pts[i].x, pts[i].y);
            ctx.lineTo(pts[j].x, pts[j].y);
            ctx.stroke();
          }
        }
      }
      for(i=0;i<pts.length;i++){
        ctx.fillStyle = 'rgba(95,184,176,0.55)';
        ctx.beginPath();
        ctx.arc(pts[i].x, pts[i].y, 1.6*devicePixelRatio, 0, Math.PI*2);
        ctx.fill();
      }
      if(!reduceMotion) requestAnimationFrame(step);
    }
    resize();
    step();
    window.addEventListener('resize', resize);
  }

  /* ---------- flip cards ---------- */
  document.querySelectorAll('.flip').forEach(function(card){
    function toggle(){ card.classList.toggle('is-flipped'); }
    card.addEventListener('click', toggle);
    card.addEventListener('keydown', function(e){
      if(e.key === 'Enter' || e.key === ' '){ e.preventDefault(); toggle(); }
    });
  });

  /* ---------- tabs ---------- */
  var tabButtons = Array.prototype.slice.call(document.querySelectorAll('.tabs-nav [role="tab"]'));
  tabButtons.forEach(function(btn){
    btn.addEventListener('click', function(){
      tabButtons.forEach(function(b){ b.setAttribute('aria-selected','false'); });
      btn.setAttribute('aria-selected','true');
      document.querySelectorAll('.tab-panel').forEach(function(p){ p.classList.remove('is-active'); });
      var panel = document.getElementById('panel-' + btn.getAttribute('data-tab'));
      if(panel) panel.classList.add('is-active');
    });
  });

  /* ---------- interactive fiction ---------- */
  var storyNodes = {
    A: {
      label: 'nodo A · el escritorio',
      text: 'Es lunes a la tercera hora y la biblioteca de la escuela está en silencio. Sobre el escritorio de préstamos hay un libro sin tapa, con una etiqueta escrita a mano: «Para quien se anime a leerlo distinto». Adentro no hay números de página: hay flechas de colores que van de un párrafo a otro.',
      choices: [
        {label:'Abrir el libro por la primera hoja', to:'B'},
        {label:'Seguir una flecha hacia la mitad del libro', to:'C'},
        {label:'Ir directo a la última hoja', to:'D'}
      ]
    },
    B: {
      label: 'nodo B · la primera hoja',
      text: 'En la primera hoja hay una sola frase: «Todo texto empieza donde el lector decide empezar». Al pie de la página, dos flechas señalan caminos distintos.',
      choices: [
        {label:'Seguir la flecha hacia el centro del libro', to:'E'},
        {label:'Volver al escritorio y probar otro camino', to:'A'}
      ]
    },
    C: {
      label: 'nodo C · la mitad del libro',
      text: 'A mitad de camino aparece un dibujo hecho a mano: puntos unidos por líneas, como una telaraña. Uno de los puntos tiene una nota al lado: «acá también se llega desde el principio».',
      choices: [
        {label:'Tocar el punto marcado con la nota', to:'E'},
        {label:'Seguir la flecha hacia la última hoja', to:'D'}
      ]
    },
    D: {
      label: 'nodo D · la última hoja',
      text: 'La última hoja no cierra nada: repite la frase de la primera, pero con una palabra cambiada. «Todo texto empieza donde el lector elige empezar».',
      choices: [
        {label:'Volver al principio para comparar las dos frases', to:'A'},
        {label:'Ir a buscar el dibujo de la telaraña', to:'C'}
      ]
    },
    E: {
      label: 'nodo E · el cruce',
      text: 'Este punto es distinto de los demás: se llega a él por varios caminos, no solo por uno. Desde acá se puede seguir hacia cualquier otra parte del libro — no tiene un «antes» fijo: depende de por dónde entraste vos.',
      choices: [
        {label:'Volver a empezar la lectura desde el escritorio', to:'A'},
        {label:'Terminar la lectura acá', to:'F'}
      ]
    },
    F: {
      label: 'nodo F · un final posible (no el único)',
      text: 'Cerrás el libro sin tapa. No leíste todas las hojas, y sin embargo sentís que leíste algo completo. Eso es lo que Barthes llamaba una lexía: una unidad de lectura que se sostiene sola, aunque forme parte de una red mucho más grande. Y lo que acabás de recorrer — varios caminos posibles, cruzándose en un mismo punto — es, literalmente, un entrecruzamiento de narrativas.',
      choices: [],
      isEnd: true
    }
  };

  var storyEdgesUnique = ['A-B','A-C','A-D','B-E','C-E','C-D','E-F'];
  var storyPositions = { A:[36,100], B:[150,32], C:[150,100], D:[150,168], E:[228,100], F:[280,100] };

  var fictionState = { current: 'A', visitedNodes: {A:true}, walkedEdges: {} };

  function edgeKey(a,b){ return [a,b].sort().join('-'); }

  function renderFictionMap(){
    var svg = document.getElementById('fiction-map-svg');
    var parts = [];
    storyEdgesUnique.forEach(function(e){
      var ab = e.split('-');
      var p1 = storyPositions[ab[0]], p2 = storyPositions[ab[1]];
      var walked = fictionState.walkedEdges[e];
      parts.push('<line class="fmap-edge' + (walked ? ' walked' : '') + '" x1="'+p1[0]+'" y1="'+p1[1]+'" x2="'+p2[0]+'" y2="'+p2[1]+'"/>');
    });
    Object.keys(storyPositions).forEach(function(key){
      var p = storyPositions[key];
      var cls = 'fmap-node';
      if(fictionState.current === key) cls += ' current';
      else if(fictionState.visitedNodes[key]) cls += ' visited';
      parts.push('<circle class="'+cls+'" cx="'+p[0]+'" cy="'+p[1]+'" r="10"/>');
      parts.push('<text class="fmap-label" x="'+p[0]+'" y="'+(p[1]+3)+'">'+key+'</text>');
    });
    svg.innerHTML = parts.join('');
  }

  function goToNode(key){
    if(fictionState.current !== key){
      fictionState.walkedEdges[edgeKey(fictionState.current, key)] = true;
    }
    fictionState.current = key;
    fictionState.visitedNodes[key] = true;
    var node = storyNodes[key];
    document.getElementById('fiction-node-label').textContent = node.label;
    document.getElementById('fiction-text').textContent = node.text;
    var choicesEl = document.getElementById('fiction-choices');
    choicesEl.innerHTML = '';
    if(node.isEnd){
      var span = document.createElement('span');
      span.className = 'mono';
      span.style.cssText = 'font-size:.78rem; color:var(--node);';
      span.textContent = '— fin de este recorrido —';
      choicesEl.appendChild(span);
    } else {
      node.choices.forEach(function(choice){
        var btn = document.createElement('button');
        btn.textContent = choice.label;
        btn.addEventListener('click', function(){ goToNode(choice.to); });
        choicesEl.appendChild(btn);
      });
    }
    renderFictionMap();
  }

  document.getElementById('fiction-restart').addEventListener('click', function(){
    fictionState = { current: 'A', visitedNodes: {A:true}, walkedEdges: fictionState.walkedEdges };
    goToNode('A');
  });

  goToNode('A');

  /* ---------- quiz ---------- */
  var quizData = [
    {
      q: 'Según Roland Barthes, el «texto ideal» se caracteriza por…',
      opts: [
        'tener un único recorrido de lectura correcto.',
        'ser una red con múltiples entradas, sin que ninguna sea la principal.',
        'estar escrito exclusivamente para soporte digital.',
        'prescindir de todo tipo de enlace entre sus partes.'
      ],
      correct: 1,
      feedback: 'Exacto: Barthes describía el texto ideal como reversible y accesible por varias entradas, ninguna de ellas «principal» — una idea que Landow luego conectó con el hipertexto digital.'
    },
    {
      q: '¿Cuál de estas obras NO suele citarse como antecedente literario de la hipertextualidad?',
      opts: [
        '«El jardín de senderos que se bifurcan», de Borges.',
        'Rayuela, de Cortázar.',
        'Cien años de soledad, de García Márquez.',
        'Ninguna de las anteriores: las tres se citan como antecedentes.'
      ],
      correct: 2,
      feedback: 'Cien años de soledad tiene una estructura narrativa compleja, pero lineal en su recorrido de lectura. Borges y Cortázar, en cambio, proponen explícitamente bifurcaciones u órdenes alternativos de lectura.'
    },
    {
      q: 'En un material didáctico hipertextual para primaria, un enlace bien diseñado debería…',
      opts: [
        'estar oculto, para no distraer la lectura.',
        'aportar un valor real a la exploración y estar señalizado con claridad.',
        'llevar siempre a contenido externo a la escuela.',
        'reemplazar por completo la explicación docente.'
      ],
      correct: 1,
      feedback: 'La señalización clara y el valor real del enlace son dos de los criterios centrales para evaluar hipertexto didáctico — ver la sección de criterios más arriba.'
    },
    {
      q: 'El concepto de «rizoma» (Deleuze y Guattari) se usa para pensar el hipertexto porque…',
      opts: [
        'describe una estructura con centro único y jerárquico.',
        'describe una red sin centro fijo, con múltiples conexiones posibles.',
        'se refiere exclusivamente a estructuras vegetales.',
        'es sinónimo de índice o tabla de contenidos.'
      ],
      correct: 1,
      feedback: 'El rizoma se opone justamente al árbol jerárquico: no tiene raíz ni centro, y cualquier punto puede conectarse con cualquier otro — como una red de enlaces.'
    },
    {
      q: 'Sobrecargar un material infantil con demasiados enlaces simultáneos puede…',
      opts: [
        'mejorar siempre la comprensión del tema.',
        'dificultar la comprensión, por exceso de carga cognitiva.',
        'no tener ningún efecto sobre el aprendizaje.',
        'ser recomendable en todos los casos, sin excepción.'
      ],
      correct: 1,
      feedback: 'Según Richard Mayer, un exceso de elementos y decisiones simultáneas genera carga cognitiva «extraña», que compite con los recursos mentales disponibles para aprender.'
    }
  ];

  var quizScore = 0;
  var quizAnswered = 0;
  var quizContainer = document.getElementById('quiz');

  quizData.forEach(function(item, qi){
    var qDiv = document.createElement('div');
    qDiv.className = 'quiz-q';

    var qText = document.createElement('div');
    qText.className = 'qtext';
    qText.textContent = (qi+1) + '. ' + item.q;
    qDiv.appendChild(qText);

    var optsDiv = document.createElement('div');
    optsDiv.className = 'quiz-opts';

    var feedbackDiv = document.createElement('div');
    feedbackDiv.className = 'quiz-feedback';

    var letters = ['a','b','c','d'];
    item.opts.forEach(function(optText, oi){
      var btn = document.createElement('button');
      var letterSpan = document.createElement('span');
      letterSpan.className = 'letter';
      letterSpan.textContent = letters[oi] + ')';
      var textSpan = document.createElement('span');
      textSpan.textContent = optText;
      btn.appendChild(letterSpan);
      btn.appendChild(textSpan);

      btn.addEventListener('click', function(){
        if(qDiv.dataset.answered) return;
        qDiv.dataset.answered = 'true';
        quizAnswered++;
        var buttons = optsDiv.querySelectorAll('button');
        buttons.forEach(function(b, bi){
          b.disabled = true;
          if(bi === item.correct) b.classList.add('correct');
          else if(bi === oi) b.classList.add('incorrect');
        });
        if(oi === item.correct) quizScore++;
        feedbackDiv.textContent = (oi === item.correct ? '✓ Correcto. ' : '✗ No es la opción correcta. ') + item.feedback;
        feedbackDiv.classList.add('show');
        updateScore();
      });

      optsDiv.appendChild(btn);
    });

    qDiv.appendChild(optsDiv);
    qDiv.appendChild(feedbackDiv);
    quizContainer.appendChild(qDiv);
  });

  var scoreEl = document.createElement('div');
  scoreEl.className = 'quiz-score';
  quizContainer.appendChild(scoreEl);
  function updateScore(){
    scoreEl.innerHTML = 'Puntaje: <strong>' + quizScore + ' / ' + quizData.length + '</strong>' +
      (quizAnswered === quizData.length ? ' — repasá el material antes de aplicar la grilla de criterios a tu propio ejemplo.' : '');
  }
  updateScore();

})();
