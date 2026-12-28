# Hapitown · Hai năm ở phố, lần 03

**731/731 ngày** từ 01/01/2027 đến 31/12/2028, dừng lúc 00:00 ngày 01/01/2029. 16 cư dân, 8 lần chạy nối tiếp với PACE mặc định 7, sau lượt thử 20 ngày riêng. Không có cảnh báo crash, slow hay broken trong sổ mô phỏng. Điều đáng ưu tiên là giữ kết quả khi hết phòng và giảm dữ liệu gửi lại mỗi lần tải.

[Bảng dòng tem từng nguồn](DONG_TEM.md) · [Số lượt theo thao tác](THAO_TAC.md) · Báo cáo quý [1](quy-1.md), [2](quy-2.md), [3](quy-3.md), [4](quy-4.md), [5](quy-5.md), [6](quy-6.md), [7](quy-7.md), [8](quy-8.md).

## Lỗi và vấn đề hiệu năng đã tái hiện

Chạy `sh playtest/repro/chay.sh` từ thư mục gốc để tạo RUN_DIR tạm riêng cho từng ca. Các kiểm tra xác nhận hành vi hiện tại. Không có P0. Hai mục P2 là chi phí truyền dữ liệu có thể đo được, chưa chứng minh máy người chơi bị treo.

- **PT3-01 · P1 · Hết thuê khi đang chơi làm mất kết quả.** [Ca thử](repro/PT3-01.js) thuê phòng công cộng 1 ngày lúc 12 giờ, bắt đầu Xếp tháp quà khi còn 15 giây. Nộp sau 45,38 giây, còn 9,62 giây hợp lệ. Lần kiểm chứng đạt 16 điểm khi chấm lại nhưng máy chủ báo cần tìm chỗ ở. Lượt đã bị trừ khi bắt đầu. Gặp 3 lần trong lượt chính, Ngọc ngày 21/04/2027 và 13/12/2028, Bình ngày 04/06/2027. Nghi ở `live.js:2403–2405,3210,1473–1496`. Quy định phải có chỗ ở được áp dụng cả khi nộp. Nếu chủ ý giữ quy định này, cần báo trước khi trừ lượt.
- **PT3-02 · P2 · Mọi người tải lại toàn bộ bảng tin.** [Ca thử](repro/PT3-02.js) cho một người vào rồi chờ 60 ngày, không đăng bài. Từ 0 lên 62 bản tin, phần này tăng từ 2 lên 6.449 ký tự JSON, poll từ 10.359 lên 29.072 ký tự. Trong phố chính, 595 → 1.196 bài qua hai mốc cuối năm. `live.js:221,4162` thêm bài và trả cả mảng. Có thể xóa theo tác giả, chưa thấy cắt tự động theo tuổi hay số bài.
- **PT3-03 · P2 · Thư cũ làm nặng cả hai tài khoản.** [Ca thử](repro/PT3-03.js) hai người thuê nhà, gửi một thư mỗi phút trong 120 phút, sang ngày mới poll cả hai. Mỗi người nhận đủ 120 bản ghi, 12.361 ký tự riêng cho mail. Hà và Hải kết thúc với 510 thư mỗi người. `live.js:1167–1169,4085–4087` sao chép hai lần và trả trong me. Giới hạn 60 ở `live.js:1032` chỉ áp dụng cho inbox.

### Riêng bộ mô phỏng và bot

**SIM** · [Tái hiện](repro/SIM.js) điểm danh Chủ nhật 03/01/2027 rồi dừng nửa đêm. Ví có 45, sổ cộng 35. Chạy tiếp một ngày thành 50 và 40. `sim.js:35,65,163–180` ghi quyết toán vào ngày mới, đóng sổ ngày cũ, chỉ lưu trạng thái phố mà không lưu ledger đang mở. Qua tám lần dừng, chênh ròng **1.283 tem**. Không sửa sim.js. Không quy chênh lệch này cho game.

Bot ban đầu gửi ngày sinh thiếu năm, dùng sai màu hồ sơ, thời điểm hứng hoa, kích thước bàn cát và thời gian ghi nhớ. Đã đổi trong các quý sau. Một lần Chi bắn ra tọa độ âm ngày 10/06/2028, bị từ chối đúng luật. Các lần thử đắp tuyết khi trời không tuyết, tấn công lúc choáng, vứt rác bằng thao tác cũ bị chặn hoặc thử trang trí sân khi thiếu quyền không tính là lỗi game. Bot dùng seed cho quyết định, game có ngẫu nhiên riêng. Năng lực bot thay đổi giữa các quý.

## Kinh tế

Sổ ghi biến động của ví trong phố, có cả GM khi hiện diện. Một khoản chuyển nội bộ có thể tạo cả dòng vào và ra. Chẳng hạn năm 2028 tặng 77 tem có dòng nhận 77. Tiền ký quỹ, thuế và giải tự động cũng không tách đủ để suy ra chính xác tổng tem mới phát hành hay tiêu hủy. Cột cuối dùng số dư thực tế, kể cả quyết toán. [Phụ lục](DONG_TEM.md) tách từng nguồn và từng chiều.

| Quý | Vào | Ra | Ròng sổ | Tăng ví thực |
|---|---:|---:|---:|---:|
| 1 | 18.324 | 10.085 | 8.239 | 8.413 |
| 2 | 17.610 | 6.116 | 11.494 | 11.627 |
| 3 | 18.126 | 7.759 | 10.367 | 10.539 |
| 4 | 19.332 | 7.568 | 11.764 | 11.931 |
| **2027** | **73.392** | **31.528** | **41.864** | **42.510** |
| 5 | 20.593 | 15.110 | 5.483 | 5.592 |
| 6 | 21.843 | 6.640 | 15.203 | 15.333 |
| 7 | 18.456 | 6.040 | 12.416 | 12.546 |
| 8 | 23.324 | 7.090 | 16.234 | 16.502 |
| **2028** | **84.216** | **34.880** | **49.336** | **49.973** |

Ví tăng thêm 17,6% trong năm hai so với mức tăng năm đầu. Điểm danh 23.300 → 27.820, công ích 14.793 → 17.262, tiền thuê trả ra 8.753 → 7.966, may đồ 2.920 → 2.560. Năm hai có thêm My và Sơn quay lại, chưa thể quy toàn bộ cho lạm phát. Tổng cuối 92.483 gồm 53 của GM. Lan đứng đầu với 13.557, đủ giá niêm yết biệt thự 7.500 và còn 6.057 trước khi tính bán căn cũ. Lan vẫn ở căn hộ do kịch bản, không thể kết luận hết mọi thứ để mua.

## Tiến độ và chỗ dễ chán

- **An** đạt căn hộ đầu phố ngày 14 (14/01/2027), nhà riêng ngày 74 (15/03), biệt thự ngày 386 (21/01/2028). Đổi hai lần bù 1.290 và 6.450. Sau đó 345 ngày không còn hạng cao hơn, cuối còn 6.211.
- **Nam** điểm danh đủ 731 ngày, từ 30 ban đầu lên 1.866 rồi 3.708. Đủ mua nhà 1.500 nhưng chưa có nhà vì không thực hiện giao dịch. 723 hoa cúc tồn. **Mai** có 210 lần điểm danh cuối tuần, còn 2.587. **Sơn** không thao tác suốt 337 ngày từ tháng 3/2027 đến hết tháng 1/2028, còn căn hộ khi trở lại, cuối có 5.003.
- **Tú** mua căn hộ ngày chơi 16, sau 90 ngày có 1.488, cuối đứng thứ ba với 11.742. **My** ngày 55 mới mua căn hộ, sau 90 ngày có 270, cuối 2.485. My không chạy lịch săn hội như Tú. Không thể tách lợi thế gia nhập và cường độ chơi từ hai mẫu này.
- **Bình** còn 8.228. Toàn phố 869 lượt rao và 724 thao tác trade gồm cả đặt giá, hủy. Còn 163 dòng rao, chưa biết bao nhiêu thực sự bán được. **Vy** mua vé thành công 701 lượt. Cả 50 và 51 Chủ nhật có mua trong hai năm đều có vé trúng vì Vy là người mua duy nhất và luật rút từ vé đã bán (`live.js:2113`). Lô tô riêng lỗ 281 rồi 331 tem.
- **Chi** mua đủ 28/28 món tiệm may, nới ngăn sau 60 lần mua bị từ chối ở quý 7, cuối còn 219 tem. **Hà** tặng 251 lần hoa, cưới Hải, mở tiệc sinh nhật đúng 15/07 cả hai năm. **Hải** đã thử nhiều xe, vòng chơi còn lại chủ yếu là sửa và gửi thư. **Quân** trang trí phòng và trồng hoa, không có quyền đặt ghế ở sân chung. Lan đặt được.
- **Lan** làm trưởng phố 701 ngày, trọn 366 ngày năm hai. Bot ưu tiên bỏ phiếu cho Lan nên đây là kịch bản ít cạnh tranh. **Khoa** có 181 lượt đánh, 59 lần bị kết án, 13 lượt nộp phạt cải tạo. Lặp lại hình phạt không làm thay đổi kịch bản bot.
- **Dũng** đạt 13.417, chỉ kém Lan 140. Kỷ lục Bắn súng nước đứng yên hơn 19 tháng. **Ngọc** phải gửi bớt thú trùng, mở rộng túi và chờ mùa sau mới có cơ hội tìm loài thiếu.

## Trò giữa sân

2.274 kết quả của cư dân, lấy trực tiếp từ phản hồi center. Đối chiếu khóa với seasonStart theo ngày và người. Tem dưới đây là thưởng trả về, sổ ví có thể gộp khoản khác trong cùng lời gọi. Thả xu dùng well riêng, không có sao theo cơ chế này.

| Trò | Lượt | Sao/lượt | Tem/lượt | Đạt 3 sao | Số lần lập kỷ lục | Kỷ lục cuối |
|---|---:|---:|---:|---:|---:|---|
| Xếp tháp quà | 795 | 1,53 | 3,05 | 4 | 5 | Sơn 35, 15/12/2028 |
| Hái lộc | 557 | 2,77 | 5,54 | 432 | 6 | Chi 122, 26/01/2028 |
| Bắn súng nước | 723 | 3,00 | 6,00 | 723 | 6 | Ngọc 153, 19/05/2027 |
| Nướng bánh | 199 | 2,90 | 5,80 | 179 | 3 | Dũng 136, 07/10/2027 |

Chỉ 3 lần lập kỷ lục năm hai so với 17 năm đầu. Với bot phản ứng khoảng 0,4 giây, bắn nước luôn đạt tối đa, tháp chỉ 0,5%. Bot có thể bám vị trí cá ở thời điểm bắn và lấy mẫu chuyển động tháp thưa. Cần thử với người trước khi đổi mốc sao.

## Thú và lễ

Ngọc giữ **17/28** loài sự kiện cuối 2027, **26/28** cuối 2028. Đây cũng là số loài khác nhau thấy qua các ảnh lưu tháng và quan sát bổ sung năm hai. Có thể bỏ sót thú đã chuyển đi giữa hai lần đo. Thiếu Rồng Thìn và Rắn Tỵ. Cả hai vẫn có thể xuất hiện ở công viên dịp Tết, bậc 4 và 3 có trọng số 4 và 13, cấu hình thú lễ 50%. `live.js:729–743,1583–1585` ưu tiên con giáp đương niên, chỉ quà đủ bộ Tết cố định theo năm. Chưa có bằng chứng loài nào bất khả thi.

Ngọc nhận thưởng bộ 4 lần năm đầu, 5 năm sau, gặp đủ năm loại khách trong năm hai. Túi từ 78/80 lên 88/88, quan sát đầy ở 58 đầu lượt năm hai, 28 lần bắt bị từ chối vì đầy toàn kỳ. Từ quý 6 bot kiểm tra nhiều đợt thay đàn hơn. Lễ lặp lại vẫn nhận được thưởng, gồm 22/12/2027 và 23/12/2028.

My sinh 29/02/2000 tăng 27 → 28 đúng 29/02/2028. [Ca giao thừa](repro/giao-thua.js) cho Khoa bị cải tạo sát nửa đêm và Dũng thuê từ 23 giờ ngày 31/12. Sang năm giữ nguyên hạn án, hết án đúng lúc, phòng còn hiệu lực đến 23 giờ ngày 01/01. Chưa thử biên bản do GM lập.

## Dữ liệu và thời gian xử lý

| Mốc | Lưu KB | Poll KB | Xử lý ms/ngày | Vật phẩm KB | Bài KB | Thư KB |
|---|---:|---:|---:|---:|---:|---:|
| 01/01/2027 | 26 | 16 | 122 | — | — | — |
| 31/12/2027 | 687 | 138 | 620 | 278 | 59 | 48 |
| 31/12/2028 | 1.152 | 238 | 1.108 | 556 | 119 | 90 |

Xử lý trung bình 385 → 816 ms/ngày, cao nhất 1.148 ms. Đây là tổng thời gian xử lý trong ngày giả lập. Poll đo riêng Nam, kích thước là độ dài JSON chia 1.024, không phải byte mạng đã nén. Vật phẩm chiếm 48,3% bản lưu cuối với 12.894 đối tượng của cư dân. Chồng đồ chung ô vẫn lưu từng đối tượng (`live.js:1372–1388,1407–1409`). Túi có giới hạn. Bài và thư tăng chưa thấy trần tự động, tương tự câu đố (158 câu, 23 KB, `live.js:3370,4185`). Inbox có trần 60/người, chat 11 KB cuối kỳ. Chưa đủ dữ liệu kết luận có rò bộ nhớ.

## Mười ưu tiên phát triển

1. Giữ quyền nộp ván đã mở đến hết hạn round. Ba kết quả đã bị chặn vì mất phòng.
2. Phân trang bảng tin và chỉ lấy phần thay đổi. Riêng bài đã 119 KB trên poll 238 KB.
3. Lưu theo số lượng cho hoa giống hệt, giữ ID riêng cho vật có thuộc tính. Nam tích 723 cúc, đồ chiếm 556 KB.
4. Tải thư theo hội thoại khi mở. Hai hộp thư đã có 1.020 bản ghi.
5. Thử lại độ khó với người chơi ở hai đầu, so 723/723 với 4/795 lượt đạt 3 sao.
6. Thêm bảng kỷ lục theo tháng song song kỷ lục lịch sử. Quý 6 và 7 có 532 lượt nhưng không đổi ngôi.
7. Cho đổi thú trùng bằng điểm theo mùa và lưu sổ loài từng bắt. Ngọc đầy 88 chỗ vẫn thiếu hai loài.
8. Hiện chỗ trống và nút nới túi ngay tại tiệm may hoặc công viên. Chi bị chặn 60 lần trong một quý.
9. Mở mục tiêu chung tự nguyện sau biệt thự, như tài trợ khu sân kèm quyền đề xuất bố trí. An hết bậc nhà sau 386 ngày, Quân thiếu quyền, Lan dư 13.557 tem.
10. Thử cơ chế Chủ nhật khi chỉ có một người mua, hiển thị xác suất và cho chọn chuyển quỹ sang tuần sau. Mẫu này có 101/101 kỳ có người trúng.

## Phạm vi và giới hạn

140 tên thao tác cư dân trong actions thành công, thêm move và poll trong days. **appeal** cần biên bản còn hạn 48 giờ, **recover** cần mã do GM cấp. Không có điều kiện cho hai thao tác này. **fine** và **review** thuộc quản trị trên máy chủ (`live.js:1289–1316`). Không dùng chức năng GM. Không coi mọi biến thể đã được thử chỉ vì tên thao tác thành công.

Không kiểm tra giao diện, độ trễ mạng, máy yếu, nhiều phiên đồng thời, dữ liệu thật, đổi tốc độ hoặc lịch do GM ép, mọi biến thể trang phục, chi phí phát hành ròng ngoài hệ ví và khả năng người chơi thật phá kỷ lục. Không chạy bộ test toàn game vì phạm vi chỉ cho phép thao tác cư dân và ghi trong playtest. Không sửa mã game hay sim.js.
