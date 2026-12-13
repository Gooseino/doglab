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
 [12, [40,171,190],    [426,164,222,.09]],
 [ 1, [50,156,217,.40],[429,146,207,.91]],
 [ 2, [76,367,190,.96],[428,196,233,.34]],
 [ 3, [49,153,181],    [396,132,200]],
 [ 4, [75,151,192,.76],[432,187,236,.45]],
 [ 5, [62,147,205,.15],[427,139,217,.52]],
 [ 6, [52,151,229],    [385,158,180]],
 [ 7, [52,174,217,.6], [390,128,201,.49]],
 [ 8, [47,232,220,.99],[466,233,204,.04]],
 [ 9, [205,232,125,1], [508,194,168,.02]],
 [10, [51,155,218,.36],[430,181,231,.42]],
 [11, [217,196,126],   [406,165,146]],
 [13, [85,173,198,.28],[532,266,92]],
 [14, [118,211,169],   [515,147,145]]
];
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
