const gridContainer = document.getElementById('grid-container');
const wvPresentation = document.getElementById('wv-presentation');
const operationWebviews = [
  document.getElementById('wv-0'),
  document.getElementById('wv-1'),
  document.getElementById('wv-2'),
  document.getElementById('wv-3'),
  document.getElementById('wv-4'),
  document.getElementById('wv-5'),
]
const settingsModal = document.getElementById('settings-modal');
const settingsForm = document.getElementById('settings-form');
const btnCancel = document.getElementById('btn-cancel');

let currentConfig = { operationUrls: [], presentationUrl: "" };

window.wallAPI.onInitConfig((config) => {
  currentConfig = config;
  
  config.operationUrls.forEach((url, index) => {
    if (operationWebviews[index]) operationWebviews[index].src = url;
    const input = document.getElementById(`url-${index}`);
    if (input) input.value = url;
  });
  
  wvPresentation.src = config.presentationUrl;
  document.getElementById('url-presentation').value = config.presentationUrl;
});

// Abre e fecha o painel de configuração via atalho
window.wallAPI.onToggleSettings(() => {
  settingsModal.classList.toggle('hidden');
});

// Fecha o modal pelo botão Cancelar
btnCancel.addEventListener('click', () => {
  settingsModal.classList.add('hidden');
});

// Lógica de Salvar
settingsForm.addEventListener('submit', (e) => {
  e.preventDefault(); // Impede a página de recarregar
  
  const newConfig = {
    operationUrls: [
      document.getElementById('url-0').value,
      document.getElementById('url-1').value,
      document.getElementById('url-2').value,
      document.getElementById('url-3').value,
      document.getElementById('url-4').value,
      document.getElementById('url-5').value
    ],
    presentationUrl: document.getElementById('url-presentation').value
  };

  // Envia pro Node.js salvar no HD
  window.wallAPI.saveConfig(newConfig);
  
  // Fecha o modal
  settingsModal.classList.add('hidden');
});

// Escuta a troca de modos (Atalhos: Ctrl+Shift+1 e Ctrl+Shift+2)
window.wallAPI.onSetMode((mode) => {
  if (mode === 'operation') {
    gridContainer.className = 'mode-operation';
    wvPresentation.classList.add('hidden');
    operationWebviews.forEach(wv => wv.classList.remove('hidden'));
  } 
  else if (mode === 'presentation') {
    gridContainer.className = 'mode-presentation';
    operationWebviews.forEach(wv => wv.classList.add('hidden'));
    wvPresentation.classList.remove('hidden');
  }
});

// Escuta o F5
window.wallAPI.onReloadViews(() => {
  operationWebviews.forEach(wv => wv.reload());
  wvPresentation.reload();
});