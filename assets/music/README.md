# Nhạc của Hapitown

| Tệp | Bài | Tác giả |
|---|---|---|
| joyful.m4a | Joyful | ansimuz (Luis Zuno) |
| summer-nights.m4a | Summer Nights | ansimuz |
| synthwave-palms.m4a | Synthwave Palms | ansimuz |
| happy-walking.m4a | Happy Walking | ansimuz |
| exploration.m4a | Exploration | ansimuz |
| magic-cliffs.m4a | Magic Cliffs | ansimuz |

Lấy từ gói SunnyLand Music, được dùng, sửa và phát lại tự do, xem [ansimuz-LICENSE.txt](ansimuz-LICENSE.txt).

Thêm bài mới: đổi sang AAC để trình duyệt nào cũng nghe được, rồi thêm một dòng vào `songs` trong `rules.js`. `seconds` là độ dài, máy chủ dựa vào đó để chuyển bài. Không đổi thứ tự các bài cũ vì dữ liệu phố lưu theo số thứ tự. Chỉ thêm nhạc có giấy phép cho phép phát lại.

```sh
afconvert -f m4af -d aac -b 96000 bai-hat.ogg assets/music/bai-hat.m4a
afinfo assets/music/bai-hat.m4a | grep duration
```
