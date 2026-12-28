# Hình ảnh Hapitown · 8-bit retro

Game đọc PNG đã ghép sẵn. Mở thư mục dự án trong VS Code rồi nhấn F5. Không cần giải nén hay chạy công cụ tạo nhân vật. Các gói gốc thuộc về tác giả của chúng, chỉ giữ trên máy và không nằm trong git, xem [danh mục kho hình](../kho/README.md). Bản ZIP chơi thử chỉ chứa ảnh trò chơi cần dùng và tài liệu.

## Các ảnh đang chạy

| Tệp | Bố cục | Dùng trong game |
| --- | --- | --- |
| people.png | 384 × 512, 4 cột × 4 hàng nhân vật | Mỗi nhân vật có 3 cột × 4 hàng khung 32 × 32 px |
| items.png | 64 × 64, 4 cột × 4 hàng | Biểu tượng vật phẩm 16 × 16 px |
| extras.png | 128 × 32 | 4 rương 16 px trên cùng bên trái rồi mèo và chó 32 px |
| sanpho.png | 800 × 450 | Sân chính. NPC, bảng tin, cây phượng, hố cát, giếng, thùng rác, quầy vé số và cư dân được vẽ riêng |
| khupho.png | 640 × 360 | Bản đồ cũ, nay làm nền màn hình đăng nhập |
| room-<mã>.png | 800 × 450 | Bên trong từng địa điểm, vẽ đúng 2 lần như ảnh sân. Trừ sân (9) và bốn nhà ở (2, 3, 7, 8) ghép từ tường, sàn và nội thất. Quầy ở giữa (x = 400), mép sau ở y = 104. Vùng x 264–536, y 0–150 có hình động đè lên |
| map-back.png, map-places.png | 1280 × 720, ô 122 × 100 | Nền bản đồ và từng công trình, chân ở y = 96. Thứ tự ô nằm trong `townmap.js` |
| booth-lottery.png, booth-music.png, fair.png | 128 × 104, 112 × 80, 4 ô 216 × 212 | Quầy ở sân. fair.png gồm phần sau, phần trước của ngày thường rồi của Tết |
| details.png | 240 × 354 | Ba cảnh cận 240 × 118 lần lượt là cây phượng, thùng rác và hố cát. Không còn dùng, cảnh mới vẽ trong `props.js` |

Các bảng hình được đọc từ trái qua phải, từ trên xuống, không có khe giữa các ô. Với nhân vật, thứ tự hướng là xuống, trái, phải, lên. Khung giữa là tư thế đứng. Nhân vật chính phát hoạt ảnh theo hướng di chuyển. NPC đứng tại quầy. Người chơi khác hiện tại được đồng bộ vị trí.

| Hàng | people.png | items.png |
| --- | --- | --- |
| 1 | Nam với áo cam, xanh ngọc, tím, vàng | Tem, mũ, bánh, ngọc |
| 2 | Nữ với cùng thứ tự màu | Vỏ lon, bình thuốc, nhà, căn hộ |
| 3 | Bà Mơ, Hộ tịch, chú An, cô Hai | Khách sạn, vé số, bóng, túi |
| 4 | Sao đỏ, Bảng tin, Bác Bưu, đại diện ủy ban | Nhạc, đào cát, quà, huy chương |

Sóc và chú Sáu dùng hai bộ đầu của neighbors.png. Trưởng khu phố dùng ngoại hình người đương nhiệm. Khi thay nền, hãy đối chiếu tọa độ tương tác trên khung 1600 × 900. Chẳng hạn chân Sao đỏ tại (395, 144) gần pixel (198, 72) trên nền sân. Các cờ trong pack.js chỉ điều khiển bốn ảnh tương ứng trên canvas. Ảnh giao diện, sảnh, cảnh cận và vật phẩm bổ sung dùng đường dẫn riêng.

## Các bộ bổ sung

- **wardrobe.png** ghép 19 lớp trang phục (gồm mũ Noel) từ Pipoya Character Sprite 32 Generator. Mỗi lớp 96 × 128 px có cùng thứ tự khung với người mặc. Danh sách outfits trong art.js xác định thứ tự vẽ áo, kính và mũ.
- **pets.png** có sáu bộ hoạt ảnh mèo và chó từ PIPOYA, mỗi bộ 96 × 128 px theo thứ tự pets trong rules.js. **neighbors.png** (480 × 128, mỗi NPC 96 × 128, dựng bằng `node tools/neighbor-art.js <thư mục kho>`) có năm NPC, gồm Sóc, chú Sáu, chủ tiệm thú cưng, bác sĩ thú y và bác Ba ở vựa đồ cũ.
- **shelf.png** (160 × 96) giữ 28 ô từ 250 - icons sprite sheet 1x, ba món ăn thú cưng và bảy món cưới do dự án vẽ. Hai hàng ở y=64 và y=80 là bảy túi con và năm chỉ số, vẽ bằng `node tools/personal-art.js`. Huy chương nằm ở **medals.png**.
- **drinks.png** lấy năm dải hoạt ảnh từ AnimatedPotions 16x16. Mỗi ô 16 × 16 px.
- **landmarks.png** gồm 27 ô theo mã địa điểm từ bộ building_asset_pack trong Farm Sim Asset Pack. Dùng làm hình nhà ở văn phòng nhà đất. Hàng 4 là chung cư và nhà ở xã hội do Codex vẽ, ghép bằng `node tools/landmarks.js <thư mục kho>`.
- **sanpho.png** dùng thêm chậu cây, đèn lồng, tủ và đồ trang trí từ The Jade Pack.
- **xmas.png** (400 × 192) có 16 biểu tượng Giáng sinh 32 px ở góc trái trên, quầy hàng, người tuyết, quả cầu tuyết và hoa ở (128, 0), 2 chân dung ông già Noel 104 × 128 ở (192, 0), 4 khung đứng và vẫy tay 40 × 48 ở hàng y = 128.
- **trees.png** (160 × 112) có cây thông Noel 72 × 102 ở (0, 0), phóng từ Christmas Icons Free, và cây phượng 70 × 97 ở (84, 0), là cây lớn của TopDown Fantasy Forest nhuộm hoa đỏ.
- **hud.png** (144 × 180, ô 18 px, 8 ô mỗi hàng, thứ tự theo `hudIcons` trong `art.js`) và **hud-slot, hud-slot-on, hud-go, hud-no, hud-off, hud-panel, hud-window, hud-photo, hud-bar** là hình của thanh HUD, cửa sổ và nút trong cả game. Bốn hàng biểu tượng từ hàng 6 và hàng trời mưa, tuyết, gió do Codex vẽ riêng cho Hapitown (`giao-dien/hapitown-ui` trong kho). Cắt bằng `node tools/hud-art.js <thư mục kho>` từ Sprout Lands UI của Cup Nooble (khung, thời tiết), Raven Fantasy Icons của Clockwork Raven và 250 icons (biểu tượng, đã đổi về cùng bảng màu). Sprout Lands chỉ cho dùng phi thương mại và không cho phân phối lại.
- **collection.png** minh họa một số phối đồ và món ăn trong README.

## Huy chương và hành trang

Chạy `node tools/medal-art.js` để dựng lại `medals.png`. `tools/personal-art.js` vẽ vật phẩm và biểu tượng nhân vật. Mỗi danh hiệu có một hoa văn 7 × 7 riêng trong `tools/medal-patterns.js`. Khi thêm danh hiệu, bổ sung hoa văn theo tên, kiểm tra thứ tự trong `medalTitles` và dựng lại PNG. `medalRect` nhận số thứ tự từ 0 và hạng từ 1 đến 4. Tìm `node tools/assets.js "bố già" --type award` để lấy đúng biến thể kim cương.

## Nguồn hình ảnh do chủ dự án cung cấp

- PIPOYA FREE RPG Character Sprites 32x32 cung cấp nhân vật học sinh, giáo viên, người bán hàng và thú cưng. Áo cư dân được chỉnh theo bốn màu chọn khi tạo nhân vật.
- Cafe – Download File cung cấp bàn, ghế, cây cảnh và phụ kiện trong sảnh. Xem [điều khoản của bộ Cafe](Cafe-LICENSE.txt).
- Flicks Pixels 3 cung cấp rương, bi ngọc và bình thuốc.
- **faces.png** (384 × 576, 24 chân dung 96 × 96 px) ghép từ [Ocean's Nostalgia – VX Heroes của Ocean's Dream](https://oceansdream.itch.io/). Điều khoản yêu cầu ghi nguồn, và người dùng phải sở hữu RTP gốc của RPG Maker VX.
- **pets.png** có thêm 24 loài thú hoang, ghép từ Minifolks Forest Animals, Dino Characters, Chicken Sprite Sheet, Free Pixel Art Tiny Hero, Cat và Fox Sprite Sheet, Basic Vermin. Sau đó là 28 thú sự kiện vẽ riêng cho Hapitown bằng `node tools/pet-art.js`, theo thứ tự `festive` trong rules.js.
- **xmas.png** ghép từ Santa, Christmas Icons Free và Winter Free. Gói Winter Free chỉ cho dùng phi thương mại và không cho phân phối lại. **skins.png** có 16 ngoại hình cư dân từ PIPOYA. Cây, bụi và nấm ở công viên lấy từ TopDown Fantasy Forest. Các gói này không kèm tệp điều khoản, cần xem lại trang tải trước khi mở game rộng rãi.
- textures_02_08_25.png cung cấp ô lát sàn và kệ sách.
- Bản đồ, sân, cảnh cận và phần lớn biểu tượng được dựng bằng đồ họa pixel cho Hapitown.

Các gói chiến đấu và quái vật vẫn để riêng. Game chỉ nạp hình, không chạy phần mềm đi kèm các gói. Nên đối chiếu điều khoản từng bộ với nguồn tải trước khi phát hành công khai.

## Bộ lễ hội và thú cưng

![Các ô lễ hội và công viên](festivals.png)

Phần trên của `festivals.png` gồm 8 cột × 4 hàng, mỗi ô 32 px. Từ y=128 có ba quầy 64 × 56 px của Ông Đồ, Chú Cuội và Phù Thủy Bí Ngô, vẽ bằng `tools/stall-art.js`. Ba hàng đầu theo đúng thứ tự bộ sưu tập Tết, Trung thu, Halloween trong `events.js`. Hàng cuối gồm dây thừng, dấu chân, vé xiếc, tim, nhà thú, bát ăn, ấm trà và đồng hồ.

Trong 32 ô, 19 ô vẽ mới từ lưới 16 px và 13 ô ghép từ kho. Nguồn gồm Lunar New Year Pixel Pack, Pixel Lanterns & Spring Festival Icons của Cozy Corner Games, Shu Pixel và các bộ China Festival, Día de Muertos, Retro của ReSeorch.AI. Xem [danh mục](../kho/README.md) và tệp điều khoản từng gói trước khi phát hành.

Để tạo thêm biểu tượng cùng phong cách, dùng các hàm `draw`, `blob`, `box`, `dot` và `arc` trong `tools/holiday-art.js`. Giữ nguyên vị trí ô cũ. Để ghép lại, máy tạo ảnh cần có kho gốc và thư viện Node `pngjs`, sau đó chạy `node tools/holiday-art.js`. Game chỉ đọc PNG đã ghép.

## Nội thất và giải thưởng

Codex vẽ cho Hapitown, bản gốc ở `assets/kho/giao-dien/hapitown-ui/`. Kích thước tính theo ô 32 px, danh sách ở `decor.js`, hàm vẽ ở `decor-ui.js`.

- **decor-a.png**, **decor-b.png**, **decor-c.png**, **decor-out.png**: mỗi món một hàng, 3 ô 96 × 128 (trước, cạnh phải, sau), tâm ở x = 48, đáy ở y = 124. Hướng trái do game lật. Thứ tự hàng theo `floor` và `outdoor`; hàng cuối của `decor-c.png` là cúp vàng, bạc, đồng.
- **decor-rugs.png** (4 hàng, 2 ô 96 × 96: nằm, đứng, đáy ở y = 96) và **decor-wall-items.png** (8 × 2 ô 96 × 64, tâm x = 48, mép trên y = 0, theo `walls`).
- **decor-walls.png** (8 dải 800 × 96), **decor-floors.png** (8 ô 64 × 64 ghép liền) và **decor-cabinets.png** (4 ô 72 × 64, chân y = 62: trà, tivi, radio, máy may).
- **awards-stand.png** (2 khung 96 × 128, chân y = 122), **awards-back.png** (480 × 200, mặt bục ở y = 128, 144, 152), **awards-diploma.png** (3 tờ 360 × 240), **awards-icons.png** (9 ô 32 px theo `races` trong `ranking.js`) .
- **bodies.png** (6 màu da × 2 hàng: nam, nữ), **swimwear.png** (10 màu × nam, nữ), **eyes.png** (8 màu mắt × nam, nữ), **marks.png** (râu xám để nhuộm, hình trên má, trán và sẹo, theo thứ tự trong `rules.js` → `body`; râu, má hồng, sẹo chéo lấy từ Pipoya, còn lại vẽ thêm), **legwear.png** (quần bò, giày vải) và **hair.png** (33 kiểu tóc xám, mỗi kiểu 4 ô: trước, sau, trước khi đội mũ, sau khi đội mũ) ghép từ Pipoya Character Sprite 32 Generator bằng `node tools/body-art.js <thư mục pipoya32x32_characters>`. Mỗi ô 96 × 128. Đồ bơi được ghép sẵn vào thân.
- **suits.png** (864 × 768, 6 món mặc và cầm, mỗi món 144 × 192: 3 bước × 4 hướng, khung 48 với thân ở (8,16)), **suit-rides.png** (3 × 4 ô 48 × 32, phương tiện theo bộ), **suit-icons.png** (7 × 4 ô 48), **emoji.png** (8 × 4 ô 20, theo `R.emoji`), **emote-icons.png** (12 ô 24), **emote-fx.png** (5 hàng × 6 khung 32) và **zen.png** (6 khung 48) dựng bằng `node tools/suit-art.js`. Hàng bộ đồ theo `R.suits`, cột theo `R.suitSlots`.
- **flowers.png** (8 ô 32 px: bảy loại hoa theo `R.flowers`, rồi lọ hoa), **camp-flowers.png** (5 ô 24 × 32, luống hoa công ích lớn dần) và **board-news.png** (2 khung 184 × 108, chân y = 104).

## Phương tiện

`rides.png` có 3 cột × 14 hàng, ô 48 × 32 px, nhìn nghiêng, đầu quay sang phải. Cột 0 đứng yên, cột 1 và 2 là hai bước đi. Thứ tự hàng nằm ở `rideArt` trong `art.js`, kèm điểm ngồi và mép hình của từng ô. Nhân vật vẽ trước, phương tiện vẽ đè lên phần dưới. Game tự lật hình khi quay trái. Khi đứng lại, người ngồi quay mặt ra trước, xe giữ nguyên hướng.

Hình gốc do Codex vẽ, ở `assets/kho/giao-dien/hapitown-ui/`. Chạy `node tools/ride-art.js <thư-mục-kho>` để chép vào game và in lại bảng `rideArt`.

## Đồ nghịch và vườn cây

Codex vẽ cho Hapitown, bản gốc ở `assets/kho/giao-dien/hapitown-ui/`.

- **pranks.png** (144 × 16): ô 16 px theo thứ tự `pranks` trong `rules.js`, rồi vỏ chuối, bùa heo, bong bóng để dành.
- **medals.png** (240 px ngang, ô 24 × 24): mỗi danh hiệu một huy chương, 10 danh hiệu một hàng, mỗi hàng có 4 dòng hạng Đồng, Bạc, Vàng, Bạch kim. Nét khắc 7 × 7 ở `tools/medal-patterns.js`. Thêm danh hiệu thì thêm một dòng ở đó rồi chạy `node tools/medal-art.js`.
- **wonder.png** (448 × 184): hàng đầu 14 ô 32 px gồm ba loại trứng × 4 trạng thái (nguyên, nứt, sắp nở, vỏ), búa, tia sáng; 5 loại cỏ may mắn từ (384, 32), hai ô một hàng; rồi 4 khung giếng 64 × 72 và 2 khung Ông Bụt 64 × 80 từ y = 32. **wonder-back.png** (320 × 160): nền cửa sổ Giếng Thần. Vẽ bằng `node tools/wonder-art.js`.
- **centers.png** (ô 160 × 152, chân cảnh ở y = 144): cảnh lớn giữa sân cho từng ngày hội, `tools/center-art.js` ghép từ Lunar New Year Pixel Pack và hình của dự án. Bảy cảnh cuối (bí ngô, cột cờ, nhà phao, hồ bơi, lửa trại, cây thông Noel, giếng nước) do dự án vẽ; lửa, đèn nhấp nháy và gợn nước do game vẽ động.
- **dig-back-tall.png** (480 × 440), **dig-tiles.png** (8 × 3 ô 56 × 48, bàn 5 và 7) và **dig-tiles-small.png** (8 × 2 ô 36 × 32, bàn 9 và 11): trò Đào cát, `yard.js#openSand` vẽ ở nửa kích thước lên khung 240 × 220.
- **tree-back.png**, **tree-trunk.png** (480 × 270), **tree-front.png** (480 × 60) và **tree-bits.png** (8 ô 40 × 40: hoa đỏ, hoa vàng, sâu mỗi thứ 2 khung, nón lá, lấp lánh): cây phượng, `yard.js#openTree`.
- **bin-back.png** (480 × 270), **bin-cans.png** (6 ô 104 × 128, đóng rồi mở) và **bin-junk.png** (10 × 2 ô 40 × 40 theo thứ tự `rubbish` trong `square.js`, hai ô cuối là mèo): phân loại rác, `yard.js#openBin`.
- **ring-back.png** (2 cảnh 480 × 300: ngày thường, Tết), **ring-bits.png** (8 ô 48 × 64, chân ở y = 60) và **ring-hoop.png** (4 ô 48 × 32: vòng, nửa sau, nửa trước, bóng): Ném vòng, `fair.js#rings`.
- **memo-back.png** (480 × 180), **memo-tiles.png** (6 × 4 ô 48 × 48, mỗi hàng một lễ vật) và **memo-gifts.png** (4 ô 96 × 96): Nhớ nhanh, `fair.js#challenge`.
- **trivia-back.png** (480 × 200) và **trivia-soc.png** (4 ô 96 × 96: chỉ bảng, nghĩ, vui, tiếc): Đố vui, `fair.js#trivia`.
- **grounds.png** (4 ô 128 × 128, ghép liền mạch: xuân, hè, thu, đông) và **ground-bits.png** (8 × 4 ô 24 × 24, mỗi hàng một mùa): nền sân theo mùa, `theme.js` thay vào phần gạch của `sanpho.png`.
- **brawl.png** (576 × 72, 6 khung 96 × 72) và **brawl-dizzy.png** (128 × 16, 4 khung 32 × 16): đám bụi ẩu đả và sao choáng khi tấn công.
- **thunder-god.png** (6 khung 64 × 56), **thunder-bolt.png** (4 khung 64 × 192, điểm đánh ở x=32, y=184), **thunder-smoke.png** (4 khung 32 × 40), **hex.png** (3 ô 16 × 16): Thiên Lôi, tia sét, khói và bùa xui.
- **prank-fx.png** (160 × 208) giữ bốn ô 40 × 48 đầu cho khối băng và vũng keo. Từ y=48 là tám dải hoạt ảnh, mỗi dải gồm tám khung 20 × 20. Chạy `node tools/status-art.js` để dựng lại phần này. Công cụ giữ nguyên bốn ô đầu.
- **garden.png** (320 × 128), **garden-plants.png** (ô 24 × 32, 5 giai đoạn × 3 loại cây), **watering-can.png** (2 ô 24 × 24): trang trại cải tạo.
