# Sala do Lima — V2.0

## Publicação
Coloque os 10 arquivos deste pacote diretamente na raiz do repositório do GitHub (sem pastas). Importe o repositório na Netlify. O arquivo netlify.toml define a publicação estática da raiz, sem build e sem npm install. Acesse o endereço HTTPS gerado. Crie uma sala, copie o convite e abra em outro dispositivo. Não há login nem configuração de Firebase.

## Comunicação
A versão de produção usa Trystero 0.27.0, carregado sob demanda por CDN, e WebRTC P2P. O código aleatório é também a senha da sala. Compartilhe apenas com convidados. Chat transitório; nenhuma gravação. Limite configurado: 8 usuários. Redes restritivas podem exigir TURN (não incluído); a disponibilidade do CDN e dos relays públicos é externa ao aplicativo. Compartilhamento de tela e áudio de sistema dependem do navegador. Recomenda-se Chrome/Edge desktop.

## Tela cheia
Clique no ícone de expansão da transmissão, dê dois cliques na transmissão ou use o botão Tela cheia na barra inferior (prioriza uma transmissão remota). O vídeo mantém as proporções. ESC sai da tela cheia.

## Validação
Testes unitários (npm test): 3 passaram. Teste de interface em Chromium: passou com transporte e dispositivos simulados, usando o mesmo CSS e os mesmos controles da produção. Foram verificados os estados de microfone, câmera, compartilhamento, silenciamento de áudio, chat, tela cheia 1440 × 900, layout 390 × 844, entrada inválida e saída. Sem exceções JS no ensaio. A execução em endereço real e a chamada entre dois dispositivos não puderam ser testadas neste ambiente (rede e navegação bloqueadas). Antes de uso, verifique a comunicação real no site publicado.
