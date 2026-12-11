let navMode='lab',navChapter=0,navPage=0,navQuery='',clipEpoch=0;
const perPage=18;
const blocked=new Set(['1.8','1.12']);
function groupHome(mode){playing=false;cancelAnimationFrame(raf);clipEpoch++;navMode=mode;navChapter=0;tab=mode;M=mode==='theorylab'?T:exercises;let theory=mode==='theorylab'||mode==='theory';$('main').innerHTML=`<section class="hero"><small>INTEGRAL LAB / V11.7</small><h1>${mode==='answers'?'Tra cứu đề và lời giải':mode==='theory'?'Giáo trình':'Phòng mô hình'}</h1><p>Chọn ${theory?'nhóm chuyên đề':'bài'} để mở danh mục riêng.</p></section><div class="cards">${(theory?['Diện tích và tích phân','Tọa độ cực','Thể tích và ứng dụng','Phụ lục tọa độ cực']:chapters).map((v,i)=>`<button onclick="groupList(${i+1})"><span class="tileicon">${icons[i]}</span><strong>${theory?'Nhóm':'Bài'} ${i+1}</strong><span>${v}</span><small>${(theory?[10,4,12,2]:[34,88,29,26,60])[i]} mục</small></button>`).join('')}</div>`;}
function groupItems(){let theory=navMode==='theory'||navMode==='theorylab';return (theory?T:exercises).filter((m,i)=>theory?(navChapter===1?i<10:navChapter===2?i>=10&&i<14:navChapter===3?i>=14&&i<26:i>=26):m[0].startsWith(navChapter+'.'));}
function groupList(n){playing=false;cancelAnimationFrame(raf);clipEpoch++;navChapter=n;navPage=0;navQuery='';tab=navMode;$('main').innerHTML=`<div class="crumb"><button onclick="groupHome(navMode)">← Danh mục</button><strong>${navMode.startsWith('theory')?'Nhóm':'Bài'} ${n}</strong></div><section><h2>Chọn câu hoặc chuyên đề</h2><input class="searchbox" id="groupSearch" placeholder="Tìm mã hoặc tên trong mục này"><div id="groupGrid" class="questiongrid"></div><div id="pagination" class="crumb"></div></section>`;$('groupSearch').oninput=e=>{navQuery=e.target.value;navPage=0;paintGroup()};paintGroup();}
function paintGroup(){let q=navQuery.toLowerCase().trim(),items=groupItems().filter(m=>(m[0]+' '+m[1]).toLowerCase().includes(q)),pages=Math.max(1,Math.ceil(items.length/perPage));navPage=Math.min(navPage,pages-1);$('groupGrid').innerHTML=items.slice(navPage*perPage,(navPage+1)*perPage).map(m=>`<button onclick="groupDetail('${m[0]}')"><strong>${m[0]}</strong><span>${esc(m[1])}</span><small>${m[10]?'3D':m[12]==='polar'?'Tọa độ cực':'2D'}</small></button>`).join('')||'<p>Không tìm thấy.</p>';$('pagination').innerHTML=`<button ${navPage===0?'disabled':''} onclick="navPage--;paintGroup()">← Trước</button><span>Trang ${navPage+1}/${pages} · ${items.length} mục</span><button ${navPage+1>=pages?'disabled':''} onclick="navPage++;paintGroup()">Sau →</button>`;}
function backList(){let p=navPage,q=navQuery;groupList(navChapter);navPage=p;navQuery=q;$('groupSearch').value=q;paintGroup();}
function groupDetail(id){playing=false;cancelAnimationFrame(raf);let epoch=++clipEpoch;let theory=id.startsWith('T.');M=theory?T:exercises;tab=theory?'theorylab':'lab';let i=M.findIndex(m=>m[0]===id);if(i<0)return;let items=groupItems(),pos=items.findIndex(m=>m[0]===id);$('main').innerHTML=`<div class="crumb"><button onclick="backList()">← Danh sách</button><strong>${id} · ${esc(M[i][1])}</strong><span class="spacer"></span>${pos>0?`<button onclick="groupDetail('${items[pos-1][0]}')">← Câu trước</button>`:''}${pos+1<items.length?`<button onclick="groupDetail('${items[pos+1][0]}')">Câu sau →</button>`:''}</div>${navMode==='answers'?'<article id="questionBlock"><h2>Đề bài</h2><div id="questionClips"></div></article>':''}<article id="detail"></article>${navMode==='answers'?'<article id="solutionBlock"><h2>Lời giải chi tiết</h2><div id="solutionClips"></div></article>':''}${navMode==='theory'?'<article id="lessonDetail"></article>':''}`;select(i);$('detail').querySelectorAll('a[href*=".pdf"]').forEach(a=>a.remove());if(navMode==='answers'){if(blocked.has(id)){$('questionClips').textContent='Mục này sử dụng mô hình toán học thay thế.';$('solutionClips').textContent='Xem công thức và hướng giải toán học ở mô hình trên.'}else{renderClip(id,epoch,'question');renderClip(id,epoch,'solution');}}if(navMode==='theory'){lessonView(i);$('lessonDetail').querySelectorAll('button,a').forEach(a=>a.remove())}window.scrollTo(0,0);}
const pdfCache={};
let pdfLibrary;
async function getSourcePDF(kind){
 if(!pdfLibrary)pdfLibrary=import('https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.min.mjs').then(lib=>{lib.GlobalWorkerOptions.workerSrc='https://cdn.jsdelivr.net/npm/pdfjs-dist@4.10.38/build/pdf.worker.min.mjs';return lib}).catch(e=>{pdfLibrary=null;throw e});
 if(!pdfCache[kind])pdfCache[kind]=pdfLibrary.then(lib=>lib.getDocument({url:kind==='question'?'assets/ebook.pdf':'assets/solutions.pdf'}).promise).catch(e=>{delete pdfCache[kind];throw e});
 return pdfCache[kind];
}
async function renderClip(id,epoch,kind,expanded=false){
 const target=$(kind==='question'?'questionClips':'solutionClips');
 if(!target)return;
 const request=Symbol();target.clipRequest=request;
 const active=()=>epoch===clipEpoch&&target.isConnected&&target.clipRequest===request;
 target.textContent='Đang dựng nội dung…';
 try{const pdf=await getSourcePDF(kind);if(!active())return;target.replaceChildren();
 const toolbar=document.createElement('div');toolbar.className='cliptools';
 const toggle=document.createElement('button');toggle.type='button';toggle.textContent=expanded?'Thu gọn vùng xem':'Mở rộng vùng xem';toggle.onclick=()=>renderClip(id,epoch,kind,!expanded);toolbar.append(toggle);
 const hint=document.createElement('small');hint.textContent='Nếu thiếu dữ kiện hoặc hình, mở rộng vùng xem hoặc xem trang nguồn.';toolbar.append(hint);target.append(toolbar);
 const regions=clips[kind][id];if(!regions?.length)throw Error('Missing region');
 for(const [p,x,y,x2,y2] of regions){const page=await pdf.getPage(p);if(!active())return;
 const base=page.getViewport({scale:1}),scale=2,viewport=page.getViewport({scale});
 const left=0,right=base.width,top=Math.max(0,y-(expanded?55:5)),bottom=Math.min(base.height,y2+(expanded?90:5));
 const frame=document.createElement('div');frame.className='clipframe';
 const canvas=document.createElement('canvas');canvas.className='sourceclip';canvas.width=Math.ceil((right-left)*scale);canvas.height=Math.ceil((bottom-top)*scale);canvas.style.aspectRatio=canvas.width+' / '+canvas.height;canvas.setAttribute('role','img');canvas.setAttribute('aria-label',`${kind==='question'?'Đề':'Lời giải'} ${id}, trang ${p}`);
 const link=document.createElement('a');link.className='clipreference';link.href=(kind==='question'?'assets/ebook.pdf':'assets/solutions.pdf')+'#page='+p;link.target='_blank';link.rel='noopener';link.textContent='Xem trang nguồn '+p;
 const scroll=document.createElement('div');scroll.className='clipscroll';scroll.append(canvas);const zoom=document.createElement('button');zoom.type='button';zoom.textContent='Phóng to';zoom.onclick=()=>{const on=scroll.classList.toggle('clipzoom');zoom.textContent=on?'Vừa chiều ngang':'Phóng to';};frame.append(zoom,scroll,link);target.append(frame);await page.render({canvasContext:canvas.getContext('2d'),viewport,transform:[1,0,0,1,-left*scale,-top*scale]}).promise;if(!active())return;}
 }catch(e){if(active()){target.textContent='Không tải được nội dung. Hãy mở qua GitHub Pages hoặc máy chủ HTTP có Internet.';const retry=document.createElement('button');retry.textContent='Thử lại';retry.onclick=()=>renderClip(id,epoch,kind,expanded);target.append(retry);}}
}
// Replace legacy single-scroll views, keep original renderer and home.
const oldShow=show;show=function(t){if(['lab','answers','theory','theorylab'].includes(t))groupHome(t);else{clipEpoch++;oldShow(t)}};
openChapter=function(n){groupHome('lab');groupList(n)};
openModel=function(id){groupHome(id.startsWith('T.')?'theorylab':'lab');let i=+id.split('.')[1];groupList(id.startsWith('T.')?(i<=10?1:i<=14?2:i<=26?3:4):+id.split('.')[0]);groupDetail(id)};
