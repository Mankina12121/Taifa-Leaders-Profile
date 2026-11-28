# TAIFA PLATFORM – LEADERS PROFILE (Starter v1)

## Mahitaji
- Node.js LTS (https://nodejs.org/)
- VS Code

## Kuanzisha
1. Extract ZIP.
2. Fungua folder `taifa-leaders-profile` kwenye VS Code.
3. Fungua Terminal > New Terminal.
4. Endesha:
   `npm install`
5. Kisha:
   `npm start`
6. Fungua browser: `http://localhost:3000`

## Akaunti ya kwanza ya msimamizi
- Fungua `http://localhost:3000/admin.html`
- Username: `hammyvfx`
- Weka password yako ya kwanza (angalau herufi 12). Hii ndiyo itakayounda akaunti ya Super Administrator.
- Mfumo hauonyeshi wala kuhifadhi password kama maandishi ya kawaida.

## Kazi zilizopo
- Public homepage na Leaders Directory.
- Admin login na first-run setup.
- Kuongeza wasifu wa viongozi na kuchapisha/kuacha draft.
- Kuongeza miradi na kuweka hali: completed, ongoing, planned.
- Kurasa za wasifu na miradi inayohusishwa.
- SQLite database ya ndani.

## Muhimu kabla ya kuweka mtandaoni
Hii ni starter ya maendeleo ya ndani, si deployment iliyokamilishwa kwa production. Kabla ya kuweka hadharani:
- Weka `SESSION_SECRET` ndefu na ya siri kupitia environment variable.
- Tumia HTTPS.
- Ongeza CSRF protection, login rate limiting, audit logs na backup za database.
- Tumia PostgreSQL na hosting yenye persistent storage kwa deployment.
- Pitia na kujaribu security configuration.
- Picha kwa sasa zinaongezwa kwa kuweka URL; file upload itaongezwa kwenye hatua inayofuata.

## Muundo
- `server.js` – backend/API
- `public/index.html` – public homepage
- `public/admin.html` – admin dashboard
- `public/profile.html` – ukurasa wa kiongozi
- `public/*.js` – frontend logic
- `public/style.css` – design
- `data/` – database ya ndani (itatengenezwa)
