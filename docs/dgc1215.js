'use strict';
// The main view is regenerated at the mobile breakpoint. Mount one entry per view.
(()=>{
 const row=document.getElementById('dgc-row'),detail=document.getElementById('dgc-detail');
 function mount(){
   const board=document.querySelector('.board');
   if(!board||board.querySelector('[data-specialized]'))return;
   const legacy=board.querySelector('.model.alg');
   if(legacy)legacy.querySelector('.title').textContent=T('历史专门算法','Earlier specialized algorithm');
   const card=row.content.firstElementChild.cloneNode(true);
   card.querySelector('.score').insertAdjacentHTML('beforeend',icon('right'));
   card.addEventListener('click',event=>{
     if(event.button!==0||event.ctrlKey||event.shiftKey||event.metaKey||event.altKey)return;
     event.preventDefault();
     lastTrigger=card;
     const copy=detail.content.cloneNode(true);
     copy.querySelector('.sheethead').insertAdjacentHTML('beforeend',closeBtn());
     const box=document.createElement('div');
     box.append(copy);
     showSheet(box.innerHTML);
   });
   board.insertBefore(card,legacy);
 }
 mount();
 matchMedia('(max-width: 610px)').addEventListener('change',mount);
})();
