// Original DogLab mascots. Each dog's foreleg pivots from its shoulder.
(() => {
  const stage = document.querySelector('.pack-stage');
  if (!stage) return;
  const palettes = [
    ['#f79548','#854223','#ffcc57'], ['#aed5ed','#3b6386','#a2ff54'],
    ['#fff3d4','#a96332','#32ead4'], ['#f0a652','#843712','#93ff61'],
    ['#f9fcff','#668ba6','#5bf4ea'], ['#a785d9','#533674','#ffce46'],
    ['#ffd79f','#a84e39','#7dfdc5'], ['#83c8c0','#24645c','#ffda5b']
  ];
  const ink='#071e2b';
  function ear(pointy, dark) {
    return pointy
      ? '<path fill="'+dark+'" d="M-51 -12Q-77 -103 -60 -91Q-25 -78 -12 -42Z"/><path fill="#f3a5a2" stroke-width="2" d="M-48 -34L-57 -73Q-37 -56 -28 -37Z"/>'
      : '<path fill="'+dark+'" d="M-35 -44Q-64 -51 -79 -12Q-94 32 -61 37Q-43 38 -40 8L-26 -34Z"/>';
  }
  function eye(x, glasses) {
    return '<g transform="translate('+x+' -14)">'+
      (glasses?'<rect x="-25" y="-25" width="50" height="48" rx="15" fill="#6bea93"/>':'')+
      '<ellipse rx="20" ry="21" fill="white" stroke-width="3"/>'+
      '<g class="pupil" stroke="none"><ellipse cx="4" cy="-7" rx="7" ry="9" fill="'+ink+'"/><circle cx="6" cy="-11" r="2.6" fill="white"/></g></g>';
  }
  function pup([x,y,angle,scale], i) {
    const [fur,dark,collar]=palettes[i];
    const glasses=i===3||i===6, pointy=i%3===1||i===2;
    return `<g transform="translate(${x} ${y}) scale(${(i<4?1:-1)*scale} ${scale}) rotate(${angle})">
      <g class="pup" style="--delay:${-i*.41}s;--pace:${1.7+i%4*.19}s">
        <path fill="${fur}" d="M-50 330V150Q-64 61 -28 30L29 31Q56 74 52 150V330Z"/>
        <path fill="#fff5df" stroke="none" d="M-20 320L-11 60L0 71L13 57L29 320Z"/>
        <path fill="${collar}" d="M-40 36Q-12 58 38 38L39 54Q-7 76 -42 52Z"/>
        <circle cy="65" r="10" fill="#ffdb59" stroke-width="3"/>
        <g class="head">
          <g transform="scale(-1 1)">${ear(pointy,dark)}</g>
          <path fill="${fur}" d="M-53 1Q-61 -49 -12 -53L-20 -64L2 -56L12 -66L17 -53Q55 -50 53 -2L57 16Q57 46 12 50Q-57 53 -53 1Z"/>
          <path fill="${dark}" stroke="none" d="M-45 0Q-48 -43 -21 -43Q3 -41 -4 -10Q-15 17 -45 0"/>
          ${ear(pointy,dark)}
          <path fill="${ink}" d="M-15 12Q-9 49 16 42Q37 39 40 11Z"/>
          <path fill="#ff8292" stroke-width="3" d="M2 32Q8 23 25 29Q39 50 21 55Q6 58 2 32Z"/>
          <path d="M15 31L19 42" stroke="#ba475f" stroke-width="2.4"/>
          <g class="eyes">${eye(-15,glasses)}${eye(25,glasses)}</g>
          <path fill="#fff5df" stroke-width="3" d="M-20 13Q-18 -3 12 1Q44 -4 49 13Q51 31 16 20Q-11 35 -20 13Z"/>
          <path fill="${ink}" d="M3 3Q4 -6 27 -3Q37 -1 29 7L18 15Q8 13 3 3Z"/>
          <path stroke="white" stroke-width="3" d="M10 1L16 0"/>
          <path d="M18 14L16 20M-7 13h.5M-1 17h.5M36 12h.5" stroke-width="3"/>
        </g>
        <g transform="translate(44 62) rotate(${i===3||i===4?-5:5})">
          <g class="reach">
            <path fill="${fur}" d="M-10 14Q-19 -25 -13 -93L15 -93Q20 -39 17 2Q16 15 5 19"/>
            <path fill="#fff5df" d="M-14 -87Q-33 -98 -22 -117Q-17 -126 -10 -121Q0 -140 12 -123Q25 -129 27 -111Q29 -93 15 -85Q1 -78 -14 -87Z"/>
            <path d="M-10 -121L-10 -112M12 -123L12 -114" stroke-width="3"/>
          </g>
        </g>
      </g>
    </g>`;
  }
  const positions=[[80,186,32,.88],[196,235,26,1],[310,264,16,1.04],[428,285,8,1.09],
                   [572,285,8,1.09],[690,264,16,1.04],[804,235,26,1],[920,186,32,.88]];
  const dogs=[0,7,1,6,2,5,3,4].map(i=>pup(positions[i],i)).join('');
  const stars=[[190,70],[276,121],[346,46],[665,43],[722,108],[788,66],[530,166],[378,140]].map(([x,y],i)=>
    `<path class="twinkle" style="--delay:${-i*.3}s" transform="translate(${x} ${y}) scale(${.65+i%3*.25})" fill="#e1ff80" d="M0 -15Q2 -2 11 0Q2 2 0 15Q-2 2 -11 0Q-2 -2 0 -15"/>`).join('');
  stage.insertAdjacentHTML('afterbegin',`<div class=pack-art><svg class="pack" aria-hidden="true" focusable="false" viewBox="0 0 1000 355">
    ${stars}<g stroke="${ink}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">${dogs}</g></svg></div>`);
  if('IntersectionObserver' in window) {
    new IntersectionObserver(([entry])=>stage.classList.toggle('live',entry.isIntersecting)).observe(stage);
  } else stage.classList.add('live');
})();
