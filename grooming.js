(() => {
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
/* Fourteen examples, always the two exposures from the same existing album plate.
 * The input is a native horizontal range: mouse, touch and keyboard use the same value.
 * The enlarged view moves the same control and keeps its position; no competing state. */
const range=document.querySelector('#pair-range');
const frame=document.querySelector('#compare-frame');
const beforeImage=document.querySelector('#pair-before'),afterImage=document.querySelector('#pair-after');
const count=document.querySelector('.case-count'),holder=document.querySelector('#pair-holder');
const zoom=document.querySelector('.pair-zoom'),big=document.querySelector('#pair-viewer');
// Crop in the original plate's pixels: [left, top, width, optional pan]. Height follows
// the same 4:5 window in the page and the dialog. For different poses, pan each
// portrait within its half instead of stitching unrelated faces down the middle.
const pairs=[
 [12, [-35,159,340],   [353,165,348]], // Allow a soft left margin on the narrow print.
 [ 1, [ -7,147,338,.49], [324,156,356,.61]],
 [ 2, [ 64,272,264,.54], [387,148,326,.42]],
 [ 3, [-32,143,342],     [312,127,364]],
 [ 4, [ 20,142,334,.51], [378,178,331,.46]],
 [ 5, [ 17,134,332,.25], [354,125,354,.46]],
 [ 6, [-12,150,360],     [290,117,352]],
 [ 7, [  7,128,368,.50], [333,109,380,.60]],
 [ 8, [ 11,180,334,.72], [409,193,289,.09]],
 [ 9, [180,195,192,.50], [464,145,244,.28]],
 [10, [ 12,145,335,.32], [350,167,342,.42]],
 [11, [ 31,163,314,.95], [365,150,332,.82]],
 [13, [ 28,160,346,.56], [352,128,375,.12]],
 [14, [ 14,120,364,.71], [364,114,333,.10]]
];
// The three album layouts have different arrows and tilted borders. Open only
// the photo areas in native 750 × 821 coordinates. The feather is on the outer
// edge of the opening; the original photograph is untouched.
function matte(d){
 const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 750 821"><filter id="e"><feGaussianBlur stdDeviation="6.0"/></filter><path fill="white" filter="url(#e)" d="'+d+'"/></svg>';
 return 'url("data:image/svg+xml,'+encodeURIComponent(svg)+'")';
}
const mount=[
 ['M20 220Q14 169 79 151L277 123Q344 111 345 173L329 347C244 417 260 453 263 594H78Z',
  'M383 156Q395 98 437 111L652 149Q706 157 694 216L684 244Q666 264 668 325L646 596H405L437 432C449 380 354 388 374 259Z'],
 ['M23 221Q18 164 79 154L285 125Q346 116 345 173L325 307C278 358 266 390 271 594H77Z',
  'M386 151Q397 100 435 112L662 153Q708 163 694 218L684 242Q673 267 676 326L646 592H408L440 374Q415 339 373 307Z'],
 ['M25 218Q20 161 80 153L290 125Q351 119 351 175L327 300Q262 358 277 586H73Z',
  'M388 163Q399 115 452 121L661 153Q707 163 696 220L684 241Q674 269 677 329L644 592H434L432 378Q425 330 373 312Z'],
 // The paired poodle shares this album plate with a second dog.
 ['M196 184H329L330 374Q263 407 196 409Z',
  'M508 151H671V448H510Z']
].map(layout=>layout.map(matte));
let pair=0;
function split(){
 const n=Number(range.value);
 frame.style.setProperty('--split',n+'%');
 frame.querySelector('.tag-before').hidden=n<25;
 frame.querySelector('.tag-after').hidden=n>65;
 range.setAttribute('aria-valuetext','До '+n+'%, после '+(100-n)+'%');
}
function crop(image,src,[x,y,width,pan=0]){
 image.style.setProperty('--crop-x',x);
 image.style.setProperty('--crop-y',y);
 image.style.setProperty('--crop-w',width);
 image.style.setProperty('--pan',pan);
 image.src=src;
}
function newPair(delta){
 pair=(pair+delta+pairs.length)%pairs.length;
 const [asset,before,after]=pairs[pair];
 const src='photos/work'+asset+'.webp';
 frame.toggleAttribute('data-portrait',asset===12);
 frame.style.setProperty('--plate','url("'+src+'")');
 const masks=asset===12?null:mount[asset===9?3:asset<=8?0:asset<=11?1:2];
 beforeImage.style.setProperty('--matte',masks?.[0]||'');
 afterImage.style.setProperty('--matte',masks?.[1]||'');
 crop(beforeImage,src,before);
 crop(afterImage,src,after);
 beforeImage.alt='До груминга, работа '+(pair+1);
 afterImage.alt='После груминга, работа '+(pair+1);
 count.textContent='Работа '+(pair+1)+' из '+pairs.length;
 range.value='50';split();
 if(!reduced.matches) frame.animate?.([{opacity:.4},{opacity:1}],{duration:280});
}
document.querySelectorAll('[data-pair-step]').forEach(button=>button.addEventListener('click',()=>newPair(Number(button.dataset.pairStep))));
range.addEventListener('input',split);
// Clicking anywhere in the photo sets the split. Keep dragging past either edge.
// Touch and keyboard retain the native range control, including vertical scrolling.
let dragging=null;
function dragTo(event){
  const rect=range.getBoundingClientRect();
  if(!rect.width)return;
  range.value=String(Math.round(100*Math.max(0,Math.min(1,(event.clientX-rect.left)/rect.width))));
  split();
}
range.addEventListener('pointerdown',event=>{
  if(event.pointerType==='touch'||event.button!==0||!event.isPrimary)return;
  event.preventDefault();
  range.focus({preventScroll:true});
  dragging=event.pointerId;
  range.setPointerCapture(dragging);
  dragTo(event);
});
range.addEventListener('pointermove',event=>{
  if(event.pointerId===dragging)dragTo(event);
});
range.addEventListener('pointerup',event=>{
  if(event.pointerId===dragging){dragTo(event);dragging=null;}
});
range.addEventListener('lostpointercapture',()=>{dragging=null;});
split();
if(big&&typeof big.showModal==='function'){
 zoom.hidden=false;
 const enlarged=big.querySelector('.pair-enlarged');
 const original=big.querySelector('.pair-original'),plate=big.querySelector('.pair-plate');
 function showOriginal(visible){
  frame.hidden=visible;
  plate.hidden=!visible;
  original.textContent=visible?'К сравнению':'Оригинал';
 }
 original.addEventListener('click',()=>showOriginal(plate.hidden));
 zoom.addEventListener('click',()=>{
  plate.src=beforeImage.src;
  plate.alt='До и после груминга, работа '+(pair+1)+' целиком';
  enlarged.append(frame);
  big.showModal();document.body.classList.add('viewer-open');
 });
 big.querySelector('.pair-close').addEventListener('click',()=>big.close());
 big.addEventListener('click',event=>{
  if(event.target!==big)return;
  const b=big.getBoundingClientRect();
  if(event.clientX<b.left||event.clientX>b.right||event.clientY<b.top||event.clientY>b.bottom)big.close();
 });
 big.addEventListener('close',()=>{
  showOriginal(false);
  holder.append(frame);
  document.body.classList.remove('viewer-open');
  zoom.focus({preventScroll:true});
 });
}
})();
