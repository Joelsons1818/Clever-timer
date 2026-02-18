#!/bin/bash
# Script para iniciar o Clever Dripper Timer
# Autor: Antigravity

# 1. Navegar para a pasta do script
cd "$(dirname "$0")"

# 2. Descobrir se a porta 5174 está em uso e matar o processo (limpeza)
# O app vai rodar na 5174 para não conflitar com o V60 (5173/4173)
PORT=5174
PID=$(lsof -ti :$PORT)
if [ ! -z "$PID" ]; then
  echo "Encerrando processo antigo na porta $PORT..."
  kill -9 $PID
fi

# 3. Iniciar o servidor em background (silencioso)
# Usamos 'nohup' para o servidor não morrer se o terminal fechar
echo "Iniciando servidor V60 Clever..."
nohup npm run dev -- --port $PORT > /dev/null 2>&1 &

# 4. Aguardar um pouco para o servidor subir
sleep 2

# 5. Abrir o navegador
echo "Abrindo navegador..."
open "http://localhost:$PORT"

# 6. Fechar a janela do terminal (Opcional, mas elegante)
# Usa AppleScript para fechar a janela atual do Terminal
osascript -e 'tell application "Terminal" to close first window' & exit
