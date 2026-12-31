window.PhotoManager = (() => {
  const MAX_SIZE = 400;
  const QUALITY = 0.8;

  function compressImage(file) {
    return new Promise((resolve, reject) => {
      if (!file || !file.type.startsWith('image/')) {
        return reject(new Error('File harus berupa gambar (JPG, PNG, WebP).'));
      }
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          let { width, height } = img;
          if (width > height && width > MAX_SIZE) {
            height = Math.round((height * MAX_SIZE) / width);
            width = MAX_SIZE;
          } else if (height >= width && height > MAX_SIZE) {
            width = Math.round((width * MAX_SIZE) / height);
            height = MAX_SIZE;
          }
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          canvas.getContext('2d').drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL('image/jpeg', QUALITY));
        };
        img.onerror = () => reject(new Error('Gagal memproses gambar.'));
        img.src = e.target.result;
      };
      reader.onerror = () => reject(new Error('Gagal membaca file.'));
      reader.readAsDataURL(file);
    });
  }

  function pickAndCompress(onSuccess, onError) {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = async (e) => {
      const file = e.target.files[0];
      if (!file) return;
      try {
        onSuccess(await compressImage(file));
      } catch (err) {
        if (onError) onError(err.message);
      }
    };
    input.click();
  }

  // Injects a Foto Profil upload/edit/delete box into #memberForm
  function mountModalPhotoField(formEl, getCurrentPhoto, onChange) {
    if (!formEl) return;
    let box = document.getElementById('photoManagerModalBox');
    if (!box) {
      box = document.createElement('div');
      box.id = 'photoManagerModalBox';
      box.className = 'p-3 rounded-xl bg-cream-50 border border-cream-200 flex items-center gap-3';
      formEl.prepend(box);
    }

    const renderBox = () => {
      const photo = getCurrentPhoto();
      box.innerHTML = `
        <div id="pmPreview" class="w-14 h-14 rounded-full overflow-hidden bg-sage-500 text-white flex items-center justify-center shrink-0 border border-cream-300">
          ${photo ? `<img src="${photo}" alt="Foto Profil" class="w-full h-full object-cover" />` : `<span class="text-xs font-semibold">Foto</span>`}
        </div>
        <div class="flex-1 min-w-0">
          <div class="text-xs font-semibold text-charcoal-800">Foto Profil</div>
          <div class="flex flex-wrap gap-1.5 mt-1.5">
            <button type="button" id="pmUploadBtn" class="px-2.5 py-1 rounded-lg text-xs font-medium bg-sage-500 hover:bg-sage-600 text-white">
              ${photo ? 'Ganti Foto' : 'Upload Foto'}
            </button>
            ${photo ? `<button type="button" id="pmRemoveBtn" class="px-2.5 py-1 rounded-lg text-xs font-medium bg-terracotta-50 text-terracotta-600 border border-terracotta-200">Hapus</button>` : ''}
          </div>
        </div>
      `;
      box.querySelector('#pmUploadBtn')?.addEventListener('click', () => {
        pickAndCompress((dataUrl) => {
          onChange(dataUrl);
          renderBox();
        }, (msg) => alert(msg));
      });
      box.querySelector('#pmRemoveBtn')?.addEventListener('click', () => {
        onChange('');
        renderBox();
      });
    };

    renderBox();
  }

  return { compressImage, pickAndCompress, mountModalPhotoField };
})();