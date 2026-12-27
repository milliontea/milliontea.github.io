# Bir Milyon Çay
Eminönü çarşısında askılı tepsiyle çay yetiştirme oyunu (deneme sürümü). WASD ya da parmakla yürü (Shift ile koş), koşarken tepsiyi sallama, siparişleri yetiştir.

- `harita/indir.py` gerçek binaları ve sokakları indirir (Overture Maps, © OpenStreetMap katkıcıları, ODbL), `harita/plan.py` oyun planını çıkarır.
- `blender/kaplama.py` kaplamalar, `blender/esya.py` eşya ve insanlar, `blender/carsi.py bak 2560 40` çarşıyı kurar ve ışığı pişirir (yaklaşık 5 dk, `PYTHONHASHSEED=0` ile). `temizle` yalnız ışık süzgecini yeniler.
- `game/` oyunun kendisi (Three.js, derleme yok): `npx serve game`. `shot.js` ekran testi.
