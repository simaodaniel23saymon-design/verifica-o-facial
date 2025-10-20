const video = document.getElementById('preview');
const gravarBtn = document.getElementById('gravar');
const pararBtn = document.getElementById('parar');
const enviarBtn = document.getElementById('enviar');
const arquivoInput = document.getElementById('arquivo');
const nomeInput = document.getElementById('nome');
const nomeForm = document.getElementById('nomeForm');

let mediaRecorder;
let chunks = [];

async function iniciarCamera() {
  const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
  video.srcObject = stream;

  mediaRecorder = new MediaRecorder(stream);
  mediaRecorder.ondataavailable = e => chunks.push(e.data);
  mediaRecorder.onstop = e => {
    const blob = new Blob(chunks, { type: 'video/mp4' });
    chunks = [];
    const file = new File([blob], 'verificacao.mp4', { type: 'video/mp4' });
    const dataTransfer = new DataTransfer();
    dataTransfer.items.add(file);
    arquivoInput.files = dataTransfer.files;
    enviarBtn.disabled = false;
  };
}

gravarBtn.onclick = () => {
  mediaRecorder.start();
  gravarBtn.disabled = true;
  pararBtn.disabled = false;
};

pararBtn.onclick = () => {
  mediaRecorder.stop();
  gravarBtn.disabled = false;
  pararBtn.disabled = true;
};

document.getElementById('uploadForm').onsubmit = () => {
  nomeForm.value = nomeInput.value;
};

iniciarCamera();