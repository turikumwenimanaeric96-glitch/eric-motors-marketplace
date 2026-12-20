# ERIC MOTORS & AUTO PARTS — Tangirira hano

Murakaza neza. Iyi ZIP irimo umushinga w'urubuga ushobora gushyirwa kuri GitHub na Netlify. **Ntabwo bivuze ko urubuga rwamaze kujya kuri internet cyangwa ko database yamaze guhuzwa.**

## Ibyo iyi package irimo
- Urubuga rwa telefoni na mudasobwa.
- Gushakisha no kureba ibyiciro by'ibicuruzwa.
- Demo listings zo kugerageza imiterere y'urubuga.
- Konti z'abakoresha (Supabase Auth) iyo ihujwe.
- Seller submissions zisaba uruhushya rwa seller.
- Admin moderation irinzwe na Supabase roles na RLS.
- SQL yo gutegura database na storage y'amafoto.
- WhatsApp: +250 785 795 988.
- Email: ericturikumwenimana04@gmail.com.
- BE FORWARD BFS reference: 1022288 (link gusa; nta live stock feed irimo).

## Intambwe ya mbere
1. Kuramo ZIP uyifungure (Extract).
2. Ohereza ibiri muri folder kuri GitHub repository nshya yitwa `eric-motors-marketplace`.
3. Huza repository na Netlify; build command uyireke ari ubusa, publish directory ibe `.`.
4. Kora Supabase project nshya.
5. Muri Supabase SQL Editor, kopeye kandi ukore `supabase/schema.sql`.
6. Muri `config.js`, shyiramo Supabase Project URL na publishable/anon key. **Ntushyiremo service_role key.**
7. Redeploy kuri Netlify.
8. Iyandikishe kuri website ukoresheje email ya nyir'urubuga. Muri Supabase, shaka UUID y'iyo konti, hanyuma ukoreshe amabwiriza yo kuyigira admin ari muri `DEPLOYMENT.md`.
9. Gerageza konti ya buyer, seller na admin zitandukanye mbere yo gutangaza urubuga.

## Ibyo utagomba kwibeshyaho
- Demo listings si imodoka zemejwe ko ziri kugurishwa.
- Guhuza BE FORWARD mu buryo bwa live bisaba API/feed cyangwa uruhushya rwanditse.
- Kwishyura kuri internet ntibirimo.
- Amategeko ya Privacy/Terms agomba gusuzumwa no kwemezwa mbere yo kwakira amakuru y'abakiriya.
- Kohereza amafoto kuri Supabase Storage ni umusingi wa database; UI yuzuye yo guhitamo no kohereza amafoto iracyasabwa.
- Uyu mushinga wanyujijwe muri JavaScript syntax checks; ntabwo wageragejwe kuri Supabase project cyangwa Netlify nyayo.

## Ibisobanuro birambuye
Soma `README.md`, `DEPLOYMENT.md` na `PRIVACY-TERMS-TODO.md`.
