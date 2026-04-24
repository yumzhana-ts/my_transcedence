name = ft_transcendence

all:
	@printf "${BOLD}${CYAN}${ROCKET} Starting configuration ${name}...${RESET}\n"
	@docker-compose -f ./docker-compose.yml up -d

setup:
	@printf "${BOLD}${BLUE}${GEAR} Running pre-setup for ${name}...${RESET}\n"
	@./presetup.sh
	$(MAKE) build

build:
	@printf "${BOLD}${YELLOW}${GEAR} Building configuration ${name}...${RESET}\n"
	@docker-compose -f ./docker-compose.yml build

up:
	@printf "${BOLD}${GREEN}${UP} Bringing up containers for ${name}...${RESET}\n"
	@docker-compose -f ./docker-compose.yml up -d

down:
	@printf "${BOLD}${RED}${DOWN} Stopping configuration ${name}...${RESET}\n"
	@docker-compose -f ./docker-compose.yml down

clean:
	@printf "${BOLD}${RED}${CLEAN} Cleaning containers and images for ${name} (without removing data)...${RESET}\n"
	@docker-compose -f ./docker-compose.yml down --rmi all --remove-orphans

HOME_DIR := $(HOME)

cleanall:
	docker compose down -v --rmi all --remove-orphans
	rm -rf $(HOME_DIR)/data/database/*
	rm -rf ./frontend-data/*
	docker system prune -a --volumes --force

re: down
	@printf "${BOLD}${YELLOW}${ROCKET} Rebuilding configuration ${name}...${RESET}\n"
	@docker-compose -f ./docker-compose.yml up -d --build

.PHONY: all build up down setup clean cleanall re

# Colors
RED    = \033[0;31m
GREEN  = \033[0;32m
YELLOW = \033[1;33m
BLUE   = \033[0;34m
CYAN   = \033[0;36m
BOLD   = \033[1m
RESET  = \033[0m

# Emojis
ROCKET = 🚀
GEAR   = ⚙️
UP     = ⬆️
DOWN   = ⬇️
CLEAN  = 🧹
WARNING = ⚠️
