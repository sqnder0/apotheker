# Chemcatalog

Productcatalogus voor chemische producten (naam, chemische formule, telefoonnummer, beschrijving) met een beveiligd beheerpaneel op `/admin` om producten toe te voegen, te bewerken en te verwijderen.

## Lokaal draaien

```bash
npm install
cp .env.example .env   # pas ADMIN_PASSWORD en SESSION_SECRET aan
npm start
```

Bezoek `http://localhost:3000` voor de catalogus en `http://localhost:3000/admin` voor het beheerpaneel (login met `ADMIN_PASSWORD`).

## Deployen (Dockploy + Nixpacks)

Dit project bevat een `nixpacks.toml`. Zet in Dockploy de volgende environment variables:

- `SESSION_SECRET` — willekeurige, lange geheime string
- `ADMIN_PASSWORD` — beheerwachtwoord bij eerste opstart (kan daarna via `/admin` gewijzigd worden)
- `PORT` — optioneel, standaard 3000

Data (producten + wachtwoord-hash) wordt weggeschreven naar `data/products.json`. Koppel hiervoor een persistent volume op `/app/data` zodat wijzigingen een herstart overleven.

## Producten

Elk product heeft:

- **Naam**
- **Chemische formule**
- **Telefoonnummer** om te bestellen/navragen
- **Beschrijving** van het gebruik

De catalogus wordt bij de eerste opstart gevuld met 15 voorbeeldproducten.
