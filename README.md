# OmniStore (MongoDB)

Banco `omnistore_db` com as coleções `produtos`, `usuarios` e `pedidos`.

## Arquivos

- `docker-compose.yml`: sobe o MongoDB 7
- `script_completo.js`: comandos das questões Q1 a Q9 (a Q10 é só texto)

## Como executar

Deixe os dois arquivos **na mesma pasta** e rode:

```bash
docker compose up -d --wait

mkdir -p evidencias
docker exec omnistore-mongo mongosh --quiet --file /scripts/script_completo.js | tee evidencias/saida_completa.txt
```

A saída mostra cada questão com seu título (`Q1 — ...`, `Q2 — ...`), então basta rolar até a questão para tirar o print. O script recria o banco do zero a cada execução, então pode rodar quantas vezes quiser.
