const express = require('express');
const fs = require('fs');
const os = require('os');

function startRemoteServer(configPath, onConfigUpdate) {
  const app = express();
  const PORT = 3000;

  // Permite que o Express entenda requisições JSON e Form-Data
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // Rota Principal: Retorna a interface web
  app.get('/', (req, res) => {
    let config = { operationUrls: Array(6).fill(''), presentationUrl: '' };
    if (fs.existsSync(configPath)) {
      config = JSON.parse(fs.readFileSync(configPath, 'utf-8'));
    }

    // Interface HTML embutida com o mesmo visual do Modal
    const html = `
      <!DOCTYPE html>
      <html lang="pt-BR">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Controle Remoto - Video Wall</title>
        <style>
          body { font-family: 'Segoe UI', Tahoma, sans-serif; background: #1e1e1e; color: #fff; display: flex; justify-content: center; padding: 20px; }
          .container { background: #2d2d2d; padding: 30px; border-radius: 8px; max-width: 600px; width: 100%; box-shadow: 0 10px 30px rgba(0,0,0,0.5); }
          .input-group { margin-bottom: 15px; display: flex; flex-direction: column; }
          label { font-size: 14px; color: #ccc; margin-bottom: 5px; }
          input { padding: 10px; background: #1e1e1e; border: 1px solid #444; color: #fff; border-radius: 4px; }
          button { padding: 12px; background: #0078D7; color: #fff; border: none; border-radius: 4px; cursor: pointer; font-weight: bold; margin-top: 10px; width: 100%; }
          button:hover { background: #005a9e; }
          h2 { text-align: center; margin-top: 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <h2>Painel de Controle Remoto</h2>
          <form action="/save" method="POST">
            ${config.operationUrls.map((url, i) => `
              <div class="input-group">
                <label>TV ${i + 1}:</label>
                <input type="text" name="url${i}" value="${url}">
              </div>
            `).join('')}
            <hr style="border-color: #444; margin: 20px 0;">
            <div class="input-group">
              <label>Tela de Apresentação Única:</label>
              <input type="text" name="presentation" value="${config.presentationUrl}">
            </div>
            <button type="submit">Atualizar Video Wall</button>
          </form>
        </div>
      </body>
      </html>
    `;
    res.send(html);
  });

  // Rota para salvar os dados
  app.post('/save', (req, res) => {
    const newConfig = {
      operationUrls: [
        req.body.url0, req.body.url1, req.body.url2, 
        req.body.url3, req.body.url4, req.body.url5
      ],
      presentationUrl: req.body.presentation
    };

    // Salva no HD
    fs.writeFileSync(configPath, JSON.stringify(newConfig, null, 2), 'utf-8');
    
    // Dispara a função para o Electron atualizar as telas
    onConfigUpdate(newConfig);

    // Retorna para a página com um alerta de sucesso
    res.send(`<script>alert('Video Wall atualizado com sucesso!'); window.location.href='/';</script>`);
  });

  // Inicia o servidor e descobre o IP local
  app.listen(PORT, '0.0.0.0', () => {
    const nets = os.networkInterfaces();
    let localIp = 'localhost';
    for (const name of Object.keys(nets)) {
      for (const net of nets[name]) {
        if (net.family === 'IPv4' && !net.internal) localIp = net.address;
      }
    }
    console.log(`\n=========================================`);
    console.log(`📡 CONTROLE REMOTO ATIVO!`);
    console.log(`Acesse do seu celular ou notebook:`);
    console.log(`http://${localIp}:${PORT}`);
    console.log(`=========================================\n`);
  });
}

module.exports = startRemoteServer;