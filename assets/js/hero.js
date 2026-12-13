// Transparent pixel animation over the existing day/night skyline.
(() => {
  const canvas = document.querySelector('.hero-scene');
  const control = document.querySelector('.hero-motion');
  if (!canvas || !control) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  const root = document.documentElement;
  const images = { day: new Image(), night: new Image() };
  let enabled = !reduced.matches;
  let visible = !('IntersectionObserver' in window);
  let day = false;
  let frame = 0, elapsed = 0, last = 0;

  function step(now) {
    if (now - last >= 1000 / 30) {
      elapsed += Math.min(80, now - last) / 1000;
      last = now;
      paint(elapsed);
    }
    frame = requestAnimationFrame(step);
  }

  function sync() {
    day = root.dataset.theme === 'light';
    const mode = day ? 'day' : 'night';
    const img = images[mode];
    if (!img.src) img.src = canvas.dataset[mode];
    const loaded = img.complete && img.naturalWidth > 0;
    control.hidden = !loaded;
    control.classList.toggle('is-paused', !enabled);
    control.setAttribute('aria-label', enabled ? '배너 움직임 멈추기' : '배너 움직임 켜기');

    cancelAnimationFrame(frame);
    canvas.hidden = !loaded || (!enabled && elapsed === 0);
    if (canvas.hidden) return;
    // Repaint a paused frame when the user changes the theme.
    paint(elapsed);
    if (enabled && visible && !document.hidden) {
      last = performance.now();
      frame = requestAnimationFrame(step);
    }
  }

  function drawTail(g,t,day){
    const art=drawTail.layer||(drawTail.layer=document.createElement('canvas'));
    if(art.width!==114){art.width=114;art.height=77;}
    const c=art.getContext('2d');
    c.clearRect(0,0,114,77);
    const tones=day?['#322746','#4a3767','#65497a','#ac637b','#fac189','#ffebbf']:['#15072a','#24113d','#34124d','#713564','#e487b4','#ffa7ce'];
    // The front edge of the sill, its mortar and a moving cast shadow.
    c.save();
    c.translate(-1296,-571);
    const box=(x,y,w,h,color)=>{c.fillStyle=color;c.fillRect(x,y,w,h)};
    const front=day?609:607;
    c.save();
    c.beginPath();
    c.moveTo(1303,591); c.lineTo(1329,590);c.lineTo(1335,599);c.lineTo(1357,602);
    c.lineTo(1382,day?589:586);c.lineTo(1398,598);c.lineTo(1398,621);c.lineTo(1373,642);
    c.lineTo(1336,642);c.lineTo(1300,614);c.closePath();c.clip();
    const ledge=c.createLinearGradient(1330,599,1399,599);
    [0,.4,.8,1].forEach((s,i)=>ledge.addColorStop(s,(day?['#ffe2b3','#fff0bd','#ffdbb2','#ffcfad']:['#e489bb','#fb98c4','#9954aa','#70449c'])[i]));
    box(1299,585,104,32,ledge);
    box(1353,585,40,6,day?'#cf94cb':'#6b4398');
    box(1369,591,23,3,day?'#dfa0ce':'#84479d');
    box(1363,598,28,2,day?'#fed8af':'#b462b5');
    box(1314,front-3,77,2,day?'#fff0c0':'#f582d8');
    box(1301,front,100,40,day?'#9776be':'#442979');
    box(1302,front,100,3,day?'#d696bf':'#602c85');
    box(1381,front+4,10,3,day?'#8d6dbb':'#402577');
    box(1329,front+18,4,5,day?'#8764af':'#402370');
    c.restore();
    // Integrate a fixed-length chain along the relaxed curl. The movement
    // travels through the joints, the tail tip following the base.
    const nodes=[[1315,591],[1316,597],[1319,603],[1324,608],[1330,612],[1337,615],[1345,617],[1353,617.4],[1361,616.5],[1368,614],[1375,610.5],[1381,605]];
    const sin=Math.sin,cos=Math.cos;
    const flick=((1+sin(t*1.03+.3))*.5)**4;
    const pose=[nodes[0]];
    for(let i=1;i<nodes.length;i++){
      const f=i/(nodes.length-1),p=nodes[i-1],d=nodes[i],dx=d[0]-p[0],dy=d[1]-p[1];
      const theta=.175*f*(sin(t*1.52-f*.84)+.33*sin(t*2.34+.6-f*.65))+.17*f*f*sin(.93*t+1.4)-.23*f**3*flick;
      const prev=pose[i-1];
      pose.push([prev[0]+dx*cos(theta)-dy*sin(theta),prev[1]+dy*cos(theta)+dx*sin(theta)]);
    }
    // Layer tapered sections with a soft top plane and a narrow rim of light.
    function coat(from,last,offsetX,offsetY,rad,color){
      c.beginPath();
      for(let j=from*3;j<=last*3;j++){
        const k=Math.floor(j/3),v=j/3-k,a=pose[k],b=pose[Math.min(k+1,11)];
        const x=a[0]+(b[0]-a[0])*v,y=a[1]+(b[1]-a[1])*v,r=rad+(1-j/33)*.7;
        c.moveTo(x+offsetX+r,y+offsetY);c.arc(x+offsetX,y+offsetY,r,0,Math.PI*2);
      }
      c.fillStyle=color;c.fill();
    }
    c.save();
    c.beginPath();c.rect(1300,front,100,42);c.clip();
    coat(2,11,3,10,14.3,day?'#4e327a69':'#16093770');
    coat(2,11,2,6,14.6,day?'#38205e75':'#1808328f');
    c.restore();
    coat(1,11,0,1.5,13,day?'#291f3f':'#100421');
    coat(10,11,-1,-2.5,13,tones[3]);
    coat(11,11,-2.2,-2.8,12.2,tones[4]);
    coat(1,11,0,0,13.1,tones[0]);
    coat(0,11,-1.5,-4.4,9.2,tones[1]);
    coat(1,11,1.7,1.9,10.9,tones[0]);
    coat(1,6,-.9,-6,6.6,day?'#49376a':'#24103c');
    coat(2,8,1,-9.2,2.4,day?'#584275':'#31174b');
    coat(6,10,1,-9.1,2.1,day?'#503b71':'#2b1444');
    coat(7,10,0,-11.4,1.4,day?'#654b80':'#37194e');
    coat(0,1,-9,0,4.2,tones[2]);
    coat(0,1,-12.6,0,1.9,tones[3]);
    coat(0,1,-14,0,1.05,tones[4]);

    c.restore();
    g.save();g.imageSmoothingEnabled=false;g.drawImage(art,1296,571);g.restore();
  }

  function drawBannerVines(ctx,t,day){
    const img = day ? images.day : images.night;
    const memories=drawBannerVines.cache||(drawBannerVines.cache=new WeakMap());
    let sprites=memories.get(img);
    if(!sprites){
      // Each stalk hangs from its own point on the trellis. Leave a little
      // breathing room around the contour, feathering only the distant sky.
      const part=(px,py,outline,soft=2)=>{
        const xs=outline.map(p=>p[0]),ys=outline.map(p=>p[1]);
        const x=Math.min(...xs)-7,y=Math.min(...ys)-7;
        const sprite=document.createElement('canvas');
        sprite.width=Math.max(...xs)-x+7;sprite.height=Math.max(...ys)-y+7;
        const g=sprite.getContext('2d');
        g.translate(-x,-y);g.beginPath();
        outline.forEach(([a,b])=>g.lineTo(a,b));
        g.closePath();
        g.filter='blur('+soft+'px)';g.fillStyle='#fff';g.fill();
        g.filter='none';g.globalCompositeOperation='source-in';
        g.drawImage(img,0,0,2172,724);
        return {sprite,px,py,x:x-px,y:y-py};
      };
      const main=part(1953,58,[
        [1945,55],[1965,57],[1967,72],[1991,74],[1993,96],
        [1999,103],[2006,130],[2027,130],[2029,170],[2010,182],
        [2006,209],[1992,226],[1988,255],[1975,268],[1964,291],
        [1919,291],[1890,236],[1875,193],[1855,160],[1856,97],
        [1880,91],[1897,71],[1940,72]
      ],1.65);
      const small=part(2063,205,[
        [2054,203],[2071,203],[2072,222],[2091,224],[2101,236],
        [2112,250],[2109,280],[2102,305],[2088,329],[2076,352],
        [2042,353],[2036,330],[2014,298],[2012,235],[2037,224],[2054,222]
      ],1.6);
      const leafL=part(1802,55,[
        [1680,0],[1762,0],[1764,29],[1786,17],[1799,47],[1802,57],
        [1796,77],[1773,108],[1730,115],[1669,115]
      ],2);
      const leafM=part(1848,82,[
        [1849,78],[1854,84],[1864,105],[1851,158],[1782,169],
        [1775,133],[1791,87],[1823,87],[1836,86]
      ],1.6);
      const leafR=part(2053,65,day?[
        [1997,30],[2043,32],[2057,57],[2060,39],[2076,29],[2110,38],
        [2127,55],[2132,119],[2109,119],[2089,173],[2065,165],
        [2026,140],[2027,125],[2012,136],[2004,135],[1998,103],
        [1990,96],[1999,80],[1985,71]
      ]:[
        [1994,30],[2040,32],[2053,57],[2059,38],[2076,28],[2109,39],
        [2122,55],[2127,120],[2103,120],[2085,171],[2059,165],
        [2027,140],[2027,124],[2012,132],[2003,132],[1998,103],
        [1990,96],[1998,80],[1985,71]
      ],1.4);
      sprites={main,small,leafL,leafM,leafR};memories.set(img,sprites);
    }
    const {main,small,leafL,leafM,leafR}=sprites;
    const gust=at=>.63*Math.sin(at*1.24)+.27*Math.sin(at*1.89+.7)+.16*Math.sin(at*.62+1.54);
    function swing(node,theta,glint){
      ctx.save();ctx.translate(node.px,node.py);ctx.rotate(theta);
      ctx.drawImage(node.sprite,node.x,node.y);
      if(glint){
        // Sun or moon catches the exposed berry as the cluster turns.
        const lit=Math.pow((1+Math.sin(t*1.24+glint[2]))*.5,5);
        ctx.globalAlpha=lit*(day ? .35 : .49);
        ctx.fillStyle=day?'#fff9dd':'#ffdfef';
        ctx.fillRect(glint[0]-node.px-4,glint[1]-node.py-1,9,3);
        ctx.fillRect(glint[0]-node.px-1,glint[1]-node.py-4,3,9);
      }
      ctx.restore();
    }
    ctx.save();ctx.globalAlpha=1;ctx.globalCompositeOperation='source-over';
    ctx.imageSmoothingEnabled=true;
    swing(main,.034*gust(t-.46)+.004*Math.sin(t*2.4),day?[1953,171,-.36]:[1947,171,-.36]);
    swing(small,.033*gust(t-.25)+.01*Math.sin(t*2.18+.8),day?[2057,255,1.1]:[2054,255,1.1]);
    swing(leafL,.062*gust(t+.29)+.012*Math.sin(t*2.48));
    swing(leafM,.080*gust(t+.22)+.022*Math.sin(t*3.0+.9));
    swing(leafR,.046*gust(t-.19)+.009*Math.sin(t*2.54-.63));
    ctx.restore();
  }

  function drawWhiskers(ctx,t,day) {
    // Native cheek anchors, relaxed tip, quadratic bow, and a few local
    // mountain tones for the narrow strip uncovered by each whisker.
    const rows=day?[
      [1386,420.8,1360,417.0,-1.3,['#728aad','#788fac','#8796b3','#a5a3b7']],
      [1386,428.0,1359,433.4,-2.1,['#607eb3','#6485b6','#6281b2','#6584b6']],
      [1390,436.5,1364,447.0,-1.9,['#5f7eb1','#6283bd','#678abe','#688ac0']],
      [1510,420.4,1540,416.6,-1.7,['#617fb7','#5e7ab6','#617cb8','#5576b0']],
      [1509,428.1,1540,432.0,-2.3,['#627fb3','#627db7','#5d7bb9','#587aba']],
      [1506,436.2,1534,446.8,-2.7,['#607db5','#6380bd','#607dbc','#6380bf']]
    ]:[
      [1388,421.5,1361,418.6,-1.6,['#2e1f63','#301e66','#301e68','#2c1c60']],
      [1389,428.0,1361,433.5,-2.3,['#2e1b65','#2f1e68','#301e65','#2e1d62']],
      [1392,435.9,1366,446.5,-1.2,['#342169','#36216a','#38246f','#3b2570']],
      [1510,421.4,1537,418.7,-1.3,['#2a1d60','#2b1d62','#2c1e63','#2c1e64']],
      [1509,428.1,1538,433.8,-1.2,['#2b1c63','#2e1c65','#301e65','#2f1d63']],
      [1506,436.0,1534,446.9,-1.4,['#302068','#31216a','#31216b','#32226c']]
    ];
    ctx.save();ctx.globalAlpha=1;
    rows.forEach(([x,y,u,v,bend,tones])=>{
      const dir=Math.sign(u-x),width=Math.abs(u-x);
      const relaxed=s=>y+(v-y)*s+2*bend*s*(1-s);
      const shade=ctx.createLinearGradient(x,0,u,0);
      tones.forEach((col,j)=>shade.addColorStop(j/3,col));
      ctx.fillStyle=shade;
      for(let k=0;k<width+2;k++){
        const row=Math.floor(relaxed(Math.min(1,(k+.5)/width)));
        ctx.globalAlpha=k>=width ? .58 : 1;
        ctx.fillRect(x+(dir<0?-k-1:k),row-3,1,7);
      }
    });
    ctx.globalAlpha=1;
    rows.forEach(([x,y,u,v,bend],i)=>{
      const dir=Math.sign(u-x),width=Math.abs(u-x),h=i%3;
      const phase=t-(dir>0 ? .22 : 0)-h*.07;
      const rest=s=>y+(v-y)*s+2*bend*s*(1-s);
      const n=Math.round(width/3);
      for(let k=0;k<n;k++){
        const lo=Math.round(k*width/n),hi=Math.round((k+1)*width/n);
        const s=(hi+lo)*.5/width;
        // Acceleration trails the cheek. The lower pair fans out a little.
        const p=phase-s*.21;
        const swing=2.75*Math.sin(p*1.88+.25)+.88*Math.sin(3.16*p+.41*i)+.6*(h-1)*Math.sin(1.37*t);
        const cy=rest(s)+s*swing*(.62+.5*s);
        const top=dir>0?x+lo:x-hi;
        const thick=(day?2.53:2.12)-.27*s;
        const w=hi-lo;
        ctx.fillStyle=day?'rgba(255,251,220,.27)':'rgba(255,190,248,.25)';
        ctx.fillRect(top,cy-thick/2-.68,w,thick+1.36);
        ctx.fillStyle=day?'#fdfceb':'#efb9fa';
        ctx.fillRect(top,cy-thick/2,w,thick);
      }
    });
    ctx.restore();
  }

  const stars = [
    [1084,97,5,0.2],[1211,88,5,2.8],[1137,25,4,1.9],
    [1315,137,6,1.2],[1416,35,3,0.5],[1636,116,4,2.4],
    [1298,205,3,0.8],[1022,49,3,1.1],[1558,194,3,1.9],
    [1368,95,3,3.3],[1670,67,4,1.1],[923,80,3,0.1]
  ];
  const water = [
    [952,480,4,0.2],[1053,495,4,0.6],[1071,488,3,0.9],
    [1110,490,4,2.3],[1165,506,3,0.4],[1190,495,4,1.8],
    [1232,516,4,0.1],[1247,488,4,0.3],[1300,500,4,2.1],
    [1330,529,4,0.6],[1339,511,3,0.9],[984,488,3,1.8]
  ];
  // Native 3 px steps to match the two skyline paintings. Each row encodes
  // the cloud's silhouette, then the warm crescent along the sunward rim.
  const clouds = [
    [
      [27,33,30],[25,34,32],[24,35,33],[23,36,34,41,46,44],
      [19,38,36,39,48,46],[17,50,48],[16,52,49,54,57,55],
      [14,30,26,30,58,55],[10,60,57],[7,64,59],[0,70,61],
      [22,41,38,48,53,50]
    ],
    [
      [35,39,37],[33,41,39],[31,43,41],[30,44,42,49,53,51],
      [24,28,26,29,46,44,47,56,54],[22,57,54],[16,38,34,38,60,56],
      [10,62,59],[4,65,62,67,72,69],[0,17,16,23,76,69],
      [33,60,53]
    ]
  ];
  function cloudSprite(rows, light) {
    const sprite = document.createElement('canvas');
    sprite.width = 80 * 3;
    sprite.height = 16 * 3;
    const g = sprite.getContext('2d');
    const tones = light
      ? ['#e0cbfa','#f8d5f3','#ffe7d5','#fff8dc']
      : ['#49306c','#6b4184','#a15a98','#de88b2'];
    function stroke(x,y,w,level) {
      g.fillStyle = tones[level];
      g.fillRect(x*3,y*3,w*3,3);
    }
    rows.forEach((row,y)=>{
      for(let i=0;i<row.length;i+=3) {
        const [a,b,l] = row.slice(i,i+3);
        stroke(a,y,b-a,y>rows.length-5 || y===6 ? 0 : 1);
        stroke(l,y,b-l,2);
        if(y<5 || y===rows.length-2) stroke(b-2,y,2,3);
      }
    });
    stroke(29,rows.length+1,14,0);
    stroke(57,rows.length,9,1);
    stroke(67,rows.length,4,2);
    return sprite;
  }
  const cloudArt = [false,true].map(light=>clouds.map(rows=>cloudSprite(rows,light)));
  function cloudPass(t) {
    // Horizontal paths end short of the moon and the tower. The lower
    // streaks sit further away and drift at a slower apparent speed.
    function glide(shape,from,to,baseline,period,offset,scale,opacity) {
      const phase=(t/period+offset)%1;
      const fade=Math.min(1,phase*6,(1-phase)*6);
      const x=Math.round(from+(to-from)*phase);
      ctx.globalAlpha=opacity*fade*fade*(3-2*fade);
      ctx.drawImage(cloudArt[+day][shape],x,baseline-16*scale,80*scale,16*scale);
    }
    ctx.imageSmoothingEnabled=false;
    glide(1,840,1300,80,48,.58,2,day ? .63 : .42);
    glide(0,1060,1410,191,37,.71,3,day ? .78 : .64);
    glide(1,890,1380,247,72,.35,2,day ? .62 : .50);
    ctx.globalAlpha=1;
  }
  function sparkles(t, points, river) {
    points.forEach(([x,y,size,phase],i) => {
      const p = ((t + phase) % ((river ? 2.4 : 3.5) + (i%4)*0.4)) / (river ? 0.84 : 1.65);
      if (p >= 1) return;
      const pulse = Math.sin(Math.PI * p);
      const r = size * Math.round(2 * pulse);
      ctx.globalAlpha = pulse * (river && !day ? 0.42 : 0.86);
      ctx.fillStyle = day ? '#ffffff' : i % 2 ? '#fff1ef' : '#d8caff';
      ctx.fillRect(x-r,y,r*2+size,size);
      if (!river || (day && i%3 === 0)) ctx.fillRect(x,y-r,size,r*2+size);
      if (!river && pulse > 0.72) {
        ctx.globalAlpha = (pulse-0.72) * 0.62;
        ctx.fillRect(x-size,y-size,3*size,3*size);
      }
    });
  }
  // Both skyline paintings already contain a curl of steam. Rebuild just
  // that sliver from adjacent foliage and bridge pixels once per theme.
  const mugBackdrops = new WeakMap();
  function mugBackdrop(img) {
    if (mugBackdrops.has(img)) return mugBackdrops.get(img);
    const tile = document.createElement('canvas');
    tile.width = 64;
    tile.height = 120;
    const g = tile.getContext('2d');
    g.imageSmoothingEnabled = false;
    const strip = (top, bottom, left, right, from, width = right-left, dy = 0) => {
      g.drawImage(img, from, top+dy, width, bottom-top, left-1566, top-381, right-left, bottom-top);
    };
    // Follow the edge of the hill without copying the windows above it.
    strip(382, 389, 1586, 1605, 1570, 14);
    strip(389, 401, 1579, 1603, 1553);
    strip(401, 407, 1578, 1608, 1545);
    strip(407, 415, 1580, 1624, 1544, 34);
    strip(415, 419, 1589, 1628, 1629, 32);
    strip(419, 431, 1598, 1628, 1629);
    strip(431, 437, 1589, 1628, 1629, 33);
    strip(437, 442, 1577, 1626, 1542, 32);
    strip(442, 447, 1572, 1627, 1542, 29);
    strip(447, 456, 1569, 1606, 1542, 26);
    strip(454, 469, 1569, 1602, 1550, 18);
    strip(454, 475, 1602, 1626, 1627, 11);
    strip(466, 475, 1574, 1604, 1549, 18);
    // Continue the horizontal reflections up to, but not over, the rim.
    strip(475, 482, 1579, 1619, 1622, 20, 1);
    strip(482, 493, 1578, 1609, 1546);
    strip(493, 500, 1583, 1601, 1564);
    mugBackdrops.set(img, tile);
    return tile;
  }

  function steam(t) {
    ctx.save();
    ctx.globalAlpha = 1;
    ctx.drawImage(mugBackdrop(day ? images.day : images.night), 1566, 381);
    const center = day ? 1592 : 1590;
    // Sample the plume at fixed heights. Travel time carries each curl
    // upward, leaving the base in the cup and the fading tip free to drift.
    const smooth = v => {
      const x = Math.max(0, Math.min(1, v));
      return x*x*(3-2*x);
    };
    // Thin, pale edges around a warmer core keep the curls legible on
    // the light skyline without hard jumps between adjacent pixel columns.
    const band = (x,y,width,alpha) => {
      ctx.globalAlpha = alpha*0.24;
      ctx.fillRect(x-width*0.86, y, width*1.72, 3);
      ctx.globalAlpha = alpha;
      ctx.fillRect(x-width*0.5, y, width, 3);
    };
    ctx.fillStyle = day ? '#fff9ef' : '#ffd6f5';
    for (let h = 0; h < 120; h += 3) {
      const u = h / 120;
      const time = t - (0.036*h + 0.000057*h*h);
      const wave = 2.37*time + 0.4*Math.sin(time*1.28);
      const curl = Math.sin(wave) + 0.33*Math.sin(1.17*time);
      const x = center-4 + u*(7+6*Math.sin(t*0.72)) + smooth(h/32)*(5+8*u)*curl;
      const pulse = 0.72 + 0.22*Math.sin(2.18*time) + 0.06*Math.cos(3.72*time);
      const fade = smooth((h+2)/15)*(1-smooth((u-0.28)/0.72));
      const width = (4.7+12*u)*(0.9+0.15*Math.cos(wave*2))*(0.6+0.58*pulse);
      band(x,499-h,width,(day ? 0.88 : 0.58)*pulse*fade);

      // A smaller eddy lifts off to the right and disperses before it
      // reaches the treetops. Both wisps follow the same air current.
      if (h < 78) {
        const lift = 0.55+0.45*Math.sin(1.8*time+0.64);
        const offset = 14 + 3.5*Math.sin(2.82*time+0.3) + 3*u;
        const strength = smooth(h/18)*(1-smooth((h-18)/60));
        band(x+offset,499-h,4+4*u,(day ? 0.53 : 0.36)*lift*strength);
      }
    }
    ctx.restore();
  }
  // Both ears turn independently while the crown and roots stay anchored.
  // Draw a single stepped outline across the moving ear, with the rim facing
  // the light. All animation coordinates are local to the left ear.
  function ear(t){
    renderEar(t,ctx,false);
    ctx.save();ctx.translate(2897,0);ctx.scale(-1,1);
    renderEar(t+.42,ctx,true);
    ctx.restore();
  }
  let earLayer;
  function renderEar(t,screen,right){
    const {sin}=Math;
    const smooth=x=>x*x*(3-2*x);
    const slow=right ? .225+.147*sin(t*1.71+.52)+.072*sin(t*2.56+.1):.27+.165*sin(t*1.63)+.079*sin(t*2.77+.26);
    const local=t%23.6;
    const events=right?[[4.6,.99,.54],[13.55,.85,.55],[20.88,1.03,.5]]:[[1.19,.87,.68],[9.31,.77,.53],[16.8,.88,.69]];
    const e=events.find(([start,duration])=>local>=start&&local<start+duration);
    const u=e?(local-e[0])/e[1]:0;
    const flex=Math.min(1,slow+(e?e[2]*(u<.35?smooth(u/.35):1-smooth((u-.35)/.65)):0));
    const a=-.171*flex,sa=Math.sin(a),ca=Math.cos(a);
    const hinge=(x,y)=>{
      const dx=x-38,dy=y-57;
      const weight=smooth(Math.min(1,Math.max(0,(49-y)/19)));
      return [x+weight*(dx*(ca-1)-dy*sa), y+weight*(dx*sa+dy*(ca-1)+.55*flex)];
    };
    if(!earLayer){
      earLayer=document.createElement('canvas');
      earLayer.width=66;earLayer.height=52;
    }
    const ctx=earLayer.getContext('2d');
    ctx.clearRect(0,0,66,52);
    const colors=day
      ? ['#fff9e5','#ffd79c','#ee9e7d','#803e5a','#34294e']
      : ['#f5bfdb','#b26894','#703465','#361b47','#17082e'];
    const poly=(points,c)=>{
      ctx.fillStyle=c;ctx.beginPath();
      for(const xy of points)ctx.lineTo(xy[0],xy[1]);
      ctx.closePath();ctx.fill();
    };
    ctx.save();

    // Only clear the narrow ridge that the tip crosses. The cel is opaque
    // here so there is never a second lit contour behind the moving ear.

    ctx.beginPath();
    ctx.moveTo(13,18);ctx.lineTo(45,18);ctx.lineTo(62,44);ctx.lineTo(62,49);
    ctx.lineTo(21,49);ctx.lineTo(21,42);ctx.lineTo(13,42);ctx.closePath();ctx.clip();
    const mountain=right?(day?['#879aca','#849aca','#8094c3','#758abe']:['#302060','#2c1d58','#291c59','#291c58']):day?['#b5a6ea','#c7afec','#8c96d1','#798fca']:['#543381','#57378a','#4f3287','#2c2061'];
    const shade=ctx.createLinearGradient(0,23,0,46);
    shade.addColorStop(0,mountain[0]);shade.addColorStop(.62,mountain[1]);shade.addColorStop(1,mountain[2]);
    poly([[22,23],[40,23],[57,36],[63,46],[63,50],[21,50],[21,35]],shade);
    poly([[19,42],[25,40],[46,37],[53,37],[54,36],[63,36],[63,50],[19,50]],mountain[3]);
    const left=day?21.4:23.0,top=day?24:25.1;
    const rim=[[left,50],[left,43],[left+2.6-2.6*flex,42.6],[left+2.6+.3*flex,30],[left+5.6,29],[left+6.3,top],[38,top],[38,top+2.7],[43,top+2.7],[43,top+5.5],[47.5,top+6.2],[47.5,top+9],[51,top+9],[51,top+12],[54.5,top+12],[54.5,top+15],[57,top+15],[57,top+18],[60.5,top+18],[60.5,46.5],[64,47.5],[64,51]];
    const widths=day?[0,2.1,3.65,5.0,6.75]:[0,1.9,3.2,4.75,6.2];
    widths.forEach((d,k)=>{
      const outline=rim.map(([x,y],i)=>{
        const dx=i<5?d:i===5?d*.55:i<8?0:-d*.74;
        const dy=i<4?0:i<8?d:d*.70;
        const vertex=hinge(x,y);
        return [vertex[0]+dx,vertex[1]+dy];
      });
      if(k===4){
        const core=ctx.createLinearGradient(24,30,35,50);
        core.addColorStop(0,day?'#392b52':'#18082f');
        core.addColorStop(1,day?'#33274d':'#17072c');
        poly(outline,core);
      }else poly(outline,colors[k]);
    });
    ctx.restore();
    screen.save();
    screen.globalAlpha=1;
    screen.drawImage(earLayer,1370,320);
    screen.restore();
  }
  function paint(t) {
    ctx.clearRect(0,0,canvas.width,canvas.height);
    if (!day) sparkles(t,stars,false);
    cloudPass(t);
    sparkles(t,water,true);
    steam(t);
    ctx.globalAlpha=1;
    ear(t);
    drawTail(ctx,t,day);
    drawWhiskers(ctx,t,day);
    drawBannerVines(ctx,t,day);

    ctx.globalAlpha = 1;
    if (t % 1.16 > .62) {
      ctx.fillStyle = day ? '#42366a' : '#25144e';
      ctx.fillRect(1743,460,day ? 32 : 26,9);
    }
  }

  control.addEventListener('click', () => {
    enabled = !enabled;
    sync();
  });
  reduced.addEventListener('change', () => {
    enabled = !reduced.matches;
    sync();
  });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    }).observe(canvas.parentElement);
  }
  new MutationObserver(sync).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
  document.addEventListener('visibilitychange', sync);
  images.day.addEventListener('load', sync);
  images.night.addEventListener('load', sync);
  sync();
})();
