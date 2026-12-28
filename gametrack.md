# Khu phố 2K · Nhật ký chơi thử 01

**10 cư dân · 01/07–31/08/2026 · 62 ngày game · giờ Việt Nam**

Việc nên làm đầu tiên là sửa cách quyết toán phiên đấu giá khi máy chủ dừng qua cuối tháng. Cùng một giao dịch, việc khởi động lại làm 3 tem thuế chuyển sang tháng trước và doanh thu tháng mới của người bán giảm từ 100 xuống 0. Tiếp theo, nhóm cần quyết định cách tổ chức đám cưới cho khu phố nhỏ và cách cấp tiền đầu kỳ cho KPT.

[Nhật ký từng ngày](gametrack.json) · [Kịch bản 10 cư dân](gametrack.js) · [Các ca đối chứng](gametrack-checks.js) · [Danh sách việc](TODO.md)

## Phạm vi và cách đọc

- Kịch bản gọi trực tiếp luật chơi trong `live.js` qua 10 tài khoản bình thường, dùng bản lưu riêng trong bộ nhớ. An kiêm GM để cấp vốn đầu kỳ. Không đọc hoặc ghi dữ liệu cư dân thật.
- Hai tháng đều dài 31 ngày. Hệ số 744× tương ứng 1 giờ cho mỗi tháng. Lượt đã ghi dùng đồng hồ ảo nhảy đến từng hành động, đi hết 120 phút quy đổi. Chưa chạy chờ đủ hai giờ đồng hồ thực.
- Sáu người bắt đầu với 30 tem mặc định. Bốn người nhận vốn thử để kiểm tra mua bán nhà ngay từ ngày đầu. Không dùng nhóm có vốn để đo thời gian tích lũy tự nhiên.
- Mỗi ngày 10 người điểm danh. Chín người làm công ích, tập thể dục, luân phiên ra câu đố và mua vé số. Bốn người đá bóng, một người chơi ghi nhớ. Vy chỉ điểm danh và thuê phòng. Các bot biết đáp án, sút bóng đúng thời điểm và vào theo lịch. Chưa đo trải nghiệm người thật, đồ họa, độ trễ mạng hoặc thu nhập khi giữ kết nối liên tục.
- Ghi nhận 5.628 lượt gọi sau khi tạo tài khoản, gồm cả đọc trạng thái và thử thao tác bị chặn. Có 620 lượt điểm danh, 558 lượt công ích, 62 kỳ xổ số, 2 cuộc bầu cử và 1 lần nạp lại bản lưu trong lượt chính. Các ca đối chứng dùng khu phố riêng.

## Các lỗi tái hiện được

### GT-01 · P0 · Thuế đấu giá vào sai tháng sau khi máy chủ nghỉ

Mở phiên bán bánh quy giá 100 tem lúc 23:50 ngày 31/07, thời lượng 30 phút, phí 2 tem. Có người trả giá ngay. Phiên đóng lúc 00:20 ngày 01/08. Đọc kết quả lúc 00:25.

| Cách chạy | Thu tháng 7 | Ngân sách tháng 8 | Doanh thu tháng 8 của người bán |
|---|---:|---:|---:|
| Máy chủ xử lý lúc 00:00 và 00:25 | 2 | 3 | 100 |
| Tắt sau khi đặt giá, bật lại lúc 00:25 | 5 | 0 | 0 |

Trong `live.js`, `settle()` đóng các phiên quá hạn trước khi xử lý mốc đổi tháng. Vì thế `endMonth()` đã tính cả khoản thu phát sinh sau nửa đêm rồi xoá doanh thu vừa ghi. Lương KPT và quỹ xổ số cũng có thể bị ảnh hưởng.

**Đề xuất sửa** — Xử lý các mốc đến hạn theo thứ tự thời gian. Thêm kiểm thử cho phiên chốt trước, đúng và sau 00:00, cả trường hợp bán nhà. Hai cách chạy phải cho cùng sổ thu chi, chủ sở hữu và doanh thu mỗi tháng.

### GT-02 · P1 · Vẫn có người trúng cử khi không có phiếu

Ca đối chứng có hai cử tri đủ điều kiện, cả hai vắng mặt trong kỳ bỏ phiếu. Lúc 16 giờ ngày cuối tháng hệ thống vẫn công bố người thắng với 0 phiếu và trao quyền vào ngày 1. Hộp thoại bắt buộc chỉ tác động đến người có đăng nhập.

**Đề xuất** — Khi tổng phiếu bằng 0, để ủy ban tạm quản và mở bầu bổ sung trong 24 giờ. Chỉ áp dụng tiêu chí phân thắng thua khi có ít nhất một phiếu hợp lệ. Cần chốt quy tắc này trước khi sửa.

## Vướng mắc về luật và cân bằng

| Mã | Quan sát trong lượt chơi | Việc nên thử và tiêu chí đánh giá |
|---|---|---|
| GT-03 · P1 | Ngày 02/07, An và Bình đồng thuận, đã mời toàn bộ 8 người còn lại. Đăng ký bị chặn vì cần 10 khách. GM cũng không đặt được dưới 10. | Giữ mặc định 10, cho GM hạ ngưỡng ở khu phố nhỏ. Hiện số khách có thể mời trước khi gom lễ vật. Thử lại với 8 khách và đủ lễ vật. |
| GT-04 · P1 | Tháng 7 chưa có KPT. Trong 2.867 tem thu được, 2.581 vào xổ số và 286 vào khoản dự phòng `reserve`. Chưa thấy luồng dùng khoản này. Sáng 01/08, KPT có 0 tem nên không tài trợ nổi 4 giải × 3 tem. | Hiển thị dự phòng riêng. Khi chưa có KPT, thử chuyển phần lương chưa chi sang ngân sách hoạt động kỳ sau. Kiểm tra tổng tiền trước và sau quyết toán. |
| GT-05 · P1 | Vy thuê phòng công cộng 5 tem/ngày và nhận điểm danh 5 tem/ngày. Sau 62 ngày vẫn có 30 tem. Trong 5 người tích cực cùng vốn, số dư cuối kỳ từ 257 đến 312 tem. Chỉ 2 người đủ mua căn hộ 300 tem tại thời điểm chốt. | Thử nhiệm vụ chào phố một lần sau khi thuê phòng. Theo dõi ngày đủ mua nội thất đầu tiên, số lần về trung tâm bảo trợ và ngày đủ mua căn hộ. |
| GT-06 · P1 | Cả hai tháng, 5 vị trí đứng đầu đều 90 điểm. Hai ứng viên mỗi kỳ cũng bằng điểm. Khi các thành phần bằng nhau, thứ tự phụ thuộc số ngẫu nhiên của tháng. | Công khai điểm thành phần và cách xử lý đồng hạng. Thử thêm nhóm chỉ chơi cuối tuần trước khi đổi trần điểm. |
| GT-07 · P2 | 559 vé, 62 kỳ, không có vé trúng. Quỹ cuối kỳ 4.009 tem, gồm 1.118 tiền vé, 310 hỗ trợ đầu game và 2.581 từ tháng 7. Mỗi ngày nhóm thường chỉ phủ 9 trong 729 bộ số. | Cho xem số bộ số khác nhau và phần chuyển kỳ. Thử giải phụ do KPT tài trợ riêng. Một lượt chưa đủ kết luận bộ quay có lỗi. |
| GT-08 · P2 | Không có chủ khách sạn ở 62 lần chụp lúc 23 giờ. Lịch bot kiểm tra lúc 08:00:06 không gặp phiên đang mở. Ca đối chứng đặt giá đúng giờ đã nhận quyền 7 ngày, thuê 6 ngày thành công và có phiên mới khi hết hạn. | Thông báo trước khi mở phiên và cho bấm theo dõi khách sạn. Kiểm thử lại bằng lịch đăng nhập lệch nhau, đo tỷ lệ phiên có người trả giá. |

## Nhật ký kinh tế và nhà đất

| Ngày | Thao tác | Kết quả |
|---|---|---|
| 05/07 | Chi bán căn hộ cho bà Mơ | Nhận 210, ngân sách +90. Quạt trở về túi, sau đó bán cho Bình ở chợ với giá 10. |
| 07/07 | An mua thêm một vé lúc 18 giờ | Vé được tính vào kỳ 08/07. Kỳ đó có 20 tem tiền vé thay vì 18. |
| 10/07 | An đấu giá nhà 30 phút, bước 10 | Dũng mua giá 1.200. Quạt vẫn thuộc An. An đấu giá riêng chiếc quạt 5 phút, bước 2. Chi trả 10, Bình thắng giá 12. Hai phiên thu phí 3 tem. |
| 15/07 | Bình bán biệt thự cho bà Mơ | Nhận 5.250, ngân sách +2.250. |
| 20/07 | Dũng bán nhà riêng cho bà Mơ | Nhận 1.050, ngân sách +450. |
| 26–31/07 | Bỏ phiếu và đổi phiếu | Bình thắng An 6–4. Nạp lại bản lưu lúc 23 giờ ngày 31, Bình nhận quyền vào 01/08. |
| 01/08 | An góp 100 tem sau khi KPT bị từ chối chi | KPT chi 12 cho giải đố, 20 cho 10 bánh quy và 40 mua ghế đặt tại sân. Còn 28. Người không phải KPT bị chặn chi. |
| 26–31/08 | Bầu cử lần hai | Hà thắng Nam 6–4. Ngày 01/09 Hà nhận quyền, ghế vẫn ở sân. |

Ba lần bán cho bà Mơ đều đưa người bán về trung tâm bảo trợ trước khi họ mua căn khác. **Nên thêm thao tác đổi nhà** có bảng tính số tem còn thiếu, giữ nhà cũ nếu giao dịch mới không thành công, giữ nguyên nội thất và hợp đồng thuê còn hạn.

### Q-03 · Có nên giữ mức thu mua 70%?

Ba căn đã bán có tổng giá cơ sở 9.300 tem. Mức 70% tạo 2.790 tem chênh lệch, chiếm 97,3% tổng thu tháng 7. Riêng một biệt thự đóng góp 2.250 tem. Đây là kịch bản có cấp vốn thử, chưa đại diện cho khu phố mới.

| Tỷ lệ mua lại | Người bán nhận | Ngân sách nhận |
|---|---:|---:|
| 60% | 5.580 | 3.720 |
| 70% đã chạy | 6.510 | 2.790 |
| 80% | 7.440 | 1.860 |

Hai hàng 60% và 80% là phép tính trên cùng ba căn. Đề xuất tạm giữ 70%, thử tiếp với 10 người cùng khởi đầu 30 tem và đo số ngày cần tích lũy lại sau khi bán. Chưa nên chốt tỷ lệ từ ba giao dịch.

### Đối soát cuối tháng

| Tháng | Thu | Chi hoạt động | Lương thực trả | Dự phòng tăng | Quỹ xổ số tháng sau |
|---|---:|---:|---:|---:|---:|
| 07 | 2.867 | 0 | 0 | 286 | 2.581 |
| 08 | 108 | 72 | 3 | 0 | 33 |

Bản chạy dùng mức lương mặc định hiện tại 10% số dư, làm tròn xuống. Tháng 8 còn 36 tem trước chia lương. Mức 20% từng đề xuất cho kết quả khác. GM có thể chỉnh tỷ lệ.

| Cư dân | Vốn đầu | Cuối 31/07 trước quyết toán | Sau quyết toán 31/08 |
|---|---:|---:|---:|
| An | 2.500 | 2.304 | 2.628 |
| Bình | 8.500 | 6.350 | 6.777 |
| Chi | 700 | 727 | 1.151 |
| Dũng | 1.800 | 1.743 | 2.195 |
| Hà | 30 | 145 | 257 |
| Hải | 30 | 145 | 257 |
| Lan | 30 | 173 | 312 |
| Mai | 30 | 173 | 312 |
| Nam | 30 | 145 | 260 |
| Vy | 30 | 30 | 30 |

Số dư chỉ tính tem trong ví. Bảng chưa quy đổi nhà, nội thất, quà hoặc quyền kinh doanh thành tem.

## Ý tưởng cho vòng phát triển tiếp theo

1. **Sổ thu chi tại bảng tin.** Bấm vào một khoản để xem giao dịch nguồn, ngày hạch toán và khoản nào chuyển sang tháng sau. Ưu tiên giải thích 286 tem dự phòng.
2. **Ngày hội đổi đồ cũ.** Người vừa chuyển nhà ký gửi nội thất, hàng xóm tới xem cách bài trí rồi mua từng món. Đo số món chuyển chủ giữa cư dân.
3. **Hẹn nhau làm công ích.** Hai cư dân cùng tưới cây hoặc dọn sân nhận một vật trang trí chung nếu hoàn thành đúng giờ. Thử ghép một người mới với một người thường xuyên chơi.
4. **Lượt chơi tiếp theo.** Thử 10 tài khoản vốn mặc định, thêm nhóm cuối tuần, người bỏ giữa tháng và người thuê phòng dài hạn. Dùng 5 thiết bị thật cho T-02 trong TODO để đo bong bóng chat, độ trễ và va chạm ở sân.

## Chạy lại

Từ thư mục `cookie-town`, dùng Node.js chạy các lệnh sau.

```sh
node gametrack.js
node gametrack-checks.js
```

Lệnh đầu chạy nhanh theo các mốc sự kiện. Thêm `--save` để thay nhật ký JSON. Lệnh thứ hai thử quyết toán, kỳ bầu cử không có phiếu và thời hạn khách sạn bằng các bản lưu mới. Lệnh dưới đây chờ theo đồng hồ thực, khoảng 2 giờ và ghi vào tệp riêng.

```sh
node gametrack.js --paced --save
```

Chỉ tiến trình mô phỏng dùng đồng hồ tăng tốc. Mỗi lượt tạo lại chỉ số, thứ tự đồng hạng và kết quả quay số ngẫu nhiên. Giữ JSON đi cùng báo cáo để đối chiếu lượt 01.
