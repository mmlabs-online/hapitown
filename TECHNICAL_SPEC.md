# Hapitown · Đặc tả kỹ thuật

Cập nhật 26/12/2026. Tài liệu mô tả **game đang chạy thế nào**. Ý tưởng và luật mong muốn nằm trong [BRAINSTORMING.md](BRAINSTORMING.md), cách chơi trong [README.md](README.md), việc còn lại trong [TODO.md](TODO.md). Khi tài liệu này khác với code, code là đúng và cần sửa tài liệu.

## 1. Phạm vi

Game web 2D cho một nhóm nhỏ, viết bằng JavaScript thuần, không có thư viện ngoài và không có bước build. Có ba cách chạy.

| Chế độ | Cách mở | Luật chạy ở đâu | Lưu ở đâu |
|---|---|---|---|
| Cá nhân | Mở `index.html` | `live.js` trong trình duyệt | localStorage, khoá `kp2kState` và `kp2kToken` |
| Máy chủ | `node server.js` | `live.js` trên Node | `.town.live.json` hoặc `TOWN_FILE` |
| Demo cũ | `index.html#demo` | `game.js`, `housing.js` | Không lưu |

Hai chế độ đầu dùng chung bộ luật. Demo cũ chỉ để đối chiếu, không thêm tính năng mới vào đó.

**Ngoài phạm vi hiện tại** — Công khai ra Internet, nhiều tiến trình máy chủ, tài khoản và mật khẩu.

## 2. Kiến trúc

```text
Trình duyệt                                   Máy chủ
index.html  api(a, data) ── POST /api ──▶  server.js ──▶ live.js  api(b)
  ui.js        cửa sổ, quầy, form                          ├─ rules.js         danh mục, công thức, cấu hình
  neighbors.js NPC và quầy ở sân                           ├─ square.js        toạ độ sân, bệ giữa sân
  district.js  di chuyển, bản đồ                           ├─ party.js         tiệc sinh nhật
  scene.js     vật thể, bấm trúng, thoại                   ├─ explore.js       việc ở cây, thùng rác, hố cát
  art.js       vẽ nhân vật, vật phẩm                       └─ achievements.js  huy chương
```

Ở chế độ cá nhân, `api()` gọi thẳng `runTown()` thay cho `fetch`.

| Tệp | Trách nhiệm |
|---|---|
| `live.js` | Toàn bộ luật, giao dịch, đồng hồ và ảnh chụp trạng thái gửi cho client |
| `rules.js` | Danh mục vật phẩm, giá, xác suất, công thức thuần và khung cấu hình GM. Dùng chung hai phía |
| `meeting.js` | Luật họp khu phố, vẽ sân khấu |
| `party.js`, `square.js` | Luật và toạ độ dùng chung. `party.js` có thêm phần vẽ bàn tiệc |
| `ui.js` | Các trang trong cửa sổ và quầy. `show(page, arg)` là điểm vào |
| `neighbors.js` | Danh sách NPC, tab của từng quầy, dẫn đường bằng `route(page)` |
| `props.js` | Hình pixel của cây phượng, thùng rác, hố cát, quầy vé số và đồ rác |
| `seasons.js` | Lịch hội UTC+7, chọn cảnh giữa sân theo dịp lễ, dùng chung hai phía |
| `center.js` | Luật và cách chấm bốn trò giữa sân, dùng chung hai phía |
| `center-ui.js` | Vẽ bốn trò giữa sân, đổi cảnh và mục tiêu theo ngày hội |
| `wonder.js` | Luật Giếng Thần và đập trứng: bậc phẩm, phí, tỉ lệ. Dùng chung hai phía, nạp sau `rules.js` |
| `wonder-ui.js` | Vẽ giếng, Ông Bụt, trứng và các trang `fuse`, `offer`, `eggs` (`wonderUI.pages`) |
| `landmark.js` | Luật landmark, dùng chung hai phía: bảng giá, công, ngày, buff từng cấp (`bonus`), tiến độ và cảnh trên bản đồ (`scene`) |
| `landmark-quiz.js` | 10 câu đố cho mỗi landmark, chỉ máy chủ đọc |
| `build.js`, `build-ui.js` | Luật và phần vẽ hai trò xây: Xếp gạch, Trộn hồ |
| `landmark-ui.js` | Trang `landmarks` (bấm ô đất giữa bản đồ, hoặc quầy Trưởng khu phố) và thẻ thông tin landmark trên bản đồ |
| `antique.js` | Quầy chú Sáu: mở hộp bằng chìa hoặc trả phí, giải phong ấn. Luật ở `rules.js` (`boxKeys`, `openFee`, `festBoxes`, `sealable`, `sealOdds`, `lineText`). Dòng ẩn nằm ở `w.secrets[id].lines`, trình duyệt chỉ nhận số dòng `o.seal`; giải xong mới có `o.lines`. `companion(u)` gộp buff của thú cưng và của đồ đang mặc. `fitTables` nối thêm hạng hộp mới vào cấu hình cũ. Hình: `tools/antique-art.js` |
| `guide.js` | Cửa sổ Hướng dẫn (`townGuide.parts`): mỗi thẻ gồm tên, hình, tối đa 3 câu, trang cần mở. Thêm tính năng mới thì thêm thẻ ở đây; `guide.test.js` kiểm tra hình và trang có thật |
| `events.js` | Khách mời sự kiện: ngày đến và đi, bộ sưu tập, ba chặng của mỗi khách, dùng chung hai phía |
| `trips.js` | Luật và cách chấm chín trò của khách mời, dùng chung hai phía |
| `trip-ui.js`, `trip-ui2.js` | Khung chơi, thao tác, âm thanh và hình của chín trò |
| `event-ui.js` | Vẽ khách mời, quầy, xe và trang trí mùa đông |
| `sky.js` | Đổi giờ thật sang giờ trong phố, độ tối, mùa, nhãn ngày giờ và phần vẽ trời. Dùng chung hai phía |
| `yard.js` | Bốn trò chơi ở sân. Luật nằm trong `yardGames` của `square.js`. Máy chủ chia lượt và chấm điểm, vị trí món đồ trong cát không gửi xuống trình duyệt |
| `fair.js` | Ba trò ở Khu vui chơi: Ném vòng, Nhớ nhanh, Đố vui (`townFair.pages`). Luật ném ở `rules.js` (`ringHit`), máy chủ chấm lại theo hai mốc giờ gửi lên |
| `decor.js` | Luật lưới ô cho nhà và sân: kích thước từng món, vùng cấm trên sân, va chạm, chỗ trống gần nhất, chuyển dữ liệu cũ, điểm trang trí. Máy chủ và trình duyệt dùng chung |
| `decor-ui.js` | Vẽ nội thất, phòng, tường và sàn; trình bày đồ kéo thả (`homeDecor`) |
| `ranking.js` | Thi đua tuần: 9 hạng mục, cộng điểm bằng `race.add`, trao giải trong `newDay` khi sang thứ Hai |
| `ranking-ui.js` | Cửa sổ Bảng xếp hạng, bằng khen và bục trao giải (`rankingPages`) |
| `trivia.js` | Câu hỏi của Sóc, chỉ máy chủ đọc; trình duyệt nhận đáp án sau khi đã chọn |
| `places.js` | Cửa sổ trong 29 nơi trên bản đồ: lời chào, thẻ của từng nơi (`sites`) và các trang riêng (phim, kịch, sút bóng, chùa, công viên, nhạc, nhà ở xã hội, nhiệm kỳ). `squareLife.enterPlace` mở cửa sổ cạnh phòng, giống NPC ở sân |
| `neighborhood.js`, `town.js` | Vẽ sân, bản đồ, sảnh và nhân vật |
| `controls.js` | Danh sách chọn, chú thích khi rê chuột và báo lỗi ô nhập theo kiểu của game |
| `townmap.js` | Vị trí các lô đất trên lưới ô isometric, xếp nhà vào lô, tìm địa điểm theo hình căn nhà dưới con trỏ (`at`), chỗ treo bảng tên (`anchor`) |
| `commons.js` | Luật Quảng trường lễ hội và Vườn chung, dùng chung hai phía: dịp lễ (`occasion`), món góp, mốc quà, cây trồng |
| `commons-ui.js` | Cửa sổ `festival`, `garden`, hình trong hai phòng (`drawRoom`) và trên bản đồ (`ground`, `centre`, `glow`) |
| `map-iso.js` | Vẽ bản đồ isometric: nền, nhà, cây, xe, người, đèn đêm, viền sáng, mũi tên và ống kính hai mức (`camera`, `look`, `pan`) |
| `map-iso-data.js` | Do `tools/map-iso-art.js` sinh ra, không sửa tay. Chạy `PX_FACTORY=../px-factory node tools/map-iso-art.js` để vẽ lại cả hình lẫn dữ liệu. Bãi biển (địa điểm 27) là dải đất riêng ngoài lưới `N`, mép nước nằm trong `beach.shore`; phòng của nó do `tools/beach-art.js` vẽ. Hải đăng (`tools/lighthouse.js`) đứng trên mỏm đá `beach.isle`, ban đêm `map-iso.js` quét hai vệt đèn. Biệt thự có mẫu riêng trong `tools/villa.js`; `deep` cho biết góc trước của lô lùi thêm bao nhiêu ô. Xuân, thu, đông dùng cặp hình `-spring`, `-autumn`, `-winter` cùng bố cục; hạ dùng tên không đuôi |
| `landmark-life.js` | Chuyển động riêng của từng landmark (`back` sau nhà, `front` trước nhà, `light` ánh sáng, vẽ lại khi trời tối). Toạ độ tính từ chân hình. Dùng cho bản đồ và hình lớn trong cửa sổ landmark; tắt khi máy bật giảm chuyển động |
| `tools/landmarks.js`, `tools/landmarks-vn.js` | Mẫu 23 landmark (`keep`: màu xanh không đổi theo mùa), công trường giăng dây, hố móng và bệ tượng. Hình lớn hơn 128 px được `tools/tile-render.js` ghép từ nhiều ô |
| `floating-chat.js` | Cửa sổ nổi, chat và loa phường |
| `bag.js`, `market.js`, `housing.js`, `game.js` | Phần chủ yếu của demo cũ |
| `server.js` | HTTP, danh sách tệp được phép phục vụ, ghi tệp trạng thái |

## 3. Giao thức

Một điểm cuối duy nhất là `POST /api`, thân JSON tối đa 16.384 ký tự.

```json
{ "a": "sellHome", "token": "…", "id": 3, "version": 7, "price": 1050, "confirm": true }
```

- `a` là hành động, `token` là mã phiên. Lỗi trả về `{ "error": "…" }` với HTTP 200. Lỗi `join` nghĩa là phiên không tồn tại.
- Khi bật đăng nhập, máy chủ bỏ qua `token` và nhận người chơi bằng cookie. `login.js` lo OpenID Connect (mã uỷ quyền, PKCE, kiểm chữ ký ID token), `accounts.js` giữ `w.accounts` (tài khoản, phiên đã băm). Lỗi `login` nghĩa là chưa đăng nhập. `claim` nối nhân vật cũ theo `token`, `logout` và `logoutOthers` xử lý ở `server.js`.
- Client gọi `poll` mỗi 750 ms. Cư dân được coi là online khi có tín hiệu trong 8 giây gần nhất.
- Phản hồi đầy đủ chứa toàn bộ trạng thái công khai. Với `poll` và `move`, nếu `sync.version` không đổi, máy chủ chỉ trả `delta` gồm vị trí và chat.
- `persist()` tăng `revision`, khiến mọi client nhận ảnh chụp đầy đủ ở lần gọi sau. Hành động đổi trạng thái chung phải đi qua `persist()`.

### Kiểm tra quyền

`action()` xét theo thứ tự cố định. Vị trí đặt một hành động mới quyết định ai dùng được.

1. Trại cải tạo chặn gần như mọi hành động.
2. Hành động trong `gmActions` cần `u.role` (`owner` hoặc `gm`) và không có `u.gmOff`. `gm` chỉ được `gmJudge` (trừ `remove`, `recover`), `gmClearTests`, `gmPresence`. Mọi thao tác ghi vào `w.gmLog`. Ở chế độ cá nhân, quyền này mở sẵn.
3. Bầu cử bắt buộc chặn đến khi bỏ phiếu.
4. Hành động nhà ở và điểm danh dùng được khi chưa có chỗ ở.
5. Chat, giải đố, bầu cử và ngân sách cần rời trung tâm bảo trợ.
6. Các hoạt động còn lại cần chỗ ở thông thường.

## 4. Dữ liệu

Trạng thái là một đối tượng JSON `w`. Các nhánh chính như sau.

| Nhánh | Nội dung |
|---|---|
| `users[]` | Cư dân, `id` bằng vị trí + 1. Có `token`, `coins`, `base`, `items`, `pending`, `awards`, `month`, toạ độ |
| `lots[]` | Nhà đất, `id` bằng vị trí + 1. Có `kind`, `owner`, `sale`, `rates`, `leases`, `version`, `listing` |
| `sales[]` | Tin chợ và đấu giá. `end = 0` là giá cố định |
| `drops`, `sand`, `bin`, `depot` | Đồ trên sân, trong cát, thùng rác và vựa |
| `tax`, `budget`, `contests`, `outdoors` | Ngân sách, sổ chi, giải thưởng và ngoại thất |
| `town` | Tên khu phố, biểu ngữ, hiệu ứng đã mua (`owned`) và đang dùng (`name_look`, `slogan_look`) |
| `party`, `album` | Tiệc đang mở và tối đa 24 ảnh |
| `weddings`, `election`, `policy`, `chief`, `history` | Hôn nhân và chính quyền |
| `park`, `zoo` | Đàn thú chung theo giờ thật và danh sách thú ký gửi. Mỗi lượt gửi giữ chỗ trong túi đến khi trả. |
| `cfg`, `audit` | Cấu hình GM và 20 bản trước đó |

**Vật phẩm** có `{ id, k, grade }` và các trường tuỳ loại như `worn`, `placed`, `pet`, `distance`, `signed`, `curse`. `placed` là `[cột, hàng, hướng]` trên lưới ô 32 px trong nhà, trên lưới ô thoi 32 × 16 ở sân, hướng 0 trước, 1 phải, 2 sau, 3 trái.

**Tương thích bản lưu** — Trường mới phải có giá trị mặc định khi nạp, theo mẫu `w.album ||= []`. Cấu hình mới tự lấy mặc định từ `R.defaults`. Không xoá phần tử của `users` hoặc `lots` vì `id` phụ thuộc vị trí.

## 5. Đồng hồ

Có hai đồng hồ. `Date.now()` là giờ thật, dùng cho trò chơi, công ích, đấu giá, tiệc và thời gian chờ. `gameTime(t)` là giờ trong phố, dùng cho lịch, hợp đồng thuê, xổ số, bầu cử, tập luyện và sinh nhật. `w.clock = {real, game, speed}` nối hai bên, không có nghĩa là hai giờ trùng nhau. `setClock()` chạy khi lưu cấu hình, `speed = 1440 / dayMinutes`. Khi `speed` khác 1, `persist()` ghi lại mốc và máy chủ khởi động lại thì lịch đi tiếp từ mốc đó. Mốc thời gian mới phải chọn rõ một trong hai đồng hồ.

`due(limit)` trong `settle()` chốt đấu giá, thuê nhà và khách sạn đến hạn trước mỗi nửa đêm, nên tắt máy chủ qua cuối tháng không làm lệch sổ. Bầu cử không có phiếu đặt `election.void` và `chief = 0`. Lương không có người nhận vào `w.reserve`, chuyển thành `budget.opening` khi có trưởng mới và không tính vào `income`.

`u.turns = {day, work, search, dig, well}` đếm lượt trong ngày, giới hạn bởi `workTurns`, `searchTurns`, `digTurns`, `wellTurns`, `kickTurns`, `fairTurns`.

`R.relicPowers` nối mỗi vật phẩm siêu hiếm với khoá cấu hình giữ độ mạnh. `power(u, key, none)` trả độ mạnh khi đang đeo. `collectRelics(u)` chạy sau mỗi lệnh của cư dân, trao danh hiệu một lần cho mỗi món.

`settle()` chạy trước mỗi lời gọi `api`, và mỗi giây trên máy chủ. Nó chốt đấu giá, hợp đồng thuê, tiệc, mưa vật phẩm, đồ hết hạn, xổ số 17 giờ, bầu cử và cuối tháng.

Mọi mốc dùng giờ Việt Nam. Ngày được lưu bằng số nguyên. Khi game đóng lâu ngày, `settle()` tua từng ngày. Vì vậy phần xử lý phải cho cùng kết quả dù chạy đúng giờ hay trễ, và chỉ trả thưởng một lần.

## 6. Luật tiền tệ

- Số tem luôn là số nguyên an toàn. `pay()` từ chối khi thiếu tem.
- `fee()` thu của cư dân và cộng vào ngân sách. `spend()` chỉ cho khu phố trưởng chi và luôn ghi sổ.
- Client gửi lại giá đã hiển thị. Máy chủ từ chối nếu giá đã đổi.
- Giao dịch nhà gửi kèm `version` để chặn thao tác trên thông tin cũ.

### Nhà đất

`homeQuote(kind, cfg)` tính `offer = ⌊giá cơ sở × homeRate / 100⌋` và `margin = giá cơ sở − offer`.

| Hành động | Kết quả |
|---|---|
| `flat`, `buyHome` | Trả giá cơ sở sau giảm giá thú cưng, tiền không vào ngân sách. Mỗi người một nhà ở |
| `sellHome` | Người bán nhận `offer`, ngân sách nhận `margin`, nhà lên kệ theo giá cơ sở |
| `listHome` | Rao ở chợ hoặc đấu giá. Thu thuế chợ khi bán xong |

- `homeRate` tối đa 80% vì giảm giá thú cưng tối đa 20%. Nhờ vậy mua rồi bán lại ngay không thể có lãi, khi giá cơ sở không đổi.
- Mọi cách sang tên đều xoá `placed` trên nội thất của chủ cũ. Hợp đồng thuê được giữ đến hết hạn.
- Khi mua có giảm giá thú cưng, chênh lệch vẫn tính từ giá cơ sở đầy đủ.
- Ngân sách chỉ nhận `margin` khi `sellHome`. Tiền mua nhà không cộng vào đâu.
- `homeName` lưu `lot.title`, tối đa `homeNameMax` = 12 ký tự. `name(l)` trả tên riêng hoặc tên theo chủ. `lot.address` trong phản hồi là tên gốc, dùng làm địa chỉ. Đổi chủ sẽ xoá `title`.
- `canBuy()` từ chối khi cư dân đang đứng tên hoặc dẫn giá một nhà ở. Tin đang rao vẫn thuộc người bán.

### Số lượng nhà

`R.homeStock` nối mỗi loại nhà với khoá cấu hình số lượng và số phòng. `expand()` đưa `lots` về đúng cấu hình.

- Tăng số lượng mở lại nhà đã cất trước, rồi mới tạo nhà mới. Căn hộ chỉ được tạo khi có người mua, tối đa `flats`.
- Giảm số lượng gắn `closed` cho nhà trống. Không xoá khỏi `lots` vì `id` phụ thuộc vị trí. Nhà `closed` không được gửi cho client.
- `checkStock()` từ chối cấu hình thấp hơn số nhà đang có chủ, có khách hoặc có người trả giá, và từ chối bỏ phòng đang có khách. Sáu lô đầu nằm trên bản đồ nên luôn được giữ.
- Khi nạp bản lưu cũ, số lượng và số phòng tự nâng lên mức đang dùng.
- Mỗi khách sạn có phiên đấu giá riêng.

### Giấy tờ cư dân

**Dáng tự chọn** `u.body = [da, tóc, màu tóc, màu đồ bơi, màu mắt, râu, màu râu, má, trán, sẹo, dáng người]` (sáu số cuối là 0 khi không có hoặc dáng vừa, bản lưu cũ được thêm 0 lúc nạp) theo `R.body`, kiểm tra bằng `R.readBody`. Máy chủ gửi trong `skin` thành mảng; `skin` là số thì đó là ngoại hình có sẵn. `art.js#bodyArt` vẽ tóc sau, thân, quần giày, áo, tóc trước, rồi kính và mũ. `bodyPicker` dùng chung cho màn hình chào và tiệm hoá trang. `makeup {body, price}` đổi dáng tại `R.salon`, giá tính bằng `R.makeupPrice`, thứ đã trả lưu ở `u.makeup[phần]`; `profile` không còn đổi ngoại hình. `fittingStage()` trong `ui.js` là khung xem trước của trang `salon` và `fashion`.

`#note` ở chân cửa sổ luôn giữ dải cao cố định (`wood.css`) để nội dung không nhảy khi có thông báo.

`join` chỉ đặt giới tính, dáng và màu áo khi tạo nhân vật. Với phiên đã có, hai giá trị này được bỏ qua. `profile` đổi tên, giới tính có phí và màu áo miễn phí.

**Dáng người.** `bodyArt.build` vẽ thân và quần áo ra bảng phụ, rồi dời hai bên phần dưới cổ vào hoặc ra 1 điểm ảnh. Quần áo mới tự khít theo; đầu, tóc, râu, mũ và đồ cầm tay giữ nguyên.

**Mưa vật phẩm.** `rain` nhận `waves` (1–50); bỏ trống thì dùng `cfg.waves`.

**Ngày sinh và tuổi.** `join` bắt buộc `birth: 'YYYY-MM-DD'`. Lưu thành `u.born` (năm) và `u.birth` (MM-DD). `ageOf(u)` tính theo ngày trong phố; cư dân cũ chưa khai dùng `u.age` cũ và cỡ 1. Hành động `birth` nhận `{share}`, và `value` khi khai lần đầu hoặc đổi. Lần đổi đếm trong `u.birthEdits = {year, used}`, tối đa `cfg.birthEdits` mỗi năm. `R.sizeAt(tuổi)` nhân vào `size`. Danh bạ chỉ gửi `bornOn` (MM-DD) khi `share` bật, không gửi năm.

### Hiệu ứng tên, danh hiệu và trò chuyện

- Danh mục ở `R.flair`: nhãn, nhóm, giá, màu. `flairWith()` giữ luật mỗi nhóm một lựa chọn, trừ nhóm `style`.
- `u.flair` lưu phần đã mua trong `owned` và phần đang bật theo `name`, `title`, `chat`. Người khác chỉ nhận `look`.
- `say()` gắn `kind` cho mỗi tin: `resident`, `npc`, `loa`, `town`. Tin do cư dân tạo có `sender`. Thông báo có thêm `as` là chức vụ lúc đăng. Tin nhắn thường chép `u.flair.chat` vào `look` lúc gửi. Trình duyệt không gửi được các trường này.
- `chatLine()` và `chatText()` trong `ui.js` vẽ khung chat. Màu chữ trò chuyện lấy từ `R.chatInks`.
- `R.offices` liệt kê chức vụ từ cao xuống thấp. `officeOf(u)` trong `live.js` lấy chức vụ cao nhất và gửi qua `roster[].office`. Thêm chức vụ mới bằng một dòng trong `R.offices` và một điều kiện trong `officesHeld()`.
- `floatText()` trong `town.js` vẽ mọi chữ nổi trên đầu và ô xem trước trong tiệm. `dressText()` trong `ui.js` là bản CSS cho cửa sổ.

### Đấu giá

`listingFee = ⌈phút / 15⌉ × auctionFee`, thời gian từ 1 đến 1.440 phút. Bước giá không thấp hơn `bidStep`. Tem của người dẫn đầu bị giữ và hoàn ngay khi có người trả cao hơn.

### Cuối tháng

`R.satisfaction(users, cfg)` lấy trung bình sao của từng cư dân rồi trung bình cả phố, 5 sao là 100%. Dưới `chiefRaters` người thì `percent = null` và tính mức Đạt. `chiefPay(until)` trả `chiefPay0..3` theo mức, nhân số ngày tại nhiệm từ `w.chiefFrom`, không vượt `w.tax`. Phần còn lại chia cho các kỳ xổ số tháng sau. Không có khu phố trưởng thì lương mức Đạt vào `reserve`. `appoint()` trả lương người cũ, xoá `u.reviews` và chuyển `reserve` vào ngân sách.

## 7. Tiệc sinh nhật

```text
trống ──partyOpen──▶ đang chờ ──partyBlow──▶ đếm ngược 5 giây ──▶ đã thổi nến ──60 giây──▶ trống
                        └── hết birthdayMinutes ──▶ trống, được mở lại
```

- Chủ tiệc cần đúng ngày sinh, bật Công khai và chưa thổi nến trong năm. Cả phố có tối đa một tiệc.
- Chủ tiệc và bốn khách đầu đứng trên sân khấu, khách sau ngồi 24 ghế phía trước (dùng chung với họp khu phố).
- Máy chủ xếp ghế bằng `seat(i)` và cập nhật toạ độ người ngồi. Client đi theo toạ độ đó.
- Lúc nến tắt, khách đã ngồi và còn cách bàn tối đa 345 đơn vị được vào ảnh và nhận Bánh kem.
- Ảnh lưu tên và trang phục, không lưu tệp hình. Client vẽ lại bằng `paintMoment` trong `ui.js`, ảnh lớn có tên từng người.
- `w.album` chứa mọi loại ảnh, phân theo `kind` (`meeting`; ảnh cũ không có `kind` là sinh nhật). Mỗi loại giữ 24 ảnh mới nhất. Họp khu phố chụp lúc kết thúc, gồm những người còn ở trước sân khấu.

### Trò giữa sân

- `seasonStart` tạo `u.seasonRound = {id, key, start, end, seed}`. `end` dư 10 giây để gửi kết quả. `seasonPlay {id, log}` gửi danh sách thao tác `[mili giây, a, b]`; máy chủ chơi lại bằng `center.play` rồi tự tính điểm, sao và tem (`cfg.centerStar`).
- Mốc sao là tỉ lệ của điểm tối đa theo từng `seed` (`center.goals`), riêng Xếp tháp quà dùng mốc cố định.
- Bảng dẫn đầu nằm ở `w.centerTops = {week, month, year}`, mỗi bảng là `{from, best}` với `best[key] = {id, points}`. `rollTops` làm mới khi sang tuần, tháng, năm theo giờ thật và báo tên người dẫn đầu lên bảng tin. Người dẫn đầu tuần nhận hộp bạch kim, tháng nhận hộp kim cương (`topBox`), mỗi người một hộp mỗi bảng. Không có kỷ lục vĩnh viễn. Điểm tốt nhất của mỗi người trong năm nằm ở `u.centerYear`.
- Người vừa hết phòng vẫn nộp được việc đang dở (`seasonPlay`, `eventStage`, `finishTask`…).
- Giới hạn lưu: 60 tin của phố, 120 bài của cư dân, 100 thư mỗi cặp, 100 câu đố. `server.js` nén gzip câu trả lời từ 2.000 byte.
- Cảnh giữa sân vẽ bằng `centerIso` (`center-iso.js`) trên bệ `square.plinth`; không ai đi vào bệ (`keepInSquare`), đường đi vòng qua bằng `aroundPlinth`. Ngày thường `scene()` trả về `fountain`, trò là `well`.
- Đổi hình theo ngày hội: thêm vào `special` trong `center-ui.js`, khóa là `art` của cảnh trong `seasons.scenes`.

### Giếng Thần và trứng

- `wellFuse {ids, price, clover}`: `ids[0]` là món chính, các món còn lại phải qua `W.goes(main, o)`: cùng loại và `W.step` không cao hơn món chính, hoặc là `fishBone` khi món chính là đồ mặc, xe, thú. Số món là `W.need(o, cfg)`: `fuseWear` (4) với đồ mặc, `fusePets` (2) với thú và xe, còn lại 3. Phí từ Sử thi nhân `fuseHigh`. `W.above` cho bậc kế tiếp: sao 1–3 (`W.STARS`) rồi phẩm; hộp, trứng và hoa lên loại kế tiếp.
- `W.fuseOdds(món, May mắn, cỏ, cfg)` trả về `{base, lucky, leaf, total}`: `fuseRate − fuseHard × phẩm − 5 × sao + May mắn × fuseLuck / 100 + R.clovers[cỏ]`, tối đa `fuseMax`. Máy chủ dùng chỉ số May mắn đang có hiệu lực (`attributes`). Thất bại chỉ xóa hai món kèm và cỏ.
- `improve` nâng chính món đó, giữ `id` và hồ sơ thú. `o.star` về 0 khi lên phẩm, `o.plus` là điểm cộng tích lũy từ sao và không mất. `R.gradeName(o)` là chữ phẩm kèm sao, dùng ở mọi nơi hiện phẩm.
- Mọi thao tác lặp lại được (mua, ném, bỏ, tặng, bán, đăng chợ) hỏi số lượng bằng `askCount` trong `ui.js`; mua dùng `buyCount` để tự giới hạn theo tem và chỗ trống. Máy chủ nhận `count`: mua tối đa 100, ném tối đa `R.throwMax` (30), còn lại tối đa 500.
- `wellSplit {id, grade}` phân rã: `W.below(o)` cho biết món có tách được không. Hạ một phẩm, giữ sao, trừ `plus` của 3 sao, thêm `W.BONES` hũ `fishBone`. Lên lại một phẩm tốn 4 lần dung hợp nên không có vòng lặp sinh lời.
- `wellOffer {ids, price}` nhận 3 món bất kỳ. `W.offerOdds` trả về tỉ lệ sáu phẩm trên 10.000, tính theo trung bình: 90% ở bậc trung bình, phần còn lại lên cao hơn. Ba thú thì ra thú.
- `W.accepts` chặn món đang mặc, đang bày, hỏng, có chữ ký, huy chương và nhẫn. Phí nằm ở `cfg.fuseFee`, `fuseRelic`, `offerFee`, gấp đôi mỗi bậc; `cfg.offerRelic` là % ra siêu hiếm khi trúng Thần thoại.
- `eggSmash {id}` nở theo `W.eggs`. Dịp lễ dùng `cfg.festivePark` để ra thú sự kiện. Ngăn thú đầy thì giữ nguyên trứng.
- Bản lưu và câu trả lời gom các món đơn giản giống nhau bằng `R.packItems`, mở ra bằng `R.unpackItems`. Bản game trước 28/12/2026 không đọc được bản lưu mới.
- Xổ số chủ nhật chỉ quay trong vé đã bán khi có từ `cfg.lottoBuyers` người mua.

### Thú sự kiện

`R.festive[k] = [tên, tier, chỉ số, dịp]`, đứng sau thú hoang trong `R.pets` và trong `pets.png` (vẽ bằng `node tools/pet-art.js`). `events.petDays(game, show)` trả về các dịp đang diễn ra, `events.zodiac(game)` trả về con giáp (0 là Tý, đổi sớm 7 ngày trước Tết). `refreshPark` dùng `cfg.festivePark` để chọn thú sự kiện cùng tier.

### Khách mời sự kiện

`townEvents.host(game)` trả về khách đang ở phố hoặc `null`. Ông già Noel ở 15/12–5/1, Ông Đồ từ 7 ngày trước Tết, Chú Cà Rem 1/6–21/6, Chú Cuội từ 7 ngày trước Trung thu, Phù Thủy Bí Ngô từ 25/10. Khi `null`, NPC, nút và trang của khách đều biến mất.

- Trạng thái nằm ở `u.event = {id, have, gift, round, done}`. `id` gồm khóa và ngày bắt đầu, nên mỗi mùa là một bộ sưu tập mới.
- Hành động: `eventGift`, `eventStart`, `eventStage`, `eventSwap`, `eventReward`. Cư dân phải đứng cạnh khách.
- Trình duyệt chỉ gửi danh sách thao tác `[mili giây, số]`, tối đa 600. Máy chủ dựng lại lượt chơi từ `seed` bằng `townTrips.play(trò, seed, log, tới lúc, khách)` rồi tự chấm sao. Lượt gửi sớm hơn thời gian thật bị từ chối.
- Ba chặng mỗi khách: Noel `order, deliver, bells`; Ông Đồ `trace, run, beat`; Chú Cuội `order, climb, beat`; Phù Thủy `trace, torch, run`; Chú Cà Rem `order, deliver, kite`.
- Mốc sao là số cố định (`goals`) hoặc phần của lượt chơi hoàn hảo (`share`, tính từ `ideal`). Thêm trò mới: luật và `ideal` trong `trips.js`, hình trong `tripArt.paint`, thao tác trong `press` và `keyed` của `trip-ui.js`.
- Thêm khách mới: thêm một mục vào `hosts`. Có `art: true` thì vẽ từ `xmas.png`, `drawn: true` thì vẽ bằng mã trong `event-ui.js` (Chú Cà Rem), không thì dùng `skin` và biểu tượng cảm xúc. `stages` chọn ba trò, `games` ghi tên và lời hướng dẫn của từng trò.

## 8. Bản đồ và cửa sổ

- `townMap.homes(lots)` xếp nhà vào lô theo `id`. Năm nhà đầu dẫn vào phòng có sẵn. Nhà khác trả về mã `100 + lot.id` và mở cửa sổ.
- Nền, bóng và cửa sổ sáng được vẽ một lần vào canvas ẩn, chỉ vẽ lại khi danh sách nhà đổi. Vật thể và xe vẽ lại khoảng 30 lần mỗi giây. Bảng tên vẽ sau cùng, ngoài ống kính, nên giữ nguyên cỡ chữ khi phóng gần.
- `show(page, arg)` ghi trang trước vào `trail` để nút **‹** quay lại. `trail` xoá khi cửa sổ đóng, khi mở Sổ phố hoặc trang gốc của một quầy.
- Kệ hàng: dựng ô bằng `itemTile()`, gán `tile.group` và `tile.price`, rồi gọi `shelf(grid, key, {groups, priced})` để có thanh tìm, lọc, sắp xếp. Kệ ngắn chỉ cần `layTile()`.
- Trang GM: thêm thông số vào `gmGroups`. Sửa chưa lưu nằm trong `gmDraft`, còn nguyên khi đổi mục.
- `--type` đầu `live.css` là cỡ chữ chung của cửa sổ.
- `cfg.figure` (100–300, GM đổi bằng `gmFigure {size, of}`, `of` là một trong bốn khoá ở đây) là cỡ cư dân trên sân. Client nhân vào `size` của từng người qua `figureScale()`, trong nhà không đổi. `cfg.npcFigure` (100–200) là cỡ NPC, cùng số phần trăm thì cao bằng cư dân (40 px ở 100%): `neighbors.js` phóng cả người và đồ nghề từ điểm chân, bảng tên và vùng bấm đi theo. `cfg.petFigure` (100–300, mặc định 150) là cỡ thú cưng ở mọi nơi, trên sân nhân thêm `cfg.figure`. `cfg.itemFigure` (100–300, mặc định 150) là cỡ vật phẩm rơi, cũng nhân thêm `cfg.figure`; thú cưng nằm trên sân dùng `cfg.petFigure` (`ui.js` → `dropSize`).
- `wood.css` nạp sau cùng, giữ toàn bộ kiểu gỗ của cửa sổ, nút, tab, ô nhập, ô vật phẩm và thanh trên. Màu và khung là biến ở đầu tệp (`--wood`, `--go`, `--no`, `--off`, `--panel`, `--rim`). Nút mới tự có kiểu gỗ; nút tự vẽ thì thêm lớp `kpBare`.
- Chữ mở đầu bằng emoji có trong `emojiIcons` (`art.js`) được `iconText` đổi thành biểu tượng pixel. `pageIcons` chọn biểu tượng trên thanh tiêu đề theo trang; trang mới cần thêm một dòng.
- Biểu tượng nằm trong `assets/retro/hud.png`, do `tools/hud-art.js` ghép từ kho của Codex (gồm bộ `giao-dien/hapitown-ui` Codex vẽ riêng cho game).
- `floatingWindow` mở mọi cửa sổ ở cỡ lớn, góc trên bên phải; vị trí và cỡ người chơi chọn lưu ở `kp2kWindow:*`. Trang `bag` (Nhân vật) khoá cỡ.
- `heading()` đặt tiêu đề theo trang. `data-page` trên cửa sổ quyết định bề rộng trong CSS.

### Phân việc cho NPC

- Tên gốc và nghề ở `R.npcs`. GM lưu tên mới vào `w.npc` bằng `npcNames`. Đừng viết thẳng tên NPC trong câu chữ. Dùng `npcName()` khi tên đứng riêng, `npcInline()` khi tên nằm giữa câu, ví dụ “cho bà Mơ”.
- Hoa khai ở `R.flowers` (tên, icon, giá trị thu mua, số bông, cách kiếm). `goods` không có giá nên tạp hóa không bán. Phát hoa bằng `pluck(u, key, n)`, tặng bằng action `flower {id, kind}`, gói bó bằng `wrap`.
- Vai `bulletin` và `awards` là đồ vật, không vẽ người: bảng tin vẽ bằng `propArt.board`, bục bằng `propArt.iso(…, 'podium')`.
- `stations` trong `neighbors.js` gán mỗi trang cho đúng một NPC. `navigation.test.js` báo lỗi nếu một trang có hai chủ.
- **Sân chính vẽ theo góc isometric của bản đồ** nhưng là khung chữ nhật đầy màn hình, không phải hình thoi. Người chơi đi tự do như cũ. Nền `yard-iso.png` có bốn mùa và lớp cửa sổ sáng đèn, `squareSlice(n)` cắt ra từng lớp. Đồ vật nằm ở `yard-props.png`, vị trí từng ô ở `yard-iso-data.js` (máy sinh, không sửa tay), vẽ bằng `propArt.iso(g, khóa, x, y)` với (x, y) là chân. Mẫu khối ở `tools/yard-models.js`, vẽ lại bằng `PX_FACTORY=../px-factory node tools/yard-iso-art.js`.
- Mọi thứ nằm sát biên để giữa sân trống. Hàng trên, trái sang phải: sân khấu, bục vinh danh, bảng tin, khách sự kiện, trưởng khu phố, hộ tịch, nhạc, vé số, khu vui chơi. Biên trái: công an, bưu điện, nhà đất rồi buôn bán. Hàng dưới: vật tư, may, hoá trang, kiến trúc sư, trực ban, cổng. Biên phải: thú cưng, sở thú, thú y, xe. Đồ tĩnh xếp hàng sát rào dưới, bên phải cổng: giếng thần, thùng rác, hố cát, cây phượng. Quầy sau lưng NPC ở hai biên chỉ lộ một phần và nằm sẵn trong nền.
- **Ngoại thất theo mùa** dùng `collections` trong `decor.js`. Thứ tự nối sau 13 món quanh năm quyết định dòng ảnh trong `decor-out.png` (4 hướng, ô 96 × 144, chân 48 × 116). Chỉ giao diện ưu tiên nhóm của `townEvents.host`. Giá và quyền mua dùng `supplies`, không phụ thuộc lịch. Màu vũng sáng nằm ở phần tử thứ sáu của nguồn trong `lampsNow()`. `sparkle` trong `decor-ui.js` tắt khi giảm chuyển động.
- **Lưới gạch**: một viên gạch thoi 64 × 32 gồm bốn ô 32 × 16. `tile(cột, hàng)` và `tileAt(x, y)` trong `decor.js` đổi qua lại, ô [54, 54] có góc trên ở giữa sân (800, 450). NPC đứng giữa một viên. Quầy phủ trọn số viên nguyên, bệ do `slab()` trong `tools/yard-models.js` vẽ. `decor.test.js` báo lỗi nếu đặt lệch lưới. Dữ liệu cũ theo ô vuông được `decor.pave` đổi một lần (cờ `w.yardTiles`; đổi vùng cấm thì tăng số này để `resettle` chạy lại).
- `keepInSquare(x, y)` trong `square.js` cắt hai góc trên theo góc gạch để không ai đi vào sân khấu và khu vui chơi. Client, máy chủ, chỗ xuất hiện và đồ rơi đều dùng chung hàm này.
- Đồ cư dân đặt ngoài sân có đủ bốn hướng trong `decor-out.png`. `busy` trong `decor.js` là các vùng không đặt được. `decor.resettle` chạy một lần (cờ `w.isoSquare`) để dời món nào vướng bố cục mới sang ô trống gần nhất.
- `weathered()` trong `props.js` phủ tuyết lên mọi đồ vật của sân, và làm ướt cây phượng, hố cát, thùng rác, quầy vé số, góc nhạc khi mưa.
- Góc trên trái là **sân khấu** (`meeting.js`). Khách dự đứng ngay trên sân chính, ghế chỉ bày ra khi có buổi họp. Sân khấu quay mặt về góc dưới phải, 24 ghế xếp bốn hàng song song mép sân khấu. Sân khấu dùng cho một việc mỗi lúc: tiệc sinh nhật hoặc họp khu phố. Sân khấu chỉ dành cho sự kiện ngắn. Ngày lễ và khách sự kiện kéo dài nhiều ngày nên không mở màn. Khi không có việc gì thì đóng màn, treo bảng “Tạm đóng”. Khách sự kiện đứng ở hàng trên, cạnh bảng tên khu phố.
- **Họp khu phố** (`w.meeting`): `meetingCall` (Khu phố trưởng hoặc GM; chờ 1 đến 60 phút), `meetingJoin`, `meetingVote`, `meetingStop`. Biểu quyết mở `meetingMinutes` phút. Mỗi người một phiếu, đổi được tới khi hết giờ. Người bỏ phiếu được `meetingPoints` vào phần rèn luyện của điểm công dân, mỗi ngày trong phố một lần. Kết quả đăng lên kênh chung.
- **Món giống nhau**: `R.stockKey(o)` quyết định món nào được gộp. Giao diện gộp bằng `stacks()` và `countBadge()`. Máy chủ vẫn lưu từng món, `alike(u, o, count)` lấy đủ số món giống nhau hoặc báo lỗi. `count` dùng cho `buy`, `eat`, `destroy`, `send`, `sell`, `depotSell`, bỏ trống là 1.
- **Kênh chat** (`channels.js`): `R.chatChannel(m)` xếp mỗi dòng vào `talk` hoặc `town`. Máy chủ giữ `R.chatKeep` dòng cho từng kênh và đánh số `n` tăng dần, trình duyệt dựa vào đó để biết tin chưa xem. `drawLog()` trong `index.html` vẽ kênh đang chọn.
- **Quản lý người chơi** (`warden.js`): `gmJudge` với `act` trong `labels`, và `gmClearTests`. Dữ liệu: `u.ban`, `u.mute` (`{start,end,reason}`, `end` 0 là không thời hạn), `u.rehab.gm` (án do GM, `payRehab` từ chối), `u.warned`, `u.notices` (đọc xong gọi `gmRead`), `w.discipline` (200 dòng). Hành động mới cho người chơi viết chữ công khai phải thêm vào `spoken`.
- **Mã khôi phục** (`warden.js`): `w.recovery[id] = {code, end}`. Hành động `recover` không cần `token`, đổi `u.token` mới và giữ `u.lastToken` để báo cho máy cũ. Cả phố nhập sai tối đa 10 lần mỗi phút. Mã chỉ gửi cho GM, không ghi vào sổ kỷ luật.
- **Đồ sau lưng và cầm tay** (`gear-art.js`): danh sách ở `R.carried`, vị trí `Sau lưng` và `Cầm tay`. Lớp vẽ 48 × 48, khung người 32 × 32 nằm tại (8, 16). `figure()` gọi `gearArt.draw` trước và sau khi vẽ người. Thêm món mới cần sửa cả `rules.js` và `gear-art.js`, `carried.test.js` kiểm tra đủ bốn hướng.
- **Đếm ô túi**: `used(u, i)` đếm số chồng theo `R.stockKey`, tối đa `R.pileMax` món một chồng, khoá bắt đầu bằng `#` là món đứng riêng. Muốn thêm đồ thì hỏi `fits`, `space`, `spaceFor` hoặc `roomFor`.
- **Nới túi**: `u.bagLevels[i]`, sức chứa luôn hỏi `R.bagLimit(u, i, cfg)`, không đọc thẳng `cfg[capacityKeys[i]]`. Mỗi ngăn tới `R.bagMax` ô, `R.bagMore` cho biết lần tới thêm bao nhiêu. Hành động `bagGrow {bag, price}`.
- **Tự gia hạn**: `u.autoRent`, xử lý ở `renew()` trong `settle()`. **Đổi nhà**: `swapHome {id, version, price, confirm}`, `price` là phần bù.
- **Chạy thử dài ngày** (`playtest/`): `sim.js` là đồng hồ ảo và sổ dòng tem, `bots.js` là 14 cư dân. `RUN_DIR=/tmp/thu PACE=0 node playtest/bots.js 2027-01-01` chạy 6 tháng trong khoảng một phút.
- **Xoá nhân vật**: cư dân tra theo vị trí `users[id - 1]`, nên không được gỡ khỏi mảng. Người bị xoá thành bản ghi trống có `gone: true`. Tính năng mới có lưu `id` cư dân phải dọn trong `remove()`. Danh sách gửi về trình duyệt không có người đã xoá.
- **Cửa sổ** (`floating-chat.js`) hút về góc gần nhất trong 4 góc và mở ở cỡ lớn. Khung trò chuyện mở cỡ thường vì luôn nằm trên sân.
- `link()` mở trang ngay trong cửa sổ hiện tại. Chỉ khi đang ở Sổ phố, nó mới dẫn nhân vật đi.
- `errand()` dùng cho việc của NPC khác. Ở quầy NPC, nó chỉ hiện lời nhắc. Ở túi đồ, nó là nút dẫn đường.

### Ô nhập và hộp thoại

- Không dùng `alert`, `confirm`, `prompt`. Hỏi xác nhận bằng `askGame()`.
- Trang mới cứ dùng `<select>`, `title` và `required` như thường. `controls.js` tự thay phần trình duyệt vẽ bằng khung của game.
- Focus luôn ở lại trên `<select>` khi danh sách mở, nên các trang tự làm mới không vẽ lại giữa chừng. Danh sách tự đóng nếu ô chọn bị gỡ khỏi trang.

### Hình theo chủ đề

Xưởng Pixel dùng chung bộ vẽ RGBA trong `tools/pixel-studio.js` giữa trình duyệt và Node. `tools/studio.js` tạo PNG bằng `tools/png.js`, lưu công thức JSON và lập danh mục nháp. Khi thêm mẫu, cập nhật danh sách mẫu, từ khóa tiếng Việt, cách vẽ và chạy `node studio.test.js`. Xem [hướng dẫn](assets/README.md).

`paintStatus` trong `art.js` lấy khung theo thời gian và mã cư dân, dùng chung nhịp vẽ sân và giữ khung số 3 khi giảm chuyển động. Các ký hiệu hoạt động cũ vẫn truyền qua API. Hiệu ứng nhặt đồ trong `ui.js` chỉ chạy sau khi máy chủ xác nhận, dùng dải cuối của `prank-fx.png` qua CSS. Xem [hướng dẫn thử hoạt ảnh](assets/README.md).

Hình trong `shelf.png` dùng chung cho hành trang và hộ tịch, huy chương ở `medals.png`. `medalTitles` và `medalRect` trong `achievements.js` xác định ô cho mỗi danh hiệu và hạng. Khi dựng lại, chạy `node tools/medal-art.js`. Ba quầy lễ hội ở cuối `festivals.png` dùng cùng thứ tự với `festivalRows`. Hướng dẫn chi tiết nằm trong [danh mục hình](assets/retro/README.md).

`tools/assets.js` tra cứu các ô ảnh, hoạt ảnh và hàm vẽ từ `tools/asset-data.js`. `tools/kho.js` lập danh mục nguồn kèm từ khóa, âm thanh và tọa độ từ `tools/icon-tags.js`. Xem [quy trình tra cứu, tạo và kiểm tra hình](assets/README.md).

`tools/import-kho.py` nhận các gói ZIP, RAR và 7z đã biết và tạo danh mục cục bộ qua `tools/kho.js` và `tools/kho.html`. `tools/holiday-art.js` tạo `festivals.png` từ hình trong kho và mã vẽ pixel. Thứ tự hàng nằm ở `festivalRows` trong `art.js`. `event-ui.js` vẫn dùng emoji khi không có ô phù hợp và giữ nguyên hình Noel. Máy chủ chỉ phục vụ bảng hình đã ghép.

**Tỉ lệ trong phòng.** Phòng là 800 × 450 (`room` trong `square.js`), canvas 1600 × 900 như sân nên mỗi điểm ảnh phóng đúng 2 lần. Người trong phòng cao 48 (`figureScale()` trả 1,2, tức 3 lần hình gốc sau khi canvas nhân đôi), thú 32. Hình mới cho phòng vẽ 1:1, không phóng trong mã. `decor.widen` dời đồ của phố cũ vào giữa phòng một lần (`w.wideRooms`).

`homeDecor.icon` và `homeDecor.pieces` trong `decor-ui.js` vẽ nội thất cho cửa hàng, túi, nhà và sân. Giá và loại trong `R.supplies` dùng chung cho cả máy chủ và trình duyệt.

**Bày đồ.** `arrange {lot|outside, items: [[id, cột, hàng, hướng]], wall, floor}` gửi cả cách bày một lần; sai một món thì không đổi gì. Bằng khen và cúp không nằm trong túi, mã là `w<id>` (treo tường) và `s<id>` (đặt sàn) trong `u.honours`. Mẫu xem thử nằm ở `ed.trial`, chỉ có trên trình duyệt; `finishBuy` không đòi đứng ở quầy nên mua được ngay trong cửa sổ bày đồ. Thêm món mới: thêm hình một hàng, một dòng trong `decor.js` và giá trong `R.supplies`.

**Thi đua.** `w.race {from, score}` là tuần đang chạy, `w.podiums` giữ 12 tuần. Hạng mục Phú Hộ không gửi con số cho người khác. Người vắng mặt cả tuần và cư dân thử không được xếp hạng. Danh hiệu mới phải thêm ở cuối `medalTitles`.

## 9. Cách thêm tính năng

1. Đặt số liệu và công thức vào `rules.js`. Thêm vào `config` nếu GM cần chỉnh. Trang GM tự hiện ô nhập.
2. Thêm hành động vào `live.js`, đúng tầng quyền ở mục 3.
3. Thêm trạng thái mới kèm giá trị mặc định và đưa vào phản hồi của `api`.
4. Thêm trang trong `ui.js`, tên trong `titles` và tab trong `neighbors.js` nếu thuộc về NPC.
5. Tệp JavaScript mới phải có trong `index.html` và danh sách cho phép của `server.js`. Ảnh mới cũng cần thêm vào danh sách này.
6. Viết test cho đường đúng, sai quyền, giá cũ, khởi động lại và chạy trễ.
7. Cập nhật README, tài liệu này và TODO.

## 10. Kiểm thử

```sh
node test.js
for file in *.test.js; do node "$file" || exit 1; done
```

| Tệp | Phạm vi |
|---|---|
| `live.test.js` | Thế giới, kinh tế, đồng hồ, gia đình, thú cưng, xe |
| `clock.test.js` | Tốc độ lịch, mùa, độ tối, lượt mỗi ngày, sổ cuối tháng, bầu cử không phiếu, khoản dự phòng |
| `relic.test.js` | Năm vật phẩm siêu hiếm, buff, danh hiệu, trọn bộ, giới hạn sút bóng |
| `welcome.test.js` | Chuỗi Chào phố, giải nhì vé số, quỹ khớp từng tem |
| `chief.test.js` | Khảo sát, mốc lương, GM chỉ định và miễn nhiệm, bản lưu cũ |
| `town.test.js` | Tên khu phố, biểu ngữ, hiệu ứng, kế nhiệm, bán lại vào ngân sách |
| `estate.test.js` | Bán nhà lại, ngân sách, quyền mua sau khi bán, số lượng nhà, bản lưu cũ, lương |
| `party.test.js` | Tiệc, ghế, đếm ngược, album, khởi động lại |
| `budget.test.js` | Phí đăng, chi ngân sách, giải thưởng, ngoại thất |
| `townmap.test.js` | Lô đất không chồng nhau, xếp nhà, nhãn trạng thái |
| `flair.test.js` | Mua, bật tắt và giá hiệu ứng tên, danh hiệu, trò chuyện; loại tin trong chat |
| `title.test.js` | Danh hiệu khi bị tấn công, đeo từng hạng, chuyển tên danh hiệu cũ |
| `npc.test.js` | Đổi tên NPC, quyền GM, tên trong thông báo |
| `navigation.test.js` | 28 địa điểm, NPC và vẽ bằng DOM giả lập |
| `channels.test.js` | Xếp kênh chat, giới hạn dòng từng kênh |
| `stack.test.js` | Mua, ăn, bỏ, chuyển, bán nhiều món cùng lúc |
| `warden.test.js` | Nhắc nhở, cấm chat, cải tạo, khoá, đổi tên, xoá nhân vật |
| `server.test.js`, `gm.test.js` | HTTP, phiên, quyền GM |
| Các tệp khác | Chat nổi, định dạng tem và demo cũ |

Chưa có test tự động trên trình duyệt thật.

## 11. Giới hạn và rủi ro

| Vấn đề | Ảnh hưởng |
|---|---|
| Khi chưa bật đăng nhập, mã phiên là cách xác thực duy nhất và đi qua HTTP | Chỉ dùng trong mạng tin cậy. Mất localStorage là mất nhân vật |
| Mỗi lần thay đổi ghi lại toàn bộ tệp JSON, ghi đồng bộ | Chậm dần khi trạng thái lớn |
| Ảnh chụp đầy đủ chứa danh sách cư dân, nhà, tin và album | Băng thông tăng theo số người và số thay đổi |
| Chưa đo tải với nhiều kết nối thật | Chưa biết số người tối đa |
| `live.js` và `ui.js` rất lớn | Khó sửa song song |
| Thư mục chưa dùng git | Không có lịch sử để so sánh hoặc quay lại |

## Bạn bè và Đôi bạn cùng tiến

`friends.js` chạy ở máy chủ và trình duyệt, theo mẫu của `warden.js`.

- Dữ liệu: `w.friends` (mỗi đôi một bản ghi: `ids`, `hearts`, `week`, `together`, `gave`, `day`), `w.friendAsks`, `w.duos` (20 tuần gần nhất), `w.friendWeek` (thứ Hai của tuần đang tính).
- Tim là của cả đôi. Mỗi người thả 1 tim mỗi ngày cho từng người bạn. Bậc: Bạn mới 0, Bạn thân 20, Bạn chí cốt 80, Tri kỷ 200.
- Hoạt động chung, mỗi loại một lần mỗi ngày: tiệc sinh nhật +3, họp khu phố +2, trò của khách mời +2, tập thể dục +1. Trần mỗi ngày `friendShared` (5).
- Tổng kết lúc 0 giờ thứ Hai trong `newDay()`. Cần `duoMin` tim (7). Bằng tim thì xét tim từ hoạt động chung, vẫn bằng thì cùng thắng.
- Người gửi không được báo khi lời mời bị từ chối, và gửi lại được từ hôm sau.
- Trình duyệt chỉ nhận quan hệ của chính mình cùng 5 đôi dẫn đầu. Xoá nhân vật thì xoá luôn quan hệ.
- Tiến độ danh hiệu lưu theo vị trí trong `achievements.js`, nên danh hiệu mới luôn thêm ở cuối. Đổi tên danh hiệu thì thêm cặp cũ → mới vào `R.renamedTitles`, dữ liệu cũ được đổi khi nạp. `R.ladders` là các danh hiệu có tên riêng cho từng hạng. `earn(u, tên)` trong `live.js` cộng tiến độ theo tên. Mỗi danh hiệu cần một nét khắc trong `tools/medal-patterns.js`, thêm xong chạy `node tools/medal-art.js` để vẽ lại `medals.png`. `paintItem`/`itemIcon` nhận thêm `title` để vẽ đúng huy chương.

## Hộp thư

- `inform(v, kind, text, page, arg)` trong `live.js` ghi tin riêng vào `v.inbox`, giữ 60 tin mới nhất. Loại: `friend`, `gift`, `trade`, `home`, `gm`.
- Thư của cư dân vẫn ở `u.mail`, giao diện gộp hai nguồn khi hiển thị. `u.inboxSeen` là lúc mở Hộp thư gần nhất, dùng để đếm tin chưa đọc.
- Lời mời kết bạn và lời cầu hôn luôn được đếm cho tới khi trả lời.

### Lưu bút, báo tường

`diary.js` chạy ở máy chủ và trình duyệt, theo mẫu của `friends.js`.

- Dữ liệu: `w.keepsakes` (`to`, `from`, `text`, `ink`, `on`), `w.week` (tin, thời gian có mặt, người mới của tuần đang ghi), `w.papers` (12 số gần nhất), `u.offPaper`.
- `eventNotice` chuyển mọi thông báo cho `diary.hear`, chỉ các khoá trong `topics` được giữ. Số báo được in ở `newDay` khi sang thứ Hai.
- Nội dung chỉ gửi khi mở trang (`keepsakes`, `paper`), trả về ở trường `diary`. Trạng thái chung chỉ có số trang mỗi cuốn.
- Cửa nhà: `lot.shut` giữ mã của chủ nhà nên đổi chủ là cửa tự mở. Người lạ không nhận được `furniture` khi cửa khép.
- Nhiệm vụ đôi: `workTogether` trong `live.js`, `u.duoWork {date, ids}`, khoảng cách `townFriends.NEAR`.
- Tem online: không còn trần. `u.credited` là số đã nhận trong ngày, `onlineMax` chỉ là mốc của nhiệm vụ.

## Trò vui trên sân

`play.js` chạy ở máy chủ và trình duyệt.

- `play {kind,id}`: `splash` cần súng nước, `snow` cần trời đang có tuyết, `globe` cần cầu tuyết, `glide` cần một trong bốn đôi cánh. Tầm ném 230, nghỉ 1,5 giây giữa hai lần, người vừa trúng được yên 5 giây.
- Hiệu ứng giữ trong bộ nhớ 12 giây, không lưu tệp, gửi ở `fx` trong cả lượt cập nhật nhẹ. Mọi trình duyệt vẽ theo cùng `at`.
- `playAllow {on}` đặt `u.noSplash`: không bị ném và cũng không ném được.
- `snowman`: `w.snowman = {on, by, done}`, 6 nắm, mỗi người tối đa 3, tan sau ngày kế tiếp.
- `sky.view().rainbow`: 20 phút sau khi mưa tạnh, ban ngày, chỉ khi GM để thời tiết tự động. Sao băng ở đêm quang, tính theo giờ máy chủ nên mọi người thấy cùng lúc.
- `sky.weatherAt(game, mode, speed)`: mưa là từng cơn 10–15 phút thật (`shower()`), tối đa một cơn mỗi 2 giờ trong phố, hoặc mỗi 6 giờ khi lịch chạy nhanh hơn 8 lần. Tuyết vẫn theo khung 6 giờ. Mọi nơi gọi đều phải truyền `clock.speed`.
- Gió là trạng thái `wind` (`gusts()`), 10–20 phút thật, xếp sau tuyết và mưa. `drift()` vẽ hoa lá theo mùa (lá phong, hoa phượng là hình chấm trong `shapes`, `flake()` cho nghiêng và lật), `sunshine()` vẽ nắng ban ngày, `fireflies()` vẽ đom đóm đêm hạ.
- `gmSky {weather, season, time}` đổi `cfg.weatherMode` và `cfg.seasonMode` ngay, không tạo bản sao lưu cấu hình. `seasonMode` chỉ đổi `view().look` (hình ảnh); `key`, ngày tháng và vật ở giữa sân theo lịch thật. Trình duyệt dùng `weatherNow()` và `skyNow()` trong `district.js`.
- `cfg.skyTime` (phút trong ngày 0–1440, -1 theo giờ thật) là giờ của bầu trời: độ sáng, đèn, hải đăng và mặt trăng theo giờ này (`view().shown`). Đồng hồ, điểm danh, thuê nhà, bầu cử vẫn theo giờ thật (`view().hour`).
- `gmShow {key}` mở một sự kiện trong `seasons.shows`, `key` rỗng là kết thúc. `w.show = {key, start}` được truyền vào `seasons.center`, `seasons.today` và `events.host`. Quà của sự kiện do GM mở ghi riêng với ngày hội thật, mở lại trong cùng ngày không phát lần hai. `u.eventBags` giữ bộ sưu tập của các khách mời khác.
- Sân có sẵn hình cho bốn mùa trong `yard-iso.png`, chọn theo `skyNow().look`. Cây phượng dùng ô `tree-<mùa>` trong `yard-props.png` theo cùng giá trị này.
- Trang cư dân (`personPage` trong `ui.js`) gồm: `personTop` (danh tính, độ thân), `personNews` (việc chờ trả lời), `personActions` (một hàng nút, ngăn tặng quà và viết thư mở tại chỗ), `personRecord` (điểm, danh hiệu), `personMore` (việc hiếm dùng). `visiting` giữ ngăn đang mở và thư viết dở khi trang tự làm mới.
- **HUD ở sân**: khi có `.inSquare`, `header` thành thanh game cố định ở đáy (khung nhân vật, tem, menu); ở bản đồ khu phố vẫn là đầu trang thường. `hudSpace()` trong `floating-chat.js` chừa chỗ để cửa sổ không đè lên HUD. `#worldPane` tính chiều cao sao cho HUD chỉ che dải hàng rào (dưới 94,2% ảnh). Chat thu gọn thì ẩn hẳn, mở bằng `#chatToggle`.
- **Nhiệm vụ hôm nay** (`quests()` trong `ui.js`) chỉ gom trạng thái có sẵn (`claimed`, `exercised`, `turns`, tim, khách mời), không trả thưởng thêm. Mỗi trò tính là xong sau lượt đầu.
- **Ánh sáng ban đêm**: `sky.groundNight` phủ tối mặt sân và khoét vũng sáng `[x, y, nửa rộng, nửa cao, độ mạnh]` trước khi vẽ nhân vật, rồi `sky.draw({veiled: true})` phủ thêm lớp mỏng lên tất cả. `lifts` là phần sáng của vật cao. Nguồn sáng khai ở `lampsNow()` và `headlights()` trong `district.js`; nguồn đứng yên được vẽ một lần rồi giữ lại. `centerLight` luôn là nguồn lớn và sáng nhất. Chỉnh chung cỡ và độ sáng bằng `SPREAD`, `SHINE` trong `sky.js`. Đồ đeo phát sáng khai ở `R.glows`, vẽ qua `gearLights()`.
- **Hai lớp trang bị**: mỗi ô có một món chính và một món tiệm may (`R.suitOf`), lệnh `equip` chỉ thay món cùng lớp. Lệnh `look {id, on}` đặt cờ `off` trên món tiệm may đang mặc. `R.looks(items)` cho danh sách nhìn thấy (`gear` gửi cho máy khách); chỉ số, sức mạnh và trò chơi luôn tính theo mọi món `worn`. Hai phương tiện cùng cộng tốc độ và cùng hao độ bền. `suit` là bộ đang mặc đủ, `R.inSuit` hiện cả bộ khi Slay.
- **Tiệm may**: `R.suits`, `R.suitOf`, `suitBonus(gear, cfg)`, `fullSuit(gear)`; mua bằng lệnh `suit`, chỉ bán bộ của `suitSeason` (mùa trên sân, theo GM hoặc lễ hội). Hình ở `suits.png`, vẽ trong `art.js#suitArt`. Món thứ bảy là phương tiện (`suit-rides.png`, `suitRides`): nằm trong `R.vehicleKeys` nhưng không có giá trong `R.goods` nên tiệm xe không bán. `drawRider` vẽ người ngồi xe. Dựng lại hình bằng `node tools/suit-art.js`.
- **Slay và hành động** (`play.js`): `slay` đi qua lệnh `play`. Mỗi bộ có một màn trong `slay.js` (chỉ vẽ ở trình duyệt): `back` nằm sau nhân vật, `front` vẽ các hạt bay phía trên sân. `townSlay.LIFE` phải bằng `kinds.slay.life`. Thêm bộ mới thì thêm một màn vào `shows`. Lệnh `emote {what}` tạo hiệu ứng `kind: 'emote'`, gọi lại để dừng, `rest(id)` xoá khi cư dân bước đi. Thời lượng ở `emotes`. `selfie` chụp 3 kiểu (`shots`), sau đó giữ ảnh thêm `ALBUM` mili giây kể cả khi bước đi; `photo()` cho biết ảnh nào đang hiện, `drawSpeech` vẽ nó trong bong bóng chat. Nhảy nhận thêm `style` trong `dances`: mỗi điệu là một hàm trả về tư thế theo mili giây (`facing`, `stride`, `up`, `dx`, `tilt`, `roll`); thiếu `style` thì máy chủ chọn ngẫu nhiên.
- **Hoa Khôi**: `R.beauty(items)` trả về `{dress, pet}`, xếp hạng theo đồ đang mặc, không cộng dồn trong tuần.
- **Đồ nghịch** (`play.js`): các loại trong `kinds` có `item: true`. Hiệu ứng nằm trong `fx`, `hold(fx, id, now)` cho biết ai đang bị giữ (`slow` 0 là đứng im). Máy chủ bỏ qua lệnh đi của người đứng im. Dữ liệu trên cư dân: `prankSafe`, `pranked {day,n}`. Khởi động lại máy chủ thì hiệu ứng đang chạy mất.
- **Ẩu đả và sét đánh** (`play.js`): loại `brawl` và `bolt` có `pair: true`, chỉ máy chủ tạo, `act` từ chối. `brawl` giữ cả hai người 2 giây, rồi giữ thêm `loser` (Sức mạnh thấp hơn) 5 giây, `tumble` cho biết vẽ họ ở đâu trong đám bụi. `thunder(now)` được `settle` gọi mỗi giây, 10 giây xét một lần theo `thunderOdds(may mắn, cfg, mưa)`, có người trúng thì `wave` rủ thêm những người kém may khác. `thunderWave` và `thunderGap` là khoảng cách giữa hai đợt và giữa hai lần của một người. `dodge` là đòn bị né (`rules.dodgeOdds`), `brawl` trả về chuỗi rỗng. Sét rơi sau `lead` 1,5 giây, giữ 3 giây, `burnt` cho độ cháy đen (vẽ ở `charred` trong `town.js`).
- **Nhạc** (`music.js`, `songs` trong `rules.js`): `w.track` và `w.start` là bài và lúc bắt đầu, `settle` tự chuyển bài theo `seconds`. Trình duyệt phát từ đúng chỗ cả phố đang nghe, lệch hơn 1,5 giây thì nhảy lại. Máy chủ trả tệp trong `assets/music` theo từng đoạn (Range). `localStorage`: `kpMusic`, `kpVolume`.
- **Bùa xui** (`hexCharm`): `item: true` nhưng không có `slow`, nên không giữ ai và không xoá keo hay băng. `attributes` chia đôi May mắn khi `play.hexed`. Hiệu ứng chỉ nằm trong bộ nhớ, khởi động lại máy chủ thì hết.
- **Thẻ và trại**: `offend(u, lời báo)` trong `live.js` là nơi duy nhất cộng thẻ. `cardLimit`, `campRaises` trong cấu hình GM. `u.jailed {day,n}` đếm số lần trong ngày để tính `R.sentence`, `u.convictions` đếm tất cả để trao huy chương. Vườn cây vẽ bởi `garden()` trong `ui.js`.
- **Hướng chéo và dáng cao** (`turned.js`): sân có 8 hướng, 4 đến 7 là chéo xuống trái, xuống phải, lên trái, lên phải (`facingOf` trong `square.js`). Không có ảnh riêng: `figure()` ghép người đã mặc đồ bằng `flatFigure()`, `turned.turn` giữ nguyên viền đầu, má và lọn tóc bên xa; chỉ mũi và mắt gần dời 2 điểm ảnh, mắt xa hẹp lại (dời cả khuôn mặt hoặc trộn hình nhìn ngang thì mặt nhô ra khỏi tóc), rồi nhân đôi 4 hàng điểm ảnh ở thân và chân. Đồ cầm tay và sau lưng (`layer` là `behind` hoặc `front`) giữ hình nhìn thẳng. Hình làm xong được giữ trong bộ nhớ theo khoá đồ mặc. Người cưỡi xe dùng `sitting`, giữ dáng cũ cho khớp yên. Xe và thú đi bốn chân dùng `turned.lay`: hình nhìn ngang trượt từng cột theo đường gạch, chỉ trên sân. Thú đứng hai chân hoặc tròn nằm trong `uprightPets` (`rules.js`), chỉ quay ngang Trình duyệt không cho đọc điểm ảnh (mở thẳng từ tệp) thì quay về 4 hướng cũ
- **Đồ đeo lưng ở 4 góc chéo**: `turned.swing` đẩy áo choàng, cánh, balô sang phía sau lưng; vẽ ở lớp `behind-back` và `front-back`, tách khỏi đồ cầm tay
- **Xe và thú cưỡi 8 hướng**: mô hình khối ở `tools/ride-models.js`, `ride-models-2.js`, dựng bằng `tools/ride-kit.js`; chạy `node tools/ride-iso-art.js` để xuất `rides-iso.png` (nửa trái nằm sau người, nửa phải che trước người). `rideSeats` trong `art.js` là thứ tự hàng kèm điểm ngồi, phải khớp `seat` trong mô hình. `rides.png` và `suit-rides.png` chỉ còn dùng cho biểu tượng
- **Sân khấu**: `townMeeting.sign` treo bảng nghiêng theo mặt sân khấu, `townMeeting.solid` vẽ khối vuông góc với gạch (bục, bàn tiệc)
- **Giữa sân**: `centerIso.shade` là bóng, `centerIso.present` là hộp quà nhún khi còn quà lễ chưa nhận
- **Nhân vật trong cửa sổ**: `figure(…, h)` vẽ mỗi điểm ảnh bằng `h / 32` chấm, nên `h` phải là bội của 32, lẻ thì ô to ô nhỏ. Đỉnh đầu ở `h * 36 / 32`. `dressingMirror` tự đổi cỡ canvas theo màn hình rồi chọn bội nguyên
- **Trang danh hiệu**: nhóm nằm ở `titleGroups` (`achievements.js`), mỗi danh hiệu thường thuộc đúng một nhóm
- **Quầy NPC và đồ rơi** (`tools/slant-art.js`): `npc-counters.png` theo thứ tự `counterKeys`, `drops-iso.png` theo `shelfKeys` trong `art.js`. Các món còn lại nằm trong `drops-more.png` theo `dropKeys` (`tools/drop-art.js`). Xe rơi dùng `drawRide` nằm nghiêng, thú cưng rơi vẽ như khi đi theo chủ. Thêm món mới vào `goods` thì vẽ thêm hình nghiêng, chưa có thì tự lùi về hình thường
- **NPC đứng chờ**: `idle()` trong `neighbors.js` chọn hướng, bước và nhịp thở, `stand()` vẽ. NPC quay về phía cư dân đến gần. Máy bật giảm chuyển động thì đứng yên.
- **Tốc độ đi**: `R.pace(nhanh nhẹn)` = chỉ số/50, thấp nhất 0,02, cộng phần của phương tiện, nhân với buff.
- **Phương tiện**: `vehicles` trong `rules.js` giữ tên, giá, tốc độ. `mounts` là thú (chữ “Sức”, “Chăm sóc”), `flyers` là loại bay. `rideArt` trong `art.js` là thứ tự hàng của `rides.png` kèm điểm ngồi. `player()` trong `town.js` vẽ người trước rồi phương tiện đè lên. `rideLift(v)` là độ cao người được nâng, tên và bóng thoại cộng thêm số này. Thêm loại mới phải thêm ở cả ba nơi và nối hàng cuối vào bảng hình.
- **Hình HUD**: `hudIcon(tên)` trong `art.js` lấy ô từ `hud.png`. Khung dùng `border-image`, phóng đúng 2 lần để giữ nét pixel.
- **Sổ khu phố** (`deskPage` trong `ui.js`): bìa có số liệu của phố, mục Đang chờ bạn, Chào phố, rồi danh bạ NPC theo tab (`deskTabs`) và ô tìm (`deskWords` là các từ thường dùng). Thêm NPC hay trang mới thì thêm vai trò vào `deskTabs` và từ khóa vào `deskWords`.

## Quảng trường lễ hội và Vườn chung

- Địa điểm 28 (quảng trường) và 29 (vườn). Địa điểm 14 nay là Chùa.
- Quảng trường đổi theo lịch hoặc sự kiện GM mở: `noel`, `tet`, `moon`, `ween`, ngày thường là `picnic` (tính theo tuần, thứ Bảy và Chủ nhật có chợ phiên). Mỗi dịp có `id` riêng, sang dịp mới thì đếm lại từ đầu.
- `festivalGive { id, kind }`: mỗi ngày `festivalTurns` lượt, nhận `festivalWage` tem. Ba mốc ở 1, 3, 6 lần `festivalGoal` món; ai đã góp đều nhận quà mốc, góp sau vẫn được nhận bù.
- `gardenSow { k }`, `gardenWater { id }`, `gardenPick`: mỗi người một luống. Mỗi lượt tưới giúp cây lớn nhanh hơn `gardenBoost`%, tối đa 6 lượt. Tưới giúp hàng xóm tốn lượt `gardenTurns` và nhận `gardenWage` tem. Bản đồ và phòng hiện 12 luống mới nhất, luôn có luống của mình.
- Trên bản đồ, `when` là các mùa (hoặc `night`: ban đêm) một vật xuất hiện (người tắm nắng, ghế trống). Người đi lại có `hot` (chỉ mùa hè: cano, mô tô nước, người bơi) và `warm` (nghỉ khi có tuyết). Cây xanh được trồng tự động trên cỏ trong `tools/map-iso-art.js`, chừa lối đi và mặt nhà.
- Vườn là một nhà kính (`HOUSE` trong `tools/map-iso-art.js`): khung sau, đầu hồi có cửa và năm gian là các vật riêng (`b: 'glass'`), nên cây vẽ trước, kính vẽ sau, người đi trong hay ngoài đều đúng thứ tự. Mùa đông kính phủ tuyết (`winter`).
- Tên trên bản đồ chỉ có chữ viền tối; khi trỏ vào mới có nền (`mapLabel`). Mũi tên là hình chóp ngược biết xoay (`arrow` trong `map-iso.js`).
- Mẫu ở `tools/town-models.js`; món góp, cây và phòng do `tools/commons-art.js` vẽ, cọ vẽ phòng ở `tools/room-kit.js`.
- Kiểm thử: `commons.test.js`, `townmap.test.js`.

## Landmark

- Bản đồ là hình vuông 43×43 ô, trôi giữa trời đen có sao và một mặt trăng lớn (`cosmos()`, `lunar()` trong `map-iso.js`). Mặt trăng quay quanh phố theo giờ (`moonAt`), nhìn từ hướng 6 giờ: vào từ mép trái lúc chiều tối, nhỏ nhất ở phía sau phố lúc 0h, to dần rồi ra mép phải lúc sáng, sáng nhất lúc 0h và tối dần về hai mép (`shade`), ban ngày ngoài tầm nhìn; sao thỉnh thoảng lóe sáng (`twinkle`), mỗi phút vài lần có sao băng (`meteor`), tắt khi người chơi chọn giảm chuyển động; GM kéo giờ bầu trời thì trăng trượt theo (`shown` trong `sky.view`). Màu mùa chỉ phủ lên phố (`wash`), không phủ lên trời.
- Giữa phố có một ô đất lớn 7,8 × 7,8 ô, mỗi lúc chỉ đặt một landmark. Chưa chọn thì ô đất là công trường giăng dây. Bên cạnh là bệ tượng: `sculpt()` lấy hình khu phố trưởng đương nhiệm và đổi sang màu đá, chưa có khu phố trưởng thì bệ trống.
- Trạng thái: `w.landmarks = { spot, term, built: { key: { level, at, chief, names } }, sites: { key: { level, need, given, work, by: { id: [tem, công] }, from, until } } }`. `term` là nhiệm kỳ (`chief:chiefFrom`) đã dùng lượt chọn. Giá, công và ngày được chốt lúc khởi công.
- `landmarkPick`: khu phố trưởng, đứng ở đâu cũng chọn được (bấm ô đất giữa bản đồ), mỗi nhiệm kỳ `cfg.landmarkPicks` lần (GM chỉnh, mặc định 1; đếm ở `landmarks.picks`). Landmark đã xây (đã mở khoá) đặt được ngay; chưa xây thì khởi công. Công trình dở của landmark bị thay được giữ nguyên trong `sites`.
- `landmarkUpgrade`: khu phố trưởng huy động nâng cấp landmark đang đặt, tối đa `MOST` = 7 cấp. Mỗi cấp mở một buff trong `kinds[key].opens` và đắt hơn cấp trước nửa giá gốc. Buff cũ vẫn chạy trong lúc nâng cấp.
- `landmarkFund` (ngân sách), `landmarkGive` (góp tem), `landmarkWork` (vào ca, gọi lại để nhận 1 công). Khánh thành khi đủ tem, đủ công và qua `until`.
- Chỉ landmark đang đặt mới cho buff (`bonus`).
- GM: `gmLandmark { key, level }` đặt ngay landmark và số sao, `key: ''` để trống ô đất. Không tính vào lượt chọn của khu phố trưởng.
- `landmarkGoods {k, n}` nhận đồ trong `L.goods` thay tem. `landmarkPlay {game}` mở lượt `u.buildRound`, `landmarkPlayed {id, log}` để máy chủ chơi lại bằng `build.play` và cộng 1–3 công. Trò và ca dài dùng chung lượt `landmark`.
- `sites[key].tally` đếm những gì nhiệm vụ ẩn hỏi tới (đêm, mưa, lễ, vật liệu, ngày làm…), `full` là lúc đủ tem và công, `paid` là quà góp công đã phát. `L.secrets[key] = [câu đố, buff]` là phần ai cũng thấy. Gợi ý, lời giải và điều kiện ở `landmark-secrets.js`, chỉ máy chủ đọc, xét trong `openLandmark`. `s.landmarkTips` chỉ có gợi ý khi người xem là khu phố trưởng; `tally` không gửi xuống trình duyệt.
- `L.held(state, t, cfg)` là công trình đang khoá việc đổi landmark (`cfg.landmarkLock` %, mở sau `cfg.landmarkIdle` ngày không ai góp, tính từ `sites[key].last`). Rời ô thì ghi `rest`, quay lại thì `from`, `until`, `last` lùi theo thời gian vắng.
- Đố vui: câu hỏi ở `landmark-quiz.js`, chỉ máy chủ đọc. `landmarkAsk`, `landmarkAnswer {q, pick}`; điểm nằm ở `landmarks.quiz[key][id] = {right, wrong, day, today}`, `today` là số câu đã trả lời trong ngày (tối đa `cfg.landmarkQuizDaily`). Trả lời sai thì máy chủ không gửi đáp án. Đủ `quizGoal()` (`cfg.landmarkQuizEach` × số cư dân có nhà ghé phố trong 7 ngày, ít nhất 5; gửi xuống ở `s.landmarks.quizGoal`) thì `foundSecret` ghi `built[key].secret` và buff chạy trong `bonus`. `u.landmarkAsk` không được gửi xuống trình duyệt.
- Kiểm thử: `landmark.test.js`, `landmark-quiz.test.js`, `build.test.js`, `townmap.test.js`.
