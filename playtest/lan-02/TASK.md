# Kịch bản chạy thử 02 · 6 tháng ở Hapitown

Bạn là người chạy thử. Claude là GM, đang theo dõi và có thể xen vào bất cứ lúc nào. Mọi báo cáo viết bằng tiếng Việt, ngắn, có số liệu.

**Thời gian game:** 01/07/2026 đến hết 31/12/2026, 184 ngày. **Thời gian thật:** tổng 60 đến 120 phút.

## Giới hạn

- Chỉ ghi trong thư mục `playtest/`. Không sửa mã game, kể cả khi thấy lỗi. Không sửa `sim.js`. Nếu `sim.js` hỏng thì ghi lại rồi làm tiếp phần khác.
- Không dùng mạng, không git, không mở máy chủ, không tạo subagent.
- Không đọc hay ghi `run/gm/`, không gọi hành động `gm…`, `config`, `rain`. Đó là việc của GM.
- Bot chỉ hành động qua `sim.call()`. Được đọc `sim.state()` để đo, không được sửa nó và không cho bot dùng thông tin mà người chơi thật không thấy (số trúng, đáp án, đồ giấu dưới cát).

## Công cụ

`playtest/sim.js` giữ khu phố, đồng hồ ảo, sổ dòng tem và phát hiện lỗi.

```js
const sim = require('./sim')
sim.join('An', { hair: 0 })              // vào phố, gọi lại nhiều lần không sao
const v = sim.call('An', 'daily')         // trả về trạng thái, hoặc { error } nếu bị từ chối
sim.until(17.5)                           // chờ đến 17:30 cùng ngày; sim.until(24) để sang ngày mới
sim.advance(20000)                        // chờ 20 giây
sim.R                                     // rules.js: giá, vật phẩm, tọa độ
```

- Phố tự lưu vào `run/`. Chạy lại script là chơi tiếp từ lúc dừng.
- Mỗi ngày game mất ít nhất 20 giây thật (`PACE=20`). Giữ mặc định ở lượt chính. GM có thể dừng đồng hồ, khi đó script đứng yên, cứ chờ.
- Muốn viết thử bot thì dùng thư mục khác: `RUN_DIR=/tmp/thu-bot PACE=0 node playtest/bots.js 2026-07-15`.
- Người chơi được tính là đang online trong 8 giây sau lần gọi cuối.
- Luật nằm ở `live.js` (tìm `case '` và `a === '`), `housing.js`, `square.js`, `party.js`, `meeting.js`, `events.js`, `seasons.js`, `warden.js`. `live.test.js` và các tệp `*.test.js` có ví dụ gọi đúng. Kịch bản cũ ở `gametrack.js`, kết quả cũ ở `gametrack.md` và `GM_NOTES.md`.

## Bước 1 · Viết `playtest/bots.js` (tối đa 20 phút)

`node playtest/bots.js 2026-08-01` chơi đến 00:00 ngày đó rồi thoát. Trạng thái riêng của bot lưu ở `run/bots.json`. Ngẫu nhiên có seed.

Một thao tác bị từ chối không được làm script dừng. Bot phản ứng như người: đổi cách khác hoặc thôi.

14 cư dân, tất cả vào bằng số tem mặc định, không ai được cấp vốn:

| Người | Vào | Cách chơi |
|---|---|---|
| An | 01/07 | Chăm: mỗi ngày 2 lần, làm công ích, để dành mua nhà |
| Bình | 01/07 | Buôn bán: mua rẻ bán đắt ở vựa, chợ, đấu giá, khách sạn |
| Chi | 01/07 | Thời trang: sưu tập đồ, cánh, áo choàng, đồ cầm tay, hiệu ứng chữ |
| Dũng | 01/07 | Trò chơi: đào cát, bới rác, hứng hoa, sút bóng, đua thú cưng |
| Hà | 01/07 | Giao tiếp: chat, câu đố, thư, tặng quà, tiệc sinh nhật, đám cưới |
| Hải | 01/07 | Cưới Hà, thích xe và sửa xe |
| Lan | 01/07 | Tham vọng: tranh cử, làm khu phố trưởng, chi ngân sách, gọi họp |
| Mai | 01/07 | Chỉ chơi thứ bảy, chủ nhật |
| Nam | 01/07 | Chỉ điểm danh mỗi ngày rồi thoát |
| Vy | 01/07 | Mê vé số và lô tô |
| Tú | 01/08 | Người mới, vào khi phố đã có người giàu |
| Khoa | 01/09 | Nghịch: spam, bán giá vô lý, tấn công, bị phạt, đi cải tạo |
| Ngọc | 01/10 | Mê sự kiện: Trung thu, Halloween, Giáng sinh, thú hoang, sở thú |
| Sơn | 01/07 | Bỏ game từ 20/07, quay lại 15/11 |

Giờ chơi lệch nhau, mỗi phiên vài phút đến một giờ. Người chơi thật không hoàn hảo: sút trượt, trả lời sai, quên trả tiền phòng. Đừng cho cả nhóm làm y hệt nhau mỗi ngày.

Xong bước này thì chạy thử 15 ngày với `PACE=0`, xem `days.jsonl` có hợp lý không, rồi mới chạy lượt chính.

## Bước 2 · Chạy lượt chính theo sáu chặng

Chạy lần lượt đến 01/08, 01/09, 01/10, 01/11, 01/12 và 01/01/2027. Mỗi chặng khoảng 10 phút, chờ script xong. Không chạy hai tiến trình cùng lúc trên `run/`.

Sau **mỗi** chặng, tối đa 4 phút:

1. Đọc phần mới của `run/problems.jsonl`, `run/days.jsonl`, `run/actions.jsonl`.
2. Ghi `playtest/thang-07.md` (08, 09…): ai giàu lên, ai kẹt, tem vào ra từ đâu, chuyện gì xảy ra, điều gì vô lý. Dưới 40 dòng.
3. Chọn những hành động chưa lần nào thành công và dạy bot làm ở chặng sau. Mục tiêu cuối: mọi hành động dành cho cư dân đều thành công ít nhất một lần, hoặc có lý do rõ vì sao không thể.
4. Chạy chặng tiếp.

Các câu cần trả lời bằng số: mất bao nhiêu ngày để mua căn hộ đầu tiên; người chỉ điểm danh có tiến lên được không; người vào sau có theo kịp không; bao nhiêu tem sinh ra và biến mất mỗi tháng, theo nguồn; vé số trúng mấy lần; ngân sách có đủ chi không; người giàu nhất tháng 12 còn gì để tiêu; hệ thống nào không ai dùng.

## Bước 3 · Báo cáo `playtest/BAO_CAO.md`

- **Lỗi** tái hiện được, mỗi lỗi có mã `PT-01`…, mức P0 đến P2, cách tái hiện và tệp:dòng nghi ngờ. Kiểm chứng từng lỗi bằng một đoạn nhỏ trong `playtest/repro/`, chạy trên `RUN_DIR` tạm.
- **Mất cân bằng**, có số liệu.
- **Chỗ nhàm chán hoặc vô nghĩa** với từng kiểu người chơi.
- **Năm đề xuất phát triển** đáng làm nhất, xếp thứ tự, kèm lý do từ dữ liệu.
- **Chưa kiểm tra được gì.**

Phân biệt rõ lỗi của game, lỗi của bot và điều chỉ là suy đoán.
