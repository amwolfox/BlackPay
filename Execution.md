Execution
==========================

Run:
  docker compose up --build

Services:
- Frontend: http://localhost:3000
- Service A: http://localhost:4001
- Service B: http://localhost:4002
- Orchestrator: http://localhost:5001
- RabbitMQ UI: http://localhost:15672 (guest/guest)

API's:
- Fetch Balance Service A (get): http://localhost:4001/wallet/balance 
- Fetch Balance Service B (get): http://localhost:4002/wallet/balance 
- Post Transaction (post): http://localhost:5001/transactions
- Sample ReqBody:
{
  "fromService": "service-b",
  "toService": "service-a",
  "amount": 990
}

Notes:
- Each wallet service initializes a 'main' wallet with balance from INIT_BALANCE env var.

Docker Commands:
- build: docker compose up --build
- delete volume and container: docker compose down -v              
- view service-a DB transactions: docker exec -it *postgres_container_1* psql -U pguser -d wallet_a -c "SELECT * FROM public.transactions"
- view service-b DB transactins: docker exec -it *postgres_container_2* psql -U pguser -d wallet_b -c "SELECT * FROM public.transactions"