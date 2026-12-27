# Bir Milyon Çay: kaynak ve geliştirme notları

**Oyna:** https://milliontea.github.io

- `harita/indir.py` gerçek binaları ve sokakları indirir (Overture Maps, © OpenStreetMap katkıcıları, ODbL), `harita/plan.py` oyun planını çıkarır.
- `blender/insan.py` insan modelleri ve iskelet (`resim` ile önizleme), `blender/kaplama.py` kaplamalar, `blender/esya.py` eşya, `blender/carsi.py bak 2560 40` çarşıyı kurar ve ışığı pişirir (yaklaşık 5 dk, `PYTHONHASHSEED=0` ile). `temizle` yalnız ışık süzgecini yeniler.
- `game/yenilik.js` sürüm notları: her güncellemede başa yeni madde ekle. `game/panel.js` ayarlar ve yenilikler panosu.
- `game/kedi.js` Tekir (peşinden gelen kedi). Yeni yükseltme `game/dukkan.js` içindeki `UP` listesine eklenir; eski seviyelerin fiyatı ve kazancı değişmez. Deneme: `test/yukselt.js`.
- `game/ekip.js` ocakçı, tepsi çırağı, tahsildar, kalfa, müdür (deneme ve hız ölçümü: `test/ekip.js`), `game/oto.js` müdürün yürüttüğü servis (deneme: `test/oto.js`), `game/sube.js` şubeler ve yokken satış. `node test/ekonomi.mjs` bir milyona kaç saatte varıldığını hesaplar, fiyatlar değişince çalıştır.
- `game/nokta.js` çay noktaları (semaver) ve yürüme uzaklığı: siparişler oyuncunun yakınından gelir. Deneme: `test/nokta.js`.
- `game/olay.js` çarşı olayları (altın bardak / hediye, büyük sipariş, yılbaşı saati), `game/efekt.js` parçacık, kar ve ışıklar, `game/mevsim.js` yılbaşı tarihleri (20 Aralık - 7 Ocak; denemede `window.TARIH`). Modeller: `blender/olay.py`.
- Denemeler: `test/kural.js` olay kuralları, `test/yilbasi.js` görünüş, `test/yuk.js` çizim yükü.
- `game/` oyunun kendisi (Three.js, derleme yok): `npx serve game`. `shot.js` ekran testi.
- `game/lang.js` dil: metin eklerken `Lg('Türkçe', 'English')` yaz, sabit sayfa yazılarında `data-en`. Para işareti `PR` (₺ / $). Denemede `EN=1 node shot.js ...` İngilizce açar.
- `game/oda.js` birlikte oynama (Firebase Realtime Database, kurallar `database.rules.json`, adres `cloud-config.js` içinde `ODA`), `game/odapano.js` penceresi, `game/oda.min.js` Firebase'in yalnız veritabanı kısmı. Oda sahibi yok: herkes kendi düğümünü yazar, çıkınca düğümü silinir. Deneme: `firebase emulators:exec --project demo-tabak --only database "node test/oda.js"`.
- `game/oda-patch.js` aynı oyunun patch.gg sürümündeki odası; `patch.sh` Patch klasörünü kurar (Firebase'siz), `test/patch.js` orada iki oyuncuyla dener.
- `game/kasa.js` odadaki ortak kasa: herkes kendi defterini yazar, kasa toplamıdır. Cepteki para ayrı durur, `st.para` hep “şimdi çıksam cebimde ne olur”. Hesap denemesi: `node test/kasa.mjs`. Odada olaylar, altın bardak ve yağmur paraları da `v` içindeki sayılarla paylaşılır (`olay.js` `dostlar`), veritabanı kurallarına dokunmadan.
- `game/satir.js` konuşma metinleri, `game/konus.js` çalıcı, `game/konus-tr.mp3` ve `konus-en.mp3` sesler. Cümle değişince: `seslendirme/uret.py` (Chatterbox Multilingual, yerelde, ücretsiz) sonra `seslendirme/paketle.py`. Ses kimsenin gerçek sesi değil.
- `game/kayitlar.js` oyuncunun elle aldığı 3 kayıt (Patch'te hesaba da gider). İlk gelişteki pencere sırası `game/panel.js` `karsila`. Deneme: `HOS=1 node shot.js W H test/karsila.js`.
- `game/kayit.js` kayıt (cihaz, kod, bulut), `game/hesap.js` Ayarlar'daki Kayıt bölümü, `game/cloud-config.js` Firebase web ayarı (`null` ise bulut kapalı). Deneme: `test/bulut.js`.

## Yayın
Commit sonrası `./deploy.sh`: `game/` klasörünü sürüm damgasıyla `milliontea.github.io` deposunun `main` dalına yollar, site oradan açılır; kaynak kod `kaynak` dalındadır. Yeni sürümde `game/yenilik.js` ile birlikte `tanitim/README.md` güncelleme listesi de yazılır.

## Patch yayını
https://patch.gg/play/billiongames/one-million-teas (hesap: billiongames, kaynak kapalı). Güncelleme: boş bir klasöre `patch/patch.json` kopyalanıp `version` artırılır, `./patch.sh <klasör>/dist` ile kurulur, `pch dev` ve `test/patch.js` ile denenir, sonra klasörde `pch publish . --changelog "..."`. Tanıtım yazısı `patch/aciklama.md`. Yayınlanan sürüm silinemez.

## Bulut kaydı
Bir Milyar Tabak ile aynı Firebase projesini kullanır. `firestore.rules` iki oyunun kuralını birlikte içerir, konsola bu dosyanın tamamı yapıştırılır.
