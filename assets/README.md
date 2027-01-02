# Kho đồ họa và âm thanh Hapitown

## Tìm trước khi vẽ

Từ thư mục gốc của game, dùng Node để tra danh mục. Không cần chạy máy chủ. Tìm được cả tiếng Việt có dấu, không dấu, mã game và từ khóa tiếng Anh đã gắn.

```sh
node tools/assets.js "cáo lửa" --json --limit 1
node tools/assets.js --type pet --size 32x32
node tools/assets.js "đèn lồng" --type festival
node tools/assets.js --raw "ông cụ" --source minifolks-villagers
node tools/assets.js --raw "chìa khóa" --size 16x16 --json
node tools/assets.js "xe buýt" --type transport --json
node tools/assets.js --raw "xe buýt đỏ chạy đông bắc bảng hình" --source topdown-vehicles --limit 1 --json
node tools/assets.js --raw --type am-thanh "exploration"
```

1. Mở [thư viện hình đã xử lý](kho/ready.html) để xem từng ô và sao chép JSON. Lệnh mặc định đọc trực tiếp dữ liệu game. Các mục `local` chỉ có trong kho trên máy. Mục `preview` dùng làm mẫu.
2. Nếu chưa có, mở [kho nguồn](kho/index.html) hoặc thêm `--raw`. CLI tìm `catalog.jsonl` theo thứ tự biến môi trường `HAPITOWN_KHO` (đường dẫn tới thư mục kho), kho tại đây, rồi kho trong các Git worktree cùng dự án. Kết quả khớp mô tả gói có thể bao gồm nhiều hình khác nhau. Xem hình trước khi chọn.
3. Kiểm tra [nguồn và điều khoản](kho/README.md) cùng tài liệu gốc. Khi chưa rõ quyền, giữ bản tham khảo cục bộ. Không đưa tệp nén, mã mẫu, nhạc hoặc cả kho lên máy chủ. Giữ nguyên tên gốc để đối chiếu bản quyền.

## Xưởng Pixel

Mở [Xưởng Pixel](../tools/studio.html) trực tiếp trên máy. Gõ một tên mẫu kèm màu như “mèo cam”, “đèn lồng đỏ” hoặc “cà phê nâu ảnh tĩnh”. Xưởng nhận các từ khóa có sẵn cho mèo, cún, rương, đèn lồng, đài cassette, cây và cà phê. Có thể chỉnh màu, tên, mã biến thể, từ khóa và tốc độ 1–24 fps. Mỗi mã điều khiển các chi tiết như vệt lông, màu phụ, vị trí hoa hoặc họa tiết.

- **Tải PNG** xuất một ô 32 × 32 hoặc dải ngang 8 khung 256 × 32 với nền trong suốt. **Tải khung này** xuất khung đang xem. Dải hoạt ảnh này chỉ có một góc nhìn. Thú đi theo nhân vật trong game cần đủ bốn hướng trước khi đưa vào pets.png.
- **Tải bản vẽ JSON** lưu thông số và tag để mở lại qua **Mở bản vẽ**. Khi chỉ chia sẻ công cụ, chạy `node tools/studio.js standalone` để đóng gói thành một tệp HTML tự chạy ở `assets/kho/xuong-pixel.html`.
- **Lưu vào kho** trên trình duyệt có hỗ trợ chọn thư mục sẽ yêu cầu chọn `assets/kho`. Sau đó chạy `node tools/assets.js build` để cập nhật thư viện HTML. Muốn tự cập nhật ngay khi lưu, chạy `node tools/studio.js serve` rồi mở [xưởng cục bộ](http://127.0.0.1:3213/). Xưởng dùng riêng cổng 3213, độc lập với máy chủ game.
- Agent có thể tạo 1–100 bản một lần. CLI lưu vào `assets/kho/_studio/<mã>/` và cập nhật thư viện. Tạo lại cùng thông số giữ bản đã có. Dùng tên hoặc mã biến thể mới nếu muốn lưu riêng. Các mục `studio` là bản nháp cục bộ, cần chọn và ghép vào bảng phù hợp trước khi xuất hiện trong game.

```sh
node tools/studio.js auto "đèn lồng đỏ" --seed 10 --count 5
node tools/studio.js cat --name "Mèo con" --tags "công viên" --color "#da9248" --fps 8
node tools/studio.js tree --still
node tools/studio.js import ban-ve.json
node tools/assets.js --type studio --json
```

## Xem hoạt ảnh

Mở [hiệu ứng sân](kho/ready.html#effect) hoặc chọn **Có chuyển động** để tìm các hình có dữ liệu hoạt ảnh. Bấm vào hình để phát, dừng, chuyển từng khung và đổi hướng nếu có. Khi bật giảm chuyển động, hình đứng yên cho tới khi bấm Phát. Thử `node tools/assets.js --type effect --json` để lấy tọa độ, tốc độ và chế độ lặp.

Các dải trạng thái sân dùng 8 ô 20 × 20 theo chiều ngang, 5 khung mỗi giây. Hiệu ứng nhặt đồ phát một lần trong 480 ms. Chạy `node tools/status-art.js` rồi `node tools/assets.js build` để cập nhật. Giữ khung số 3 dễ đọc khi đứng yên và chừa một pixel viền trong mỗi ô.

## Đọc kết quả

- `id` có dạng `nhóm/tên-kebab-case`, ví dụ `furniture/pc-desk`. `key` là khóa trong mã hoặc số thứ tự của ô. Dùng `render` để tìm hàm đang vẽ. Vật thể vẽ bằng mã không có PNG.
- `file` là đường dẫn tới ảnh. `rect` ghi [x, y, rộng, cao] tính bằng pixel từ góc trái trên. Với kết quả gốc có `sheet`, áp dụng `rect` cho `sheet`, dùng trực tiếp `file` nếu cần ảnh rời. `named` trong CLI trỏ đến bản đã tách khi có trên máy.
- `animation.cell` là cỡ một khung. `rows` là thứ tự hướng, `steps` là các cột bước đi, `idle` là cột đứng yên. Chỉ số từ 0. Ví dụ `pet/fox` bắt đầu ở (1152, 0), đứng nhìn xuống dùng (1184, 0, 32, 32). Không cộng gốc lần nữa khi đọc ảnh rời.
- `tags` mô tả nhóm, tên, công dụng, mùa hoặc hành động. Tên đã bỏ dấu. Với hình chỉ có mã số, giữ số gốc và chỉ gắn nhóm đã đối chiếu được. `source` và `terms` dẫn tới điều khoản cần xem.

### Xe, động vật và cảnh đô thị

Nhóm `transport` có một bảng chạy về phía nam cho mỗi mẫu xe. Tra `--raw --type phuong-tien` để chọn màu, hướng, xe bỏ hoang hoặc xe cháy. Thêm từ khóa “bảng hình” hoặc “khung rời”. Bảng chạy có 4 cột × 3 hàng, 12 khung ở 12 fps. Với khung i từ 0 đến 11, lấy cột i % 4 và hàng floor(i / 4). Kích thước ô thay đổi theo xe. Khi dùng trong game, ghi công @MinZiin_, liên kết [nguồn](https://minzinn.itch.io/) và [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), nêu chỉnh sửa nếu có.

Nhóm `animal` phân vùng bảng thú 16 px theo hàng. Nhóm `city` có lớp trời, cảnh xa gần và ô nhà phố. Xem quyền dùng từng gói trước khi ghép vào game.

## Tạo hình còn thiếu

Chọn hai hình cùng nhóm làm mốc về góc nhìn, tỷ lệ, vị trí chân, bóng và độ tương phản. Khu phố Việt Nam đầu những năm 2000 có bảng hiệu sơn tay, xe đạp, ghế nhựa, tiệm tạp hóa, máy tính CRT và đồ dùng học sinh. Ưu tiên dáng dễ nhận ở kích thước chơi thật. Tránh chữ tí hon trên icon và thiết bị hiện đại lệch thời kỳ.

| Loại | Khuôn mẫu | Quy ước |
| --- | --- | --- |
| Vật phẩm | shelf.png, items.png | 16 × 16 px, trong suốt, viền 1 px |
| Giao diện gỗ | hapitown-ui | 18 × 18 px, viền #2e1b29, chừa ít nhất 1 px |
| Lễ hội và công viên | festivals.png | Ô 32 × 32, có thể vẽ 16 × 16 rồi nhân đôi |
| Nền sân isometric | yard-iso.png | Bốn mùa và lớp cửa sổ sáng đèn, mỗi lớp 800 × 450 |
| Vật thể sân | yard-props.png | Toạ độ và điểm neo trong `yard-iso-data.js` |
| Đồ ngoài sân | decor-out.png | Bốn hướng 96 × 128 mỗi món, không lật ảnh. Chạy `node tools/yard-iso-art.js` để tạo lại cả ba bảng hình sân và dữ liệu điểm neo |
| Nội thất | decor-a.png, decor-b.png, decor-c.png | Ô 96 × 128, ba hướng một hàng, 32 px mỗi ô lưới, tâm x = 48, đáy y = 124 |
| Cư dân, thú, lớp áo | people.png, pets.png, wardrobe.png | 96 × 128 mỗi bộ, khung 32 × 32, xuống, trái, phải, lên. Giữ chân và lớp áo khớp ở cả 12 khung |
| Sảnh | room-<mã>.png | 480 × 270, giữ vùng đi lại và phối cảnh của sảnh cùng loại |

Vẽ pixel theo lưới nguyên, nguồn sáng trên trái, bóng dưới phải, cạnh sắc, phóng bằng nearest-neighbor. [Bộ vẽ dùng chung](../tools/pixel-kit.js) có viền mận #342039, sáng #fff1a3, vàng #ffba35, đỏ #d73643, xanh lá #508846 và xanh trời #8ecfe3. Hàm icon tự thêm viền. Mẫu sau tạo một hộp bút trong thư mục nháp. Dùng pngjs 7 ở môi trường công cụ, không thêm phụ thuộc cho game.

```sh
npm install --prefix /tmp/hapitown-art --ignore-scripts pngjs@7.0.0
export NODE_PATH=/tmp/hapitown-art/node_modules
node <<'JS'
const fs = require('fs')
const { PNG } = require('pngjs')
const { icon, box, blue, plum, light, white } = require('./tools/pixel-kit')
const art = icon(() => {
  box(2, 5, 12, 6, plum)
  box(2, 5, 12, 4, blue)
  box(3, 5, 9, 1, white)
  box(7, 8, 2, 2, light)
})
fs.mkdirSync('assets/kho/_drafts', {recursive:true})
fs.writeFileSync('assets/kho/_drafts/pencil-case.png', PNG.sync.write(art), {flag:'wx'})
JS
```

## Đưa vào kho và kiểm tra

- Gói mới đặt ở `assets/kho/<nhóm>/<tên-gói>/`. Ghi nguồn, điều khoản và mô tả vào bảng trong `kho/README.md`. Cập nhật `tools/import-kho.py` nếu thêm gói nén. Chạy `python3 tools/import-kho.py <thư-mục-chứa-gói>` hoặc `node tools/kho.js` khi đã giải nén. Thư mục bắt đầu bằng dấu gạch dưới được bỏ qua.
- Với hình đã dùng, nối ô mới sau các ô cũ, giữ thứ tự và khóa đã phát hành. Đăng ký trong `tools/asset-data.js`, thêm tên Việt, từ khóa Anh, nguồn, hàm vẽ, tọa độ và hoạt ảnh. Cập nhật [quy cách bảng hình](retro/README.md). Nếu có PNG mới trong retro, cập nhật danh sách cho phép trong .gitignore, server và kiểm thử liên quan.
- Chạy `node tools/assets.js check` và `node tools/assets.js build` để tạo ready.html và ready.jsonl. Thêm `--split` vào lệnh build để xuất PNG theo ID vào `assets/kho/_ready/` với pngjs. Kiểm tra ở 1×, phóng 3× và trong cảnh thực, gồm các hướng đi, lớp trang phục và nền sáng tối.
