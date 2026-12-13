// Six vector portraits for the booking section.
// Keep the decorative layer separate from the real, keyboard-accessible link.
(() => {
  const stage = document.querySelector('.pack-stage');
  if (!stage) return;

  const defs = `
    <g id="cast-eye" stroke-width="1.85">
      <ellipse rx="21.4" ry="22.4" fill="#fffffc"/>
      </g>
    <path id="cast-pupil" fill="#1c1720" stroke="none" d="M-1 -3.2l1.5 .7 1.9 -.4 .3 1.6 1.4 1.2 -1.1 1.3 -.1 1.9 -2 -.4 -1.8 .7 -.6 -1.7 -1.6 -1.1 1.2 -1.6Z"/>
    <path id="cast-star" stroke="none" fill="#ecffa3" d="M0 -16Q2 -2 11 0Q2 2 0 16Q-2 2 -11 0Q-2 -2 0 -16"/>
    <g id="cast-hand">
      <path fill="#f8caad" d="M-6 2C-6 -6 -11 -10 -15 -15L-24 -23C-28 -27 -24 -31 -20 -29L-11 -23L-18 -42C-19 -47 -14 -48 -12 -44L-4 -28L-5 -51C-5 -56 1 -56 2 -51L3 -29L10 -48C12 -53 18 -51 16 -45L10 -26L21 -38C25 -41 29 -37 26 -33L15 -17Q13 -11 8 -6L7 2"/>
      <path stroke="none" fill="#ebb090" d="M-5 2L-6 -7L-12 -14Q-3 -8 6 -10L3 2Z"/>
      <path fill="none" stroke="#b17459" stroke-width="1.4" d="M-10 -21Q-4 -19 -4 -14"/>
    </g>
    <g id="cast-lashes" stroke-width="1.65" fill="none">
      <path d="M-17 -13l-4 -5M-10 -19l-2 -6M0 -21v-6M10 -19l2 -6M17 -13l4 -5"/>
    </g>`;

  // Eye spacing and expression are individual; all gazes meet above the group.
  function eye(x, y, size, dx, dy, lashes=false, height=size) {
    return `<g transform="translate(${x} ${y}) scale(${size} ${height})">
      <use href="#cast-eye"/>
      <use href="#cast-pupil" x="${dx}" y="${dy}"/>
      ${lashes ? '<use href="#cast-lashes"/>' : ''}
    </g>`;
  }

  const meeseeks = `
    <g data-cast="meeseeks" transform="translate(672 246) scale(.945)">
      <path fill="#69cce7" d="M-28 55L-26 83Q-51 93 -64 127L-82 228H-61L-36 150Q-9 193 -21 240H54L44 141L68 222 87 219Q85 119 50 91L24 75 24 48Z"/>
      <path fill="#47b5d8" stroke="none" d="M-25 79Q-6 97 23 81L23 61 -26 61Z"/>
      <path fill="none" d="M-36 150L-40 129M44 141L40 128"/>
      <g transform="rotate(8)">
        <path fill="#ef7024" d="M-15 -79C-18 -89 -28 -103 -23 -105Q-19 -107 -12 -94Q-17 -118 -11 -119Q-7 -120 -4 -97Q-1 -115 4 -115Q8 -114 5 -96Q14 -114 16 -106L12 -78Z"/>
        <path fill="#69cce7" d="M-74 -9C-74 -55 -48 -85 -6 -85C42 -86 76 -56 76 -10C77 31 50 71 24 82L-24 82C-52 68 -74 26 -74 -9Z"/>
        <path fill="#69cce7" stroke="none" d="M-26 77H25L24 83Q1 90 -26 83Z"/>
        <g fill="#16121a" stroke="none">
          <ellipse cx="9" cy="-19" rx="6.8" ry="7.1"/><ellipse cx="28" cy="-19" rx="6.8" ry="7.1"/>
          <circle fill="white" cx="11" cy="-21" r="2.5"/><circle fill="white" cx="30" cy="-21" r="2.5"/>
        </g>
        <path fill="none" stroke-width="2.1" d="M1 -37Q6 -43 14 -43M24 -44Q33 -44 38 -39M-26 3Q-41 13 -25 24M56 2Q69 11 58 22M4 54Q19 67 34 52"/>
        <path fill="#652f3b" d="M-23 13Q12 23 54 9Q48 42 17 42Q-8 43 -23 13Z"/>
        <path fill="#fffdf3" stroke-width="1.8" d="M-22 14Q13 23 53 10L50 17Q18 28 -16 21Z"/>
        <path fill="#ef9198" stroke-width="1.6" d="M-2 36Q10 26 18 31Q29 28 36 37Q18 46 -2 36Z"/>
      </g>
    </g>`;

  const rick = `
    <g data-cast="rick" transform="translate(138 174)">
      <path fill="#9adbd8" d="M-32 84L32 80 74 245H-74Z"/>
      <path fill="#d1c5be" d="M-27 56L-26 117Q-4 132 15 115L16 57Z"/>
      <path fill="#bab0ac" stroke="none" d="M-25 87L-25 98Q-5 107 14 102L14 86Z"/>
      <path fill="#fff" d="M-28 97L-82 120Q-109 137 -111 175L-118 242H-21ZM15 97L69 122 95 240H17Z"/>
      <path fill="#fdfdfd" d="M-28 97L-66 158 -44 170 -67 186 -20 232ZM15 96L55 161 33 170 55 187 17 230Z"/>
      <path fill="none" d="M-85 163L-90 228"/>
      <g transform="rotate(-6)">
        <path fill="#b0d7e9" d="M-34 91L-80 95 -75 68 -111 57 -85 27 -124 0 -89 -21 -109 -73 -67 -60 -68 -138 -28 -103 9 -162 31 -105 82 -142 77 -74 111 -87 92 -37 123 -19 87 8 105 45 67 48 74 87 41 80Z"/>
        <path fill="#d1c5be" d="M-57 17C-59 -47 -52 -103 4 -103C59 -103 70 -63 69 -13L68 19Q66 95 9 100Q-44 103 -54 48C-80 49 -82 18 -57 17Z"/>
        ${eye(-11,-22,1.22,9,-1)}
        ${eye(47,-22,1.20,8,-1)}
        <path fill="#d1c5be" d="M-37 -29Q-35 -52 -9 -50Q9 -49 15 -31L15 -25Q-11 -31 -37 -29ZM21 -25Q26 -53 51 -49Q71 -47 73 -30Z"/>
        <path fill="#b0d7e9" d="M-38 -50Q-42 -57 -31 -61Q-14 -64 10 -54Q23 -48 32 -54Q51 -64 67 -60Q75 -58 73 -52Q70 -49 64 -49Q56 -52 35 -42Q20 -35 7 -41Q-20 -54 -29 -48Q-36 -45 -38 -50Z"/>
        <path fill="none" stroke-width="2" d="M-25 11Q-8 21 9 11M38 11Q54 20 64 10M18 -3Q36 34 26 34Q18 36 11 13"/>
        <path fill="#6a3033" d="M-26 52Q1 58 48 44Q41 71 12 70Q-10 70 -26 52Z"/>
        <path fill="#ffffec" stroke-width="1.7" d="M-23 53Q3 58 46 45L42 52Q20 61 -16 58Z"/>
        <path fill="none" stroke-width="1.3" d="M-7 54V59M10 54L11 59M28 50L29 55"/>
        <path fill="#e67c76" stroke="none" d="M-2 66Q14 59 29 66Q13 72 -2 66"/>
        <path fill="#9acf72" stroke="#698a52" stroke-width="1.5" d="M-20 56Q-14 54 -11 60L-10 70Q-9 82 -14 82Q-20 81 -18 66L-22 62Q-26 57 -20 56Z"/>
        <path fill="none" stroke-width="2" d="M-30 47Q-38 55 -27 60M51 40Q60 46 52 54"/>
      </g>
    </g>`;

  const jerry = `
    <g data-cast="jerry" transform="translate(985 166) scale(-1 1)">
      <path fill="#f3bf9e" d="M56 133Q67 54 83 -61L101 -59Q88 69 93 162Z"/>
      <use href="#cast-hand" transform="translate(93 -61) rotate(17) scale(1.02)"/>
      <path fill="#f3bf9e" stroke="none" d="M86 -58L90 -68 100 -64 99 -56Z"/>
      <path fill="#60732f" d="M-39 90L-86 106Q-123 120 -126 171L-133 247H105L105 157 105 70 66 58Q49 87 26 96Z"/>
      <path fill="#885936" stroke-width="1.8" d="M-90 162H90L91 180H-92Z"/>
      <path fill="#e1c29c" stroke-width="1.8" d="M-92 179H91L92 197H-94Z"/>
      <path fill="none" d="M-86 137L-97 231M82 106L92 202"/>
      <path fill="#f6c3a5" d="M-35 47L-37 99 -5 134 30 97 25 49Z"/>
      <path fill="#60732f" d="M-37 84L-48 128 -22 117 -5 134ZM27 83L40 125 21 117 -5 134Z"/>
      <g transform="rotate(-7)">
        <path fill="#62403c" d="M-69 27Q-88 -4 -80 -49Q-85 -75 -62 -90Q-52 -108 -27 -111Q-10 -126 6 -119Q20 -116 39 -111C70 -108 75 -92 61 -75Q59 -47 61 -30L44 46Z"/>
        <path fill="#f6c3a5" d="M-56 12Q-59 -70 -22 -84Q3 -98 35 -86Q66 -77 69 -30L68 16Q67 96 4 97Q-51 96 -56 45Q-79 47 -78 28Q-78 13 -56 12Z"/>
        ${eye(-10,-23,1.08,6,-6)}
        ${eye(53,-23,1.05,6,-6)}
        <path fill="none" stroke-width="2.1" d="M-32 -54Q-12 -67 3 -61M40 -61Q53 -65 64 -61M25 -9L41 20 18 21M-10 48Q15 63 48 46M-15 42Q-23 50 -15 59M51 40Q58 47 53 55"/>
      </g>
    </g>`;

  const summer = `
    <g data-cast="summer" transform="translate(320 221)">
      <path fill="#f39a45" d="M-42 -76Q-90 -112 -104 -51Q-108 -18 -94 12Q-79 59 -98 81Q-57 71 -52 39Q-45 21 -49 -4L-42 -76Z"/>
      <path fill="#f8ccad" d="M-25 64L-27 90 -64 106Q-103 119 -95 188H100Q96 117 64 105L22 89 22 58Z"/>
      <path fill="#cf62ad" d="M-65 105L-49 99Q-42 150 -8 146Q30 146 40 95L56 101Q49 124 72 146L78 189H-82L-79 143Q-56 122 -65 105Z"/>
      <g transform="rotate(-5)">
        <path fill="#f19a44" d="M-60 28C-90 4 -89 -64 -58 -86C-24 -111 57 -102 60 -49L59 7 -33 42Z"/>
        <path fill="#facdb1" d="M-54 9Q-57 -50 -15 -63Q44 -81 62 -44L62 8Q62 89 13 89Q-40 92 -52 42C-76 45 -78 10 -54 9Z"/>
        ${eye(-9,-12,1.02,6,-7,false,.97)}
        ${eye(49,-13,1.01,6,-7,false,.96)}
        <path fill="none" stroke-width="2.15" d="M-32 -43Q-16 -57 5 -51M39 -45Q49 -48 60 -45M20 -2L34 24 11 25M-12 52Q10 52 33 46"/>
      </g>
    </g>`;

  const beth = `
    <g data-cast="beth" transform="translate(817 212) scale(-1 1)">
      <path fill="#ffd47e" d="M-69 -40L-73 89 71 97 60 -27Z"/>
      <path fill="#ffe0d9" d="M-72 137L-91 146 -98 205H86L95 134 19 93 16 42 -35 57 -37 99Z"/>
      <path fill="#ee494f" d="M-41 88L-78 107Q-103 114 -103 156L-78 157 -79 202H80L79 154 104 152Q99 113 69 106L28 91 -4 165Z"/>
      <path fill="none" d="M-37 89L-54 124 -21 127M24 89L46 121 13 128"/>
      <g transform="rotate(-6)">
        <path fill="#ffd47e" d="M-85 0Q-84 -62 -57 -80Q-15 -114 50 -95Q76 -91 67 -76Q86 -66 83 -18Q90 39 96 81Q97 117 67 114Q37 114 28 99L-31 99Q-53 116 -87 100Z"/>
        <path fill="#ffdfd8" d="M-48 13C-51 -19 -44 -68 -5 -72Q44 -77 59 -69Q75 -52 66 8Q59 55 23 78Q-10 97 -37 63Q-45 49 -48 13Z"/>
        <path fill="#ffd47e" stroke="none" d="M64 -85Q-26 -97 -52 -72Q-82 -48 -84 -6Q-86 32 -105 58Q-117 83 -102 106Q-92 135 -51 121Q-15 109 -34 55Q-49 23 -45 -19Q-39 -84 30 -71Q57 -66 65 -77Z"/>
        <path fill="none" d="M67 -78Q65 -64 30 -71Q-39 -84 -45 -19Q-49 23 -34 55Q-15 109 -51 121Q-92 135 -102 106Q-117 83 -105 58Q-86 21 -85 -4"/>
        ${eye(-8,-11,.93,6,-7,true,.77)}
        ${eye(47,-12,.90,6,-7,true,.76)}
        <path fill="none" stroke-width="2" d="M-29 -40Q-11 -49 5 -43M36 -42Q48 -47 60 -43M20 -1L31 24 10 25"/>
        <path fill="#c4536e" stroke="#67363e" stroke-width="1.9" d="M-9 45Q-2 37 10 40Q26 38 38 44Q26 57 13 56Q2 54 -9 45Z"/>
        <path fill="none" stroke="#582733" stroke-width="1.9" d="M-9 45Q8 49 37 44"/>
      </g>
    </g>`;

  const morty = `
    <g data-cast="morty" transform="translate(493 246)">
      <path fill="#f1c099" d="M-32 58L-34 74Q-5 102 27 72L25 49Z"/>
      <path fill="#fff164" d="M-28 68Q-2 90 23 68Q52 72 81 53L96 77 82 109 78 166H-72L-75 114 -97 76 -81 50Q-55 71 -28 68Z"/>
      <g transform="rotate(5)">
        <path fill="#784326" d="M-72 26Q-98 -36 -52 -73Q-1 -108 53 -66Q87 -41 79 13L67 31Z"/>
        <path fill="#fad0af" d="M-63 12C-62 -29 -35 -63 5 -63Q69 -64 75 -6Q84 65 14 74Q-45 76 -59 44Q-81 46 -81 28Q-80 13 -63 12Z"/>
        ${eye(-16,-11,1.27,0,-10)}
        ${eye(47,-12,1.24,-3,-10)}
        <path fill="none" stroke-width="2.4" d="M-46 -43Q-29 -40 -16 -53M25 -51Q40 -39 58 -44M10 10Q23 19 18 23Q12 28 5 21"/>
        <path fill="#612c34" d="M-11 38Q7 42 32 35Q40 35 33 43Q29 52 13 55Q-9 55 -14 42Q-16 38 -11 38Z"/>
        <path fill="#fffdf3" stroke-width="1.6" d="M-12 39Q6 42 33 36L31 41Q14 46 -9 44Z"/>
        <path fill="#ef8585" stroke="none" d="M-3 49Q8 44 24 51Q9 57 -3 49Z"/>
      </g>
    </g>`;

  function sleeves(side) {
    return `<g transform="translate(493 26) scale(${side*.866} .912)">
      <path fill="#fad0af" d="M-98 185Q-99 275 -66 334L-95 346Q-121 275 -113 184Z"/>
      <use href="#cast-hand" transform="translate(-105 186) rotate(14) scale(.96)"/>
      <path fill="#fad0af" stroke="none" d="M-111 188L-109 179 -99 180 -100 191Z"/>
      <path fill="#fff164" d="M-50 331L-69 292 -112 307 -97 366 -67 380Z"/>
    </g>`;
  }

  const stars = [[43,39],[255,76],[353,68],[409,133],[560,131],[733,133],[776,67],[944,30],[1069,82]]
    .map(([x,y],i)=>`<use class="twinkle" href="#cast-star" transform="translate(${x} ${y}) scale(${.55+i%3*.25})" style="--delay:${-i*.4}s"/>`).join('');

  stage.insertAdjacentHTML('afterbegin',`<div class="pack-art" aria-hidden="true">
    <svg class="pack" focusable="false" viewBox="0 0 1100 390"
      stroke="#242026" stroke-width="2.35" stroke-linecap="round" stroke-linejoin="round">
      <defs>${defs}</defs>${stars}
      ${rick}${jerry}${summer}${beth}${meeseeks}${sleeves(1)}${sleeves(-1)}${morty}
    </svg>
  </div>`);

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries=>stage.classList.toggle('live',entries.at(-1).isIntersecting)).observe(stage);
  } else stage.classList.add('live');
})();
