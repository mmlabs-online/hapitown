# Kịch bản chạy thử 03 · 2 năm ở Hapitown

Bạn là người chạy thử. Claude là GM, đang theo dõi và có thể xen vào bất cứ lúc nào. Mọi báo cáo viết bằng tiếng Việt, ngắn, có số liệu. Lượt dùng của bạn có hạn: đọc đúng chỗ cần, đừng in tệp dài ra màn hình.

**Thời gian game:** 01/01/2027 đến hết 31/12/2028, 731 ngày. **Thời gian thật:** tổng 60 đến 120 phút.

**Mục tiêu:** tìm lỗi, chỗ chưa hợp lý, thứ có thể cải tiến và ý tưởng mới. Hai năm dài gấp bốn lần đợt trước, nên chú ý thứ chỉ lộ ra khi chơi lâu: dữ liệu phình to, tem dồn ứ, hết việc để làm, lễ lặp lại lần hai, năm nhuận 2028, tuổi tăng, hạn thuê và hạn phạt qua năm mới.

## Giới hạn

- Chỉ ghi trong `playtest/`. Không sửa mã game, kể cả khi thấy lỗi. Không sửa `sim.js`; nếu nó hỏng thì ghi lại rồi làm tiếp phần khác.
- Không dùng mạng, không git, không mở máy chủ, không tạo subagent.
- Không đọc hay ghi `run/gm/`, không gọi hành động `gm…`, `config`, `rain`. Đó là việc của GM.
- Bot chỉ hành động qua `sim.call()`. Được đọc `sim.state()` để đo, không được sửa. Bot không được dùng thứ người chơi thật không thấy: số trúng, đáp án, đồ giấu dưới cát.

## Công cụ

`playtest/sim.js` giữ khu phố, đồng hồ ảo, sổ dòng tem và phát hiện lỗi.

```js
const sim = require('./sim')
sim.join('An', { hair: 0 })              // 0 nam, 1 nữ. Ngày sinh tự có, muốn khác thì thêm birth: '1995-07-15'
const v = sim.call('An', 'daily')         // trạng thái mới, hoặc { error } nếu bị từ chối
sim.until(17.5)                           // chờ đến 17:30 cùng ngày; sim.until(24) để sang ngày mới
sim.advance(20000)                        // chờ 20 giây
sim.R                                     // rules.js: giá, vật phẩm, tọa độ
```

- Phố tự lưu vào `run/`. Chạy lại script là chơi tiếp từ lúc dừng.
- Mỗi ngày game mất ít nhất 7 giây thật (`PACE=7`). Giữ mặc định ở lượt chính. GM có thể dừng đồng hồ, khi đó script đứng yên, cứ chờ.
- Thử bot ở thư mục khác: `RUN_DIR=/tmp/thu-bot PACE=0 node playtest/bots.js 2027-01-20`.
- `run/days.jsonl` có thêm `pollKB` (một lần tải của người chơi) và `busyMs`. `run/sizes.jsonl` ghi mỗi tháng từng phần dữ liệu nặng bao nhiêu KB.
- Luật ở `live.js` (tìm `case '` và `a === '`), `housing.js`, `square.js`, `party.js`, `meeting.js`, `events.js`, `seasons.js`, `center.js`, `play.js`, `friends.js`, `fair.js`, `decor.js`, `warden.js`. Các tệp `*.test.js` có ví dụ gọi đúng. Báo cáo cũ ở `playtest/lan-02/`.

## Bước 1 · Nâng cấp dàn bot (tối đa 15 phút)

`bots.js`, `them.js`, `hoi.js` là bot của đợt trước, nhiều chỗ gắn cứng tháng và năm 2026. Sửa lại để chạy được hai năm, giữ những gì còn dùng được. `node playtest/bots.js 2027-04-01` chơi đến 00:00 ngày đó rồi thoát. Trạng thái riêng lưu ở `run/bots.json`, ngẫu nhiên có seed. Một thao tác bị từ chối không được làm script dừng.

16 cư dân, vào bằng số tem mặc định:

| Người | Vào | Cách chơi |
|---|---|---|
| An | 01/2027 | Chăm: mỗi ngày 2 lần, làm công ích, để dành mua nhà rồi đổi lên biệt thự |
| Bình | 01/2027 | Buôn bán: vựa, chợ, đấu giá, khách sạn |
| Chi | 01/2027 | Thời trang: tiệm may đủ bộ theo mùa, hoá trang, cánh, hiệu ứng chữ, đua Hoa Khôi |
| Dũng | 01/2027 | Trò chơi: đủ mọi trò ở sân và khu vui chơi, đua thú cưng, săn kỷ lục trò giữa sân |
| Hà | 01/2027 | Giao tiếp: kết bạn, tim, thư, tặng hoa và quà, hồ sơ, sinh nhật, đám cưới |
| Hải | 01/2027 | Cưới Hà, mê xe |
| Lan | 01/2027 | Tranh cử, làm khu phố trưởng, chi ngân sách, gọi họp |
| Mai | 01/2027 | Chỉ chơi thứ bảy, chủ nhật |
| Nam | 01/2027 | Chỉ điểm danh rồi thoát |
| Vy | 01/2027 | Mê vé số, xổ số chủ nhật và lô tô |
| Ngọc | 01/2027 | Mê sự kiện và thú cưng: mọi khách mời, đủ bộ sưu tập, 28 thú sự kiện, thú hoang, sở thú |
| Tú | 07/2027 | Người mới, vào khi phố đã có người giàu |
| Khoa | 03/2027 | Nghịch: spam, bán giá vô lý, đánh nhau, ném đồ trêu, bị phạt, đi cải tạo |
| Quân | 01/2027 | Mê nhà cửa: chung cư, trang trí trong và ngoài, tường, sàn, trồng cây |
| Sơn | 01/2027 | Bỏ game từ 03/2027, quay lại 02/2028 |
| My | 01/2028 | Vào năm thứ hai, chơi đều mỗi ngày |

Giờ chơi lệch nhau. Người thật không hoàn hảo: bấm trượt, trả lời sai, quên trả tiền phòng.

Trò giữa sân vừa làm lại: `seasonStart {key}` rồi `seasonPlay {id, log}`, xem `seasons.test.js` để dựng `log`. Bot phải chơi như người, có trễ khoảng 0,4 giây và sai số, không chơi hoàn hảo.

Chạy thử 20 ngày với `PACE=0`, xem `days.jsonl` có hợp lý không, rồi chạy lượt chính.

## Bước 2 · Chạy lượt chính theo tám quý

Chạy lần lượt đến 2027-04-01, 07-01, 10-01, 2028-01-01, 04-01, 07-01, 10-01 và 2029-01-01. Mỗi quý khoảng 11 phút, chờ script xong. Không chạy hai tiến trình cùng lúc trên `run/`.

Sau **mỗi** quý, tối đa 3 phút:

1. Đọc phần mới của `run/problems.jsonl`, `run/days.jsonl`, `run/sizes.jsonl`. Đọc `run/actions.jsonl` bằng script tổng hợp, đừng in ra.
2. Ghi `playtest/quy-1.md` (2, 3… 8), dưới 30 dòng: ai giàu, ai kẹt, tem vào ra từ đâu, dữ liệu tăng bao nhiêu, chuyện vô lý.
3. Dạy bot làm thêm những hành động chưa lần nào thành công. Mục tiêu cuối: mọi hành động dành cho cư dân đều thành công ít nhất một lần, hoặc có lý do rõ vì sao không thể.
4. Chạy quý tiếp.

Các câu cần trả lời bằng số:

- Mất bao nhiêu ngày để mua căn hộ đầu tiên, nhà riêng, biệt thự? Người chỉ điểm danh có tiến lên được không? Tú và My có theo kịp không?
- Bao nhiêu tem sinh ra và mất đi mỗi quý, theo nguồn? Năm thứ hai so với năm đầu thế nào? Người giàu nhất còn gì để tiêu?
- Trò giữa sân cho bao nhiêu tem và sao mỗi lượt? Có trò nào quá dễ hay quá khó? Kỷ lục có còn ai phá được không?
- Ngọc gom được bao nhiêu trong 28 thú sự kiện sau mỗi năm, con nào không thể có? Túi thú cưng có đầy không?
- `saveKB`, `pollKB`, `busyMs` tăng thế nào? Phần nào của dữ liệu tăng mãi không giới hạn?
- Hệ thống nào không ai dùng, hoặc hết ý nghĩa sau vài tháng?

## Bước 3 · Báo cáo `playtest/BAO_CAO.md`

- **Lỗi** tái hiện được, mã `PT3-01`…, mức P0 đến P2, cách tái hiện và tệp:dòng nghi ngờ. Kiểm chứng từng lỗi bằng một đoạn nhỏ trong `playtest/repro/`, chạy trên `RUN_DIR` tạm.
- **Mất cân bằng**, có số liệu.
- **Chỗ nhàm chán hoặc vô nghĩa** với từng kiểu người chơi, nhất là ở năm thứ hai.
- **Mười đề xuất phát triển** đáng làm nhất, xếp thứ tự, kèm lý do từ dữ liệu.
- **Chưa kiểm tra được gì.**

Phân biệt rõ lỗi của game, lỗi của bot và điều chỉ là suy đoán.
