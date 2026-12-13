# Apify ESG Compliance MCP Hub

> One MCP server, 46 production Apify actors for **ESG, green-building certification, ecolabel and supply-chain traceability** data.

Ask your AI agent plain questions — it picks the right registry, runs the actor, and hands back structured records.

```
"Find BREEAM-certified HVAC manufacturers in the UK with EPDs"
"Which GOTS-certified organic cotton mills ship to the EU?"
"List PEFC chain-of-custody sawmills flagged for EUDR due diligence"
```

## Why this exists

Certification data lives in ~20 separate registries — BRE GreenBookLive, UL SPOT, GECA, SGBC, GreenTag, GOTS, PEFC, EPEAT, Blue Angel, Green Seal, CRI, SCS, Eurovent, CRRC, SRCC, Phius, IWBI, EDGE, BIMobject, EPD International, ILFI Declare. Each has its own search form, its own pagination and no API.

This MCP server wraps one Apify actor per registry, normalises them behind four tools, and lets an agent query all of them from one conversation.

## Install

```bash
npm install -g apify-esg-compliance-mcp-hub
# or run from source
git clone https://github.com/clestigon/apify-esg-compliance-mcp-hub
cd apify-esg-compliance-mcp-hub && npm install
```

Get an Apify token from <https://console.apify.com/account/integrations> and expose it as `APIFY_TOKEN`.

### Claude Desktop / Claude Code

`claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "esg-compliance": {
      "command": "npx",
      "args": ["-y", "apify-esg-compliance-mcp-hub"],
      "env": { "APIFY_TOKEN": "apify_api_xxx" }
    }
  }
}
```

### Cursor / VS Code / Continue / Cline

Same JSON block under `mcpServers` in the client's MCP settings file.

### n8n / any MCP host over stdio

```bash
APIFY_TOKEN=apify_api_xxx node src/server.js
```

## Tools

| Tool | Purpose |
|---|---|
| `esg_list_actors` | Browse the catalog — filter by `category` or `keyword` |
| `esg_search` | Run one actor synchronously and return dataset items (â‰¤5 min) |
| `esg_run_async` | Start a long run, get `runId` + `datasetId` |
| `esg_get_run_items` | Page through a dataset later |

`esg_search` accepts a friendly shape and maps it onto each actor's real input field, so you do not need to memorise per-actor schemas:

```json
{ "actor": "breeam", "query": "heat pump", "country": "United Kingdom", "maxItems": 25 }
```

Anything exotic: pass the raw actor input through `input` — it wins over the friendly fields.

Resource: `esg://catalog` returns the full machine-readable catalog (slug, id, category, mapped fields, store URL).

## Actor catalog

### green-building

| Actor | What it returns |
|---|---|
| [`bacnetbtlpulse-ashrae-135-bacnet-btl-listed-products-api`](https://apify.com/clestigon/bacnetbtlpulse-ashrae-135-bacnet-btl-listed-products-api) | BacnetBtlPulse — ASHRAE 135 BACnet BTL BMS Products API |
| [`bimpulse-bimobject-building-materials-manufacturers-api`](https://apify.com/clestigon/bimpulse-bimobject-building-materials-manufacturers-api) | BIMpulse — BIMobject Building Materials & Manufacturers API |
| [`breeampulse-greenbooklive-breeam-epd-api`](https://apify.com/clestigon/breeampulse-greenbooklive-breeam-epd-api) | BreeamPulse — BRE GreenBookLive, BREEAM & EN 15804 EPD API |
| [`coolroofpulse-crrc-roof-wall-sri-directory-api`](https://apify.com/clestigon/coolroofpulse-crrc-roof-wall-sri-directory-api) | CoolRoofPulse — CRRC Cool Roof & Wall SRI Directory API |
| [`euroventpulse-hvac-datacenter-cooling-prodbim-api`](https://apify.com/clestigon/euroventpulse-hvac-datacenter-cooling-prodbim-api) | EuroventPulse — Certified HVAC, Data Center Cooling & BIM API |
| [`ghgscopepulse-us-epa-ghgrp-scope1-carbon-parent-api`](https://apify.com/clestigon/ghgscopepulse-us-epa-ghgrp-scope1-carbon-parent-api) | GhgScopePulse - US EPA GHGRP Scope 1 Carbon & Parent API |
| [`greenpulse-edge-green-buildings-esg-leads-api`](https://apify.com/clestigon/greenpulse-edge-green-buildings-esg-leads-api) | GreenPulse — EDGE Green Buildings & ESG Leads API |
| [`lbczeropulse-ilfi-living-building-zero-carbon-aec-api`](https://apify.com/clestigon/lbczeropulse-ilfi-living-building-zero-carbon-aec-api) | LbcZeroPulse — ILFI LBC, Zero Carbon & AEC Team Roster API |
| [`phiuspulse-passive-building-windows-hrv-api`](https://apify.com/clestigon/phiuspulse-passive-building-windows-hrv-api) | PhiusPulse — PHIUS Passive Building Windows & HRV/ERV API |
| [`spotpulse-ul-greenguard-ecologo-leed-products-api`](https://apify.com/clestigon/spotpulse-ul-greenguard-ecologo-leed-products-api) | SpotPulse — UL SPOT GREENGUARD Gold, ECOLOGO & LEED v5 API |
| [`srccpulse-solar-thermal-og100-og300-suef-directory-api`](https://apify.com/clestigon/srccpulse-solar-thermal-og100-og300-suef-directory-api) | SrccPulse — ICC-SRCC Solar Thermal OG-100, OG-300 & SUEF API |
| [`wellpulse-iwbi-well-certified-buildings-esg-leads-api`](https://apify.com/clestigon/wellpulse-iwbi-well-certified-buildings-esg-leads-api) | WellPulse — IWBI WELL Certified Healthy Buildings & ESG API |
| [`saferchoicepulse-us-epa-safer-choice-certified-products-api`](https://apify.com/clestigon/saferchoicepulse-us-epa-safer-choice-certified-products-api) | SaferChoicePulse — US EPA Safer Choice Certified Products & Partners API |
| [`scilchempulse-us-epa-safer-chemical-ingredients-cas-api`](https://apify.com/clestigon/scilchempulse-us-epa-safer-chemical-ingredients-cas-api) | ScilChemPulse — US EPA Safer Chemical Ingredients (CAS) API |
| [`fdafcnpulse-us-fda-food-contact-substances-fcn-api`](https://apify.com/clestigon/fdafcnpulse-us-fda-food-contact-substances-fcn-api) | FdaFcnPulse — US FDA Food Contact Substances (FCN) Notifications API |
| [`fdagraspulse-us-fda-gras-notices-food-safety-api`](https://apify.com/clestigon/fdagraspulse-us-fda-gras-notices-food-safety-api) | FdaGrasPulse — US FDA GRAS Notices & Food Safety API |
| [`fdafoodaddpulse-us-fda-substances-added-to-food-api`](https://apify.com/clestigon/fdafoodaddpulse-us-fda-substances-added-to-food-api) | FdaFoodAddPulse — US FDA Substances Added to Food (21 CFR) API |
### product-certification

| Actor | What it returns |
|---|---|
| [`blueangelpulse-german-blue-angel-iso14024-ecolabel-api`](https://apify.com/clestigon/blueangelpulse-german-blue-angel-iso14024-ecolabel-api) | BlueAngelPulse — German Blue Angel ISO 14024 Ecolabel API |
| [`ecodeclare-epd-c2c-api`](https://apify.com/clestigon/ecodeclare-epd-c2c-api) | EcoDeclare — EPD International, C2C & ILFI Declare Red List API |
| [`epeatpulse-green-it-servers-solar-registry-api`](https://apify.com/clestigon/epeatpulse-green-it-servers-solar-registry-api) | EpeatPulse — EPEAT 2.0 Green IT, Servers & Solar Hardware API |
| [`gemsenergypulse-australia-nz-gems-energy-rating-api`](https://apify.com/clestigon/gemsenergypulse-australia-nz-gems-energy-rating-api) | GemsEnergyPulse — Australia & NZ GEMS Energy Rating API |
| [`greensealpulse-certified-pfas-free-products-facilities-api`](https://apify.com/clestigon/greensealpulse-certified-pfas-free-products-facilities-api) | GreenSealPulse — Green Seal PFAS-Free Products & Facilities API |
| [`keymarkpulse-cen-heat-pump-solar-keymark-api`](https://apify.com/clestigon/keymarkpulse-cen-heat-pump-solar-keymark-api) | KeymarkPulse — CEN Heat Pump & Solar KEYMARK Certified API |
| [`lorawanpulse-lorawan-certified-devices-members-api`](https://apify.com/clestigon/lorawanpulse-lorawan-certified-devices-members-api) | LoraWanPulse - LoRaWAN Certified Devices & Members B2B API |
| [`passivehousepulse-phi-certified-components-phpp-api`](https://apify.com/clestigon/passivehousepulse-phi-certified-components-phpp-api) | PassiveHousePulse — PHI Certified Components 2.0 & PHPP API |
| [`redbookfirepulse-lpcb-redbooklive-fire-security-api`](https://apify.com/clestigon/redbookfirepulse-lpcb-redbooklive-fire-security-api) | RedBookFirePulse — UK LPCB RedBookLive Fire & Security API |
| [`tcocertpulse-tco-certified-gen10-green-it-hardware-api`](https://apify.com/clestigon/tcocertpulse-tco-certified-gen10-green-it-hardware-api) | TcoCertPulse — TCO Certified Gen 10 Green IT Hardware API |
| [`wificertpulse-wifi-alliance-certified-products-api`](https://apify.com/clestigon/wificertpulse-wifi-alliance-certified-products-api) | WifiCertPulse — Wi-Fi Alliance Certified & Wi-Fi 7 API |
| [`wraswaterpulse-uk-wras-bs6920-water-fittings-api`](https://apify.com/clestigon/wraswaterpulse-uk-wras-bs6920-water-fittings-api) | WrasWaterPulse — UK WRAS & BS 6920 Water Fittings API |
| [`energystarbldgpulse-us-epa-energy-star-buildings-plants-api`](https://apify.com/clestigon/energystarbldgpulse-us-epa-energy-star-buildings-plants-api) | EnergyStarBldgPulse — US EPA ENERGY STAR Certified Buildings & Plants API |
### regional-ecolabels

| Actor | What it returns |
|---|---|
| [`criglppulse-cri-green-label-plus-soa-iaq-api`](https://apify.com/clestigon/criglppulse-cri-green-label-plus-soa-iaq-api) | CriGlpPulse - CRI Green Label Plus & Seal of Approval IAQ API |
| [`gecapulse-geca-iso14024-green-star-products-api`](https://apify.com/clestigon/gecapulse-geca-iso14024-green-star-products-api) | GecaPulse - GECA ISO 14024 & Green Star Products API |
| [`greentagpulse-global-greentag-esg-epd-msd-api`](https://apify.com/clestigon/greentagpulse-global-greentag-esg-epd-msd-api) | GreenTagPulse - Global GreenTag GreenRate, PHD, EPD & MSD API |
| [`scsfloorscorepulse-scs-floorscore-iaq-gold-epd-api`](https://apify.com/clestigon/scsfloorscorepulse-scs-floorscore-iaq-gold-epd-api) | ScsFloorScorePulse - SCS FloorScore, Indoor Advantage & EPD |
| [`sgbcpulse-sgbc-sgbp-green-building-suppliers-api`](https://apify.com/clestigon/sgbcpulse-sgbc-sgbp-green-building-suppliers-api) | SgbcPulse - SGBC SGBP Green Building Products & B2B API |
### supply-chain

| Actor | What it returns |
|---|---|
| [`gotspulse-gots-grts-organic-textile-suppliers-api`](https://apify.com/clestigon/gotspulse-gots-grts-organic-textile-suppliers-api) | GotsPulse - GOTS v8.1 & GRTS Organic Textile Suppliers API |
| [`isccbiopulse-iscc-eu-plus-corsia-biofuels-saf-api`](https://apify.com/clestigon/isccbiopulse-iscc-eu-plus-corsia-biofuels-saf-api) | IsccBioPulse — ISCC EU, PLUS & CORSIA SAF/Biofuels API |
| [`pefcpulse-pefc-timber-chain-of-custody-eudr-api`](https://apify.com/clestigon/pefcpulse-pefc-timber-chain-of-custody-eudr-api) | PefcPulse - PEFC Timber Chain of Custody & EUDR API |
### compliance

| Actor | What it returns |
|---|---|
| [`aeroadpulse-faa-airworthiness-directives-safety-api`](https://apify.com/clestigon/aeroadpulse-faa-airworthiness-directives-safety-api) | AeroAdPulse - FAA Airworthiness Directives & Safety API |
| [`csastaraipulse-csa-star-ai-iso42001-cloud-registry-api`](https://apify.com/clestigon/csastaraipulse-csa-star-ai-iso42001-cloud-registry-api) | CsaStarAiPulse — CSA STAR, STAR for AI & ISO 42001 API |
| [`echasvhcpulse-eu-reach-svhc-echa-chem-api`](https://apify.com/clestigon/echasvhcpulse-eu-reach-svhc-echa-chem-api) | EchaSvhcPulse — EU REACH SVHC 253 & ECHA CHEM API |
| [`fedramppulse-us-fedramp-marketplace-3pao-cloud-api`](https://apify.com/clestigon/fedramppulse-us-fedramp-marketplace-3pao-cloud-api) | FedRampPulse — US FedRAMP Marketplace & 3PAO Cloud API |
| [`smdrmedpulse-singapore-hsa-medical-device-register-api`](https://apify.com/clestigon/smdrmedpulse-singapore-hsa-medical-device-register-api) | SmdrMedPulse — Singapore HSA Medical Device Register API |
| [`ukmcabpulse-ukca-approved-bodies-registry-api`](https://apify.com/clestigon/ukmcabpulse-ukca-approved-bodies-registry-api) | UkMcabPulse - UKCA Approved Bodies & UKMCAB Conformity Registry API |
| [`cactatrialpulse-health-canada-clinical-trials-sponsors-api`](https://apify.com/clestigon/cactatrialpulse-health-canada-clinical-trials-sponsors-api) | CaCtaTrialPulse — Health Canada Clinical Trials & Pharma Sponsors API |
### other

| Actor | What it returns |
|---|---|
| [`autoagency-verified-ai-automation-partners-leads-api`](https://apify.com/clestigon/autoagency-verified-ai-automation-partners-leads-api) | AutoAgency — Verified AI, RevOps & Fintech Agencies Leads API |

## Pricing

Each actor is pay-per-result on Apify: **$6.00 per 1,000 dataset items** ($0.006/item) plus a $0.05/1k actor-start event. Apify gives every new account free monthly usage credits, so smoke tests are free.

## Output shape

Every actor returns JSON objects with a stable envelope: `recordId`, `recordType`, the certified entity (`manufacturer` / `companyName` / `projectName`), certification identifiers (`certificationScheme`, `certificateNumber`, `validUntil`), classification (`csiMasterFormat`, `productCategory`) and contact fields when `enrichWebsiteContacts` is on. Fields absent from a registry are `null` rather than missing, so downstream schemas stay stable.

## Data notes

Records are compiled from public certification directories and normalised into one envelope. Always verify a certificate against the issuing body before contractual use: registries change daily and this project is a discovery layer, not a legal record.

## Development

```bash
npm run catalog   # regenerate src/actors.json from the live Apify account
node scripts/smoke-test.mjs   # end-to-end: stdio handshake + one real run
```

## License

MIT Â© CLESTIGON LABS
