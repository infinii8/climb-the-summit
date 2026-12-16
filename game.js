(() => {
  const root = document.getElementById('game');
  const altitudeEl = document.getElementById('altitude');
  const bestEl = document.getElementById('best');
  const message = document.getElementById('message');
  const win = document.getElementById('win');
  const tip = document.getElementById('tip');

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x9bb7c2);
  scene.fog = new THREE.Fog(0x9bb7c2, 18, 65);
  const camera = new THREE.OrthographicCamera(-10,10,6,-6,.1,100);
  camera.position.set(0,0,30);
  const renderer = new THREE.WebGLRenderer({antialias:true});
  renderer.setPixelRatio(Math.min(devicePixelRatio,2));
  renderer.setSize(innerWidth,innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  root.appendChild(renderer.domElement);

  scene.add(new THREE.HemisphereLight(0xe7f3ff,0x5c493d,2.0));
  const sun = new THREE.DirectionalLight(0xffe3b0,2.4);
  sun.position.set(-8,14,18); sun.castShadow=true; sun.shadow.mapSize.set(2048,2048);
  sun.shadow.camera.left=-22;sun.shadow.camera.right=22;sun.shadow.camera.top=24;sun.shadow.camera.bottom=-18;
  scene.add(sun);

  const mat = (color, roughness=.85, metalness=0) => new THREE.MeshStandardMaterial({color,roughness,metalness});
  const rockMat=mat(0x68747a), rockLight=mat(0x899397), darkRock=mat(0x46565d), snow=mat(0xe2e5dc), groundMat=mat(0x354b4d);
  const playerMat=mat(0xe0a04c,.65), potMat=mat(0xb85e37,.7), metal=mat(0x333b40,.35,.7), wood=mat(0x9b6035,.8);
  const sphereGeo=new THREE.SphereGeometry(1,24,18);
  function addRock(x,y,w,h,material=rockMat,rot=0){
    const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,1.2),material);
    mesh.position.set(x,y,-.4);mesh.rotation.z=rot;mesh.castShadow=true;mesh.receiveShadow=true;scene.add(mesh);
    platforms.push({x,y,w,h,rot});
    return mesh;
  }
  const platforms=[];
  // Distant mountain silhouettes
  for(let i=0;i<9;i++){
    const h=5+Math.random()*7, x=-22+i*5.5;
    const m=new THREE.Mesh(new THREE.ConeGeometry(4.5,h,5),mat(i%2?0x81999e:0x728b92));
    m.position.set(x,-1+h/2,-9);m.rotation.z=.2;scene.add(m);
    const cap=new THREE.Mesh(new THREE.ConeGeometry(1.6,2.2,5),snow);cap.position.set(x,h-1,-8.8);scene.add(cap);
  }
  // Ground and a winding staircase of ledges
  const ground=new THREE.Mesh(new THREE.BoxGeometry(80,2,2),groundMat);ground.position.set(0,-5,0);ground.receiveShadow=true;scene.add(ground);
  platforms.push({x:0,y:-5,w:80,h:2,rot:0});
  addRock(3,-2.7,3.1,1.0,rockLight,-.08);
  addRock(5.8,-.8,2.6,1.0,rockMat,.18);
  addRock(3.5,1.0,2.7,.9,darkRock,-.25);
  addRock(.7,2.9,2.6,1.0,rockLight,.12);
  addRock(-2.1,4.8,2.8,1.0,rockMat,.25);
  addRock(-4.7,6.7,2.8,1.0,darkRock,-.18);
  addRock(-2.2,8.8,2.8,.9,rockLight,.16);
  addRock(1.1,10.7,3.0,1.0,rockMat,-.12);
  addRock(4.0,12.8,2.8,1.0,darkRock,.2);
  addRock(2.0,15.0,3.0,.8,rockLight,-.1);
  addRock(-1.1,17.1,3.1,1.0,rockMat,.16);
  addRock(-4.0,19.2,3.0,1.0,darkRock,-.2);
  addRock(-1.0,21.3,3.2,.9,rockLight,.1);
  // Summit platform
  addRock(2.0,24.0,7,1.2,snow,0);
  const flagPole=new THREE.Mesh(new THREE.CylinderGeometry(.045,.045,3,8),metal);flagPole.position.set(4.6,26,-.1);scene.add(flagPole);
  const flag=new THREE.Mesh(new THREE.PlaneGeometry(1.5,.8),new THREE.MeshStandardMaterial({color:0xd85a43,side:THREE.DoubleSide}));flag.position.set(5.3,26.8,0);scene.add(flag);

  // Player: rounded torso, pot base, arms
  const player=new THREE.Group();scene.add(player);
  const body=new THREE.Mesh(new THREE.SphereGeometry(.55,28,20),playerMat);body.scale.set(.9,1.05,.8);body.position.y=.55;body.castShadow=true;player.add(body);
  const head=new THREE.Mesh(new THREE.SphereGeometry(.42,24,18),mat(0xd99b70));head.position.set(0,1.2,0);head.castShadow=true;player.add(head);
  const pot=new THREE.Mesh(new THREE.CylinderGeometry(.48,.62,.72,24,1,true),potMat);pot.position.set(0,.02,0);pot.castShadow=true;player.add(pot);
  const rim=new THREE.Mesh(new THREE.TorusGeometry(.49,.075,10,28),mat(0xe08b54));rim.rotation.x=Math.PI/2;rim.position.y=.38;player.add(rim);
  // Hammer pivots from shoulder toward cursor
  const hammer=new THREE.Group();scene.add(hammer);
  const handle=new THREE.Mesh(new THREE.CylinderGeometry(.09,.12,2.3,12),wood);handle.position.y=1.15;handle.castShadow=true;hammer.add(handle);
  const grip=new THREE.Mesh(new THREE.CylinderGeometry(.11,.11,.38,12),mat(0x4b3325));grip.position.y=.35;hammer.add(grip);
  const headHammer=new THREE.Mesh(new THREE.BoxGeometry(.95,.38,.55),metal);headHammer.position.set(0,2.35,0);headHammer.castShadow=true;hammer.add(headHammer);
  const cap1=new THREE.Mesh(new THREE.SphereGeometry(.2,12,10),metal);cap1.position.set(-.48,2.35,0);hammer.add(cap1);
  const cap2=cap1.clone();cap2.position.x=.48;hammer.add(cap2);

  const state={x:0,y:-3.55,vx:0,vy:0,angle:0,started:false,drag:false,mouseX:0,mouseY:0,lastMouse:null,best:0};
  const playerRadius=.62;
  let cameraTargetY=0;
  const rayPlane=new THREE.Plane(new THREE.Vector3(0,0,1),0);
  const raycaster=new THREE.Raycaster();
  const mouseNdc=new THREE.Vector2();
  const pointerWorld=new THREE.Vector3();
  function screenToWorld(e){
    const r=renderer.domElement.getBoundingClientRect();
    mouseNdc.x=((e.clientX-r.left)/r.width)*2-1;
    mouseNdc.y=-((e.clientY-r.top)/r.height)*2+1;
    raycaster.setFromCamera(mouseNdc,camera);
    raycaster.ray.intersectPlane(rayPlane,pointerWorld);
    return pointerWorld.clone();
  }
  function pointRect(px,py,p){
    // Approximate rotated rectangle collision by inverse rotation
    const dx=px-p.x,dy=py-p.y,c=Math.cos(-p.rot),s=Math.sin(-p.rot);
    const lx=dx*c-dy*s,ly=dx*s+dy*c;
    const qx=Math.max(-p.w/2,Math.min(p.w/2,lx));
    const qy=Math.max(-p.h/2,Math.min(p.h/2,ly));
    const ex=lx-qx,ey=ly-qy;
    return {dist:Math.hypot(ex,ey),nx:ex/(Math.hypot(ex,ey)||1),ny:ey/(Math.hypot(ex,ey)||1),c,s};
  }
  function collide(){
    let grounded=false;
    for(const p of platforms){
      const hit=pointRect(state.x,state.y,p);
      if(hit.dist<playerRadius){
        // Resolve away from nearest rectangle edge
        let nx=hit.nx,ny=hit.ny;
        if(hit.dist===0){ny=state.y>p.y?1:-1;nx=0;}
        const penetration=playerRadius-hit.dist;
        state.x+=nx*penetration;state.y+=ny*penetration;
        const vn=state.vx*nx+state.vy*ny;
        if(vn<0){state.vx-=1.35*vn*nx;state.vy-=1.35*vn*ny;}
        if(ny>.55){grounded=true;if(Math.abs(state.vy)<1.8)state.vy=0;state.vx*=.985;}
      }
    }
    return grounded;
  }
  function setPlayer(){
    player.position.set(state.x,state.y-.65,0.2);
    player.rotation.z=Math.max(-.35,Math.min(.35,state.vx*.06));
    const shoulder=new THREE.Vector3(state.x+.25,state.y+.35,.8);
    hammer.position.copy(shoulder);
    const dx=state.mouseX-shoulder.x,dy=state.mouseY-shoulder.y;
    const target=Math.atan2(dy,dx)-Math.PI/2;
    let diff=((target-state.angle+Math.PI*3)%(Math.PI*2))-Math.PI;
    state.angle+=diff*.32;
    hammer.rotation.z=state.angle;
  }
  function resize(){
    const w=innerWidth,h=innerHeight,aspect=w/h,viewH=12;
    camera.left=-viewH*aspect/2;camera.right=viewH*aspect/2;camera.top=viewH/2;camera.bottom=-viewH/2;
    camera.updateProjectionMatrix();renderer.setSize(w,h);
  }
  addEventListener('resize',resize);resize();
  renderer.domElement.addEventListener('pointermove',e=>{const p=screenToWorld(e);state.mouseX=p.x;state.mouseY=p.y;});
  renderer.domElement.addEventListener('pointerdown',e=>{if(e.button===0){state.drag=true;state.lastMouse=screenToWorld(e);}});
  addEventListener('pointerup',()=>{state.drag=false;state.lastMouse=null;});
  document.getElementById('start').onclick=()=>{message.classList.add('hidden');state.started=true;};
  document.getElementById('restart').onclick=reset;
  document.getElementById('again').onclick=reset;
  document.getElementById('sound').onclick=()=>{document.getElementById('sound').textContent='♪ Sound: Off';tip.textContent='Sound is off. Focus on the climb.';};
  function reset(){state.x=0;state.y=-3.55;state.vx=0;state.vy=0;state.best=0;cameraTargetY=0;win.classList.add('hidden');message.classList.add('hidden');state.started=true;}
  function update(dt){
    if(!state.started)return;
    const step=Math.min(dt,.033);
    state.vy-=13*step;
    state.vx*=Math.pow(.995,step*60);
    state.x+=state.vx*step;state.y+=state.vy*step;
    collide();
    // Hammer strike: drag motion transfers an impulse when the hammer head is close to a rock.
    if(state.drag && state.lastMouse){
      const dx=state.mouseX-state.lastMouse.x,dy=state.mouseY-state.lastMouse.y;
      const shoulderX=state.x+.25,shoulderY=state.y+.35;
      const hx=shoulderX-Math.sin(state.angle)*2.45,hy=shoulderY+Math.cos(state.angle)*2.45;
      let contact=null;
      for(const p of platforms){const h=pointRect(hx,hy,p);if(h.dist<.42){contact={p,h};break;}}
      if(contact){
        const speed=Math.hypot(dx,dy);
        if(speed>.006){
          // Push the player away from the hammer's contact point, with a strong upward component.
          let fx=-dx*34,fy=-dy*34;
          if(fy<.0)fy*=.65;
          state.vx+=Math.max(-9,Math.min(9,fx));
          state.vy+=Math.max(-1,Math.min(11,fy));
          tip.textContent='Good grip! Keep the hammer moving.';
        }
      }
      state.lastMouse.copy(new THREE.Vector3(state.mouseX,state.mouseY,0));
    }
    // Soft world bounds and reset if you fall far below the start.
    state.x=Math.max(-12,Math.min(12,state.x));
    if(state.y < -10){state.x=0;state.y=-3.55;state.vx=0;state.vy=0;tip.textContent='Back to the beginning. Try a different angle.';}
    const altitude=Math.max(0,Math.floor((state.y+3.5)*2.2));
    state.best=Math.max(state.best,altitude);
    altitudeEl.textContent=altitude+' m';bestEl.textContent=state.best+' m';
    cameraTargetY=Math.max(0,state.y-1.2);
    if(state.y>25.2){state.started=false;win.classList.remove('hidden');}
  }
  function render(){
    requestAnimationFrame(render);
    const now=performance.now();const dt=Math.min((now-(render.last||now))/1000,.04);render.last=now;
    update(dt);setPlayer();
    camera.position.y+=(cameraTargetY-camera.position.y)*.045;
    // Subtle parallax drift
    renderer.render(scene,camera);
  }
  render();
})();
