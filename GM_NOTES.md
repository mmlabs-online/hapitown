# Ghi chú GM · chạy thử 26/12/2026

Nguồn: mô phỏng 62 ngày của agent (`gametrack.json`), `gametrack-checks.js`, và chơi ngẫu nhiên khoảng 153.000 thao tác trên 4 khu phố tạm. Người chơi đầu tiên vào qua trình duyệt lúc 12:18.

## Lỗi
1. **Khởi động lại máy chủ qua cuối tháng làm sai sổ.** Đấu giá kết thúc 00:20 ngày 1/8, máy chủ bật lại lúc 00:25: phí bán bị ghi vào tháng 7 (5 thay vì 2) và doanh thu tháng 8 của người bán mất (0 thay vì 100).
2. **Lương khi chưa có khu phố trưởng bị kẹt.** Phần này vào `w.reserve` (`live.js:1369`) nhưng không chỗ nào dùng hay hiển thị. Mô phỏng kẹt 286 tem.

## Chưa hợp lý
3. **Trò ở sân cho quá nhiều tem.** Cây phượng giới hạn 3 lượt có quà mỗi ngày, ba nơi còn lại không giới hạn. Đo bằng máy chơi gần như tối ưu, bán hết đồ ở vựa: đào cát khoảng 1.500–1.900 tem/giờ, thùng rác 540, giếng 480. Người thật sẽ chậm hơn.
4. **Tưới cây cũng không giới hạn**, khoảng 400 tem/giờ. Căn hộ 300 tem chỉ mất chưa tới một giờ bấm.
5. **Ngân sách khu phố gần như chỉ sống nhờ bán lại nhà.** Tháng 7 thu 2.867 tem, trong đó 2.790 (97%) là chênh lệch của ba lần bán nhà. Tháng 8 thu 108, khu phố trưởng nhận lương 3 tem.
6. **Đầu tháng khu phố trưởng không có tiền chi.** Ngân sách về 0 đúng lúc nhậm chức.
7. **Vé số quá khó trúng với phố nhỏ.** 9 vé mỗi ngày: trung vị 57 ngày mới có người trúng. Mô phỏng 62 ngày không ai trúng, quỹ dồn tới hơn 4.000 tem.
8. **Bầu cử không ai bỏ phiếu vẫn có người thắng.**
9. **Bảng xếp hạng dễ hoà.** Chơi đều đặn thì cả top 5 cùng 90 điểm.

## Chưa kiểm tra
Chơi ngẫu nhiên chưa lần nào làm được: tiệc sinh nhật, cưới, ly hôn, xử phạt, nhặt đồ rơi, cho thú cưng ăn, trò ở sân. Trò ở sân đã đo riêng, phần còn lại chỉ có bộ test phủ một phần.

## Đối chiếu với gametrack.md
Trùng nhau: sai sổ cuối tháng (GT-01), bầu cử 0 phiếu (GT-02), lương bị kẹt và ngân sách đầu tháng trống (GT-04), top 5 hoà điểm (GT-06), vé số không ai trúng (GT-07).

Agent tìm thêm: phố 10 người không thể cưới vì cần 10 khách và GM không hạ được (GT-03), người chỉ điểm danh kẹt ở 30 tem (GT-05), khách sạn không ai trả giá nếu vào lệch giờ (GT-08), bán nhà cho bà Mơ thì phải về trung tâm bảo trợ trước khi mua căn khác.

Ghi chú này tìm thêm: bốn việc kiếm tem không giới hạn (mục 3 và 4). GT-05 thấy tích tem chậm vì mỗi bot chỉ làm công ích một lần mỗi ngày. Người chơi bấm liên tục sẽ thấy ngược lại, nên cần sửa cả hai đầu.

## Kiểm tra lại dữ liệu của agent
- Chạy lại kịch bản 3 lần trên bản sao: đều đủ 5.628 lượt gọi, thu 2.867 và 108 tem, lương 3, dự phòng 286. Bảng số dư, số vé và sổ cuối tháng trong `gametrack.md` khớp `gametrack.json`. `gametrack-checks.js` cho lại đúng kết quả GT-01 và GT-02.
- Vé số: 2 trong 3 lần chạy lại có người trúng (2.393 và 2.292 tem). Lượt của agent không ai trúng là do may rủi, theo lý thuyết khoảng 46% số lượt 62 ngày sẽ như vậy.
- Đây là mô phỏng bằng đồng hồ ảo, gọi thẳng luật chơi. Agent chưa chơi đủ 2 giờ thật và chưa mở giao diện.

## Đã sửa cùng ngày
Mục 1, 2, 3, 4, 8, cộng GT-03. Mục 6 mới sửa một phần. Đoạn trong `gametrack.js` chờ khu phố trưởng không đủ tiền ngày 1/8 nay sẽ báo lỗi, vì họ đã nhận 286 tem dự phòng.
