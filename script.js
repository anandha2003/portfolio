(function(){
  const host=document.getElementById('model3d');
  if(!host||typeof THREE==='undefined')return;

  const scene=new THREE.Scene();
  const camera=new THREE.PerspectiveCamera(38,1,0.1,100);
  camera.position.set(0,1.1,8.2);

  const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true});
  renderer.setPixelRatio(Math.min(window.devicePixelRatio,2));
  host.appendChild(renderer.domElement);

  scene.add(new THREE.AmbientLight(0xf4f1e8,0.8));
  const key=new THREE.PointLight(0xd8ff54,3.2,25);key.position.set(4,5,5);scene.add(key);
  const rim=new THREE.PointLight(0xff875c,2.2,25);rim.position.set(-4,-1,4);scene.add(rim);

  const group=new THREE.Group();scene.add(group);
  const darkMat=new THREE.MeshStandardMaterial({color:0x17191f,metalness:.45,roughness:.28});
  const limeMat=new THREE.MeshStandardMaterial({color:0xd8ff54,emissive:0x4a551c,emissiveIntensity:.15,metalness:.35,roughness:.25});
  const coralMat=new THREE.MeshStandardMaterial({color:0xff875c,emissive:0x5a2112,emissiveIntensity:.12,metalness:.35,roughness:.25});
  const blueMat=new THREE.MeshStandardMaterial({color:0x5866ff,emissive:0x171a55,emissiveIntensity:.18,metalness:.35,roughness:.25});

  const base=new THREE.Mesh(new THREE.CylinderGeometry(3.25,.25,20/19,32),darkMat);
  base.scale.y=.06;base.position.y=-1.75;group.add(base);

  const platform=new THREE.Mesh(new THREE.BoxGeometry(5.4,.14,3.8),darkMat);
  platform.position.y=-1.58;group.add(platform);

  const frontPanel=new THREE.Mesh(new THREE.BoxGeometry(3.7,2.45,.12),darkMat);
  frontPanel.position.set(-.55,.05,.15);group.add(frontPanel);

  const cv=document.createElement('canvas');cv.width=620;cv.height=420;
  const g=cv.getContext('2d');
  const texture=new THREE.CanvasTexture(cv);
  const panelScreen=new THREE.Mesh(new THREE.PlaneGeometry(3.42,2.17),new THREE.MeshBasicMaterial({map:texture}));
  panelScreen.position.set(-.55,.05,.225);group.add(panelScreen);

  let t=0;
  function paint(){
    g.fillStyle='#0d0f13';g.fillRect(0,0,620,420);
    g.fillStyle='#181b21';g.fillRect(0,0,620,44);
    ['#ff875c','#d8ff54','#5866ff'].forEach((c,i)=>{g.fillStyle=c;g.beginPath();g.arc(24+i*22,22,6,0,Math.PI*2);g.fill();});
    g.font='22px monospace';
    const lines=[
      ['#d8ff54','01  CUSTOMER MODULE'],
      ['#8b93ff','02  TRANSACTION API'],
      ['#f7f1e8','03  INVENTORY REPORT'],
      ['#ff875c','04  DATA ANALYTICS'],
      ['#d8ff54','STATUS  ALL SYSTEMS LIVE']
    ];
    lines.forEach((line,i)=>{g.fillStyle=line[0];g.fillText(line[1],34,96+i*58);g.fillStyle='#30343d';g.fillRect(34,108+i*58,520,4);g.fillStyle=line[0];g.fillRect(34,108+i*58,Math.min(520,(110+i*90+(Math.floor(t*5)%80))),4);});
    texture.needsUpdate=true;
  }

  const serverMat=new THREE.MeshStandardMaterial({color:0x22252d,metalness:.5,roughness:.25});
  const servers=new THREE.Group();servers.position.set(2.25,.05,.35);group.add(servers);
  for(let i=0;i<3;i++){
    const server=new THREE.Mesh(new THREE.BoxGeometry(1.55,.72,1.25),serverMat);
    server.position.y=i*.82-.82;servers.add(server);
    const led=new THREE.Mesh(new THREE.BoxGeometry(.08,.08,.02),limeMat);
    led.position.set(.48,i*.82-.82,.635);servers.add(led);
  }

  const database=new THREE.Mesh(new THREE.CylinderGeometry(.68,.68,.42,24),blueMat);
  database.position.set(2.15,-1.05,-1.25);group.add(database);
  for(const y of [-.84,-.63,-.42]){
    const disk=new THREE.Mesh(new THREE.TorusGeometry(.68,.025,8,32),limeMat);
    disk.rotation.x=Math.PI/2;disk.position.set(2.15,y,-1.25);group.add(disk);
  }

  const nodes=[];
  const nodeSpecs=[[-2.7,1.7,.3,coralMat],[-2.9,-.55,.1,limeMat],[3.15,1.55,-.2,blueMat],[3.25,-.18,.2,coralMat]];
  nodeSpecs.forEach((n,i)=>{
    const node=new THREE.Mesh(new THREE.IcosahedronGeometry(.18+i*.025,1),n[3]);
    node.position.set(n[0],n[1],n[2]);group.add(node);nodes.push(node);
  });

  const ring=new THREE.Mesh(new THREE.TorusGeometry(3.25,.018,8,100),limeMat);
  ring.rotation.x=Math.PI/2.35;ring.position.y=-1.42;group.add(ring);

  function resize(){
    const w=host.clientWidth,h=host.clientHeight;
    renderer.setSize(w,h,false);
    camera.aspect=w/h;camera.updateProjectionMatrix();
  }
  resize();window.addEventListener('resize',resize);
  let tx=0,ty=0,mx=0,my=0,visible=true;
  host.addEventListener('pointermove',e=>{
    const b=host.getBoundingClientRect();
    tx=(e.clientX-b.left)/b.width-0.5;ty=(e.clientY-b.top)/b.height-0.5;
  });
  host.addEventListener('pointerleave',()=>{tx=0;ty=0;});
  new IntersectionObserver(en=>{visible=en[0].isIntersecting;}).observe(host);
  const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function loop(){
    requestAnimationFrame(loop);
    if(!visible)return;
    if(!reduce)t+=0.016;
    mx+=(tx-mx)*0.06;my+=(ty-my)*0.06;
    group.rotation.y=mx*0.8+(reduce?0:Math.sin(t*0.4)*0.15);
    group.rotation.x=my*0.3;
    group.position.y=reduce?0:Math.sin(t*1.2)*0.12;
    servers.position.y=Math.sin(t*1.1)*.08;
    nodes.forEach((node,i)=>{
      node.position.y+=Math.sin(t*(.8+i*.12)+i)*.002;
      node.rotation.x+=.006;
      node.rotation.y+=.009;
    });
    ring.rotation.z+=reduce?0:.002;
    paint();
    renderer.render(scene,camera);
  }
  loop();
})();


document.getElementById('year').textContent = new Date().getFullYear();

const toTop = document.getElementById('toTop');
const navLinks = document.querySelectorAll('.nav-links a');
window.addEventListener('scroll', () => {
  toTop.classList.toggle('show', window.scrollY > 500);
  let current = '';
  document.querySelectorAll('section[id]').forEach(s => {
    if (window.scrollY >= s.offsetTop - 200) current = s.id;
  });
  navLinks.forEach(a => a.classList.toggle('active', a.getAttribute('href') === '#' + current));
}, { passive: true });

const menuBtn = document.getElementById('menuBtn');
const nav = document.getElementById('navLinks');
function setMenu(open){
  nav.classList.toggle('open', open);
  menuBtn.setAttribute('aria-expanded', open);
  menuBtn.innerHTML = open ? '<i class="fa-solid fa-xmark"></i>' : '<i class="fa-solid fa-bars"></i>';
}
menuBtn.addEventListener('click', () => setMenu(!nav.classList.contains('open')));
navLinks.forEach(a => a.addEventListener('click', () => setMenu(false)));

const roles = ['Web Developer', 'Front-End Engineer', 'MCA Student', 'Problem Solver'];
const typed = document.getElementById('typed');
let r = 0, c = 0, deleting = false;
function type() {
  const word = roles[r];
  const text = deleting ? word.slice(0, c--) : word.slice(0, c++);
  typed.innerHTML = text + '<span class="cursor"></span>';
  let delay = deleting ? 50 : 110;
  if (!deleting && c > word.length) { deleting = true; delay = 1600; }
  else if (deleting && c < 0) { deleting = false; r = (r + 1) % roles.length; c = 0; delay = 400; }
  setTimeout(type, delay);
}
if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) type();
else typed.textContent = roles[0];

const io = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (!e.isIntersecting) return;
    e.target.classList.add('show');
    e.target.querySelectorAll('.bar span').forEach(b => b.style.width = b.dataset.level + '%');
    io.unobserve(e.target);
  });
}, { threshold: 0.15 });
document.querySelectorAll('.reveal').forEach(el => io.observe(el));

const form = document.getElementById('contactForm');
const formMsg = document.getElementById('formMsg');
form.addEventListener('submit', e => {
  e.preventDefault();
  const name = document.getElementById('name').value.trim();
  const email = document.getElementById('email').value.trim();
  const message = document.getElementById('message').value.trim();
  if (!name || !message || !/^\S+@\S+\.\S+$/.test(email)) {
    formMsg.textContent = 'Please enter your name, a valid email and a message.';
    formMsg.classList.add('err');
    return;
  }
  formMsg.classList.remove('err');
  formMsg.textContent = 'Thanks! Your email app will open to send the message.';
  const body = encodeURIComponent(`${message}\n\nFrom: ${name} (${email})`);
  window.location.href = `mailto:anandhakrishnan992003@gmail.com?subject=${encodeURIComponent('Portfolio enquiry from ' + name)}&body=${body}`;
  form.reset();
});


/* ===== Enhancements ===== */
(function(){
  const root=document.documentElement;

  // Scroll progress bar
  const bar=document.createElement('div');
  bar.className='progress';
  document.body.appendChild(bar);
  const onScroll=()=>{
    const p=root.scrollTop/((root.scrollHeight-root.clientHeight)||1);
    bar.style.width=(p*100)+'%';
  };
  window.addEventListener('scroll',onScroll,{passive:true});
  onScroll();

  // Dark / light theme toggle (remembers the choice)
  const navEl=document.querySelector('.nav');
  const menu=document.getElementById('menuBtn');
  const actions=document.createElement('div');
  actions.className='nav-actions';
  const tbtn=document.createElement('button');
  tbtn.className='theme-btn';
  tbtn.setAttribute('aria-label','Toggle dark mode');
  actions.appendChild(tbtn);
  navEl.replaceChild(actions,menu);
  actions.appendChild(menu);

  function applyTheme(t){
    root.setAttribute('data-theme',t);
    tbtn.innerHTML=t==='dark'?'<i class="fa-solid fa-sun"></i>':'<i class="fa-solid fa-moon"></i>';
  }
  let saved=null;
  try{saved=localStorage.getItem('theme');}catch(e){}
  applyTheme(saved||(window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'));
  tbtn.addEventListener('click',()=>{
    const t=root.getAttribute('data-theme')==='dark'?'light':'dark';
    applyTheme(t);
    try{localStorage.setItem('theme',t);}catch(e){}
  });

  // 3D tilt on project cards (mouse users, motion allowed)
  const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine=window.matchMedia('(pointer: fine)').matches;
  if(!reduce&&fine){
    document.querySelectorAll('.project').forEach(card=>{
      card.classList.add('tilt');
      card.addEventListener('mousemove',e=>{
        const b=card.getBoundingClientRect();
        const x=(e.clientX-b.left)/b.width-0.5;
        const y=(e.clientY-b.top)/b.height-0.5;
        card.style.transform=`perspective(900px) rotateX(${(-y*8).toFixed(2)}deg) rotateY(${(x*8).toFixed(2)}deg) translateY(-4px)`;
      });
      card.addEventListener('mouseleave',()=>{card.style.transform='';});
    });
  }
})();

/* ===== Theme background layer + starfield (dark mode) ===== */
(function(){
  const bg=document.createElement('div');
  bg.className='bg-layer';
  bg.innerHTML='<div class="blob b1"></div><div class="blob b2"></div><div class="blob b3"></div>';
  const cv=document.createElement('canvas');
  cv.id='stars';
  document.body.prepend(bg);
  document.body.prepend(cv);
  const ctx=cv.getContext('2d');
  const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let stars=[];
  function size(){
    cv.width=window.innerWidth;
    cv.height=window.innerHeight;
    const n=Math.round(cv.width*cv.height/9000);
    stars=Array.from({length:n},()=>({x:Math.random()*cv.width,y:Math.random()*cv.height,r:Math.random()*1.4+0.2,s:Math.random()*0.3+0.05,a:Math.random()*6}));
  }
  size();
  window.addEventListener('resize',size);
  function draw(){
    requestAnimationFrame(draw);
    if(document.documentElement.getAttribute('data-theme')!=='dark')return;
    ctx.clearRect(0,0,cv.width,cv.height);
    stars.forEach(st=>{
      if(!reduce){
        st.a+=0.02;
        st.y-=st.s;
        if(st.y<0){st.y=cv.height;st.x=Math.random()*cv.width;}
      }
      ctx.globalAlpha=0.4+0.6*Math.abs(Math.sin(st.a));
      ctx.fillStyle='#e0e7ff';
      ctx.beginPath();
      ctx.arc(st.x,st.y,st.r,0,Math.PI*2);
      ctx.fill();
    });
    ctx.globalAlpha=1;
  }
  draw();
})();
