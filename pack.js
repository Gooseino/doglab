// Articulated crowd drawn from the supplied Morty illustration.
(() => {
  const stage = document.querySelector('.pack-stage');
  if (!stage) return;
  const defs = `
    <linearGradient id="shirt" x2="0" y2="1">
      <stop stop-color="#fff990"/><stop offset=".45" stop-color="#ffed4b"/><stop offset="1" stop-color="#efbb25"/>
    </linearGradient>
    <g id="morty-face">
      <path fill="#824620" d="M-55 19C-80 -25 -48 -72 -2 -68C32 -68 54 -39 54 -10L39 26Z"/>
      <path stroke="none" fill="#ad642d" d="M-57 -25C-44 -76 24 -80 45 -33Q0 -73 -57 -25"/>
      <path stroke="none" fill="#ffd66e" d="M-26 -61Q19 -80 47 -32Q19 -72 -26 -61"/>
      <path fill="#ffdbb4" d="M-49 14C-54 -19 -33 -52 5 -52C39 -52 60 -27 60 4C60 35 38 59 6 59Q-29 59 -43 30C-60 35 -63 10 -49 14Z"/>
      <path fill="#eeae88" stroke="none" d="M-43 26Q-11 71 38 46C14 65 -29 60 -43 26"/>
      <path fill="none" stroke="#b17459" stroke-width="1.6" d="M-53 20Q-49 17 -47 23"/>
      <path fill="#ffffbf" stroke="none" d="M-12 -47Q29 -60 49 -24Q24 -51 -12 -47"/>
    </g>
    <g id="morty-eye">
      <ellipse rx="21.4" ry="22.4" fill="#fffefa"/>
      <path fill="#d2e3eb" stroke="none" d="M-19 4Q-10 23 14 14Q-9 33 -19 4"/>
      <path fill="#14202c" stroke="none" d="M7.4 -11l2.2 1.1 2.4 -.8 .3 2.3 1.8 1.7 -1.6 1.3 -.2 2.3 -2.4 -.5 -2 1 -.7 -2.2 -1.6 -1.3 1.7 -2Z" transform="translate(0 -3)"/>
    </g>
    <g id="morty-hand">
      <path fill="#ffdbb4" d="M-6 2C-6 -6 -11 -10 -15 -15L-24 -23C-28 -27 -24 -31 -20 -29L-11 -23L-18 -42C-19 -47 -14 -48 -12 -44L-4 -28L-5 -51C-5 -56 1 -56 2 -51L3 -29L10 -48C12 -53 18 -51 16 -45L10 -26L21 -38C25 -41 29 -37 26 -33L15 -17Q13 -11 8 -6L7 2" />
      <path stroke="none" fill="#efb089" d="M-5 2L-6 -7L-12 -14Q-3 -8 6 -10L3 2Z"/>
      <path fill="none" stroke="#b17459" stroke-width="1.4" d="M-10 -21Q-4 -19 -4 -14"/>
    </g>
    <path id="morty-star" stroke="none" fill="#ecffa3" d="M0 -16Q2 -2 11 0Q2 2 0 16Q-2 2 -11 0Q-2 -2 0 -16"/>
  `;
  const mouths = [
    '<path d="M-17 5C-21 -4 -3 -17 11 -9C20 -4 20 9 10 8Q0 5 -9 9Q-15 11 -17 5Z"/><path fill="#e67c76" stroke="none" d="M-15 5Q-10 -2 4 5L-11 8Q-15 8 -15 5"/>',
    '<path d="M-15 -4Q-5 -8 12 -5C23 -2 12 13 -2 12Q-15 11 -17 2Q-18 -2 -15 -4Z"/><path fill="white" stroke-width="1.5" d="M-14 -4Q-2 -8 12 -5L10 -1Q-2 -3 -12 0Z"/><path fill="#ef8585" stroke="none" d="M-12 6Q-5 1 7 8Q-2 14 -12 6"/>',
    '<ellipse rx="10" ry="12"/><path fill="#e88580" stroke="none" d="M-7 6Q-3 1 7 6Q1 14 -7 6"/>',
    '<path d="M-18 7C-23 -2 -3 -14 11 -8Q19 -5 16 4Q15 7 9 5Q-3 3 -12 8Q-16 10 -18 7Z"/><path fill="white" stroke-width="1.5" d="M-14 -2Q-2 -13 11 -8L13 -4Q1 -7 -12 2Z"/>'
  ];
  const brows = ['M-22 -35Q-11 -43 -3 -40M31 -41Q40 -44 47 -38',
    'M-23 -38Q-17 -34 -3 -43M29 -43Q39 -34 48 -34',
    'M-25 -33Q-18 -42 -7 -42M29 -43Q39 -46 47 -37'];
  // Coordinates run from the outer edges to the centre on either side.
  // Aim the wrists at the button while leaving room for the open hands.
  const cast = [
    [78,165,233,101,17,.95,0], [1020,174,882,91,20,.96,2],
    [188,220,329,128,9,1,3], [912,221,791,142,14,1,1],
    [316,253,414,190,-4,1.09,2], [786,263,678,190,5,1.11,0],
    [459,283,508,192,-14,1.14,1], [640,287,592,194,-9,1.1,3]
  ];
  function actor([x,y,wx,wy,tilt,size,expression], i) {
    const sign = i%2 ? -1 : 1;
    const dx = (wx-x)*sign/size-42, dy = (y-wy)/size+65;
    const angle = Math.atan2(dx,dy)*180/Math.PI;
    // Compensate for the head tilt and the pupil's initial -45 degree angle.
    const gaze = 45 - tilt + Math.atan2(74-y,Math.abs(550-x))*180/Math.PI;
    const length = Math.hypot(dx,dy);
    return `<g class="${i<2?'outer-fan':'inner-fan'}" transform="translate(${x} ${y}) scale(${sign*size} ${size})"
        style="--delay:${-i*.67}s;--pace:${1.5+(i*3%7)*.15}s;--blink:${3.2+i*.32}s">
      <g class="fan">
        <path fill="#ffdbb4" d="M-54 76Q-96 120 -91 270H-74Q-77 145 -37 94Z"/>
        <path fill="url(#shirt)" d="M-84 269L-53 96L-74 84Q-50 37 -17 39L31 37Q64 41 65 78L68 270Z"/>
        <path fill="#eab528" stroke="none" d="M-49 96L-39 79L-44 152L-61 151Z"/>
        <path fill="#e59d79" d="M-18 37L21 37L21 55Q11 75 -18 56Z"/>
        <g transform="translate(42 65) rotate(${angle})">
          <g class="reach">
            <path fill="#ffdbb4" d="M-10 -13Q-18 ${-length*.62} -7 ${-length}H7Q0 ${-length*.6} 10 -13Z"/>
            <g transform="translate(0 ${-length+1})"><use class="fingers" href="#morty-hand"/></g>
            <path fill="#fff265" d="M-24 7L-19 -37L18 -35L19 4Q17 15 10 19"/>
            <path stroke="none" fill="#fff265" d="M-23 6L17 -13L9 20L-18 18Z"/>
          </g>
        </g>
        <g transform="rotate(${tilt})">
          <g class="fan-head">
            <use href="#morty-face"/>
            <path fill="none" stroke-width="2.2" d="${brows[i%3]}"/>
            <g transform="translate(0 -10)">
              <path class="fan-lids" fill="none" d="M-25 1Q-8 9 13 0M22 -2Q40 6 55 -4"/>
              <g class="fan-eyes">
                <use href="#morty-eye" transform="translate(-6 0) rotate(${gaze})"/>
                <use href="#morty-eye" transform="translate(39 -2) scale(.91 .94) rotate(${gaze})"/>
            </g></g>
            <path fill="none" d="M18 10Q30 12 26 17Q23 21 17 20"/>
            <g transform="translate(16 35) rotate(${i%2?7:-9})" fill="#632e33">${mouths[expression]}</g>
          </g>
        </g>
      </g>
    </g>`;
  }
  const stars = [[134,76],[259,112],[362,46],[449,183],[560,126],[662,52],[753,65],[845,139],[987,58]]
    .map(([x,y],i)=>`<use class="twinkle" href="#morty-star" transform="translate(${x} ${y}) scale(${.55+i%3*.25})" style="--delay:${-i*.4}s"/>`).join('');
  stage.insertAdjacentHTML('afterbegin',`<div class="pack-art"><svg class="pack" aria-hidden="true" focusable="false" viewBox="0 0 1100 390"
    stroke="#18212a" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">
    <defs>${defs}</defs>${stars}${cast.map(actor).join('')}</svg></div>`);
  if('IntersectionObserver' in window) {
    new IntersectionObserver(entries=>stage.classList.toggle('live',entries.at(-1).isIntersecting)).observe(stage);
  } else stage.classList.add('live');
})();
