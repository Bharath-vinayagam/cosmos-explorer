"use strict";
let queue=Promise.resolve();
self.onmessage=({data:{key,url}})=>{
  // Overlap network latency but decode only one full image at a time.
  const bytes=fetch(url,{priority:"low"})
    .then(response=>response.ok?response.blob():null)
    .catch(()=>null);
  queue=queue.then(async()=>{
    let bitmap;
    try{
      const blob=await bytes;
      if(!blob)throw Error("Missing map");
      bitmap=await createImageBitmap(blob);
      const width=Math.min(2048,bitmap.width),height=Math.round(width*bitmap.height/bitmap.width);
      const ctx=new OffscreenCanvas(width,height).getContext("2d");
      ctx.drawImage(bitmap,0,0,width,height);
      const pixels=ctx.getImageData(0,0,width,height);
      self.postMessage({key,pixels},[pixels.data.buffer]);
    }catch{self.postMessage({key})}
    finally{bitmap?.close()}
  });
};
