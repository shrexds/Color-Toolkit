const colorInput=document.getElementById("color-input");
const previewBox=document.getElementById("preview-box");

colorInput.addEventListener("input", ()=>{
    const selectedColor=colorInput.value;
    previewBox.style.backgroundColor=selectedColor;
});