import sharp from 'sharp'; import fs from 'fs'; import path from 'path';
const [dir,out,cols='8',W='240']=process.argv.slice(2); const w=+W,h=Math.round(w*0.75);
const files=fs.readdirSync(dir).filter(f=>/\.(jpe?g|png|webp|avif)$/i.test(f)).sort();
const rows=Math.ceil(files.length/cols);const comp=[];
for(const [i,f] of files.entries()){const x=(i%cols)*w,y=Math.floor(i/cols)*(h+18);
 comp.push({input:await sharp(path.join(dir,f)).resize(w,h,{fit:'cover'}).toBuffer(),left:x,top:y});
 comp.push({input:Buffer.from(`<svg width="${w}" height="18"><text x="3" y="13" font-size="12" fill="#fff" font-family="Arial">${f.slice(0,2)}</text></svg>`),left:x,top:y+h});}
await sharp({create:{width:cols*w,height:rows*(h+18),channels:3,background:'#111'}}).composite(comp).png().toFile(out);
