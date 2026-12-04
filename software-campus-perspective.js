import * as T from 'three';
// CPU renderer for restricted browsers with no GPU/WebGL. It projects the same 3D world,
// including camera orientation, mesh transformations, animation, and navigation.
export class SoftwareRenderer {
 constructor(){this.domElement=document.createElement('canvas');this.domElement.setAttribute('aria-label','3D campus, software-rendered');this.ctx=this.domElement.getContext('2d');this.shadowMap={};this.dpr=1;this.w=1;this.h=1;this.v=new T.Vector3();this.v2=new T.Vector3();this.mv=new T.Matrix4();this.mvp=new T.Matrix4();this.colorCache=new Map()}
 setPixelRatio(r){this.dpr=Math.min(1.25,r)}
 setSize(w,h){this.w=w;this.h=h;this.domElement.width=Math.round(w*this.dpr);this.domElement.height=Math.round(h*this.dpr);this.domElement.style.width=w+'px';this.domElement.style.height=h+'px';this.ctx.setTransform(this.dpr,0,0,this.dpr,0,0)}
 render(scene,camera){const c=this.ctx,W=this.w,H=this.h;scene.updateMatrixWorld(true);camera.updateMatrixWorld(true);c.fillStyle='#b8d8e9';c.fillRect(0,0,W,H);
 const view=camera.matrixWorldInverse,proj=camera.projectionMatrix,draw=[],imported=new Map();const light=new T.Vector3(-.4,.85,.3).normalize(),cam=new T.Vector3().setFromMatrixPosition(camera.matrixWorld);
 let mm=new T.Matrix4(),p=new T.Vector3(),world=new T.Vector3(),normal=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3(),matrix=new T.Matrix4();
 function pos(x,y,z,m){return new T.Vector3(x,y,z).applyMatrix4(m)}
 function screen(v){return [(v.x+1)*W/2,(1-v.y)*H/2,v.z]}
 const perspective=camera.isPerspectiveCamera,clipZ=-(camera.near+.035);
 function clipFace(vs){if(!perspective)return vs.map(v=>screen(v.clone().applyMatrix4(view).applyMatrix4(proj)));let poly=vs.map(v=>v.clone().applyMatrix4(view));let out=[];for(let i=0;i<poly.length;i++){let a=poly[i],b=poly[(i+1)%poly.length],ia=a.z<=clipZ,ib=b.z<=clipZ;if(ia)out.push(a);if(ia!==ib)out.push(a.clone().lerp(b,(clipZ-a.z)/(b.z-a.z)));}return out.map(v=>screen(v.applyMatrix4(proj)))}
 const faces=[[0,1,2,3],[4,7,6,5],[0,4,5,1],[3,2,6,7],[0,3,7,4],[1,5,6,2]],cube=[[-.5,-.5,-.5],[.5,-.5,-.5],[.5,.5,-.5],[-.5,.5,-.5],[-.5,-.5,.5],[.5,-.5,.5],[.5,.5,.5],[-.5,.5,.5]];
 function shade(color,k){let val=color.clone().multiplyScalar(k);return '#'+val.getHexString()}
 scene.traverseVisible(o=>{if(!(o.isMesh||o.isLine))return;let geo=o.geometry,mat=o.material;if(Array.isArray(mat))mat=mat[0];if(!mat||!geo)return;const groundLayer=o.userData.groundLayer??o.userData.cpuGround;
 mm.multiplyMatrices(view,o.matrixWorld);matrix.multiplyMatrices(proj,mm);p.set(0,0,0).applyMatrix4(matrix);world.setFromMatrixPosition(o.matrixWorld);let depth=-world.clone().applyMatrix4(view).z;
 const scales=new T.Vector3().setFromMatrixScale(o.matrixWorld),r=Math.max(scales.x,scales.y,scales.z);if(!geo.boundingSphere)geo.computeBoundingSphere();let radius=(geo.boundingSphere?.radius||1)*r;if((o.userData.terrainSurface||o.userData.authoredMesh)&&geo.boundingSphere)p.copy(geo.boundingSphere.center).applyMatrix4(matrix);
 let sr=perspective?radius*H/(2*Math.tan(camera.fov*Math.PI/360)*Math.max(camera.near,depth)):radius*Math.max(W/(camera.right-camera.left),H/(camera.top-camera.bottom));let [sx,sy]=screen(p);
 if(groundLayer===undefined&&(sx+sr<-40||sx-sr>W+40||sy+sr<-40||sy-sr>H+40||depth<0))return;
 const type=geo.type,col=mat.color||new T.Color('#d6d9cf');
 if(perspective&&depth<=camera.near&&groundLayer===undefined&&['PlaneGeometry','TorusGeometry'].includes(type))return;
 if(o.isLine){if(perspective&&depth<=camera.near)return;let att=geo.attributes.position,points=[];for(let i=0;i<att.count;i++)points.push(screen(pos(att.getX(i),att.getY(i),att.getZ(i),matrix)));draw.push({depth,points,col:'#5b8070',line:true});return}
 if(type==='SphereGeometry'){if(perspective&&depth<=camera.near)return;let ex=Math.max(1,sr*scales.x/r),ey=Math.max(1,sr*Math.max(scales.y,scales.z*.6)/r);draw.push({depth,sx,sy,ex,ey,col:shade(col,1.05),sphere:true});return}
 if(type==='TorusGeometry'){let g=geo.parameters;let pts=[];for(let j=0;j<=24;j++){let t=j*Math.PI*2/24;pts.push(screen(pos(Math.cos(t)*g.radius,Math.sin(t)*g.radius,0,matrix)))}draw.push({depth,points:pts,col:shade(col,1),line:true});return}
 if(type==='PlaneGeometry'&&mat.map?.image){if(perspective&&groundLayer!==undefined)return;let g=geo.parameters,u=g.width/2,v=g.height/2,corners=[[-u,v,0],[u,v,0],[u,-v,0],[-u,-v,0]];if(perspective&&corners.some(q=>pos(...q,mm).z>clipZ))return;let points=corners.map(q=>screen(pos(...q,matrix)));draw.push({depth:groundLayer===undefined?depth-.02:1000-groundLayer,points,tex:mat.map.image,col:'#eee8d9'});return}
 let vertices,fs;if(type==='BoxGeometry'){vertices=cube;fs=faces}
 else if(type==='CylinderGeometry'||type==='ConeGeometry'){let g=geo.parameters,top=g.radiusTop??0,bot=g.radiusBottom??g.radius??1,h=g.height/2,n=9;vertices=[];fs=[];for(let i=0;i<n;i++){let t=i*Math.PI*2/n;vertices.push([Math.cos(t)*bot,-h,Math.sin(t)*bot],[Math.cos(t)*top,h,Math.sin(t)*top])}for(let i=0;i<n;i++)fs.push([2*i,2*((i+1)%n),2*((i+1)%n)+1,2*i+1]);fs.push(Array.from({length:n},(_,i)=>2*i+1));fs.push(Array.from({length:n},(_,i)=>2*i));}
 else{let at=geo.attributes.position;if(!at)return;vertices=[];fs=[];const inds=geo.index;let n=inds?.count||at.count;for(let i=0;i<at.count;i++)vertices.push([at.getX(i),at.getY(i),at.getZ(i)]);for(let i=0;i<n;i+=3)fs.push([0,1,2].map(j=>inds?inds.getX(i+j):i+j))}
 let wv=vertices.map(q=>pos(...q,o.matrixWorld)),sv=vertices.map(q=>screen(pos(...q,matrix)));let localDepth=perspective?wv.map(v=>v.clone().applyMatrix4(view).z):null;
 for(let f of fs){let v0=wv[f[0]],v1=wv[f[1]],v2=wv[f[2]];if(!v0||!v1||!v2)continue;a.subVectors(v1,v0);b.subVectors(v2,v0);normal.crossVectors(a,b).normalize();let center=new T.Vector3();for(let i of f)center.add(wv[i]);center.multiplyScalar(1/f.length);if(groundLayer!==undefined)normal.set(0,1,0);else if(o.userData.terrainSurface){if(normal.y<0)normal.negate()}else{if(!o.userData.authoredMesh&&normal.dot(center.clone().sub(world))<0)normal.negate();if(normal.dot(cam.clone().sub(center))<0)continue;}let dp=-center.applyMatrix4(view).z;let k=.72+.36*Math.max(0,normal.dot(light));if(groundLayer!==undefined)dp=1000-groundLayer;else if(scales.x>45&&scales.z>45)dp+=140;else if(scales.y<.22&&(scales.x>3||scales.z>3))dp+=35;let pts=perspective&&f.some(i=>localDepth[i]>clipZ)?clipFace(f.map(i=>wv[i])):f.map(i=>sv[i]);if(pts.length<3)continue;let face={depth:dp,points:pts,col:shade(col,k),authored:o.userData.authoredMesh};if(o.userData.authoredAsset&&groundLayer===undefined){let id=o.userData.authoredAsset;if(!imported.has(id))imported.set(id,{depth,faces:[]});let ls=imported.get(id).faces;for(let j=1;j<pts.length-1;j++)ls.push({...face,points:[pts[0],pts[j],pts[j+1]]})}else draw.push(face)}
 });
 for(const model of imported.values()){
 let minX=W,minY=H,maxX=0,maxY=0;for(const f of model.faces)for(const p of f.points){minX=Math.min(minX,p[0]);minY=Math.min(minY,p[1]);maxX=Math.max(maxX,p[0]);maxY=Math.max(maxY,p[1])}
 let x0=Math.max(0,Math.floor(minX)),y0=Math.max(0,Math.floor(minY)),x1=Math.min(W,Math.ceil(maxX)),y1=Math.min(H,Math.ceil(maxY)),w=x1-x0,h=y1-y0;if(w<=0||h<=0)continue;
 const raster=document.createElement('canvas');raster.width=w;raster.height=h;let rc=raster.getContext('2d'),im=rc.createImageData(w,h),pix=im.data,depths=new Float32Array(w*h);depths.fill(Infinity);
 for(const f of model.faces){let [a,b,d]=f.points;if(!d)continue;const den=(b[1]-d[1])*(a[0]-d[0])+(d[0]-b[0])*(a[1]-d[1]);if(Math.abs(den)<1e-8)continue;const lx=Math.max(x0,Math.floor(Math.min(a[0],b[0],d[0]))),hx=Math.min(x1-1,Math.ceil(Math.max(a[0],b[0],d[0]))),ly=Math.max(y0,Math.floor(Math.min(a[1],b[1],d[1]))),hy=Math.min(y1-1,Math.ceil(Math.max(a[1],b[1],d[1])));if(hx<lx||hy<ly)continue;let rgb=parseInt(f.col.slice(1),16),inv=1/den;
 for(let y=ly;y<=hy;y++)for(let x=lx;x<=hx;x++){let px=x+.5,py=y+.5,u=((b[1]-d[1])*(px-d[0])+(d[0]-b[0])*(py-d[1]))*inv,v=((d[1]-a[1])*(px-d[0])+(a[0]-d[0])*(py-d[1]))*inv;if(u<-.00001||v<-.00001||u+v>1.00001)continue;let z=u*a[2]+v*b[2]+(1-u-v)*d[2],i=(y-y0)*w+x-x0;if(z>=depths[i])continue;depths[i]=z;let k=i*4;pix[k]=(rgb>>16)&255;pix[k+1]=(rgb>>8)&255;pix[k+2]=rgb&255;pix[k+3]=255}
 }rc.putImageData(im,0,0);draw.push({depth:model.depth,raster,x0,y0})
}
draw.sort((a,b)=>b.depth-a.depth);for(const d of draw){if(d.raster){c.drawImage(d.raster,d.x0,d.y0);continue}c.fillStyle=d.col;if(d.sphere){let g=c.createRadialGradient(d.sx-d.ex*.3,d.sy-d.ey*.35,0,d.sx,d.sy,Math.max(d.ex,d.ey));let base=new T.Color(d.col);g.addColorStop(0,'#'+base.clone().lerp(new T.Color('#ffffff'),.22).getHexString());g.addColorStop(.45,d.col);g.addColorStop(1,'#'+base.clone().multiplyScalar(.70).getHexString());c.fillStyle=g;c.beginPath();c.ellipse(d.sx,d.sy,d.ex,d.ey,0,0,Math.PI*2);c.fill();continue}
 let pts=d.points;if(!pts?.length)continue;if(d.tex){let [p0,p1,p2,p3]=pts,iw=d.tex.width,ih=d.tex.height;c.save();c.transform((p1[0]-p0[0])/iw,(p1[1]-p0[1])/iw,(p3[0]-p0[0])/ih,(p3[1]-p0[1])/ih,p0[0],p0[1]);c.drawImage(d.tex,0,0);c.restore();continue}
 c.beginPath();c.moveTo(pts[0][0],pts[0][1]);for(let i=1;i<pts.length;i++)c.lineTo(pts[i][0],pts[i][1]);if(d.line){c.strokeStyle=d.col;c.lineWidth=1.5;c.stroke()}else{c.closePath();c.fill();c.strokeStyle=d.col;c.lineWidth=.6;c.stroke()}}
 }
}

