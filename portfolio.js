const $ = selector => document.querySelector(selector);
const $$ = selector => [...document.querySelectorAll(selector)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const mobile = matchMedia('(max-width: 800px)');

const menu = $('.menu');
function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  $('.links').classList.toggle('open', open);
}
menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menu.focus();
  }
});
document.addEventListener('focusin', event => {
  if (!event.target.closest('nav')) setMenu(false);
});

const machine = $('.computer');
const display = $('.pixels');
const patterns = {
  smile: [
    '               ',
    '               ',
    '               ',
    '               ',
    '               ',
    '               ',
    '               ',
    '#             #',
    '#             #',
    ' ##         ## ',
    '   #########   '
  ],
  heart: [
    '  ####   ####  ',
    ' ###### ###### ',
    '###############',
    '###############',
    '###############',
    ' ############# ',
    '  ###########  ',
    '   #########   ',
    '    #######    ',
    '     #####     ',
    '      ###      ',
    '       #       '
  ],
  code: [
    '           #       ',
    '          ##       ',
    '    #     #   #    ',
    '   ##     #   ##   ',
    '  ##     ##    ##  ',
    ' ##      #      ## ',
    '  ##    ##     ##  ',
    '   ##   #     ##   ',
    '    #   #     #    ',
    '       ##          ',
    '       #           '
  ]
};
const faces = Object.keys(patterns);
let faceIndex = 0;
function paintFace() {
  const name = faces[faceIndex];
  display.dataset.face = name;
  display.replaceChildren();
  function addDot(x,y,eye = false) {
    const node = document.createElement('i');
    node.className = eye ? 'pixel eye' : 'pixel';
    node.style.left = x + '%';
    node.style.top = y + '%';
    display.append(node);
  }
  if (name === 'smile') {
    addDot(16, 7, true);
    addDot(70, 7, true);
  }
  const pattern = patterns[name];
  const size = 100 / pattern[0].length;
  const dy = size * 15/13;
  const top = name === 'smile' ? 7 : (100 - pattern.length*dy)/2;
  pattern.forEach((row, y) => [...row].forEach((cell,x) => {
    if (cell === '#') addDot(x*size, top + y*dy);
  }));
}
paintFace();
let revert;
machine.addEventListener('click', () => {
  clearTimeout(revert);
  faceIndex = (faceIndex + 1) % faces.length;
  paintFace();
  if (faceIndex) revert = setTimeout(() => {faceIndex = 0;paintFace();}, 4200);
});
function blink() {
  if (!document.hidden && !reduced.matches && faceIndex === 0) {
    display.style.setProperty('--open', '.1');
    setTimeout(() => display.style.removeProperty('--open'), 145);
  }
  setTimeout(blink, 3300 + Math.random()*3000);
}
setTimeout(blink, 2750);
let frame;
function centreFace() {
  cancelAnimationFrame(frame);
  display.style.removeProperty('--x');
  display.style.removeProperty('--y');
}
document.addEventListener('pointermove', e => {
  if (reduced.matches || e.pointerType !== 'mouse' || scrollY > innerHeight) return;
  cancelAnimationFrame(frame);
  frame = requestAnimationFrame(() => {
    const box = $('.tube').getBoundingClientRect();
    const offset = (value, scale) => Math.tanh(value / scale) * 10 + '%';
    display.style.setProperty('--x', offset(e.clientX-box.left-box.width/2, box.width*1.6));
    display.style.setProperty('--y', offset(e.clientY-box.top-box.height/2, box.height*1.6));
  });
});
document.addEventListener('pointerleave', centreFace);
window.addEventListener('blur', centreFace);
reduced.addEventListener('change', centreFace);
$('.click-label').textContent = matchMedia('(pointer: coarse)').matches ? 'tap me!' : 'click me!';

const panels = $$('article');
const triggers = $$('article h3 button');
triggers.forEach((trigger,index) => {
  trigger.addEventListener('click', () => {
    const collapse = !panels[index].querySelector('.case').hidden;
    panels.forEach((panel,i) => {
      const open = i === index && !collapse;
      panel.classList.toggle('active',open);
      triggers[i].setAttribute('aria-expanded',String(open));
      panel.querySelector('.case').hidden = !open;
    });
    if (!collapse && mobile.matches) {
      trigger.scrollIntoView({block:'start', behavior:reduced.matches ? 'instant' : 'smooth'});
    } else if (!mobile.matches) {
      const work = $('.work').getBoundingClientRect();
      if (work.top < 0 || work.bottom > innerHeight) $('.work').scrollIntoView({block:'center'});
    }
  });
});
const scans = {
  green: ['ggrggbg','Unlocked'],
  red: ['rgrrbrr','Locked'],
  blue: ['bbgbbrb','Alarm triggered'],
  tie: ['grgrbgr','Tie · locked']
};
function sample(key) {
  const [colours, result] = scans[key];
  const readings = [...colours].map(colour => {
    const bar = document.createElement('i');
    bar.className = colour;
    return bar;
  });
  $('.samples').replaceChildren(...readings);
  $('#verdict').textContent = result;
  const names = {g:'green', r:'red', b:'blue'};
  $('#verdict').setAttribute('aria-label',[...colours].map(c=>names[c]).join(', ') + '. ' + result);
}
function draw(value) {
  const n = Number(value);
  const ace = n + 17 > 21 ? 1 : 11;
  $('#hand').textContent = 'Ace counts as '+ ace +'  ·  Hand total '+ (ace + 6 + n);
}
function choices(key, change) {
  const buttons = $$('[data-' + key + ']');
  function select(button) {
    buttons.forEach(other => other.setAttribute('aria-pressed', String(other === button)));
    change(button.dataset[key]);
  }
  buttons.forEach(button => button.addEventListener('click', () => select(button)));
  select(buttons.find(button => button.getAttribute('aria-pressed') === 'true'));
}
choices('scan', sample);
choices('card', draw);
function slider(selector, change) {
  const input = $(selector);
  const read = () => change(Number(input.value));
  input.addEventListener('input', read);
  read();
}
slider('#seconds', seconds => {
  const volume = seconds * 48/60;
  $('#timer').textContent = Math.floor(seconds/60)+'m '+(seconds%60)+'s';
  const format = n => Number(n.toFixed(1)) + ' mL';
  $('#volume').textContent = format(volume) + '  ·  ' + (volume>=250 ? 'Target reached' : format(250-volume) + ' short');
});
slider('#count', count => {
  let p = 1;
  for(let i=0; i<count; i++) p *= (20-i)/(25-i);
  $('#tile-count').textContent = count;
  const percent = p > 0 && p < .001 ? 'Under 0.1' : (100*p).toFixed(1);
  $('#odds').textContent = percent + '% chance of avoiding every mine';
});

const zone = new Intl.DateTimeFormat('en-CA',{hour:'numeric',minute:'2-digit',timeZone:'America/Toronto'});
function showTime() {
  const now = new Date();
  $('time').textContent = zone.format(now).toUpperCase().replaceAll('.','');
  $('time').dateTime = now.toISOString();
}
showTime();
setInterval(showTime,15000);

let copyReset;
$('.copy').addEventListener('click', async () => {
  const address = $('.email a');
  const status = $('.email [role="status"]');
  clearTimeout(copyReset);
  try {
    await navigator.clipboard.writeText(address.textContent);
    status.textContent = 'Email copied';
  } catch {
    const r = document.createRange();
    r.selectNodeContents(address);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(r);
    status.textContent = 'Address selected. Copy to clipboard.';
  }
  copyReset = setTimeout(() => {status.textContent = ''},2800);
});
