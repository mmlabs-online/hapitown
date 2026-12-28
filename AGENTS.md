# Hapitown · Quy ước cho agent

Đọc `TECHNICAL_SPEC.md` trước khi sửa mã. Trả lời người dùng bằng tiếng Việt.

## Thư mục và nhánh

| Thư mục | Nhánh | Dùng cho | Cổng chạy thử |
| --- | --- | --- | --- |
| `cookie-town` | `main` | Bản đang chơi. Không sửa mã trực tiếp ở đây | 3210 |
| `hapitown-claude` | `claude` | Claude Code | 3211 |
| `hapitown-codex` | `codex` | Codex | 3212 |

- Mỗi agent chỉ sửa trong thư mục của mình.
- Trước khi bắt đầu việc mới: `git merge main`.
- Xong việc: chạy hết kiểm thử, commit, push nhánh rồi mở PR vào `main`. Ming duyệt và merge; agent không tự gộp vào `main`. Ngoại lệ duy nhất: `/run` commit bảng việc và nhật ký trong `work/` thẳng lên `main`.
- Chạy thử bằng `PORT=3211 node server.js` (đổi cổng theo bảng). Mỗi thư mục có dữ liệu phố riêng trong `.town.live.json`, không đưa vào git.
- Chỉ khởi động lại máy chủ 3210 sau khi gộp vào `main`, và báo người dùng trước.

## Hình và âm thanh

Đọc [hướng dẫn kho](assets/README.md) trước khi thêm hình. Tra `node tools/assets.js "từ khóa" --json` rồi thử `--raw` để tìm trong kho nguồn. Khi tạo mới, dùng khuôn và bảng màu của nhóm, cập nhật metadata rồi chạy `node tools/assets.js check`.

Khi thiếu hình phù hợp, xem `node tools/studio.js --help` và mục Xưởng Pixel trong `assets/README.md`. Tra các bản đã tạo bằng `node tools/assets.js --type studio`.

## Kiểm thử

```sh
for f in test.js *.test.js; do node "$f" || echo "LỖI $f"; done
```

Không đưa lên git: dữ liệu phố, mã GM riêng, gói hình gốc.
