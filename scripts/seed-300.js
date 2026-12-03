// 300 телефони нав ба база илова мекунад: 100 iPhone + 200 бренди дигар.
// Истифода: node --env-file-if-exists=.env scripts/seed-300.js
// Такрор иҷро кардан бехатар аст — телефонҳое, ки аллакай ҳастанд (аз рӯи ном), илова намешаванд.
const db = require('../db');

// [модел, экран, протсессор, RAM, камера, батарея, нархи пойгоҳӣ (смн), хотираҳо, рангҳо, расм]
const APPLE = [
  ['iPhone 11', '6.1" LCD', 'A13 Bionic', '4 GB', '12+12 MP', '3110 mAh', 3800, ['64 GB', '128 GB'], ['Black', 'White', 'Purple'], 'iphone-15'],
  ['iPhone SE (2022)', '4.7" LCD', 'A15 Bionic', '4 GB', '12 MP', '2018 mAh', 3500, ['64 GB', '128 GB'], ['Midnight', 'Red'], 'iphone-15'],
  ['iPhone 12', '6.1" OLED', 'A14 Bionic', '4 GB', '12+12 MP', '2815 mAh', 4800, ['64 GB', '128 GB', '256 GB'], ['Black', 'Blue', 'White'], 'iphone-15'],
  ['iPhone 12 Pro Max', '6.7" OLED', 'A14 Bionic', '6 GB', '12+12+12 MP', '3687 mAh', 6500, ['128 GB', '256 GB'], ['Pacific Blue', 'Graphite'], 'iphone-16-pro'],
  ['iPhone 13', '6.1" OLED', 'A15 Bionic', '4 GB', '12+12 MP', '3240 mAh', 6000, ['128 GB', '256 GB', '512 GB'], ['Midnight', 'Starlight', 'Blue', 'Pink'], 'iphone-15'],
  ['iPhone 13 Pro', '6.1" OLED 120Hz', 'A15 Bionic', '6 GB', '12+12+12 MP', '3095 mAh', 7500, ['128 GB', '256 GB'], ['Sierra Blue', 'Graphite'], 'iphone-16-pro'],
  ['iPhone 13 Pro Max', '6.7" OLED 120Hz', 'A15 Bionic', '6 GB', '12+12+12 MP', '4352 mAh', 8500, ['128 GB', '256 GB', '512 GB'], ['Sierra Blue', 'Gold'], 'iphone-16-pro'],
  ['iPhone 14', '6.1" OLED', 'A15 Bionic', '6 GB', '12+12 MP', '3279 mAh', 7000, ['128 GB', '256 GB'], ['Midnight', 'Purple', 'Blue'], 'iphone-15'],
  ['iPhone 14 Plus', '6.7" OLED', 'A15 Bionic', '6 GB', '12+12 MP', '4325 mAh', 7800, ['128 GB', '256 GB'], ['Midnight', 'Starlight'], 'iphone-15'],
  ['iPhone 14 Pro', '6.1" OLED 120Hz', 'A16 Bionic', '6 GB', '48+12+12 MP', '3200 mAh', 9500, ['128 GB', '256 GB'], ['Deep Purple', 'Space Black'], 'iphone-16-pro'],
  ['iPhone 14 Pro Max', '6.7" OLED 120Hz', 'A16 Bionic', '6 GB', '48+12+12 MP', '4323 mAh', 10500, ['128 GB', '256 GB', '512 GB'], ['Deep Purple', 'Gold'], 'iphone-16-pro'],
  ['iPhone 15', '6.1" OLED', 'A16 Bionic', '6 GB', '48+12 MP', '3349 mAh', 10200, ['128 GB', '256 GB', '512 GB'], ['Black', 'Blue', 'Pink', 'Green'], 'iphone-15'],
  ['iPhone 15 Plus', '6.7" OLED', 'A16 Bionic', '6 GB', '48+12 MP', '4383 mAh', 11200, ['128 GB', '256 GB'], ['Black', 'Yellow'], 'iphone-15'],
  ['iPhone 15 Pro', '6.1" OLED 120Hz', 'A17 Pro', '8 GB', '48+12+12 MP', '3274 mAh', 12500, ['128 GB', '256 GB', '512 GB'], ['Natural Titanium', 'Blue Titanium'], 'iphone-16-pro'],
  ['iPhone 15 Pro Max', '6.7" OLED 120Hz', 'A17 Pro', '8 GB', '48+12+12 MP', '4441 mAh', 14000, ['256 GB', '512 GB', '1 TB'], ['Natural Titanium', 'Black Titanium'], 'iphone-16-pro'],
  ['iPhone 16e', '6.1" OLED', 'A18', '8 GB', '48 MP', '4005 mAh', 8500, ['128 GB', '256 GB', '512 GB'], ['Black', 'White'], 'iphone-15'],
  ['iPhone 16', '6.1" OLED', 'A18', '8 GB', '48+12 MP', '3561 mAh', 11500, ['128 GB', '256 GB', '512 GB'], ['Black', 'Ultramarine', 'Teal', 'Pink'], 'iphone-15'],
  ['iPhone 16 Plus', '6.7" OLED', 'A18', '8 GB', '48+12 MP', '4674 mAh', 12800, ['128 GB', '256 GB'], ['Ultramarine', 'White'], 'iphone-15'],
  ['iPhone 16 Pro', '6.3" OLED 120Hz', 'A18 Pro', '8 GB', '48+48+12 MP', '3582 mAh', 13300, ['128 GB', '256 GB', '512 GB', '1 TB'], ['Desert Titanium', 'Natural Titanium', 'Black Titanium'], 'iphone-16-pro'],
  ['iPhone 16 Pro Max', '6.9" OLED 120Hz', 'A18 Pro', '8 GB', '48+48+12 MP', '4685 mAh', 16000, ['256 GB', '512 GB', '1 TB'], ['Desert Titanium', 'Natural Titanium', 'Black Titanium'], 'iphone-16-pro'],
  ['iPhone 17', '6.3" OLED 120Hz', 'A19', '8 GB', '48+48 MP', '3692 mAh', 12500, ['256 GB', '512 GB'], ['Black', 'Lavender', 'Sage', 'Mist Blue'], 'iphone-15'],
  ['iPhone Air', '6.5" OLED 120Hz', 'A19 Pro', '12 GB', '48 MP', '3149 mAh', 15000, ['256 GB', '512 GB', '1 TB'], ['Space Black', 'Sky Blue', 'Cloud White'], 'iphone-15'],
  ['iPhone 17 Pro', '6.3" OLED 120Hz', 'A19 Pro', '12 GB', '48+48+48 MP', '4252 mAh', 16500, ['256 GB', '512 GB', '1 TB'], ['Cosmic Orange', 'Deep Blue', 'Silver'], 'iphone-16-pro'],
  ['iPhone 17 Pro Max', '6.9" OLED 120Hz', 'A19 Pro', '12 GB', '48+48+48 MP', '4832 mAh', 18500, ['256 GB', '512 GB', '1 TB', '2 TB'], ['Cosmic Orange', 'Deep Blue', 'Silver'], 'iphone-16-pro'],
];

// [бренд, модел, экран, протсессор, RAM, камера, батарея, нарх, хотираҳо, рангҳо, расм]
const OTHERS = [
  ['Samsung', 'Galaxy S25 Ultra', '6.9" AMOLED 120Hz', 'Snapdragon 8 Elite', '12 GB', '200+50+50+10 MP', '5000 mAh', 15500, ['256 GB', '512 GB', '1 TB'], ['Titanium Black', 'Titanium Silverblue'], 'galaxy-s24-ultra'],
  ['Samsung', 'Galaxy S25+', '6.7" AMOLED 120Hz', 'Snapdragon 8 Elite', '12 GB', '50+12+10 MP', '4900 mAh', 12000, ['256 GB', '512 GB'], ['Navy', 'Icyblue'], 'galaxy-s24-ultra'],
  ['Samsung', 'Galaxy S25', '6.2" AMOLED 120Hz', 'Snapdragon 8 Elite', '12 GB', '50+12+10 MP', '4000 mAh', 10000, ['128 GB', '256 GB'], ['Navy', 'Mint'], 'galaxy-s24-ultra'],
  ['Samsung', 'Galaxy S25 Edge', '6.7" AMOLED 120Hz', 'Snapdragon 8 Elite', '12 GB', '200+12 MP', '3900 mAh', 12500, ['256 GB', '512 GB'], ['Titanium Silver', 'Titanium Jetblack'], 'galaxy-s24-ultra'],
  ['Samsung', 'Galaxy S24 FE', '6.7" AMOLED 120Hz', 'Exynos 2400e', '8 GB', '50+12+8 MP', '4700 mAh', 6800, ['128 GB', '256 GB'], ['Blue', 'Mint'], 'galaxy-a55'],
  ['Samsung', 'Galaxy S24+', '6.7" AMOLED 120Hz', 'Exynos 2400', '12 GB', '50+12+10 MP', '4900 mAh', 10500, ['256 GB', '512 GB'], ['Onyx Black', 'Cobalt Violet'], 'galaxy-s24-ultra'],
  ['Samsung', 'Galaxy S23', '6.1" AMOLED 120Hz', 'Snapdragon 8 Gen 2', '8 GB', '50+12+10 MP', '3900 mAh', 7500, ['128 GB', '256 GB'], ['Phantom Black', 'Cream'], 'galaxy-s24-ultra'],
  ['Samsung', 'Galaxy S23 FE', '6.4" AMOLED 120Hz', 'Exynos 2200', '8 GB', '50+12+8 MP', '4500 mAh', 5500, ['128 GB', '256 GB'], ['Mint', 'Graphite'], 'galaxy-a55'],
  ['Samsung', 'Galaxy Z Fold7', '8.0" AMOLED 120Hz', 'Snapdragon 8 Elite', '12 GB', '200+12+10 MP', '4400 mAh', 21000, ['256 GB', '512 GB'], ['Blue Shadow', 'Jetblack'], 'galaxy-s24-ultra'],
  ['Samsung', 'Galaxy Z Flip7', '6.9" AMOLED 120Hz', 'Exynos 2500', '12 GB', '50+12 MP', '4300 mAh', 12500, ['256 GB', '512 GB'], ['Blue Shadow', 'Coralred'], 'galaxy-s24-ultra'],
  ['Samsung', 'Galaxy Z Fold6', '7.6" AMOLED 120Hz', 'Snapdragon 8 Gen 3', '12 GB', '50+12+10 MP', '4400 mAh', 18000, ['256 GB', '512 GB'], ['Silver Shadow', 'Navy'], 'galaxy-s24-ultra'],
  ['Samsung', 'Galaxy Z Flip6', '6.7" AMOLED 120Hz', 'Snapdragon 8 Gen 3', '12 GB', '50+12 MP', '4000 mAh', 11000, ['256 GB', '512 GB'], ['Mint', 'Yellow'], 'galaxy-s24-ultra'],
  ['Samsung', 'Galaxy A56', '6.7" AMOLED 120Hz', 'Exynos 1580', '8 GB', '50+12+5 MP', '5000 mAh', 4800, ['128 GB', '256 GB'], ['Awesome Graphite', 'Awesome Lightgray'], 'galaxy-a55'],
  ['Samsung', 'Galaxy A36', '6.7" AMOLED 120Hz', 'Snapdragon 6 Gen 3', '8 GB', '50+8+5 MP', '5000 mAh', 3900, ['128 GB', '256 GB'], ['Awesome Black', 'Awesome Lavender'], 'galaxy-a55'],
  ['Samsung', 'Galaxy A35', '6.6" AMOLED 120Hz', 'Exynos 1380', '8 GB', '50+8+5 MP', '5000 mAh', 3500, ['128 GB', '256 GB'], ['Awesome Navy', 'Awesome Lilac'], 'galaxy-a55'],
  ['Samsung', 'Galaxy A26', '6.7" AMOLED 120Hz', 'Exynos 1380', '6 GB', '50+8+2 MP', '5000 mAh', 2900, ['128 GB', '256 GB'], ['Black', 'White'], 'galaxy-a55'],
  ['Samsung', 'Galaxy A16', '6.7" AMOLED 90Hz', 'Exynos 1330', '4 GB', '50+5+2 MP', '5000 mAh', 2100, ['128 GB'], ['Black', 'Light Green'], 'galaxy-a55'],
  ['Samsung', 'Galaxy A06', '6.7" LCD', 'Helio G85', '4 GB', '50+2 MP', '5000 mAh', 1300, ['64 GB', '128 GB'], ['Black', 'Light Blue'], 'galaxy-a55'],
  ['Xiaomi', 'Xiaomi 15 Ultra', '6.73" AMOLED 120Hz', 'Snapdragon 8 Elite', '16 GB', '50+50+50+200 MP', '5410 mAh', 15000, ['512 GB', '1 TB'], ['Black', 'Silver Chrome'], 'xiaomi-14'],
  ['Xiaomi', 'Xiaomi 15', '6.36" AMOLED 120Hz', 'Snapdragon 8 Elite', '12 GB', '50+50+60 MP', '5240 mAh', 10500, ['256 GB', '512 GB'], ['Black', 'Green'], 'xiaomi-14'],
  ['Xiaomi', 'Xiaomi 14 Ultra', '6.73" AMOLED 120Hz', 'Snapdragon 8 Gen 3', '16 GB', '50+50+50+50 MP', '5000 mAh', 12500, ['512 GB'], ['Black', 'White'], 'xiaomi-14'],
  ['Xiaomi', 'Xiaomi 14T Pro', '6.67" AMOLED 144Hz', 'Dimensity 9300+', '12 GB', '50+50+12 MP', '5000 mAh', 8500, ['256 GB', '512 GB'], ['Titan Black', 'Titan Blue'], 'xiaomi-14'],
  ['Xiaomi', 'Xiaomi 14T', '6.67" AMOLED 144Hz', 'Dimensity 8300 Ultra', '12 GB', '50+50+12 MP', '5000 mAh', 6200, ['256 GB', '512 GB'], ['Titan Gray', 'Lemon Green'], 'xiaomi-14'],
  ['Xiaomi', 'Xiaomi 13T', '6.67" AMOLED 144Hz', 'Dimensity 8200 Ultra', '8 GB', '50+50+12 MP', '5000 mAh', 4800, ['256 GB'], ['Black', 'Alpine Blue'], 'xiaomi-14'],
  ['Xiaomi', 'Redmi Note 14 Pro+', '6.67" AMOLED 120Hz', 'Snapdragon 7s Gen 3', '12 GB', '200+8+2 MP', '5110 mAh', 4500, ['256 GB', '512 GB'], ['Midnight Black', 'Lavender Purple'], 'redmi-note-13-pro'],
  ['Xiaomi', 'Redmi Note 14 Pro', '6.67" AMOLED 120Hz', 'Helio G100 Ultra', '8 GB', '200+8+2 MP', '5500 mAh', 3500, ['256 GB', '512 GB'], ['Midnight Black', 'Ocean Blue'], 'redmi-note-13-pro'],
  ['Xiaomi', 'Redmi Note 14', '6.67" AMOLED 120Hz', 'Helio G99 Ultra', '6 GB', '108+2+2 MP', '5500 mAh', 2300, ['128 GB', '256 GB'], ['Midnight Black', 'Mist Purple'], 'redmi-note-13-pro'],
  ['Xiaomi', 'Redmi Note 13 Pro+', '6.67" AMOLED 120Hz', 'Dimensity 7200 Ultra', '12 GB', '200+8+2 MP', '5000 mAh', 4200, ['256 GB', '512 GB'], ['Midnight Black', 'Aurora Purple'], 'redmi-note-13-pro'],
  ['Xiaomi', 'Redmi Note 13', '6.67" AMOLED 120Hz', 'Snapdragon 685', '6 GB', '108+8+2 MP', '5000 mAh', 2000, ['128 GB', '256 GB'], ['Midnight Black', 'Ice Blue'], 'redmi-note-13-pro'],
  ['Xiaomi', 'Redmi 13', '6.79" LCD 90Hz', 'Helio G91 Ultra', '6 GB', '108+2 MP', '5030 mAh', 1600, ['128 GB', '256 GB'], ['Midnight Black', 'Ocean Blue'], 'redmi-note-13-pro'],
  ['Xiaomi', 'Redmi 13C', '6.74" LCD 90Hz', 'Helio G85', '4 GB', '50+2 MP', '5000 mAh', 1200, ['128 GB'], ['Midnight Black', 'Clover Green'], 'redmi-note-13-pro'],
  ['Xiaomi', 'Redmi A3', '6.71" LCD 90Hz', 'Helio G36', '3 GB', '8 MP', '5000 mAh', 950, ['64 GB'], ['Midnight Black', 'Lake Blue'], 'redmi-note-13-pro'],
  ['Xiaomi', 'POCO F7 Pro', '6.67" AMOLED 120Hz', 'Snapdragon 8 Gen 3', '12 GB', '50+8 MP', '6000 mAh', 6800, ['256 GB', '512 GB'], ['Black', 'Silver'], 'redmi-note-13-pro'],
  ['Xiaomi', 'POCO F6 Pro', '6.67" AMOLED 120Hz', 'Snapdragon 8 Gen 2', '12 GB', '50+8+2 MP', '5000 mAh', 5800, ['256 GB', '512 GB'], ['Black', 'White'], 'redmi-note-13-pro'],
  ['Xiaomi', 'POCO F6', '6.67" AMOLED 120Hz', 'Snapdragon 8s Gen 3', '8 GB', '50+8 MP', '5000 mAh', 4500, ['256 GB', '512 GB'], ['Black', 'Titanium'], 'redmi-note-13-pro'],
  ['Xiaomi', 'POCO X7 Pro', '6.67" AMOLED 120Hz', 'Dimensity 8400 Ultra', '8 GB', '50+8 MP', '6000 mAh', 4000, ['256 GB', '512 GB'], ['Black', 'Yellow'], 'redmi-note-13-pro'],
  ['Xiaomi', 'POCO X6 Pro', '6.67" AMOLED 120Hz', 'Dimensity 8300 Ultra', '8 GB', '64+8+2 MP', '5000 mAh', 3500, ['256 GB', '512 GB'], ['Black', 'Grey'], 'redmi-note-13-pro'],
  ['Xiaomi', 'POCO M6 Pro', '6.67" AMOLED 120Hz', 'Helio G99 Ultra', '8 GB', '64+8+2 MP', '5000 mAh', 2200, ['256 GB', '512 GB'], ['Black', 'Purple'], 'redmi-note-13-pro'],
  ['Google', 'Pixel 10 Pro XL', '6.8" OLED 120Hz', 'Tensor G5', '16 GB', '50+48+48 MP', '5200 mAh', 14000, ['256 GB', '512 GB'], ['Obsidian', 'Moonstone'], 'pixel-9'],
  ['Google', 'Pixel 10 Pro', '6.3" OLED 120Hz', 'Tensor G5', '16 GB', '50+48+48 MP', '4870 mAh', 12000, ['128 GB', '256 GB'], ['Obsidian', 'Porcelain'], 'pixel-9'],
  ['Google', 'Pixel 10', '6.3" OLED 120Hz', 'Tensor G5', '12 GB', '48+13+10.8 MP', '4970 mAh', 9000, ['128 GB', '256 GB'], ['Obsidian', 'Indigo'], 'pixel-9'],
  ['Google', 'Pixel 9 Pro XL', '6.8" OLED 120Hz', 'Tensor G4', '16 GB', '50+48+48 MP', '5060 mAh', 12000, ['128 GB', '256 GB'], ['Obsidian', 'Hazel'], 'pixel-9'],
  ['Google', 'Pixel 9 Pro', '6.3" OLED 120Hz', 'Tensor G4', '16 GB', '50+48+48 MP', '4700 mAh', 10500, ['128 GB', '256 GB'], ['Obsidian', 'Rose Quartz'], 'pixel-9'],
  ['Google', 'Pixel 9a', '6.3" OLED 120Hz', 'Tensor G4', '8 GB', '48+13 MP', '5100 mAh', 5500, ['128 GB', '256 GB'], ['Obsidian', 'Iris'], 'pixel-9'],
  ['Google', 'Pixel 8 Pro', '6.7" OLED 120Hz', 'Tensor G3', '12 GB', '50+48+48 MP', '5050 mAh', 8000, ['128 GB', '256 GB'], ['Obsidian', 'Bay'], 'pixel-9'],
  ['Google', 'Pixel 8', '6.2" OLED 120Hz', 'Tensor G3', '8 GB', '50+12 MP', '4575 mAh', 6000, ['128 GB', '256 GB'], ['Obsidian', 'Hazel'], 'pixel-9'],
  ['Google', 'Pixel 8a', '6.1" OLED 120Hz', 'Tensor G3', '8 GB', '64+13 MP', '4492 mAh', 4500, ['128 GB'], ['Obsidian', 'Bay'], 'pixel-9'],
  ['Honor', 'Honor Magic7 Pro', '6.8" OLED 120Hz', 'Snapdragon 8 Elite', '12 GB', '50+50+200 MP', '5850 mAh', 12000, ['512 GB'], ['Black', 'Lunar Shadow Grey'], ''],
  ['Honor', 'Honor Magic6 Pro', '6.8" OLED 120Hz', 'Snapdragon 8 Gen 3', '12 GB', '50+50+180 MP', '5600 mAh', 10000, ['512 GB'], ['Black', 'Epi Green'], ''],
  ['Honor', 'Honor 400 Pro', '6.7" AMOLED 120Hz', 'Snapdragon 8 Gen 3', '12 GB', '200+50+12 MP', '5300 mAh', 7500, ['512 GB'], ['Midnight Black', 'Lunar Grey'], ''],
  ['Honor', 'Honor 400', '6.55" AMOLED 120Hz', 'Snapdragon 7 Gen 4', '8 GB', '200+12 MP', '5300 mAh', 5200, ['256 GB', '512 GB'], ['Midnight Black', 'Desert Gold'], ''],
  ['Honor', 'Honor 200 Pro', '6.78" OLED 120Hz', 'Snapdragon 8s Gen 3', '12 GB', '50+50+12 MP', '5200 mAh', 6500, ['512 GB'], ['Black', 'Ocean Cyan'], ''],
  ['Honor', 'Honor X9c', '6.78" AMOLED 120Hz', 'Snapdragon 6 Gen 1', '8 GB', '108+5 MP', '6600 mAh', 3500, ['256 GB'], ['Titanium Black', 'Jade Cyan'], ''],
  ['Honor', 'Honor X8c', '6.7" AMOLED 120Hz', 'Snapdragon 685', '8 GB', '108+5 MP', '5000 mAh', 2600, ['256 GB'], ['Midnight Black', 'Moonlight White'], ''],
  ['Honor', 'Honor X6b', '6.56" LCD 90Hz', 'Helio G85', '4 GB', '50+2 MP', '5200 mAh', 1300, ['128 GB'], ['Midnight Black', 'Forest Green'], ''],
  ['OnePlus', 'OnePlus 13', '6.82" AMOLED 120Hz', 'Snapdragon 8 Elite', '12 GB', '50+50+50 MP', '6000 mAh', 10500, ['256 GB', '512 GB'], ['Black Eclipse', 'Arctic Dawn'], ''],
  ['OnePlus', 'OnePlus 13R', '6.78" AMOLED 120Hz', 'Snapdragon 8 Gen 3', '12 GB', '50+50+8 MP', '6000 mAh', 7000, ['256 GB'], ['Nebula Noir', 'Astral Trail'], ''],
  ['OnePlus', 'OnePlus 12', '6.82" AMOLED 120Hz', 'Snapdragon 8 Gen 3', '12 GB', '50+64+48 MP', '5400 mAh', 8500, ['256 GB', '512 GB'], ['Silky Black', 'Flowy Emerald'], ''],
  ['OnePlus', 'OnePlus Nord 4', '6.74" AMOLED 120Hz', 'Snapdragon 7+ Gen 3', '8 GB', '50+8 MP', '5500 mAh', 4500, ['128 GB', '256 GB'], ['Obsidian Midnight', 'Mercurial Silver'], ''],
  ['OnePlus', 'OnePlus Nord CE4', '6.7" AMOLED 120Hz', 'Snapdragon 7 Gen 3', '8 GB', '50+8 MP', '5500 mAh', 3300, ['128 GB', '256 GB'], ['Dark Chrome', 'Celadon Marble'], ''],
  ['Huawei', 'Huawei Pura 70 Pro', '6.8" OLED 120Hz', 'Kirin 9010', '12 GB', '50+48+12.5 MP', '5050 mAh', 11000, ['512 GB'], ['Black', 'White'], ''],
  ['Huawei', 'Huawei nova 13 Pro', '6.76" OLED 120Hz', 'Kirin 8000', '12 GB', '50+12+8 MP', '5000 mAh', 6000, ['256 GB', '512 GB'], ['Black', 'Lavender'], ''],
  ['Huawei', 'Huawei nova 12s', '6.7" OLED 120Hz', 'Snapdragon 778G', '8 GB', '50+8+2 MP', '4500 mAh', 4000, ['256 GB'], ['Black', 'Blue'], ''],
  ['Huawei', 'Huawei nova Y72', '6.75" LCD 90Hz', 'Snapdragon 680', '8 GB', '50+2 MP', '6000 mAh', 2000, ['128 GB', '256 GB'], ['Black', 'White'], ''],
  ['Realme', 'Realme GT 7 Pro', '6.78" AMOLED 120Hz', 'Snapdragon 8 Elite', '12 GB', '50+50+8 MP', '6500 mAh', 9000, ['256 GB', '512 GB'], ['Galaxy Grey', 'Mars Orange'], ''],
  ['Realme', 'Realme GT 6', '6.78" AMOLED 120Hz', 'Snapdragon 8s Gen 3', '12 GB', '50+50+8 MP', '5500 mAh', 6000, ['256 GB', '512 GB'], ['Razor Green', 'Fluid Silver'], ''],
  ['Realme', 'Realme 13 Pro+', '6.7" AMOLED 120Hz', 'Snapdragon 7s Gen 2', '12 GB', '50+50+8 MP', '5200 mAh', 4500, ['256 GB', '512 GB'], ['Emerald Green', 'Monet Gold'], ''],
  ['Realme', 'Realme 12 Pro+', '6.7" AMOLED 120Hz', 'Snapdragon 7s Gen 2', '8 GB', '50+64+8 MP', '5000 mAh', 4000, ['256 GB'], ['Submarine Blue', 'Navigator Beige'], ''],
  ['Realme', 'Realme C67', '6.72" LCD 90Hz', 'Snapdragon 685', '6 GB', '108+2 MP', '5000 mAh', 1700, ['128 GB', '256 GB'], ['Black Rock', 'Sunny Oasis'], ''],
  ['Vivo', 'Vivo X200 Pro', '6.78" AMOLED 120Hz', 'Dimensity 9400', '16 GB', '50+50+200 MP', '6000 mAh', 12500, ['512 GB'], ['Titanium Grey', 'Cosmos Black'], ''],
  ['Vivo', 'Vivo X100 Pro', '6.78" AMOLED 120Hz', 'Dimensity 9300', '16 GB', '50+50+50 MP', '5400 mAh', 9500, ['512 GB'], ['Asteroid Black', 'Startrail Blue'], ''],
  ['Vivo', 'Vivo V40', '6.78" AMOLED 120Hz', 'Snapdragon 7 Gen 3', '12 GB', '50+50 MP', '5500 mAh', 5000, ['256 GB', '512 GB'], ['Stellar Silver', 'Lotus Purple'], ''],
  ['Vivo', 'Vivo Y29', '6.68" LCD 120Hz', 'Dimensity 6300', '6 GB', '50+0.08 MP', '5500 mAh', 1900, ['128 GB', '256 GB'], ['Diamond Black', 'Titanium Gold'], ''],
  ['Oppo', 'Oppo Find X8 Pro', '6.78" AMOLED 120Hz', 'Dimensity 9400', '16 GB', '50+50+50+50 MP', '5910 mAh', 13000, ['512 GB'], ['Space Black', 'Pearl White'], ''],
  ['Oppo', 'Oppo Find X8', '6.59" AMOLED 120Hz', 'Dimensity 9400', '12 GB', '50+50+50 MP', '5630 mAh', 10000, ['256 GB', '512 GB'], ['Space Black', 'Star Grey'], ''],
  ['Oppo', 'Oppo Reno13 Pro', '6.83" AMOLED 120Hz', 'Dimensity 8350', '12 GB', '50+50+8 MP', '5800 mAh', 6500, ['512 GB'], ['Graphite Grey', 'Mist Lavender'], ''],
  ['Oppo', 'Oppo Reno12', '6.7" AMOLED 120Hz', 'Dimensity 7300', '12 GB', '50+8+2 MP', '5000 mAh', 4500, ['256 GB', '512 GB'], ['Black Brown', 'Astro Silver'], ''],
  ['Oppo', 'Oppo A80', '6.67" LCD 120Hz', 'Dimensity 6300', '8 GB', '50+2 MP', '5100 mAh', 2400, ['256 GB'], ['Starry Black', 'Sunset Red'], ''],
  ['Tecno', 'Tecno Camon 30 Pro', '6.78" AMOLED 144Hz', 'Dimensity 8200 Ultimate', '12 GB', '50+50+2 MP', '5000 mAh', 3800, ['512 GB'], ['Basaltic Dark', 'Iceland Basaltic'], ''],
  ['Tecno', 'Tecno Camon 30', '6.78" AMOLED 120Hz', 'Helio G99 Ultimate', '8 GB', '50+2 MP', '5000 mAh', 2500, ['256 GB'], ['Basaltic Dark', 'Uyuni Salt White'], ''],
  ['Tecno', 'Tecno Pova 6 Pro', '6.78" AMOLED 120Hz', 'Dimensity 6080', '12 GB', '108+2 MP', '6000 mAh', 2600, ['256 GB'], ['Meteorite Grey', 'Comet Green'], ''],
  ['Tecno', 'Tecno Spark 30 Pro', '6.78" AMOLED 120Hz', 'Helio G100', '8 GB', '108 MP', '5000 mAh', 1900, ['128 GB', '256 GB'], ['Obsidian Edge', 'Arctic Glow'], ''],
  ['Tecno', 'Tecno Spark Go 1', '6.67" LCD 120Hz', 'Unisoc T615', '4 GB', '13 MP', '5000 mAh', 950, ['64 GB', '128 GB'], ['Startrail Black', 'Glittery White'], ''],
  ['Infinix', 'Infinix Zero 40', '6.78" AMOLED 144Hz', 'Dimensity 8200 Ultimate', '12 GB', '108+50+2 MP', '5000 mAh', 3900, ['512 GB'], ['Moving Titanium', 'Rock Black'], ''],
  ['Infinix', 'Infinix Note 40 Pro', '6.78" AMOLED 120Hz', 'Helio G99 Ultimate', '8 GB', '108+2+2 MP', '5000 mAh', 2600, ['256 GB'], ['Obsidian Black', 'Vintage Green'], ''],
  ['Infinix', 'Infinix Hot 50 Pro+', '6.78" AMOLED 120Hz', 'Helio G100', '8 GB', '50+2 MP', '5000 mAh', 2000, ['256 GB'], ['Sleek Black', 'Titanium Grey'], ''],
  ['Infinix', 'Infinix Smart 9', '6.7" LCD 120Hz', 'Helio G81', '4 GB', '13 MP', '5000 mAh', 1000, ['64 GB', '128 GB'], ['Metallic Black', 'Mint Green'], ''],
  ['Nothing', 'Nothing Phone (3)', '6.67" AMOLED 120Hz', 'Snapdragon 8s Gen 4', '12 GB', '50+50+50 MP', '5150 mAh', 9000, ['256 GB', '512 GB'], ['Black', 'White'], ''],
  ['Nothing', 'Nothing Phone (3a) Pro', '6.77" AMOLED 120Hz', 'Snapdragon 7s Gen 3', '12 GB', '50+50+8 MP', '5000 mAh', 5000, ['256 GB'], ['Black', 'Grey'], ''],
  ['Nothing', 'Nothing Phone (3a)', '6.77" AMOLED 120Hz', 'Snapdragon 7s Gen 3', '8 GB', '50+50+8 MP', '5000 mAh', 4000, ['128 GB', '256 GB'], ['Black', 'White', 'Blue'], ''],
  ['Nothing', 'CMF Phone 2 Pro', '6.77" AMOLED 120Hz', 'Dimensity 7300 Pro', '8 GB', '50+50+8 MP', '5000 mAh', 2900, ['128 GB', '256 GB'], ['Black', 'Orange'], ''],
  ['Motorola', 'Motorola Edge 50 Ultra', '6.7" pOLED 144Hz', 'Snapdragon 8s Gen 3', '12 GB', '50+50+64 MP', '4500 mAh', 8000, ['512 GB'], ['Forest Grey', 'Peach Fuzz'], ''],
  ['Motorola', 'Motorola Edge 50 Pro', '6.7" pOLED 144Hz', 'Snapdragon 7 Gen 3', '12 GB', '50+13+10 MP', '4500 mAh', 4800, ['256 GB', '512 GB'], ['Black Beauty', 'Moonlight Pearl'], ''],
  ['Motorola', 'Moto G85', '6.67" pOLED 120Hz', 'Snapdragon 6s Gen 3', '8 GB', '50+8 MP', '5000 mAh', 2800, ['256 GB'], ['Cobalt Blue', 'Olive Green'], ''],
  ['Motorola', 'Moto G35', '6.72" LCD 120Hz', 'Unisoc T760', '4 GB', '50+8 MP', '5000 mAh', 1500, ['128 GB'], ['Midnight Black', 'Leaf Green'], ''],
];

// Тасодуфии такроршаванда (ҳар бор ҳамон натиҷа)
let seed = 20261203;
const rnd = () => ((seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296);
const pick = (a) => a[Math.floor(rnd() * a.length)];
const r100 = (n) => Math.round(n / 100) * 100;

// Ҳар модел → ҳамаи вариантҳо (хотира × ранг), баъд «давр ба давр» интихоб мекунем, то ҳама моделҳо бошанд
function variants(models, count) {
  const lists = models.map((m) => {
    const out = [];
    m.storages.forEach((st, si) => m.colors.forEach((color) => out.push({ ...m, storage: st, color, step: si })));
    return out;
  });
  const res = [];
  for (let round = 0; res.length < count; round++) {
    let added = false;
    for (const l of lists) if (l[round] && res.length < count) { res.push(l[round]); added = true; }
    if (!added) break;
  }
  return res;
}

const toModel = (brand, [model, screen, cpu, ram, camera, battery, price, storages, colors, img]) =>
  ({ brand, model, screen, cpu, ram, camera, battery, price, storages, colors, img });

const DESC = {
  flag: (v) => `Флагмани ${v.brand}: протсессори ${v.cpu}, камераи ${v.camera} ва экрани ${v.screen}.`,
  mid: (v) => `Тавозуни беҳтарини нарх ва сифат — экрани ${v.screen} ва батареяи ${v.battery}.`,
  low: (v) => `Телефони боэътимод ва арзон барои ҳар рӯз — батареяи ${v.battery} ва ${v.storage} хотира.`,
};

(async () => {
  await db.ready;
  const cats = Object.fromEntries((await db.all('SELECT id, name FROM categories')).map((c) => [c.name, c.id]));
  const have = new Set((await db.all('SELECT name FROM products')).map((p) => p.name));

  const list = [
    ...variants(APPLE.map((m) => toModel('Apple', m)), 100),
    ...variants(OTHERS.map(([brand, ...rest]) => toModel(brand, rest)), 200),
  ];

  const rows = [];
  for (const v of list) {
    const name = `${v.model} ${v.storage} · ${v.color}`;
    if (have.has(name)) continue;
    const price = r100(v.price * (1 + 0.12 * v.step));
    const tier = price >= 9000 ? 'flag' : price >= 3500 ? 'mid' : 'low';
    const catId = cats[{ flag: 'Флагманҳо', mid: 'Миёна', low: 'Арзон' }[tier]] ?? null;
    const old = rnd() < 0.3 ? r100(price * (1.05 + rnd() * 0.15)) : null;
    const rating = Math.round((4 + rnd() * 0.9) * 10) / 10;
    const reviews = Math.floor(rnd() * 240);
    const stock = rnd() < 0.08 ? 0 : 1 + Math.floor(rnd() * 30);
    rows.push([`INSERT INTO products (name,brand,category_id,price,old_price,stock,image,description,screen,cpu,ram,storage,camera,battery,rating,reviews)
                VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)`,
      name, v.brand, catId, price, old, stock, v.img ? `/img/phones/${v.img}.jpg` : '', DESC[tier](v),
      v.screen, v.cpu, v.ram, v.storage, v.camera, v.battery, rating, reviews]);
  }

  for (let i = 0; i < rows.length; i += 50) {
    await db.batch(rows.slice(i, i + 50));
    console.log(`… ${Math.min(i + 50, rows.length)} / ${rows.length}`);
  }
  const apple = list.filter((v) => v.brand === 'Apple').length;
  console.log(`✔ Илова шуд: ${rows.length} (iPhone: ${apple}, дигар: ${list.length - apple}); ҳамагӣ дар база: ${(await db.get('SELECT COUNT(*) c FROM products')).c}`);
})().catch((e) => { console.error('✖', e.message); process.exit(1); });
