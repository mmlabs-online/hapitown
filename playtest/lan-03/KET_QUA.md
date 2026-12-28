# Chạy thử lần 03 · Kết quả kiểm chứng

731 ngày game (01/01/2027 đến 31/12/2028), 16 cư dân do Codex điều khiển, khoảng 94 phút thật. Không sập, không hỏng dữ liệu. Báo cáo gốc: [BAO_CAO.md](BAO_CAO.md).

## Đã kiểm chứng và sửa

| Mã | Vấn đề | Cách sửa |
| --- | --- | --- |
| PT3-01 | Hết hạn phòng giữa ván thì mất kết quả dù lượt đã trừ | Người vừa mất phòng vẫn nộp được ván đang dở, không mở được ván mới |
| PT3-02 | Bảng tin giữ mọi bài, 1.196 bài sau hai năm | Giữ 60 tin của phố và 120 bài của cư dân mới nhất |
| PT3-03 | Thư giữ mãi, 510 thư mỗi người ở hai tài khoản | Mỗi cặp giữ 100 thư mới nhất |

Các ca thử trong `repro/` mô tả hành vi cũ. Giờ PT3-01 và PT3-03 báo lỗi, PT3-02 dừng ở 60 bài. Hành vi mới được giữ bằng `longrun.test.js`.

## Làm thêm từ số liệu

- Máy chủ nén câu trả lời. Gói tải đầy đủ của Nam cuối năm hai: 239 KB trước đây, nay 131 KB và còn 22 KB khi truyền.
- Câu đố giữ 100 câu mới nhất.
- Mốc sao khó hơn ở Hái lộc, Bắn súng nước, Nướng bánh, dễ hơn ở Xếp tháp quà. Bot vẫn luôn đủ 3 sao ở Bắn súng nước vì ngắm hoàn hảo, cần người thật chơi thử.
- Bảng dẫn đầu theo tháng, vì năm hai chỉ có 3 lần phá kỷ lục.

## Đã xử lý sau báo cáo

- Tem tăng đều, khoảng 42.500 năm đầu và 50.000 năm hai: thêm công trình phố, phí Giếng Thần và trứng để tiêu tem.
- Hoa giống nhau nặng bản lưu: gom món giống nhau khi lưu và khi gửi.
- Thú trùng: dung hợp hoặc hiến tế ở Giếng Thần.
- Nút nới túi có ở tiệm may, tiệm thú cưng và công viên.
- Xổ số Chủ nhật: chỉ chắc chắn có người trúng khi đủ 3 người mua.
- Kỷ lục giữ mãi: đổi sang bảng tuần, tháng, năm.

Các thay đổi này chưa được chạy thử lại dài ngày.
