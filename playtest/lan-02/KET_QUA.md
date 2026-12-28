# Kết quả chạy thử 02 · GM tổng hợp

Codex viết và chạy 14 bot, Claude làm GM và kiểm chứng. 184 ngày game, 01/07–31/12/2026, 14.091 hành động thành công, không sập, không hỏng dữ liệu. Báo cáo gốc của Codex: [BAO_CAO.md](BAO_CAO.md).

## Đính chính báo cáo gốc

- Hai lần bán 1.280 tem là Đồng hồ Sao Băng. Giá 400 bị nhân 8 vì đồ siêu hiếm luôn ở phẩm Thần thoại.
- Phần lớn tiền vựa còn lại là huy chương, 40 đến 120 tem mỗi hạng. Mỗi hạng chỉ nhận một lần, nên là định giá cao, không phải lỗ hổng cày vô hạn.
- PT-02 và PT-03 là lỗi của `sim.js`. PT-02 đã sửa giữa chừng. PT-03 còn: sổ thiếu khoản quyết toán đúng nửa đêm ngày cuối khi dừng script.
- Đoạn tái hiện `repro/` không chép vào đây. PT-01 và PT-04 được giữ trong `growth.test.js`.

## Trước và sau khi sửa

Cùng dàn bot, không có GM, mỗi bên 3 lượt. Bot chưa biết dùng nới túi, đổi nhà và tự gia hạn, nên bảng này chỉ đo giá vựa và xổ số chủ nhật.

| | Trước | Sau |
|---|---|---|
| Tem từ vựa | 6.496 · 5.890 · 6.399 | 2.344 · 2.814 · 2.182 |
| Người giàu nhất | 5.629 · 5.756 · 4.504 | 3.501 · 3.613 · 2.806 |
| Tổng ví | 21.674 · 21.703 · 21.121 | 17.606 · 18.404 · 17.528 |
| Kỳ có người trúng giải lớn | 0 · 0 · 0 | 26 · 25 · 26 |

## Còn mở

- Tem vẫn sinh nhiều hơn mất. Nới túi (3.100 tem mỗi ngăn) và đổi nhà là chỗ tiêu mới, chưa đo người chơi có muốn mua không.
- Tháng 12 sự kiện Giáng sinh sinh khoảng 2.800 tem, hơn cả điểm danh.
- Chưa thử với người thật, nhiều thiết bị, và điện thoại.
