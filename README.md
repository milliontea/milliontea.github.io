# Bir Milyon Çay
Eminönü çarşısında askılı tepsiyle çay yetiştirme oyunu (deneme sürümü). WASD ya da parmakla yürü (Shift ile koş), koşarken tepsiyi sallama, siparişleri yetiştir.

- `harita/indir.py` gerçek binaları ve sokakları indirir (Overture Maps, © OpenStreetMap katkıcıları, ODbL), `harita/plan.py` oyun planını çıkarır.
- `blender/insan.py` insan modelleri ve iskelet (`resim` ile önizleme), `blender/kaplama.py` kaplamalar, `blender/esya.py` eşya, `blender/carsi.py bak 2560 40` çarşıyı kurar ve ışığı pişirir (yaklaşık 5 dk, `PYTHONHASHSEED=0` ile). `temizle` yalnız ışık süzgecini yeniler.
- `game/yenilik.js` sürüm notları: her güncellemede başa yeni madde ekle. `game/panel.js` ayarlar ve yenilikler panosu.
- `game/` oyunun kendisi (Three.js, derleme yok): `npx serve game`. `shot.js` ekran testi.
