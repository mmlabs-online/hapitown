# Kho hình · Danh mục

Nơi để hình gốc dùng dần cho game. Kho chỉ nằm trên máy, mỗi thư mục làm việc có một bản riêng tại `assets/kho/`. Git chỉ giữ tệp danh mục này, vì các gói thuộc về tác giả của chúng.

- Mở [Kho hình](index.html) bằng trình duyệt. Chọn nhóm hoặc tìm theo tên tệp, gói và từ khóa tiếng Việt có dấu hoặc không dấu. Lọc theo kích thước tệp ảnh hoặc chọn nhóm. Mỗi trang hiện tối đa 96 hình. Bấm thẻ gói để xem hình và mở tài liệu khi có.
- Trong thư mục dự án, chạy `python3 tools/import-kho.py` với Python 3.9+ để nhập các gói ZIP đã biết. Gói 7z cần thêm bsdtar. Có thể truyền đường dẫn thư mục nguồn làm tham số. Công cụ giữ nguyên bản gốc, lưu một bản vào `_goc`, bỏ qua ZIP trùng nội dung, báo gói chưa biết và tạo lại mục lục.
- **Thêm gói mới:** bung vào `kho/<nhóm>/<tên-gói>/`, để tệp nén gốc trong `kho/_goc/`, chạy `node tools/kho.js`, rồi thêm một dòng vào bảng bên dưới.
- **Dùng trong game:** ghép vào một bảng hình ở `assets/retro/`, thêm tệp vào `.gitignore`, `server.js` và `assets/retro/README.md`. Không cho game đọc thẳng từ kho.

Cột Điều khoản chỉ ghi điều có trong tệp đi kèm gói. "Không kèm" nghĩa là phải xem lại trang tải trước khi mở game rộng rãi.

## Lễ hội (`le-hoi`)

| Gói | Có gì | Đang dùng | Điều khoản |
| --- | --- | --- | --- |
| lunar-new-year | Cổng, đình, chợ, câu đối, mâm cỗ, múa lân | Pháo hoa, đầu lân và trống | Lunar New Year Pixel Pack v1.02, xem License.txt |
| spring-lanterns | Hoa, bánh, mặt nạ và đèn | Đào, bánh Trung thu, đèn sen, mặt nạ | Cozy Corner Games, xem LICENSE.txt |
| shu-lunar-icons | Dây kết và ấm trà | Ấm trà ở quầy Ông Đồ | Shu Pixel, xem LICENSE.txt |
| santa | Ông già Noel tách rời từng bộ phận, 2 nét mặt | NPC sự kiện, trò Thả quà | Không kèm |
| christmas-icons | 16 biểu tượng 32 px | Bộ sưu tập Noel, mũ Noel, trang trí sân, cây thông giữa sân | Không kèm |
| winter-free | Quầy hàng, người tuyết, quả cầu tuyết, hoa nghênh xuân | Trang trí sân mùa đông | **Chỉ phi thương mại, không phân phối lại** |

## Thú (`thu`)

| Gói | Có gì | Đang dùng | Điều khoản |
| --- | --- | --- | --- |
| minifolks-forest, minifolks-aseprite | 8 thú rừng nhỏ, có viền và không viền, kèm tệp nguồn | Thú hoang | Không kèm |
| dino-characters | 4 khủng long | Thú hoang | Không kèm |
| chicken, chicken-gif | Gà 4 màu, nhiều động tác | Gà trắng, mật ong, nâu, mun | Không kèm |
| cat, fox | Mèo trắng và cáo, hơn 7 động tác mỗi con | Mèo tuyết, Cáo đỏ | Không kèm |
| basic-vermin | 13 con 16 px: hải ly, chuột chũi, dơi, bọ, kiến | Hải ly, Chuột chũi, Dơi xanh. Còn lại hợp với Halloween | Không kèm |
| pixel-mart | Pixel Mart · Tạp hóa, thực phẩm, đồ gia dụng và văn phòng phẩm | Tham khảo | Không kèm |
| crafting-materials | Crafting Materials · Nguyên liệu chế tạo, bảng màu và viền | Tham khảo | Không kèm |
| tiny-wonder-icons | Tiny Wonder RPG Icons Pack FREE · Ảnh xem trước biểu tượng | Tham khảo | Không kèm |
| free-64x128 | Free.zip · Hoạt ảnh nhân vật 64x128 | Tham khảo | Không kèm |
| zombies-free | Zombies Free ver.rar · Zombie, xác sống và chân dung | Dự phòng | SnowHex, License.txt cho phép dùng trong game, cấm phân phối lại hình rời kể cả bản sửa. Giấy phép ghi Full Version, cần xác nhận phạm vi bản Free |
| tiny-heroes-animals | Động vật pixel 16 px, thú rừng, chim, rắn | Chưa | Không kèm |

## Nhân vật (`nhan-vat`)

| Gói | Có gì | Đang dùng | Điều khoản |
| --- | --- | --- | --- |
| tiny-rpg-demo, tiny-rpg-102, tiny-rpg-103b, tiny-rpg-200 | Hoạt ảnh lính và Orc, 4 phiên bản riêng | Dự phòng cho mini game | Không kèm |
| pipoya-32 | 386 hình nhân vật, mèo, chó 32 px | Cư dân, NPC, thú nhà, 16 ngoại hình | Không kèm |
| pipoya-generator | Các lớp tóc, áo, mũ, kính | Trang phục | Không kèm |
| vx-heroes | 24 chân dung và nhân vật kiểu RPG Maker VX | Ảnh đại diện | Ghi nguồn Ocean's Dream, phải sở hữu RTP của RPG Maker VX |
| tiny-hero | 3 nhân vật nhỏ | Bé kẹo hồng, Cú con, Tinh linh biển | Theo craftpix.net/file-licenses |
| 16x16-rpg | 10 nhân vật 16 px | Chưa | **CC BY-SA 3.0**, ghi tên route1rodent |
| charamel | Bộ ghép nhân vật nhiều lớp | Chưa | Xem tệp trong gói |
| achar | Nhân vật tóc nâu, 4 hướng | Chưa. Hợp làm khách qua đường | Không kèm |

## Cảnh vật (`canh-vat`)

| Gói | Có gì | Đang dùng | Điều khoản |
| --- | --- | --- | --- |
| office-arlantr | Văn phòng, góc học tập, máy tính, đồ bếp | 8 món nội thất ở cửa hàng vật tư | Arlantr, Readme.txt cho phép sử dụng tự do |
| retro-interior | Cửa, nền, tường, nội thất hai trạng thái | Dự phòng cho nhà riêng | Có lưu PDF Penzilla Design kèm đợt nhập. Cần đối chiếu nguồn và chứng từ trước khi dùng |
| modern-interiors | Nội thất và nhân vật, nhiều cỡ ô | Dự phòng | Chỉ phi thương mại theo LICENSE.txt |
| top-down-basic | Cây, tường, gạch lát, bóng đổ | Dự phòng cho bản đồ | Không kèm điều khoản rõ ràng |
| tiny-swords-010, tiny-swords-free | Hai bản cảnh vật, tài nguyên, công trình, hiệu ứng | Dự phòng cho mini game | Không kèm |
| topdown-forest | Cây, bụi, nấm, đá | Công viên, cây phượng | Không kèm |
| cafe | Bàn ghế, cây cảnh | Trong sảnh | Có, xem `retro/Cafe-LICENSE.txt` |
| jade-pack, jade-update | Đèn lồng, chậu cây, nhà kiểu Á Đông | Sân và sảnh. Hợp với Tết, Trung thu | jade-pack: CC BY, ghi nguồn |
| textures-16, textures-16-roi | Ô lát sàn, tường 16 px | Sàn và kệ | Không kèm |
| first-asset-pack | Nhà mái hồng, cây, cầu, thuyền | Chưa. Hợp làm khu ven sông | Không kèm |
| pico-forest | Rừng và nhà bảng màu Pico-8 | Chưa | Không kèm |
| trapmoor-dungeon | Hang tối, đèn, đồng xu, nấm | Chưa. Hợp với hang khám phá, Halloween | Không kèm |
| seamless-patterns | 2.614 họa tiết lặp | Chưa. Hợp làm giấy dán tường | Không kèm |

## Vật phẩm (`vat-pham`)

| Gói | Có gì | Đang dùng | Điều khoản |
| --- | --- | --- | --- |
| raven-fantasy | 6.580 ảnh, gồm các bảng ghép và các kích thước lặp của từng vật phẩm | Dự phòng cho trang bị, kho báu | Ghi chú của Clockwork Raven Studios chưa nêu quyền sử dụng |
| 250-icons | 250 biểu tượng 16 px | Đồ ăn, vật phẩm | Không kèm |
| farm-sim | 192 hình nông trại, công trình | Hình nhà ở văn phòng nhà đất | Không kèm |
| flicks-pixels-3 | Rương, ngọc, thuốc, trái cây | Rương, ngọc, thuốc | Không kèm |
| potions-16-animated | Bình thuốc chuyển động | Nước tăng lực | Không kèm |
| potions-32, wine-32 | Bình và chai 32 px | Chưa. Hợp cho quán nước | Không kèm |
| drugs-32 | Ống tiêm, thuốc | Không nên dùng cho khu phố | Không kèm |

## Giao diện (`giao-dien`)

| Gói | Có gì | Đang dùng | Điều khoản |
| --- | --- | --- | --- |
| ui-bundle | Tám bảng giao diện theo chủ đề | Dự phòng cho các gian hàng | Không kèm |
| ui-essential | Nút, thanh tiến độ, công tắc, khung nhập | Dự phòng cho mini game | Crusenho Agus Hennihuno, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) |
| sprout-lands-ui | Khung, nút, biểu tượng cảm xúc, thời tiết | Chưa. Hợp cho biểu cảm khi trò chuyện | **Chỉ phi thương mại, không phân phối lại** |
| china-festival | Khung hội thoại, bao lì xì, đèn lồng | Lì xì và đèn Tết | LICENSE-SAMPLE.txt |
| dia-de-muertos | Đầu lâu, hoa, nến | Nến Halloween | LICENSE-SAMPLE.txt |
| retro | Biểu tượng pixel, túi đồ, đồng hồ | Đồng hồ ký gửi | LICENSE-SAMPLE.txt |
| age-of-sail | La bàn, hải đồ, tàu buồm | Dự phòng cho trò khám phá | LICENSE-SAMPLE.txt |
| india-festival | Đèn, trống, trà, vòng tay | Dự phòng cho hội chợ | LICENSE-SAMPLE.txt |
| indonesia-pasar-malam | Cơm rang, thịt xiên, trà đá | Dự phòng cho quầy ăn | LICENSE-SAMPLE.txt |
| thai-night-market | Xôi xoài, mì, xe tuk tuk | Dự phòng cho chợ đêm | LICENSE-SAMPLE.txt |
| wafu-teahouse | Ấm trà, rèm, quạt giấy | Dự phòng cho quán nước | LICENSE-SAMPLE.txt |

Kiểm tra điều khoản của từng gói trước khi dùng trong game. Giữ bản nguồn trong kho cục bộ. Các bộ giao diện mẫu của ReSeorch.AI có tệp riêng cho phông chữ. Game chưa dùng phông chữ này.

## Quái vật (`quai-vat`)

| Gói | Có gì | Đang dùng | Điều khoản |
| --- | --- | --- | --- |
| evil-pack | Quái vật, phản diện, villain | Dự phòng | Không kèm |
| final-boss | Trùm cuối, rồng, dragon | Dự phòng | Không kèm |
| mighty-battler | Nhân vật chiến đấu, battler | Dự phòng | Không kèm |

## Hình và nhạc bổ sung ngày 26/12

| Gói | Có gì | Đang dùng | Điều khoản |
| --- | --- | --- | --- |
| hapitown-ui | Giao diện gỗ, thời tiết, biểu tượng 18 px và nhà 32 px | Mẫu HUD | Xem README.txt của dự án |
| wooden-buttons | Nút gỗ, bảng, mũi tên, dấu tích 16 px | Dự phòng | Không kèm |
| minifolks-villagers | Cư dân, ông bà, nông dân có viền hoặc không viền và nguồn Aseprite | Dự phòng | Không kèm |
| male-adventurer, female-adventurer | Nhân vật phiêu lưu, chạy, lướt, tấn công nhiều hướng | Dự phòng | Không kèm |
| super-retro-world | Cư dân RPG, lửa trại, biểu tượng | Dự phòng | Đọc LICENCE.txt, ghi công Gif @gif_not_jif, Noiracide @Noiracide, Romi @DessRomaric |
| mana-seed | Nhân vật nhiều lớp, tóc, trang phục, phông chữ, cảnh RPG | Dự phòng | Xem liên kết giấy phép trong Mana Seed readme.txt |
| cozy-lands | Cư dân, đốn cây, trồng trọt, nông trại | Dự phòng | Xem LICENSE.txt, bản free chỉ phi thương mại, cấm huấn luyện AI |
| mystic-woods-21, mystic-woods-22 | Rừng, cây, địa hình, quái vật, nhân vật | Dự phòng | Kiểm tra tài liệu kèm gói |
| sunny-land | Cảnh đi ngang, nhân vật, nền, hiệu ứng | Dự phòng | Xem public-license.pdf |
| sunny-godot, sunny-phaser | Cảnh, nền, nhân vật, vật thể mẫu từ dự án | Dự phòng | Kiểm tra quyền riêng cho từng tài nguyên |
| sunny-music | Nhạc nền, phiêu lưu, khám phá, arcade | Dự phòng | Xem public-license.txt và PDF |
| pascal-music | Nhạc nền, Sunny Land | Dự phòng | Ghi công Pascal Belisle, xem music-pascal-public-license.txt |
| christmas-elv | Giáng sinh, nhân vật, nhạc Noel | Dự phòng | Ghi công ElvGames, cấm dùng cho AI tạo sinh hoặc huấn luyện, xem License.txt |
| potion-icons | Thuốc, bình phép, potion | Dự phòng | Không kèm |
| item-icons, item-icons-legacy | Biểu tượng vật phẩm, vật dụng | Dự phòng | Không kèm |
| gandalf-city | Nhà phố, đồ trang trí, nền đô thị nhiều lớp, dây cảnh giới công an | Dự phòng | GandalfHardcore, xem READ ME.txt. Cho phép dùng và sửa trong game, cấm phân phối lại, huấn luyện AI, NFT, công cụ phát triển game và in ấn |
| topdown-vehicles | Phương tiện nhìn từ trên xuống, xe chạy và xác xe | Dự phòng | CC BY 4.0, ghi công @MinZiin_ https://minzinn.itch.io/ và nêu thay đổi. Xem readme.txt |
