.PHONY: help install install-backend install-frontend dev dev-backend dev-frontend build test clean docker-up docker-down docker-build migrate format lint

# Variables
PYTHON := python3
PIP := pip
NPM := npm
DOCKER_COMPOSE := docker compose

# Colors for terminal output
GREEN := \033[0;32m
YELLOW := \033[0;33m
RED := \033[0;31m
NC := \033[0m # No Color

help: ## Show this help message
	@echo '${GREEN}Time Capsule Project Commands${NC}'
	@echo ''
	@echo 'Usage:'
	@echo '  make ${YELLOW}<target>${NC}'
	@echo ''
	@echo 'Targets:'
	@awk 'BEGIN {FS = ":.*?## "} /^[a-zA-Z_-]+:.*?## / {printf "  ${YELLOW}%-20s${NC} %s\n", $$1, $$2}' $(MAKEFILE_LIST)

# Installation commands
install: install-backend install-frontend ## Install all dependencies

install-backend: ## Install backend dependencies
	@echo "${GREEN}Installing backend dependencies...${NC}"
	cd backend && $(PYTHON) -m venv venv
	cd backend && ./venv/bin/pip install --upgrade pip
	cd backend && ./venv/bin/pip install -r requirements.txt

install-frontend: ## Install frontend dependencies
	@echo "${GREEN}Installing frontend dependencies...${NC}"
	cd frontend && $(NPM) install

# Development commands
dev: ## Run both backend and frontend in development mode (requires two terminals)
	@echo "${GREEN}Starting development servers...${NC}"
	@echo "${YELLOW}Run 'make dev-backend' in one terminal and 'make dev-frontend' in another${NC}"

dev-backend: ## Run backend development server
	@echo "${GREEN}Starting backend server...${NC}"
	cd backend && ./venv/bin/uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

dev-frontend: ## Run frontend development server
	@echo "${GREEN}Starting frontend server...${NC}"
	cd frontend && $(NPM) run dev

# Build commands
build: build-backend build-frontend ## Build both backend and frontend

build-backend: ## Build backend (compile check)
	@echo "${GREEN}Building backend...${NC}"
	cd backend && $(PYTHON) -m compileall app/

build-frontend: ## Build frontend for production
	@echo "${GREEN}Building frontend...${NC}"
	cd frontend && $(NPM) run build

# Test commands
test: test-backend test-frontend ## Run all tests

test-backend: ## Run backend tests
	@echo "${GREEN}Running backend tests...${NC}"
	cd backend && ./venv/bin/pytest tests/ -v

test-frontend: ## Run frontend tests
	@echo "${GREEN}Running frontend tests...${NC}"
	cd frontend && $(NPM) test

test-coverage: ## Run tests with coverage
	@echo "${GREEN}Running tests with coverage...${NC}"
	cd backend && ./venv/bin/pytest tests/ --cov=app --cov-report=html
	cd frontend && $(NPM) run test:coverage

# Database commands
migrate: ## Run database migrations
	@echo "${GREEN}Running database migrations...${NC}"
	cd backend && ./venv/bin/alembic upgrade head

migrate-create: ## Create a new migration (autogenerate)
	@echo "${GREEN}Creating new migration...${NC}"
	@read -p "Enter migration message: " msg; \
	cd backend && ./venv/bin/alembic revision --autogenerate -m "$$msg"

migrate-down: ## Rollback last migration
	@echo "${YELLOW}Rolling back last migration...${NC}"
	cd backend && ./venv/bin/alembic downgrade -1

migrate-history: ## Show migration history
	cd backend && ./venv/bin/alembic history --verbose

# Docker commands (development)
docker-up: ## Start all services with docker compose
	@echo "${GREEN}Starting Docker services...${NC}"
	$(DOCKER_COMPOSE) up -d

docker-down: ## Stop all services
	@echo "${YELLOW}Stopping Docker services...${NC}"
	$(DOCKER_COMPOSE) down

docker-build: ## Build Docker images
	@echo "${GREEN}Building Docker images...${NC}"
	$(DOCKER_COMPOSE) build

docker-logs: ## Show Docker logs
	$(DOCKER_COMPOSE) logs -f

docker-logs-backend: ## Show backend logs only
	$(DOCKER_COMPOSE) logs -f backend

docker-restart: ## Restart all services
	$(DOCKER_COMPOSE) restart

docker-clean: ## Clean Docker containers, images, and volumes
	@echo "${RED}Cleaning Docker resources...${NC}"
	$(DOCKER_COMPOSE) down -v
	docker system prune -af

# Docker production commands
docker-prod-up: ## Start production stack
	@echo "${GREEN}Starting production services...${NC}"
	$(DOCKER_COMPOSE) -f docker-compose.prod.yml up -d --build

docker-prod-down: ## Stop production stack
	$(DOCKER_COMPOSE) -f docker-compose.prod.yml down

# Database services only (for local development without Docker app)
db-up: ## Start only postgres and redis
	@echo "${GREEN}Starting database services...${NC}"
	$(DOCKER_COMPOSE) up -d postgres redis

db-down: ## Stop database services
	$(DOCKER_COMPOSE) stop postgres redis

# Code quality commands
format: format-backend format-frontend ## Format all code

format-backend: ## Format backend code
	@echo "${GREEN}Formatting backend code...${NC}"
	cd backend && ./venv/bin/black app/ tests/
	cd backend && ./venv/bin/isort app/ tests/

format-frontend: ## Format frontend code
	@echo "${GREEN}Formatting frontend code...${NC}"
	cd frontend && $(NPM) run format

lint: lint-backend lint-frontend ## Lint all code

lint-backend: ## Lint backend code
	@echo "${GREEN}Linting backend code...${NC}"
	cd backend && ./venv/bin/flake8 app/ tests/
	cd backend && ./venv/bin/mypy app/

lint-frontend: ## Lint frontend code
	@echo "${GREEN}Linting frontend code...${NC}"
	cd frontend && $(NPM) run lint

# Utility commands
clean: ## Clean temporary files and caches
	@echo "${YELLOW}Cleaning temporary files...${NC}"
	find . -type d -name "__pycache__" -exec rm -rf {} + 2>/dev/null || true
	find . -type f -name "*.pyc" -delete
	find . -type d -name ".pytest_cache" -exec rm -rf {} + 2>/dev/null || true
	find . -type d -name "*.egg-info" -exec rm -rf {} + 2>/dev/null || true
	find . -type d -name "node_modules" -exec rm -rf {} + 2>/dev/null || true
	find . -type d -name "dist" -exec rm -rf {} + 2>/dev/null || true
	find . -type d -name "build" -exec rm -rf {} + 2>/dev/null || true

backup-db: ## Backup database
	@echo "${GREEN}Creating database backup...${NC}"
	@mkdir -p backups
	@timestamp=$$(date +%Y%m%d_%H%M%S); \
	docker exec timecapsule-postgres pg_dump -U postgres timecapsule > backups/backup_$$timestamp.sql
	@echo "${GREEN}Backup saved to backups/${NC}"

restore-db: ## Restore database from latest backup
	@echo "${YELLOW}Restoring database from latest backup...${NC}"
	@latest=$$(ls -t backups/*.sql 2>/dev/null | head -1); \
	if [ -z "$$latest" ]; then echo "${RED}No backup files found${NC}"; exit 1; fi; \
	echo "Restoring from $$latest"; \
	docker exec -i timecapsule-postgres psql -U postgres timecapsule < "$$latest"

# Quick start commands
setup: install migrate ## Initial project setup
	@echo "${GREEN}Project setup complete!${NC}"
	@echo "${YELLOW}Run 'make dev' to start development servers${NC}"

reset: clean docker-clean ## Reset project to clean state
	@echo "${RED}Project reset complete${NC}"

# Environment commands
env-backend: ## Create backend .env file from template
	@echo "${GREEN}Creating backend .env file...${NC}"
	cp backend/.env.example backend/.env
	@echo "${YELLOW}Please edit backend/.env with your configuration${NC}"

env-frontend: ## Create frontend .env file from template
	@echo "${GREEN}Creating frontend .env file...${NC}"
	cp frontend/.env.example frontend/.env.local
	@echo "${YELLOW}Please edit frontend/.env.local with your configuration${NC}"

env: env-backend env-frontend ## Create all .env files from templates
