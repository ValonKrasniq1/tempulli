-- 23: Telefonat me te rinj (iPhone 17, Galaxy S26, Pixel 10 Pro). Specifikat nga faqet zyrtare (Apple, Samsung, Google).
-- Ekzekutoje pas 21 dhe 22. E sigurt edhe nese e ekzekuton dy here.
insert into public.tech_devices (kind, brand, model, slug, released, os, display_size, display_type, resolution, refresh_hz, chipset, ram_gb, storage, main_camera, front_camera, battery_mah, charging, weight_g) values
('telefon','Apple','iPhone 17 Pro Max','apple-iphone-17-pro-max','Shtator 2025','iOS 26',6.9,'OLED Super Retina XDR, ProMotion','2868×1320',120,'Apple A19 Pro',null,'256 GB – 2 TB','48 MP + 48 MP ultra-wide + 48 MP 4x','18 MP',null,'50% në 20 min (40W)',233),
('telefon','Apple','iPhone 17 Pro','apple-iphone-17-pro','Shtator 2025','iOS 26',6.3,'OLED Super Retina XDR, ProMotion','2622×1206',120,'Apple A19 Pro',null,'256 GB – 1 TB','48 MP + 48 MP ultra-wide + 48 MP 4x','18 MP',null,'50% në 20 min (40W)',204),
('telefon','Apple','iPhone Air','apple-iphone-air','Shtator 2025','iOS 26',6.5,'OLED Super Retina XDR',null,120,'Apple A19 Pro',null,null,'48 MP',null,null,null,165),
('telefon','Apple','iPhone 17','apple-iphone-17','Shtator 2025','iOS 26',6.3,'OLED Super Retina XDR',null,120,'Apple A19',null,null,'48 MP + 48 MP ultra-wide',null,null,null,177),
('telefon','Samsung','Galaxy S26 Ultra','samsung-galaxy-s26-ultra','Shkurt 2026','Android 16',6.9,'Dynamic AMOLED 2X, Privacy Display',null,120,'Snapdragon 8 Elite Gen 5 for Galaxy',null,'256 GB – 1 TB',null,null,5000,'75% në 30 min (Super Fast Charging 3.0)',null),
('telefon','Samsung','Galaxy S26+','samsung-galaxy-s26-plus','Shkurt 2026','Android 16',6.7,'Dynamic AMOLED 2X',null,120,'Exynos 2600 / Snapdragon 8 Elite Gen 5',null,null,null,null,4900,null,null),
('telefon','Samsung','Galaxy S26','samsung-galaxy-s26','Shkurt 2026','Android 16',6.3,'Dynamic AMOLED 2X',null,120,'Exynos 2600 / Snapdragon 8 Elite Gen 5',null,null,null,null,4300,null,null),
('telefon','Google','Pixel 10 Pro XL','google-pixel-10-pro-xl','Gusht 2025','Android 16',6.8,'LTPO OLED Super Actua','2992×1344',120,'Google Tensor G5','16','256 GB – 1 TB','50 MP + 48 MP ultra-wide + 48 MP 5x','42 MP',5200,'70% në 30 min (45W)',232),
('telefon','Google','Pixel 10 Pro','google-pixel-10-pro','Gusht 2025','Android 16',6.3,'LTPO OLED Super Actua','2856×1280',120,'Google Tensor G5','16','128 GB – 1 TB','50 MP + 48 MP ultra-wide + 48 MP 5x','42 MP',4870,'55% në 30 min (30W)',207)
on conflict (slug) do nothing;
