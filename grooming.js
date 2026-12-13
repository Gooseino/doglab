(() => {
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
/* Grooming examples: the two exposures from the same existing album plate.
 * The input is a native horizontal range: mouse, touch and keyboard use the same value.
 * The enlarged view moves the same control and keeps its position; no competing state. */
const range=document.querySelector('#pair-range');
const frame=document.querySelector('#compare-frame');
const beforeImage=document.querySelector('#pair-before'),afterImage=document.querySelector('#pair-after');
const count=document.querySelector('.case-count'),holder=document.querySelector('#pair-holder');
const zoom=document.querySelector('.pair-zoom'),big=document.querySelector('#pair-viewer');
// Each side has a clean rectangular crop of the original 750 × 821 photo board.
// Source pixels: [x, y, width, height, scale reference, horizontal pan].
// Set zoom separately from the visible crop and keep faces clear of the divider.
const pairs=[
 [12, [61,165,219,425,340,0.34], [431,165,221,435,348,0.59]],
 [ 1, [64,158,198,423,338,0.39], [430,161,222,445,356,0.62]],
 [ 2, [65,267,198,330,264,0.74], [428,170,222,408,326,0.38]],
 [ 3, [64,149,199,428,342,0.42], [428,140,211,455,364,0.58]],
 [ 4, [65,147,198,418,334,0.59], [427,182,221,414,331,0.43]],
 [ 5, [65,151,202,415,332,0.31], [426,139,220,443,354,0.46]],
 [ 6, [70,153,200,450,360,0.5], [421,147,232,440,352,0.65]],
 [ 8, [72,177,197,418,334,0.59], [447,195,208,362,289,0.27]],
 [10, [55,147,227,419,335,0.34], [430,164,218,428,342,0.4]],
 [11, [152,154,181,200,256,0.69], [384,135,206,200,256,0.46]],
 [13, [62,159,221,433,346,0.62], [415,137,231,469,375,0.43]],
 [14, [64,154,222,440,364,0.61], [421,142,237,417,333,0.31]]
];
let pair=0;
function split(){
 const n=Number(range.value);
 frame.style.setProperty('--split',n+'%');
 frame.querySelector('.tag-before').hidden=n<25;
 frame.querySelector('.tag-after').hidden=n>65;
 range.setAttribute('aria-valuetext','До '+n+'%, после '+(100-n)+'%');
}
function crop(image,src,[x,y,w,h,windowWidth,pan]){
 image.style.setProperty('--photo-x',x);
 image.style.setProperty('--photo-y',y);
 image.style.setProperty('--photo-w',w);
 image.style.setProperty('--photo-h',h);
 image.style.setProperty('--window',windowWidth);
 image.style.setProperty('--pan',pan);
 image.src=src;
}
function showPair(){
 const [asset,before,after]=pairs[pair];
 const src='photos/work'+asset+'.webp';
 crop(beforeImage,src,before);
 crop(afterImage,src,after);
 beforeImage.alt='До груминга, работа '+(pair+1);
 afterImage.alt='После груминга, работа '+(pair+1);
 count.textContent='Работа '+(pair+1)+' из '+pairs.length;
}
function newPair(delta){
 pair=(pair+delta+pairs.length)%pairs.length;
 showPair();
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
showPair();split();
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
