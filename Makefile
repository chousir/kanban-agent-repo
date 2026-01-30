DOCKER_IMAGE ?= kanban-agent
CONTAINER_NAME ?= kanban-agent
DOCKER_PORT ?= 3000

.PHONY: docker-build docker-run docker-stop local-install local-build local-run

docker-build:
	docker build -t $(DOCKER_IMAGE) .

docker-run:
	docker run --rm -p $(DOCKER_PORT):3000 --name $(CONTAINER_NAME) $(DOCKER_IMAGE)

docker-stop:
	docker stop $(CONTAINER_NAME)

local-install:
	npm install

local-build:
	npm run build

local-run:
	npm run server
