# Varans väg

Geografi för åk 7–9 – **handel, transporter och produktion** med fokus på hållbar utveckling (passar
arbetsområdet i åk 8). Ren HTML, CSS och JavaScript utan byggsteg, byggd på Skolappars startmall "stationer"
(`core.js` är motorn; `engine.js` en uppgiftsmotor med nivåer, ledtrådar i steg och repetition; `world.js` en
egenritad världskarta; `app.js` innehållet).

## Upplägg
Varje station börjar med en **modell att utforska** och en fråga där eleven gissar först. Sedan kommer sex
uppgifter som klättrar från **Nivå 1 (åk 7)** via Nivå 2 (åk 8) och Nivå 3 (åk 9) till **Kluring** (fördjupning).
Rätt på första försöket ger en nivå upp, två missar en nivå ned. Ledtrådar finns i tre steg, missade uppgifter
kommer tillbaka som repetition, och efter varje svar visas *varför* – fel svar får en förklaring av just det
misstaget. Uppgifterna dras slumpmässigt, så stationerna kan spelas många gånger. Konsekvenser och Lösningar
slutar med en fråga att prata om: "Vad tycker du – och varför?" (skäl för och emot, inget rätt svar).
Avstånd är avrundade och skrivs "ungefär"; tider räknas ut i appen av avstånd och fart.

## Stationer
1. **Var ska fabriken ligga?** – ett påhittat land med gruvbygd, hamnstad, huvudstad, småstad och älvbygd. Dra
   ett stålverk, bageri, klädfabrik, kundtjänst, sågverk eller datacenter dit och se hur råvaror, arbetskraft,
   transporter och kunder väger. Bästa plats, viktigaste faktorn och vad som händer när något ändras
   (lönerna stiger, en kraftledning byggs, skogen tar slut).
2. **Handelsvägarna** – en världskarta med Suezkanalen, Panamakanalen, Nordostpassagen och Nya sidenvägen. Stäng
   kanalen (eller låt det bli vinter) och se omvägen, ändra farten och se dygnen räknas om. Hur många km och
   dygn en väg sparar, hur mycket mer bränsle omvägen kräver.
3. **En t-shirts väg** – från bomullsfältet via garn, tyg och sömnad i Asien, frakten till Europa och
   butiken till det som händer efteråt (second hand, textilinsamling). Ordningen, var varje steg sker och varför just där.
4. **En mobils väg** – från gruvorna (kobolt, litium, sällsynta jordartsmetaller) via chip och delar (Taiwan, Sydkorea,
   Japan) och monteringen till kunderna och återvinningen. Ordningen, var och varför.
5. **Konsekvenser** – sortera följder av produktion och handel som ekologiska, ekonomiska eller sociala, positiva
   eller negativa (dra eller tryck).
6. **Lösningar** – vad kan ett företag, ett land och du själv göra? En modell som visar hur mycket mindre som
   behöver tillverkas om en tröja eller mobil används längre, och målkonflikterna.
7. **Blandad utmaning** – åtta uppgifter från alla stationer.

## Lgr22 (geografi 7–9)
- **GE.7-9.1.3** Globala produktions- och konsumtionsmönster samt flöden av varor och tjänster.
- **GE.7-9.1.5** Namn och läge på platser och regioner som är relevanta för studierna av geografiska förhållanden,
  mönster, processer och hållbarhetsfrågor.
- **GE.7-9.2.4** Lokalt, regionalt och globalt arbete för att främja hållbar utveckling.

Samma id:n står i `curriculum.json` och i appens vy "För dig som är vuxen", där också källorna finns.

## Integritet
Inget konto, ingen reklam. Stjärnor, nivåer och ljudval sparas bara i `localStorage`. Den enda externa filen är
Skolappars `kotten.js` (anonyma räkningar av omgångar). Ingen talsyntes; ljuden görs i webbläsaren.
