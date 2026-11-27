up:
	docker compose up -d

migrate: up
	cd src/Backend/DerivadaTech.API && dotnet ef database update

build: up
	cd src/Backend/DerivadaTech.API && dotnet build

run: build
	cd src/Backend/DerivadaTech.API && dotnet run

test: 
	dotnet test DerivadaTech.slnx