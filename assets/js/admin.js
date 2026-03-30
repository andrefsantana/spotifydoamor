function addImageField() {
    const container = document.getElementById('new-images-container');
    const div = document.createElement('div');
    div.className = "gallery-card";
    div.style.cssText = "border: 1px dashed var(--border-light);";
    div.innerHTML = `
        <div class="form-group" style="margin-bottom: 5px;">
            <label>Nova Imagem</label>
            <input type="file" name="new_gallery_files[]" accept="image/*">
        </div>
        <div class="row" style="margin-bottom: 0;">
            <div class="col">
                <label>Título</label>
                <input type="text" name="new_gallery_titles[]" placeholder="Meu Amor ❤️">
            </div>
            <div class="col">
                <label>Descrição</label>
                <input type="text" name="new_gallery_descs[]" placeholder="Que dia...">
            </div>
        </div>
        <button type="button" onclick="this.parentElement.remove()" style="background: rgba(239, 68, 68, 0.2); color: #ef4444; border: 1px solid rgba(239, 68, 68, 0.5); padding: 8px 10px; border-radius: 6px; cursor: pointer; font-weight: 500; font-family: Outfit; font-size: 0.9rem; transition: all 0.3s;">Remover Item</button>
    `;
    container.appendChild(div);
}
