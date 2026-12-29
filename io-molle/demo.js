const pad = document.querySelector('.pad'), knob = pad.querySelector('button');
const form = document.querySelector('form'), output = pad.querySelector('output');
const english = document.documentElement.lang === 'en';
const actions = ['up','down','left','right'].map(id=>document.getElementById(id));
const idle = output.textContent;
let start, fired, clicked;
function reset() {
    start = null;
    fired = false;
    clicked = true;
    output.textContent = idle;
    actions.forEach(a=>a.classList.remove('on'));
    knob.style.translate = '0 0';
}
function configure() {
    reset();
    const natural = form.elements.mode.value === 'natural';
    const right = english ? 'Right Space' : '右侧桌面', left = english ? 'Left Space' : '左侧桌面';
    actions[2].textContent = natural ? right : left;
    actions[3].textContent = natural ? left : right;
    pad.style.setProperty('--size',form.elements.distance.value * 2 + 'px');
}
function show(index) {
    fired = true;
    actions[index].classList.add('on');
    output.textContent = (english ? 'Pointer locked · ' : '指针固定 · ') + actions[index].textContent;
}
form.addEventListener('change', configure);
knob.addEventListener('pointerdown', e=>{
    if(start || !e.isPrimary || e.button>1)return;
    e.preventDefault();
    reset();
    knob.setPointerCapture(e.pointerId);
    start = e;
});
knob.addEventListener('pointermove',e=>{
    if(!start || e.pointerId!==start.pointerId || fired)return;
    const x=e.clientX-start.clientX,y=e.clientY-start.clientY;
    const a=Math.abs(x),b=Math.abs(y),m=Math.max(a,b);
    if(m>6) clicked=false;
    const scale=Math.min(1,Number(form.elements.distance.value)/Math.max(1,m));
    knob.style.translate=x*scale+'px '+y*scale+'px';
    if(m>=Number(form.elements.distance.value) && m*4>=Math.min(a,b)*5)
        show(a>b ? (x<0?2:3) : (y<0?0:1));
});
knob.addEventListener('pointerup', e=>{
    if(!start || e.pointerId!==start.pointerId)return;
    if(!fired && clicked) show(1);
    start=null;
    knob.style.translate='0 0';
});
knob.addEventListener('pointercancel',reset);
knob.addEventListener('auxclick',e=>e.preventDefault());
knob.addEventListener('click',e=>{if(e.detail===0){reset();show(1)}});
knob.addEventListener('keydown',e=>{
    const index=['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].indexOf(e.key);
    if(index>=0){e.preventDefault();reset();show(index)}
});
configure();
