(() => {
  globalThis.drawBuddyEncodeJpeg = async png => {
    const url = URL.createObjectURL(new Blob([png],{type:'image/png'}));
    const image = new Image();
    const canvas = document.createElement('canvas');
    try {
      await new Promise((resolve,reject) => {
        image.onload = resolve;
        image.onerror = () => reject(Error('PNG decoding failed.'));
        image.src = url;
      });
      canvas.width = image.naturalWidth;
      canvas.height = image.naturalHeight;
      const context = canvas.getContext('2d', {alpha:false});
      if (!context) throw Error('JPEG encoding is unavailable.');
      context.fillStyle = '#fff';
      context.fillRect(0,0,canvas.width,canvas.height);
      context.drawImage(image,0,0);
      const blob = await new Promise(resolve => canvas.toBlob(resolve,'image/jpeg',0.92));
      if (!blob || blob.type !== 'image/jpeg') throw Error('JPEG encoding failed.');
      return new Uint8Array(await blob.arrayBuffer());
    } finally {
      URL.revokeObjectURL(url);
      canvas.width = canvas.height = 0;
    }
  };

  globalThis.drawBuddyDownloadImage = (name, mime, bytes) => {
    const url = URL.createObjectURL(new Blob([bytes],{type:mime}));
    const link = document.createElement('a');
    link.href = url;
    link.download = name;
    document.body.append(link);
    try { link.click(); } finally {
      link.remove();
      setTimeout(() => URL.revokeObjectURL(url),30000);
    }
  };
})();
