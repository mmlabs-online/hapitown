# Hapitown
## Khu phố online của team mình

**Bản thảo để cùng góp ý · Cập nhật 26/12/2026**

Tài liệu này giữ ý tưởng và luật chơi. Xem [đặc tả kỹ thuật](TECHNICAL_SPEC.md) để biết game đang chạy thế nào và [danh sách việc](TODO.md) để theo dõi tiến độ.

> Nếu chỉ có 5 phút nghỉ giữa hai cuộc họp, bạn muốn ghé đâu trong khu phố và rủ ai chơi cùng?

Hapitown là một khu phố 2D nơi mỗi thành viên có một nhân vật, một chỗ ở và những người hàng xóm chính là đồng đội của mình. Sau khi có chỗ ở, bạn có thể gặp người đang nghe nhạc, đọc lời nhắn của cả nhóm, giải câu đố của một đồng nghiệp hoặc rủ nhau ra sân khu phố.

**Điều mình muốn cùng team tìm ra** là hoạt động nào khiến mọi người tự nhiên bắt chuyện với nhau và muốn quay lại vào hôm sau. Đọc xong, hãy chọn một ý tưởng bạn thích, một điều bạn lo và một phần bạn muốn cùng làm ở cuối tài liệu.

[Xem trang cấu hình GM và các giá trị mặc định](#gm) · [Bảng thưởng ở sân](#loot) · [Giám định hộp](#boxes)

## Nhân vật và năm chỉ số cơ bản

Người chơi chọn nam hoặc nữ, màu da, kiểu tóc, màu tóc và màu đồ bơi. Nhân vật mới vào phố chỉ mặc sịp hoặc bikini, quần áo phải tự kiếm. Ngày sinh khai lúc tạo nhân vật, từ đủ 18 tuổi; 18 đến 20 tuổi thì người nhỏ hơn.

Khi tạo nhân vật, hệ thống phân bổ ngẫu nhiên năm chỉ số và cấp tem khởi đầu một lần. Bản thử đang dùng **30 tem**. Màn hình tạo nhân vật cho xem ngay thế mạnh của mình và gợi ý những việc phù hợp sau khi tìm được chỗ ở.

| Chỉ số | Ví dụ khi tạo | Tác động trong lúc chơi |
|---|---:|---|
| May mắn (MM) | 10 | Tăng khả năng tìm được vật phẩm quý khi đào cát, bới rác hoặc tìm đồ trong sự kiện. |
| Sức mạnh (SM) | 50 | Mở các việc nặng khi đủ ngưỡng yêu cầu. Người có sức mạnh cao hoàn thành việc nhẹ nhanh hơn. |
| Trí tuệ (TT) | 50 | Tăng số tem thưởng khi trả lời đúng câu hỏi trên bảng hỏi đáp. |
| Nhanh nhẹn (NN) | 20 | Tăng tốc độ di chuyển của nhân vật trên sân và trong các sảnh. |
| Khéo léo (KL) | 60 | Tăng khả năng thành công trong trò chơi và sự kiện cần thao tác chính xác, chẳng hạn ném vòng hoặc đá cầu. |

**Ví dụ** — Với bộ chỉ số trên, Mai có thể nhận việc chuyển bàn ghế nếu công việc yêu cầu 40 SM. Khi nhận việc quét sân, Mai thấy thời gian dự kiến đã giảm theo SM. Khi giải đố, Mai thấy thưởng cơ bản và phần tem cộng thêm nhờ TT.

**Đề xuất cân bằng** — Thử chia ngẫu nhiên cùng một tổng điểm cho mỗi nhân vật để tạo thế mạnh khác nhau. Luôn có việc công ích không yêu cầu chỉ số tối thiểu để người mới kiếm đủ tem tìm nhà. Hồ sơ hiển thị điểm gốc, điểm tăng từ mini game, từng hiệu ứng cộng hoặc trừ và chỉ số hiện tại.

Năm chỉ số này độc lập với điểm công dân tổng kết hằng tháng. MM tác động đến việc tìm đồ. Điểm may mắn trong hồ sơ công dân ghi nhận kết quả xổ số đã diễn ra. Kỳ quay ba chữ số vẫn có một kết quả chung cho cả phố.

### Tăng và giảm chỉ số trong quá trình chơi

**Chỉ số hiện tại = điểm gốc + điểm tăng từ mini game + tổng điểm cộng − tổng điểm trừ đang có hiệu lực.** Bấm vào một chỉ số để xem từng nguồn tác động, điều kiện duy trì và thời gian còn lại. Các mức bên dưới là ví dụ để chơi thử.

| Nguồn | Khi nào có tác dụng? | Ví dụ |
|---|---|---|
| Mini game | Đạt mốc thử thách để tăng chỉ số cá nhân | Thắng thử thách kéo co được +1 SM, vượt màn ô ăn quan được +1 TT, hoàn thành đường chạy tiếp sức được +1 NN, tâng cầu đủ nhịp được +1 KL |
| Vật phẩm dùng một lần | Dùng xong mất một món trong túi. Hiệu ứng có thể kéo dài một lượt, một khoảng thời gian hoặc tăng điểm lâu dài tùy món. | Kẹo may mắn +5 MM cho lần đào cát kế tiếp. Nước sâm +3 SM trong 10 phút. |
| Danh hiệu | Đề xuất kích hoạt khi đeo danh hiệu đã tự đạt được, hết hiệu lực khi đổi hoặc tháo | Đeo “Giáo sư đầu ngõ” được +3 TT |
| Trang bị | Có hiệu lực khi đang mặc hoặc sử dụng và còn hạn | Giày Thượng Đình +2 NN, vòng tay +2 KL |
| Vật phẩm lưu trữ | Tự có hiệu lực khi giữ món trong túi, không cần đeo. Rời túi thì mất hiệu ứng. | Huy chương Lao động hạng Bạc tăng SM tùy người giữ |

### Vật phẩm có tác dụng phụ

Thẻ vật phẩm đã giám định hiển thị cả lợi ích, bất lợi và thời gian hiệu lực trước khi người chơi sử dụng, mua hoặc nhận quà.

| Vật phẩm | Hiệu ứng khi chơi thử |
|---|---|
| Ba lô chở hàng | +5 SM, −3 NN |
| Dép đứt quai | −2 KL đến khi tháo |
| Bùa may mắn | +10 MM, −2 TT |
| Cặp sách nặng | +5 TT, −3 NN |
| Nước tăng lực | +10 SM trong 5 phút, sau đó −3 SM trong 2 phút |
| Máy nghe nhạc | +3 KL, −2 TT |
| Mũ bảo hiểm | +3 SM, −1 NN |

**Ví dụ trong hồ sơ** — Mai có 50 SM ban đầu, tăng 10 nhờ mini game, 5 nhờ huy chương Lao động hạng Bạc do Mai từng được trao và 5 nhờ ba lô chở hàng. Khi bị trừ 2 do mệt mỏi, Mai còn **68 SM**. Bấm vào từng dòng để xem khi nào hiệu ứng kết thúc.

**Mặc định chơi thử** — Mini game tăng 1 điểm mỗi lần đạt mốc, tối đa 2 điểm mỗi ngày cho cả năm chỉ số. Mỗi điểm tồn tại 7 ngày kể từ lúc nhận. Nếu giữ nhiều bản của cùng một huy chương, chỉ áp dụng hiệu ứng mạnh nhất.

## Ngày đầu tiên · Tìm một mái nhà

**Mỗi nhân vật phải có chỗ ở hợp lệ trước khi tham gia các hoạt động chung.** Người mới nhận một khoản tem khởi đầu một lần và đến văn phòng khu phố để tìm chỗ ở. Bản thử đang cấp 30 tem, cộng chuỗi **Chào phố** 4 bước, mỗi bước 10 tem một lần.

Văn phòng hiển thị số dư, giá, thời hạn và các lựa chọn vừa túi tiền. Người chơi chọn một trong năm hình thức sau.

| Hình thức | Khi nào được tham gia hoạt động chung? |
|---|---|
| Thuê phòng trong nhà dân | Khi hợp đồng thuê có hiệu lực và còn hạn |
| Thuê phòng khách sạn | Từ lúc trả trước đến giờ trả phòng, muộn nhất là lúc chủ khách sạn hiện tại hết quyền kinh doanh |
| Mua nhà riêng hoặc biệt thự | Khi hoàn tất sang tên |
| Mua căn hộ chung cư | Khi đăng ký mua thành công. Chung cư luôn có căn mới. |
| Đăng ký nhà ở xã hội (NOXH) | Khi đăng ký thành công, cư dân được tham gia một số hoạt động theo quy định của NOXH. |

Quyền kinh doanh khách sạn và việc đang dẫn giá một căn nhà đều chưa đủ để xác nhận chỗ ở.

### Khi chưa tìm được chỗ ở

Nếu chưa chọn được nơi ở hoặc không đủ tem, nhân vật được bố trí tạm trú tại **Trung tâm bảo trợ**. Tại đây, người chơi có thể quay lại danh sách nhà và phòng bất cứ lúc nào, kiểm tra số dư, thuê phòng, mua nhà hoặc đăng ký NOXH nếu đủ điều kiện. Người chơi có hai cách kiếm tem tại trung tâm.

- **Điểm danh mỗi ngày** để nhận tem. Đề xuất dùng chung lượt với Sao đỏ để mỗi nhân vật chỉ nhận quà một lần mỗi ngày.
- **Lao động công ích** để kiếm thêm ngay trong ngày. Có thể thử các nhiệm vụ ngắn như quét sân khu phố, tưới cây ở công viên hoặc xếp sách tại thư viện khu phố.

Trong thời gian tạm trú, các hoạt động khác đều khóa, gồm chat, phòng nhạc, sân chơi, sự kiện, giải đố, xổ số, tặng quà, kinh doanh, giao dịch vật phẩm và thưởng online. Người ở trung tâm bảo trợ (TTBT) vẫn có thể thuê phòng, mua trực tiếp hoặc tham gia đấu giá nhà ở. Khi có chỗ ở, người chơi được tham gia ngay các hoạt động tương ứng với loại hình cư trú.

### Khi chuyển nhà hoặc hết hạn thuê

**Tự động trả chỗ ở cho ủy ban** — Người đang ở TTBT hoặc NOXH được mua trực tiếp hoặc đấu giá nhà riêng, căn hộ chung cư và biệt thự mà vẫn giữ chỗ hiện tại trong lúc chờ kết quả.

- Ngay khi mua thành công hoặc thắng đấu giá và hoàn tất giao dịch, hệ thống đồng thời trả chỗ tạm trú tại TTBT hoặc căn NOXH cho ủy ban, cập nhật giấy tờ trong túi Bất động sản, đăng ký nhà mới và gỡ các giới hạn cư trú cũ. Người chơi không cần đến ủy ban, xác nhận thêm hay chờ sang ngày mới. Quy trình này áp dụng cả khi người thắng đang offline.
- Nếu chỉ đang dẫn giá, thua đấu giá hoặc giao dịch thất bại, người chơi vẫn giữ nguyên chỗ ở hiện tại.

Nếu hợp đồng hết hạn, người chơi trả phòng, bán hoặc trả lại căn nhà duy nhất mà chưa có nơi ở mới, nhân vật trở về trung tâm bảo trợ. Quy tắc này áp dụng cả khi người chơi đang offline. Đề xuất nhắc trước hạn thuê và cho phép gia hạn ngay từ thẻ phòng trong túi đồ.

**Tình huống chơi thử** — Mai hết hạn thuê và còn 2 tem. Trung tâm cho Mai biết phòng rẻ nhất còn trống có giá 5 tem. Mai chọn việc tưới cây để kiếm 3 tem còn thiếu, thuê phòng rồi vào sân khu phố gặp bạn. Các con số này chỉ để minh họa.

**Thử với ví rỗng** — Hai lượt tưới cây, mỗi lượt 30 giây và 3 tem, đủ trả 5 tem cho một ngày thuê nếu còn phòng ở mức giá này. Nếu hết phòng, người có 6 tem và chưa có chỗ ở cũng đủ đăng ký NOXH theo giá mặc định.

## Một buổi chiều trong phố

Hình dung lúc 16 giờ, Mai ghé sân khu phố nhận quà từ Sao đỏ. Sóc vừa báo có câu đố mới do Bình gửi. Mai đoán mãi chưa ra nên nhắn vào chat xin gợi ý. Một bạn mới vào team nhận ra đáp án và lần đầu bắt chuyện với cả nhóm.

Chú An nhắc rằng chiều nay có buổi nghe nhạc chung. Mai ghé bảng tin xem giờ, rồi dùng tem mua bánh tặng người vừa giúp mình. Trước khi rời phố, cả hai hẹn cuối tuần cùng đến phiên đấu giá một chiếc đèn trang trí nhà.

Đây là trải nghiệm mong muốn. Một số chi tiết như tặng bánh, hẹn giờ và trang trí nhà vẫn đang chờ team cùng thiết kế.

## Khu phố trông thế nào?

Tranh vẽ 2D gợi một xóm Việt Nam đầu những năm 2000, có nhà tập thể phơi quần áo ngoài ban công, nhà ống, dây điện, chợ mái bạt và cầu nhỏ bắc qua kênh. **Sân khu phố là điểm hẹn chính của cả khu phố.** Qua cổng sân là nhà văn hóa tường vàng, mái ngói đỏ. Dưới tán phượng, mấy chiếc ghế đá quay về phía bảng tin. Cả nhóm hẹn nhau ở cột cờ để tập thể dục buổi sáng, ghé gốc phượng trò chuyện giờ nghỉ và tụ tập trước nhà văn hóa khi có sinh nhật hay lễ hội. Một góc sân dành riêng cho các trận bóng. Team sẽ tự thiết kế bản đồ và nhân vật riêng.

| Ghé đâu? | Có thể làm gì? | Còn muốn thử gì? |
|---|---|---|
| Sân khu phố | Gặp nhau, chat, nhận quà, giải đố, đọc bảng tin | Tập thể dục, sinh nhật, lễ hội và đón giao thừa |
| Sân bóng trên bản đồ | Sút bóng, trận 90 giây giữa hai đội Xanh và Vàng. Góc đá bóng ở sân khu phố đã bỏ | Giải đấu cuối tuần |
| Văn phòng khu phố | Đăng ký chỗ ở, mua nhà, tìm phòng thuê | Đón cư dân mới, xem sổ cư dân |
| Trung tâm bảo trợ | Tạm trú, điểm danh, làm việc công ích và tìm chỗ ở | Bảng việc hôm nay và số tem còn thiếu để thuê phòng |
| Quầy vé số | Xoay ba bánh số hoặc bốc ngẫu nhiên, xem đồng hồ đếm ngược, mua vé và xem kết quả lúc 17 giờ | Loa phường đọc kết quả, bảng tin lưu các kỳ quay |
| Khu dân cư | Thuê phòng, mua nhà riêng, biệt thự hoặc căn hộ, đăng ký NOXH, tham gia đấu giá quyền kinh doanh khách sạn theo tuần | Mời bạn đến chơi, trang trí phòng, treo ảnh kỷ niệm |
| Tạp hóa và thời trang | Mua bánh, mua mũ, dùng hoặc trang bị đồ | Quà sinh nhật, bộ đồ do team tự vẽ |
| Tiệm xe máy của chú Tư | Chọn mẫu, phẩm xe và sửa xe | [Giá, tốc độ và độ bền](README.md#tiệm-xe-máy-của-chú-tư) |
| Vựa đồ cũ của bác Ba | Bán vật phẩm nhận tem ngay theo loại và phẩm chất. Kỷ vật được cộng giá. Cư dân có thể mua lại từng món trên kệ chung. [Xem cách tính giá](README.md#vựa-đồ-cũ-của-bác-ba). |
| Chợ và hai phòng đấu giá | Mua bán nhà riêng, căn hộ chung cư, biệt thự và vật phẩm, đấu giá quyền kinh doanh khách sạn | Phiên cuối tuần có người dẫn chương trình |
| Phòng nhạc | Cùng nghe, chọn bài cho cả phố, tặng bài cho người có sinh nhật | Bình chọn bài tiếp theo |
| Công viên cộng đồng | Bắt thú hoang, tưới cây nhận tem | Cùng chăm một cây anh đào đến ngày nở hoa |

### Bản đồ hiện tại và kế hoạch mở rộng

> **Đã vẽ lại ngày 26/12/2026** — Bản đồ chia theo khu, có sẵn lô cho 10 nhà riêng, 7 biệt thự và 2 khách sạn. Tên chủ nhà và trạng thái bán, đấu giá, còn phòng hiện ngay trên bản đồ.

Bản thử cũ có 27 địa điểm, trong đó có 4 nhà riêng. Đề xuất ban đầu là **10–20 căn nhà riêng** trên toàn khu phố. Game Master (GM) có thể bổ sung nhà riêng vượt mốc này. Các công trình nằm dọc theo đường phố và ngõ nhỏ. Bảng dưới đây nhóm địa điểm theo chức năng để tiện tra cứu.

| Khu | Điểm có thể ghé | Hoạt động cần phát triển tiếp |
|---|---|---|
| Dân cư | Nhà riêng, chung cư, biệt thự, nhà ở xã hội | Tìm nhà riêng, chọn tòa chung cư, đăng ký hoặc trả lại NOXH, trang trí và mời khách vào nhà |
| Hành chính | Ủy ban, đồn công an, văn phòng nhà đất, trung tâm bảo trợ | Sổ cư dân, kết hôn, ly hôn, bầu cử, quản lý thuế và phạt, việc công ích |
| Chợ và dịch vụ | Chợ phố, tạp hóa, thời trang, khách sạn | Luân phiên kinh doanh khách sạn mỗi tuần |
| Văn hóa và tín ngưỡng | Đình làng, nhà văn hóa, phòng truyền thống, bưu điện | Thùng công ích, huy chương, album, thư và thiệp sinh nhật |
| Thể thao và giải trí | Sân bóng, công viên, sân chiếu phim, nhà hát | Giải bóng cuối tuần, thể dục sáng, phim và kịch do cư dân viết |
| Giao lưu và đấu giá | Hai phòng đấu giá, quầy vé số, phòng nhạc | Xổ số chung lúc 17 giờ, bình chọn bài hát |

**Bố trí nhà riêng** — Xen nhà mặt đường gần chợ, nhà trong hẻm, nhà ven kênh và nhà có sân vườn. Mỗi căn có địa chỉ cố định để bạn bè tìm được dù nhà đổi chủ. Khi GM thêm nhà riêng trên bản đồ, mỗi căn mới được cấp một địa chỉ riêng.

**Biển tên nhà** — Nhà tự hiện tên chủ hiện tại, ví dụ “Nhà Mai”. Chủ nhà có thể đặt tên riêng tối đa 12 ký tự, tên này được gỡ khi đổi chủ. Bán trực tiếp hay đấu giá thành công đều thay biển theo người nhận nhà. Chủ khách sạn tự đặt tên tại quầy quản lý. Tên khách sạn giữ nguyên khi sang chủ cho tới khi chủ mới đổi tên.

### Mỗi nơi trên bản đồ làm được gì?

> **Đã làm ngày 27/12/2026** — Vẽ mới bản đồ và cảnh bên trong của cả 26 nơi. Cửa sổ đứng cạnh phòng như NPC ngoài sân, có một câu nói rõ nơi này để làm gì và chỉ có thẻ của nơi đó. Biển trên quầy ghi đúng việc sẽ mở ra.

| Nơi | Làm được gì | Đề xuất thử tiếp |
|---|---|---|
| Nhà đất | Mua nhà, thuê phòng, xem nhà cư dân rao bán | … |
| Chung cư | Chọn số tòa, nhận căn mới, xem các căn hộ | … |
| Nhà riêng, khách sạn | Xem căn đang đứng: mua, thuê phòng, vào chơi, quản lý hoặc trả giá quyền kinh doanh | … |
| Tạp hóa, thời trang, chợ phố | Mua đồ dùng, quần áo, Xí xọn, mua lại đồ của cư dân | … |
| Sân chiếu phim, nhà hát | 3 phim và 3 vở kịch ngắn, cả phố xem cùng một suất, thấy tên người xem chung, rủ cả phố tới | Cư dân tự viết kịch bản ngắn, GM chọn lịch chiếu |
| Sân bóng | Canh vạch rồi sút, 15 giây một lượt, trận 90 giây chia đội Xanh và Vàng | Người chơi làm thủ môn, giải đấu cuối tuần |
| Đình làng | Chọn điều cầu an và thắp hương, mỗi ngày gieo một quẻ vui kèm gợi ý nơi nên ghé | Lễ hội đình theo ngày hội |
| Công viên | Xem đàn thú kèm cơ hội bắt, mua dây thừng tại chỗ, tưới cây công ích nhận tem | Cùng chăm một cây anh đào đến ngày nở hoa |
| Phòng nhạc | Chọn một trong 8 bài cho cả phố, tặng người có sinh nhật, xem ai vừa chọn bài | Bình chọn bài tiếp theo |
| Ủy ban | Giấy tờ, cưới hỏi, chính sách, bầu cử, ngân sách, quỹ và loa | … |
| Đồn công an | Biên bản, khiếu nại, số thẻ vàng của mình và mức phạt khi đủ thẻ | … |
| Nhà văn hóa | Tin mới, báo tường, album | … |
| Phòng truyền thống | Bảng vàng cư dân, các nhiệm kỳ, huy chương của mình | Ảnh lưu niệm cuối nhiệm kỳ |
| Trung tâm bảo trợ | Chỗ ở hiện tại, việc chung | … |
| Nhà ở xã hội | Từng điều kiện đạt hay chưa, đăng ký, trả chỗ ở | … |
| Phòng đấu giá, quầy vé số, bưu điện | Phiên nhà đất và vật phẩm, vé số và lô tô, gửi thư và danh bạ | … |

Xem phim, xem kịch, thắp hương và gieo quẻ chỉ để vui, không cho tem và không đổi chỉ số. Nên hỏi nhóm sau đợt chơi thử xem có cần phần thưởng nhỏ để mọi người ghé thường xuyên hơn không.

### Đi từ bản đồ vào từng khu

1. Khi vào phố, người chơi thấy bản đồ tổng thể. Sân khu phố nằm giữa bản đồ. Chạm hoặc nhấp trực tiếp vào sân, nhà dân, cửa hàng hay chợ để chọn điểm đến.
2. Camera phóng dần về đúng địa điểm đã chọn rồi hiện cảnh bên trong. Người chơi đi lại bằng cách chạm vào mặt đất hoặc dùng phím mũi tên, WASD. Chạm vào nhân vật hoặc quầy để tương tác.
3. Muốn trở lại bản đồ, người chơi có thể dùng phím điều khiển để đi qua cổng, nhấp vào cổng để ra ngay hoặc bấm **Về khu phố** để quay lại ngay.

### Luôn gặp nhau ở sân chính khi online

**Mọi người chơi đang online đều có nhân vật hiện diện tại sân khu phố**, kể cả khi đang xem bản đồ, giao dịch ở chợ, vào nhà riêng hoặc thao tác tại bất kỳ sảnh nào khác. Người ở sân vẫn có thể bấm vào nhân vật để xem hồ sơ. Khi người chơi offline, nhân vật rời sân và hồ sơ vẫn tra được qua danh bạ bưu điện.

Đề xuất cách hiển thị để giữ sân đông vui và dễ theo dõi:

- Khi đăng nhập, nhân vật xuất hiện ở một vị trí trống trên sân. Mỗi người chỉ có một hình đại diện trên sân và được tính một lần trong số cư dân online.
- Khi ghé sảnh khác, giữ nhân vật ở vị trí sân gần nhất, kèm hoạt ảnh thể hiện việc người chơi đang làm. Di chuyển trong sảnh dùng tọa độ riêng. Khi trở về sân, người chơi tiếp tục từ vị trí cũ.
- Khi nghe nhạc, nhân vật đeo tai nghe và lắc lư theo nhịp. Khi mua sắm, nhân vật xách túi hàng. Nếu không thao tác một lúc, nhân vật ngồi nghỉ hoặc ngủ gật. Chạm vào nhân vật để đọc trạng thái chi tiết.
- Khi trốn sau cây, nhân vật vẫn ở sân. Có thể để lộ một phần bóng dáng sau thân cây để bạn bè tìm. Khi rời sân để vào sảnh, nhân vật kết thúc trốn.
- Người đang tạm trú tại trung tâm bảo trợ vẫn hiện diện trên sân khi online. Các hoạt động cần chỗ ở hợp lệ vẫn bị khóa cho đến khi họ có nơi ở. Cư dân NOXH vẫn hiện diện trên sân và tham gia theo phạm vi được phép.

**Ví dụ** — Mai đứng cạnh cây phượng rồi vào phòng đấu giá. Bình vừa vào sân vẫn nhìn thấy Mai bên gốc cây và có thể mở hồ sơ của Mai. Khi đấu giá xong, Mai trở lại đúng vị trí đó.

### Trò chuyện ở sân khu phố

Toàn bộ sân co giãn theo khung chơi, giữ tỷ lệ 16:9. Sân khu phố dùng bản đồ 1600 × 900 với vùng đi lại rộng 1516 × 714 đơn vị. Bản cá nhân có tùy chọn xem thử 200 nhân vật khi vào game. Đây là mô phỏng bố trí nhân vật, chưa kiểm thử tải 200 kết nối thật. Chat là cửa sổ nổi trên sân. Chat, túi đồ, Sổ phố và quầy NPC đều có thể kéo, thu gọn, phóng to và tự ghim vào cạnh hoặc góc gần nhất. Loa phường chạy chữ lớn trên màn hình, độc lập với cửa sổ chat. Nhấn Enter để bắt đầu gõ và Enter lần nữa để gửi. Khi một cư dân nhắn từ sân khu phố, lời thoại hiện trên đầu nhân vật trong khoảng 7 giây và di chuyển theo họ. Tin mới thay lời thoại cũ. Tên và danh hiệu nổi cao hơn đầu một chút, không có nền màu. Tên thú cưng nằm phía trên bé. Ngoài sân chính, nút Lịch sử mở lại tin nhắn của cả phố.

### Cửa sổ và ô nhập trong game

> **Đã làm ngày 26/12/2026** — Danh sách chọn, chú thích và lời báo lỗi đều do game tự vẽ, cùng một kiểu với các cửa sổ khác. Game không dùng hộp thoại của trình duyệt.

### Tương tác ngay trong cảnh

Khi vào sân, người chơi nhìn thấy các địa điểm và cư dân thay cho hàng nút hoạt động. Nhấp hoặc chạm vào mục tiêu một lần để nhân vật tự bước đến rồi mở cảnh cận. Người thích tự đi có thể dùng WASD hoặc phím mũi tên. Khi đến gần, tên mục tiêu hiện lên kèm gợi ý bấm E. Có thể nhấp vào chính mục tiêu để mở.

| Mục tiêu trong sân | Khi nhân vật đến nơi |
|---|---|
| Bảng tin mái ngói ở biên trên | Phóng to toàn bảng để đọc từng tờ thông báo và ghim lời nhắn. Khi có bầu cử, đây cũng là nơi xem hồ sơ và đổi phiếu. |
| Sao đỏ, Sóc và chú An | Trò chuyện, nhận quà, giải câu đố hoặc nghe tin mới nhất. |
| Một cư dân khác | Xem hồ sơ nhân vật và tặng tem. |
| Đài cassette | Nghe nhạc và đổi bài cùng hàng xóm. |
| Quầy vé số | Mua vé. Chọn ba chữ số hoặc bốc ngẫu nhiên, quay chung lúc 17 giờ. |

Bấm **Quay lại** hoặc **Esc** để thu cảnh cận và trở về đúng vị trí vừa đứng. Đi ra cổng hoặc chọn **Về khu phố** để trở lại bản đồ tổng thể. Trong các nhà trên bản đồ, cửa sổ đứng cạnh phòng và tự đóng khi nhân vật bước đi.

### Khám phá sân khu phố

Chạm một vật thể để đi tới và nhìn cận cảnh. Mỗi nơi có một trò chơi nhỏ. Đóng cửa sổ giữa lượt sẽ hủy lượt ở cây, thùng rác và hố cát. Lượt thả tem ở giếng vẫn trả quà khi đóng cửa sổ.

| Vật thể | Việc có thể làm |
|---|---|
| Cây phượng | Viết lời nhắn tối đa 24 ký tự trong 3 giây. Thân cây giữ 5 lời nhắn gần nhất. Trốn mất 2 giây, di chuyển để ra khỏi chỗ trốn. **Hứng hoa phượng** trong 12,6 giây: nhân vật đội nón lá chạy hứng, hoa đỏ +1, hoa vàng +3 rơi nhanh, sâu −2 thả tơ xuống chậm. Từ 10 điểm nhận 1 tem, từ 16 điểm nhận 2 tem, mỗi ngày 3 lượt có quà. |
| Thùng rác | **Phân loại rác**: 8 món chạy trên băng chuyền, bỏ vào ba thùng Hữu cơ, Tái chế, Rác khác trước khi trôi mất. Đúng từ 6 món thì tìm được đồ theo bảng thưởng. Có thể ném vật phẩm trong túi vào thùng. |
| Giếng nước giữa sân | **Thả tem vào gáo dừa** đang trôi. Mỗi lượt 1 tem, chờ 3 giây. Tỷ lệ tem, vật phẩm, lời chúc: trúng giữa gáo 45/25/30%, vào gáo 35/20/45%, chạm mép 20/10/70%. Khi túi đầy, quà vào mục đồ chờ nhận. |
| Hố cát | **Dò kho báu**: 5 nhát xẻng trên bàn vuông, GM chọn Dễ 5 × 5, Vừa 7 × 7, Khó 9 × 9 (mặc định) hoặc Rất khó 11 × 11. Con số ở hố cho biết món đồ cách bao nhiêu ô, cát chỉ xẹp trong tầm 2 ô quanh hố. Tìm sớm được nhiều sao. Tìm trúng thì nhận đồ theo bảng thưởng. Có thể chọn một vật phẩm để ném vào cát. Có thể đào trúng món người khác đã ném vào đây. |

<a id="loot"></a>

#### GM · Phần thưởng ở sân

Mỗi lượt hoàn tất cho đúng một kết quả. Khi địa điểm có đồ người chơi đã ném vào, đề xuất dành **10%** cơ hội tìm lại một món trong số đó và **90%** dùng bảng thưởng bên dưới. Khi không có đồ để tìm lại, dùng bảng thưởng cho 100% lượt. Ví dụ, nếu hố cát có đồ được ném vào, cơ hội nhận Hộp gỗ mới ở mức cơ bản là 90% × 5% = 4,5%.

**Bảng thưởng cho vật phẩm mới** — Chẳng hạn, đào được Hộp bạc thì nhận hộp nguyên vẹn. Việc mở hộp có bảng tỉ lệ riêng ở tiệm đồ cổ.

| Kết quả | Đào cát | Bới rác |
|---|---:|---:|
| Vỏ lon | 33% | 48% |
| 1 tem | 40% | 28% |
| Bánh quy | 12% | 13% |
| Mũ đỏ | 4% | 4% |
| Bi ngọc | 1% | 1% |
| Chỉ se duyên | 1,5% | 0% |
| Kéo cắt duyên | 0,5% | 0% |
| Hộp gỗ | 5% | 4% |
| Hộp đồng | 2% | 1,5% |
| Hộp bạc | 0,8% | 0,4% |
| Hộp vàng | 0,2% | 0,1% |
| **Tổng** | **100%** | **100%** |

Ở mức cơ bản, cơ hội tìm được hộp bất kỳ là **8% khi đào cát** và **6% khi bới rác**. Khi bới rác, cư dân có thể tìm lại kéo người khác đã ném vào thùng hoặc nhặt được hộp rồi mang đi giám định.

**May mắn** — Mỗi 10 MM tăng tương đối 2% cho từng loại hộp, Chỉ se duyên và Kéo cắt duyên, tối đa 20%. Phần tăng lấy từ Vỏ lon, giữ nguyên các ô 0%. Ví dụ, 50 MM đưa tỉ lệ Hộp gỗ khi đào từ 5% lên 5,5%. Tổng nhóm được tăng từ 10% lên 11%, nên Vỏ lon giảm từ 33% xuống 32%. MM không tác động lần nữa khi mở hộp.

**Mini game** — Mỗi lượt thắng có thêm một lần xét quà riêng gồm 2% Chỉ se duyên, 1% Kéo cắt duyên và 97% không có quà thêm. Áp dụng cùng hệ số MM cho hai vật phẩm, trừ phần tăng từ ô không có quà thêm. Thời gian làm việc có thể giảm theo SM, còn thời gian viết lên cây vẫn là 3 giây.

**Hình ảnh dùng chung** — Bản đồ, sân, sảnh, nhân vật và vật phẩm chủ đạo dùng cùng phong cách pixel art 8-bit retro. Giữ bối cảnh Việt Nam đầu những năm 2000 với mái ngói, tường vàng, xe đạp, hàng quán và loa phường. Ưu tiên dáng nhân vật dễ phân biệt từ xa và chữ tiếng Việt rõ dấu. Xem [quy ước asset](assets/retro/README.md). Một món có cùng hình khi nhặt được, xem trong túi và khi được phép mua bán. Bộ hình cũng có quà, huy chương và đồ dùng cho các tính năng tiếp theo.

## Ai giữ nhịp cho khu phố?

- **Sao đỏ** tặng quà khi cư dân ghé chơi mỗi ngày. Đề xuất giữ việc điểm danh tự nguyện, không dùng thời gian online hay số tem để đánh giá công việc.
- **Sóc** nhận câu hỏi và đáp án từ bất kỳ thành viên nào, sau đó mời cả phố cùng giải. Người ra đề không tự nhận thưởng. Cho phép xin một gợi ý sau 30 giây và thảo luận nhóm. Mỗi người tự gửi đáp án và chỉ nhận thưởng một lần cho mỗi câu.
- **Chú An**, cảnh sát khu phố, báo tin mới trong chat và lưu lời nhắn trên bảng tin. Khu phố trưởng đương nhiệm có quyền dán thông báo chính thức lên bảng tin.
- **Bác Bưu** phụ trách thư từ. Bác có thể chuyển quà, thiệp cảm ơn và lời chào cho cả những người đang offline.

### Mỗi việc một người phụ trách

> **Đã làm ngày 26/12/2026**

Mỗi NPC giữ trọn nhóm việc của mình. Người chơi làm xong việc ngay tại quầy đang đứng, không bị dẫn từ NPC này sang NPC khác. Nếu một việc thuộc quầy khác, cửa sổ chỉ ghi tên người cần gặp. Sổ phố và túi đồ là nơi có nút đưa nhân vật tới đúng người.

| NPC | Phụ trách |
|---|---|
| Cô Hai · Tạp hóa | Tạp hóa, thời trang, xí xọn, chợ cư dân |
| Cô Mây · Hoá trang | Màu da, kiểu tóc, màu tóc, màu mắt, màu đồ bơi, dáng người, râu, hình vẽ trên mặt, sẹo; thử trước, trả một lần |
| Chị Lụa · Tiệm may | Bộ trang phục theo mùa, kèm đồ cầm tay và phương tiện |
| Cửa hàng vật tư | Nội thất, giấy dán tường, sàn nhà |
| Kiến Trúc Sư | Biển hiệu, ngoại thất |
| Trực Ban | Điểm danh, việc chung |
| Hộ tịch | Giấy tờ cá nhân, cưới hỏi |
| Bảng tin | Tin mới, chỉ số khu phố, album |
| Trưởng khu phố hoặc Ủy ban tạm quản | Chính sách, bầu cử, ngân sách, quỹ |
| Chú An · Công an | Biên bản |
| Bà Mơ · Nhà đất | Mua bán, thuê và đấu giá nhà, nhà của tôi, việc công ích, tập thể dục |
| Chú Tư · Tiệm xe máy | Mua xe, sửa xe |
| Bác Bưu · Bưu điện | Thư, danh bạ cư dân |
| Sóc · Đố vui | Câu đố, thử tài |
| Tiệm thú cưng | Mua thú cưng, chăm sóc, đường đua |
| Bác sĩ thú y | Khám và chữa cho thú cưng |
| Bác Ba · Vựa đồ cũ | Bán nhanh, mua lại đồ cũ |
| Chú Sáu · Đồ cổ | Giám định hộp, đấu giá vật phẩm |

**GM đổi tên NPC** — GM đặt tên riêng cho từng NPC, tối đa 14 ký tự. Nghề hiện ngay dưới tên và giữ nguyên, ví dụ “Cô Đào” với dòng “Nhà đất” bên dưới. Tên mới dùng cả trong cửa sổ, lời nhắc và trên loa. Hai NPC không được trùng tên. Cư dân cũng không đặt được tên của NPC, kể cả tên gốc.

Tài liệu này gọi NPC theo tên gốc.

### Bảng tin · Chỉ số khu phố

- **Hiện tại** gồm tổng số cư dân, số người online, số nhân vật nam và nữ, số cặp đang kết hôn và số người thuộc từng nhóm chỗ ở. Thanh điểm danh cho biết hôm nay đã có bao nhiêu cư dân nhận quà.
- **Công ích tích luỹ** tính các lượt hoàn thành nhiệm vụ công ích tại quầy nhà đất. Tổng tem quyên góp gồm cả hai quỹ xổ số và nhà ở xã hội, kể cả phần đã chi. Số dư chưa phân bổ của từng quỹ hiển thị riêng.
- **Trong tháng** có lượt công ích, số người và số tem quyên góp, lượt tập thể dục, câu trả lời đúng, doanh thu giao dịch, thuế và tiền phạt. Khi có công trình, bảng hiển thị tiến độ trên 20 lượt công ích.

## Hồ sơ cư dân · Ủy ban và bưu điện

### Đăng ký thay đổi thông tin tại ủy ban

Cư dân đến quầy hộ tịch, chọn thông tin cần sửa như tên hiển thị hoặc giới tính nhân vật, xem giá trị cũ, giá trị mới và phí bằng tem trước khi xác nhận. Khi giao dịch thành công, ủy ban trừ phí và lưu lịch sử gồm mã cư dân, trường đã sửa, giá trị trước và sau, thời điểm và số tem đã thu.

Đề xuất dùng mã cư dân cố định để đổi tên vẫn giữ nguyên tài sản, hợp đồng thuê, huy chương và phiếu bầu. Tên mới đồng bộ với biển nhà, hồ sơ và danh bạ. Tên trùng với cư dân khác hoặc với NPC sẽ bị từ chối. Tuổi nhân vật tính từ ngày sinh, không sửa trực tiếp được. Ngày sinh đổi được vài lần mỗi năm do GM đặt.

### Tra danh bạ tại bưu điện

Mở sổ danh bạ ở quầy bưu điện để tìm cư dân theo tên hoặc mã, **kể cả khi họ offline**. Chọn một kết quả để xem cùng hồ sơ công khai như khi bấm vào nhân vật tại sân. Người chơi có thể tra cứu trực tiếp từ bưu điện mà không cần quay lại sân tìm người.

Đề xuất hiển thị tên, giới tính, ảnh nhân vật với trang bị đang mặc, trạng thái online hoặc offline, danh hiệu và huy chương. Tuổi và sinh nhật chỉ hiển thị khi chủ nhân đồng ý. Số dư tem và lịch sử chỉnh sửa thông tin cá nhân như tên, tuổi được giữ riêng.

### Sổ cư dân tại ủy ban

Bấm vào cuốn sổ trên bàn hộ tịch để xem **danh sách toàn bộ người chơi trong khu phố**, kể cả người đang offline hoặc tạm trú tại trung tâm bảo trợ. Cư dân có thể lật từng trang, tìm theo tên hoặc mã cư dân rồi chọn một người để xem hồ sơ công khai.

Hồ sơ mở từ sổ cư dân, danh bạ bưu điện hay nhân vật ở sân đều có mục **Lịch sử hôn nhân**. Mọi người chơi đều xem được tình trạng hiện tại và từng lần kết hôn, gồm tên người bạn đời, ngày đăng ký và ngày ly hôn nếu có. Lần kết hôn còn hiệu lực được đánh dấu “Đang kết hôn”. Mỗi lần đăng ký thành công, sổ của cả hai ghi thêm một dòng mới và giữ nguyên các lần trước, kể cả khi hai người cưới lại nhau.

### Kết hôn và ly hôn tại ủy ban

Hai nhân vật có thể kết hôn **không phân biệt giới tính**. Mỗi lần đăng ký gắn với mã cư dân của cả hai để lịch sử vẫn tra được khi một người đổi tên.

#### Cách kiếm Chỉ se duyên và Kéo cắt duyên

| Vật phẩm | Tại chợ | Nguồn nhận ngẫu nhiên |
|---|---|---|
| Chỉ se duyên | Mua bằng tem với giá cao | Chơi mini game hoặc đào cát |
| Kéo cắt duyên | Quầy hệ thống hiển thị kéo nhưng khóa nút **Mua**. Gian hàng của cư dân vẫn bán bình thường | Chơi mini game, đào cát hoặc thẩm định hộp mù tại tiệm đồ cổ |

Khi bấm xem **Kéo cắt duyên** tại quầy hệ thống, người chơi thấy gợi ý “Tìm mua ở gian hàng của cư dân hoặc thử vận may khi chơi mini game, đào cát hoặc mang hộp mù đến tiệm đồ cổ để thẩm định.”

Cả hai món được cất trong túi **Vật dụng**. Cư dân có thể mua bán, trao đổi trực tiếp (trade), tặng, đấu giá hoặc vứt cả hai loại vật phẩm ra sân để người khác nhặt. Người đứng đơn vẫn phải nộp phí làm thủ tục tại ủy ban.

GM cấu hình giá bán Chỉ se duyên và tỉ lệ nhận từng món theo nguồn tương ứng. Chỉ số **May mắn** càng cao, cơ hội nhận vật phẩm khi chơi mini game và đào cát càng lớn.

**Mỗi món chỉ dùng một lần.** Khi đăng ký kết hôn thành công, Chỉ se duyên và các lễ vật đã dùng tự biến mất khỏi túi. Khi ly hôn thành công, Kéo cắt duyên đã dùng cũng tự biến mất. Nếu thủ tục bị hủy hoặc thất bại, người chơi giữ nguyên vật phẩm.

#### Lễ vật cho một đám cưới

**Ai đứng đơn thì người đó trả toàn bộ phí và cung cấp đủ một bộ lễ vật.** Quầy hộ tịch chỉ kiểm tra ví tem và túi Vật dụng của người đứng đơn, hiển thị số lượng hiện có và còn thiếu của từng món.

Hai người có thể chia nhau đi kiếm lễ vật rồi **giao dịch trực tiếp (trade)** để chuyển tem và vật phẩm về người đứng đơn trước khi đăng ký. Mỗi người tự chịu rủi ro khi giao dịch. Nếu người nhận đổi ý hoặc không giữ lời, hệ thống không tự hoàn lại tem và vật phẩm đã chuyển.

**Ví dụ** — Mai đứng đơn và đã có Chỉ se duyên, trầu cau. An chuyển bánh phu thê, trà sen, nến song hỷ và một phần tem cho Mai. Khi Mai có đủ phí và lễ vật, ủy ban thu toàn bộ từ Mai.

| Lễ vật bắt buộc | Số lượng cho một lần đăng ký | Cách kiếm |
|---|---:|---|
| Chỉ se duyên | 1 cuộn | Mua ở chợ, chơi mini game hoặc đào cát |
| Trầu cau | 1 mâm | Mua ở sạp trầu cau ngoài chợ hoặc giúp cô bán hàng têm trầu cánh phượng |
| Bánh phu thê | 1 cặp (2 bánh) | Mua ở quầy bánh hoặc hoàn thành mini game gói bánh |
| Trà sen | 1 hộp | Mua ở tiệm tạp hóa hoặc giúp chủ tiệm đóng gói trà |
| Nến song hỷ | 1 đôi (2 cây) | Mua ở tiệm tạp hóa hoặc đổi quà tại hội chợ khu phố |

Nhẫn cưới khắc tên là trang sức tùy chọn và vẫn nằm trong túi sau lễ cưới.

#### Đăng ký kết hôn và tổ chức lễ cưới

1. **Ngỏ lời** — Người đứng đơn gặp NPC hộ tịch và chọn bạn đời trong sổ cư dân. Lời mời ghi rõ lịch sử hôn nhân sẽ được công khai. Khi cả hai đồng ý, họ cùng chuẩn bị lễ cưới. Lời mời bị từ chối không xuất hiện trong lịch sử.
2. **Chuẩn bị lễ vật** — Cặp đôi mua hoặc thu thập đủ các vật phẩm bắt buộc, trong đó phải có **Chỉ se duyên**. Quầy hộ tịch hiển thị từng món đã có, món còn thiếu và phí đăng ký bằng tem.
3. **Mời khách** — Cặp đôi gửi thiệp mời dự lễ cưới cho **ít nhất 10 cư dân khác nhau**. Danh sách tính theo số người đã được mời. Gửi lại thiệp cho cùng một người chỉ tính một lần.
4. **Đăng ký tại ủy ban** — Khi cả hai đồng ý và đã mời đủ khách, NPC kiểm tra lại ví và túi của người đứng đơn. Nếu đủ tem và lễ vật, ủy ban thu phí và đúng số lượng từng món theo bảng từ người đứng đơn, đóng dấu và ghi thêm một cuộc hôn nhân vào hồ sơ của cả hai.

#### Thiệp mừng và tem mừng cưới

Trong lễ cưới, mỗi khách tham dự viết lời chúc lên **thiệp mừng cưới**, chọn số tem gửi kèm rồi tặng cho cặp đôi. Khi lễ cưới kết thúc, hệ thống cộng tem từ tất cả các thiệp. Nếu tổng là số lẻ, hệ thống **tự trừ 1 tem khỏi tổng** rồi chia đều phần còn lại cho hai người. Nếu tổng là số chẵn, mỗi người nhận đúng một nửa. Phí đăng ký đã nộp riêng tại ủy ban.

Ví dụ, khách gửi tổng cộng 361 tem. Hệ thống trừ 1 tem, còn 360 tem. Mỗi người nhận 180 tem.

#### Ly hôn

Người muốn ly hôn phải **có Kéo cắt duyên trong túi** và **nộp phí ly hôn bằng tem tại ủy ban**. NPC hộ tịch hiển thị mức phí và yêu cầu xác nhận. Khi thủ tục thành công, ủy ban chỉ thu phí và một Kéo cắt duyên từ người đứng đơn. Sau khi hoàn tất thủ tục, hệ thống ghi ngày ly hôn vào lịch sử của cả hai và gửi thông báo riêng cho người còn lại. Lý do ly hôn được giữ riêng.

Đề xuất cho phép một người làm thủ tục ly hôn khi người kia offline. Mỗi nhân vật chỉ có một cuộc hôn nhân đang hiệu lực. Sau ly hôn, mọi lần đăng ký kết hôn đều được tính là một đám cưới mới, áp dụng cùng quy trình, phí và lễ vật dù cưới ai.

#### Trang cấu hình GM · Phí hộ tịch

Trong mục **Ủy ban → Phí hộ tịch**, GM đặt riêng hai mức phí bằng tem.

| Thiết lập | Cách thu |
|---|---|
| Phí kết hôn | Thu toàn bộ từ người đứng đơn khi đăng ký thành công |
| Phí ly hôn | Thu toàn bộ từ người đứng đơn khi ly hôn thành công |

Quầy hộ tịch hiển thị mức phí hiện hành trước khi người chơi xác nhận. Nếu GM đổi phí trong lúc người chơi đang làm thủ tục, quầy hiển thị mức mới để người chơi xác nhận lại trước khi trừ tem.

#### Nhà ai nấy ở

Mỗi người tự lo chỗ ở của mình. Kết hôn và ly hôn đều giữ nguyên quyền sở hữu nhà, hợp đồng thuê và tài sản riêng của từng người. Nếu một người hết hạn thuê mà chưa có chỗ ở mới, người đó về trung tâm bảo trợ theo quy định chung, kể cả khi bạn đời có nhà.

#### Ý tưởng chơi thử cho lễ cưới và ngày kỷ niệm

- **Rạp cưới khu phố** — Cặp đôi có thể thuê sân nhà văn hóa, chọn giờ đãi tiệc và in địa điểm lên thiệp mời. Đến giờ, rạp bạt sọc, cổng hoa và bàn ghế nhựa xuất hiện trong sân. Khách bấm vào thùng mừng cưới để gửi thiệp kèm tem, rồi đứng cạnh đôi mới cưới chụp ảnh lưu niệm.
- **Nhẫn cưới khắc tên** — Cặp đôi có thể đặt một đôi nhẫn khắc tên hai người và ngày cưới. Khi cả hai cùng online và cùng đeo đôi nhẫn còn nguyên thuộc tính, mỗi người được cộng 2 điểm May mắn. Hiệu ứng tạm ngừng khi một người tháo nhẫn hoặc offline. Sau ly hôn, nhẫn trở thành kỷ vật và mất hiệu ứng.
- **Kỷ niệm ngày cưới** — Sau 1, 3, 6 và 12 tháng kể từ ngày đăng ký, nếu hôn nhân vẫn còn hiệu lực, bác Bưu gửi cho mỗi người một món quà. Các mốc lần lượt mở khóa khung ảnh cưới, biểu cảm đôi, trang phục dự tiệc và album kỷ niệm. Quà chờ sẵn ở bưu điện nếu người nhận offline. Mỗi đám cưới bắt đầu một lịch kỷ niệm mới.

## Tem, tài sản và túi đồ

Tem là tiền trong game. Cư dân kiếm tem khi ghé phố, giải đố, chơi mini game hoặc giao dịch. Có thể dùng tem để tặng nhau, mua đồ, tìm nhà hay tham gia xổ số.

### Nhà ở và kinh doanh

- Mỗi nhân vật chỉ được đứng tên **một bất động sản để ở** tại một thời điểm. NOXH tính vào giới hạn này và được tự động trả cùng lúc với việc sang tên nhà mới. GM đặt số lượng từng loại nhà. Khi khu phố bán hết, cư dân mua lại của nhau ở chợ hoặc phòng đấu giá.
- **Tổng số căn hộ có giới hạn, mặc định 50 căn cho cả khu phố.** Khi cư dân mua căn hộ mới, hệ thống cấp số tiếp theo trong tòa đã chọn theo mẫu `CC<số tòa>-<số thứ tự căn>`. Mỗi tòa bắt đầu từ căn số 1 và đánh số độc lập. Ví dụ, `CC1-1` là căn đầu tiên của tòa 1, còn `CC5-12` là căn thứ 12 của tòa 5.
- Chủ nhà riêng có thể đặt giá thuê phòng hoặc bán lại. Khi đổi chủ, khách đang thuê giữ phòng đến hết hạn.
- Quyền kinh doanh khách sạn độc lập với hạn mức nhà ở. Cư dân đã sở hữu chỗ ở vẫn được đấu giá quyền kinh doanh khách sạn.
- Với tài sản được phép chuyển nhượng, người bán chọn chợ giá cố định hoặc phòng đấu giá tương ứng. Hệ thống giữ tem của người dẫn đầu, hoàn ngay khi bị vượt giá và chuyển tài sản khi hết giờ. Phiên không có người mua sẽ trả tài sản cho chủ.
- **Đấu giá** — Người đăng chọn thời gian từ 1 phút đến 24 giờ và bước giá không thấp hơn mức GM đặt. Phí đăng tính theo mỗi 15 phút, làm tròn lên. Với phí cơ sở 1 tem, phiên 5 phút tốn 1 tem, 30 phút tốn 2 tem, 24 giờ tốn 96 tem. Phí vào ngân sách khu phố và không hoàn khi rút tin.

### Đề xuất thêm biệt thự và mua lại nhà cũ

Biệt thự có giá cao hơn nhiều so với nhà riêng và căn hộ chung cư, là mục tiêu dài hạn cho cư dân đã tích lũy được nhiều tem. Trên bản đồ, có thể nhận ra biệt thự qua cổng sắt hai cánh, hàng rào hoa giấy và khoảng sân lát gạch đủ rộng để mời cả nhóm đến chơi.

1. **Bán chỗ ở hiện tại** — Chủ căn hộ chung cư hoặc nhà riêng có thể đăng bán với giá cố định ở chợ hoặc đưa ra phòng đấu giá nhà đất. Trong lúc chờ người mua, căn cũ vẫn thuộc về người bán và vẫn tính vào giới hạn sở hữu.
2. **Sang tên cho người mua** — Khi giao dịch hoàn tất, người mua nhận đúng căn đã chọn. Căn hộ bán lại giữ nguyên mã căn, nhà riêng giữ nguyên địa chỉ và đổi biển tên theo chủ mới. Nếu nhà có khách thuê, hợp đồng vẫn có hiệu lực đến hết hạn.
3. **Mua biệt thự** — Sau khi sang tên căn cũ, người bán có thể dùng tiền bán nhà cùng số tem tích lũy để mua biệt thự. Trong thời gian chờ, họ có thể thuê phòng hoặc tạm trú tại trung tâm bảo trợ nếu chưa có chỗ ở.

**Ví dụ** — Mai bán căn `CC1-12` cho An rồi mua biệt thự. An nhận giấy chứng nhận mang tên mình cho căn `CC1-12`. Dù tòa 1 đã cấp đến `CC1-25`, giao dịch này vẫn giữ nguyên số căn cũ. Căn mới tiếp theo là `CC1-26`.

**Giá chơi thử** — Căn hộ mới giá 300 tem. Chủ căn cũ có thể thử rao 240 tem để thu hút người mua và tự quyết định giá cuối cùng.

### Bán nhà lại cho bà Mơ

**Đã có trong bản chơi thử.** Văn phòng nhà đất bày nhà thành từng ô có hình, loại nhà và giá như các cửa hàng khác. Người chơi lọc nhà đang bán, phòng cho thuê, từng loại nhà hoặc nhà của mình.

Ngoài chợ và đấu giá, chủ nhà có thể bán ngay cho bà Mơ với giá thấp hơn giá cơ sở. GM đặt giá cơ sở cho căn hộ, nhà riêng, biệt thự và tỷ lệ thu mua, mặc định 70%. Phần chênh lệch vào ngân sách khu phố. Nhà quay lại kệ theo giá cơ sở hiện hành.

**Ví dụ** — Nhà riêng giá cơ sở 1.500 tem. Mai bán lại, nhận 1.050 tem, ngân sách nhận 450 tem.

**Ngân sách chỉ nhận phần chênh lệch.** Tiền mua nhà không vào ngân sách, nên ngân sách không tăng vọt ở giai đoạn đầu và không ai tạo ra tem bằng cách mua đi bán lại.

**Nội thất thuộc về người, không thuộc về nhà** — Khi bán cho bà Mơ, bán ở chợ hoặc đấu giá xong, người bán chỉ mất nhà. Nội thất tự cất về túi Vật tư. Mỗi món nội thất cũng bán hoặc đấu giá riêng được sau khi cất vào túi. Khách đang thuê vẫn ở đến hết hạn.

### Trang trí theo ô, tặng hoa và thi đua tuần (đã làm)

- Nhà và sân chia ô vuông, kéo thả và xoay đồ. Khách ghé thăm khen nhà và tặng hoa.
- Tường và sàn có 8 mẫu mỗi loại, vài mẫu miễn phí. Mẫu chưa mua xem thử được ngay trên phòng của mình, thử tường và sàn cùng lúc rồi bấm **Mua và dùng**. Mua một lần dùng mãi, không tốn ô túi.
- Hoa là vật phẩm có 7 loại, giao dịch và đấu giá được, không bán ở tạp hóa. Kiếm bằng điểm danh, trò chơi, hứng phượng, mở hộp, trồng hoa công ích, trại cải tạo, giếng ước. 5 loại khác nhau gói thành bó hoa lớn.
- Bục trao giải, bảng tin, quầy nhạc, vé số và Khu vui chơi xếp dọc biên trên trước dãy nhà, NPC đứng quanh các biên còn lại. Lòng sân để trống cho người chơi.
- Mỗi thứ Hai trao giải Nhất, Nhì, Ba cho 9 hạng mục. Bằng khen và cúp bày được trong nhà.
- Phú Hộ chỉ hiện thứ hạng, không lộ số tem của ai.

### Nội thất, ngoại thất, Cửa hàng vật tư và Kiến Trúc Sư

**Đã có trong bản chơi thử.** NPC Cửa hàng vật tư chia hàng thành hai mảng.

| Mảng | Ai mua | Trả bằng | Đặt ở đâu |
|---|---|---|---|
| Nội thất như bàn trà, tivi, quạt, tủ, giường, cây cảnh | Mọi cư dân có chỗ ở thông thường | Tem cá nhân, kể cả khi là khu phố trưởng | Nhà mình sở hữu |
| Ngoại thất như ghế công viên, đèn đường, hàng rào, chậu cây, bồn hoa | Khu phố trưởng đương nhiệm | Ngân sách khu phố | Sân khu phố |

Cửa hàng vật tư bán nội thất. **Kiến Trúc Sư** lo mọi thứ trang trí cho khu phố: bảng hiệu tên phố (GM đặt tên), biểu ngữ, hiệu ứng chữ và ngoại thất. Khu phố trưởng bán lại được các món này theo giá thu mua của vựa, tem vào ngân sách.

Ngoại thất thuộc khu phố. Khi đổi khu phố trưởng, người mới nhận quyền sắp xếp. Túi đồ có thêm ngăn **Vật tư**.

### Nhà ở xã hội

**Điều kiện đăng ký** — Tại văn phòng khu phố, người chơi phải đồng thời đáp ứng hai điều kiện khi nộp đơn.

- **Chưa có chỗ ở hợp lệ** — Không đứng tên nhà ở và không có hợp đồng thuê còn hiệu lực. Người đang tạm trú tại trung tâm bảo trợ đáp ứng điều kiện này.
- **Số dư tem thấp hơn ngưỡng đăng ký** — Người có số dư đúng bằng ngưỡng hoặc cao hơn không đủ điều kiện. Văn phòng hiển thị riêng ngưỡng xét duyệt và giá đăng ký NOXH theo cam kết của khu phố trưởng đương nhiệm.

**Trong thời gian ở NOXH**, cư dân chỉ được tham gia một số hoạt động. Nhà có diện tích nhỏ và ít lựa chọn trang trí. Bảng dưới đây là đề xuất để chơi thử.

| Phạm vi | Hoạt động đề xuất |
|---|---|
| Được tham gia | Gặp bạn ở sân, chat, xem bảng tin, bỏ phiếu, điểm danh, làm công ích, giải đố, nhận hỗ trợ từ quỹ, mua trực tiếp hoặc đấu giá nhà ở |
| Tạm khóa | Mua vé số, chơi lô tô, mở gian hàng ở chợ, đấu giá vật phẩm, đấu giá quyền kinh doanh và kinh doanh khách sạn |

**Trả nhà** — Cư dân có thể chủ động trả NOXH cho ủy ban tại văn phòng. Khi mua nhà trực tiếp hoặc qua đấu giá thành công, hệ thống tự trả NOXH ngay. Cư dân không được bán, đăng chợ, đưa NOXH ra đấu giá, tặng, chuyển nhượng hoặc cho thuê lại. Khi trả nhà, giấy chứng nhận hết hiệu lực. Nếu chưa có nơi ở mới, nhân vật về trung tâm bảo trợ. Khi thuê phòng hoặc mua nhà thành công, các giới hạn của NOXH được gỡ bỏ.

**Xét duyệt** — GM đặt ngưỡng mặc định dưới 20 tem tại thời điểm đăng ký. Có 19 tem thì đạt điều kiện số dư, có 20 tem thì không. Sau khi nhận nhà, cư dân được tích lũy tem mà không bị thu hồi nhà vì vượt ngưỡng. GM chỉnh quyền hoạt động theo bảng trên.

### Thuê phòng trọ và phòng khách sạn

1. Khách chọn phòng trống và số ngày ở. Chủ nhà trọ hoặc chủ khách sạn đặt giá theo ngày cho từng phòng. Trước khi xác nhận, khách thấy tên người nhận tiền, giờ nhận và trả phòng cùng **tổng tem trả trước = giá mỗi ngày × số ngày thuê**.
2. Khi khách xác nhận, hệ thống kiểm tra lại phòng trống, giá, thời hạn và số dư. Nếu giá thay đổi, khách xem lại tổng tiền trước khi quyết định. Khi đủ điều kiện, hệ thống chuyển toàn bộ tiền thuê cho chủ nhà hoặc chủ khách sạn hiện tại, ghi nhận chỗ ở và cấp giấy chứng nhận thuê phòng.
3. Giá mới chỉ áp dụng cho lượt thuê mới. Khách trọ vẫn ở đến hết hạn đã trả trước nếu nhà đổi chủ. Với khách sạn, thời điểm trả phòng phải nằm trong kỳ kinh doanh hiện tại. Muốn ở tiếp sang kỳ sau, khách cần thuê lại khi có chủ kỳ mới, kể cả khi chủ cũ thắng đấu giá lần nữa.

### Khách sạn khu phố · Mỗi phiên thắng được kinh doanh 7 ngày

Khách sạn thuộc khu phố. Tại **phòng đấu giá nhà đất**, cư dân dùng tem để trả giá cho **quyền kinh doanh khách sạn trong một tuần**.

1. Khi phiên đấu giá kết thúc, người thắng nhận quyền quản lý khách sạn trong 7 ngày kể từ lúc chốt phiên.
2. Trong tuần đó, người thắng được đặt giá phòng, nhận khách và thu tiền thuê. Người thắng nhận giấy chứng nhận quyền kinh doanh ghi rõ thời điểm bắt đầu và hết hạn.
3. Hết 7 ngày, quyền quản lý tự động hết hiệu lực. Khu phố mở phiên đấu giá mới. Người quản lý cũ muốn tiếp tục kinh doanh phải tham gia đấu giá lại.

**Giao diện Game Master** — Game Master chọn từng khách sạn để thiết lập tổng số phòng cho thuê. Màn hình quản lý hiển thị tổng số phòng, số phòng đang có khách, số phòng trống và thời điểm kết thúc kỳ kinh doanh. Chủ khách sạn đặt giá trong phạm vi số phòng đã cấu hình.

**Ví dụ** — Lan có quyền kinh doanh đến 19 giờ thứ Bảy. Lúc 19 giờ thứ Năm, Mai chọn phòng giá 5 tem/ngày. Quầy chỉ cho chọn 1 hoặc 2 ngày. Nếu chọn 2 ngày, Mai trả ngay 10 tem cho Lan và giấy thuê ghi giờ trả phòng là 19 giờ thứ Bảy.

**Cuối kỳ** — Chỉ cho đặt số ngày trọn vẹn. Khi còn dưới 24 giờ, quầy dừng nhận khách mới. Nếu phiên đấu giá không có người trả giá, mở lại sau 1 giờ.

### Túi đồ cá nhân

Mở túi đồ để chọn một **túi con**. Mỗi túi hiển thị vật phẩm theo lưới và cho phép đổi vị trí các món bên trong. Vật phẩm mới mua, nhặt được hoặc nhận từ người khác tự vào đúng túi.

Túi và các quầy giao dịch dùng lưới gọn, tự tăng số cột khi kéo rộng cửa sổ. Mỗi ô hiện hình, loại và phẩm. Rê chuột, dùng Tab hoặc chạm để xem chỉ số, thời hạn, giá và thông tin riêng của từng món. Giá giao dịch luôn hiện cạnh thao tác mua bán.

| Túi con | Chứa gì? | Thao tác chính |
|---|---|---|
| Bất động sản | Sổ đỏ và các giấy chứng nhận | Mở giấy tờ để xem người đứng tên, địa chỉ, quyền sử dụng và thời hạn |
| Thời trang | Mũ, áo, quần, giày dép, ba lô, túi xách, trang sức và đồng hồ | Mặc thử, trang bị, tháo hoặc chuyển nhượng |
| Vật dụng | Bánh quy, điện thoại, máy nghe nhạc, vật liệu, đồ sưu tầm, vỏ lon, hộp chưa giám định, bộ lễ vật cưới và Kéo cắt duyên | Dùng, trang bị hoặc xem công dụng |
| Huy chương | Huy chương và cúp được trao, được tặng, mua ở chợ hoặc thắng đấu giá | Xem thông tin gốc, tặng, đăng bán hoặc đưa ra đấu giá |
| Thú cưng | Các con vật đã nhận | Chọn bạn đồng hành |
| Phương tiện | Xe và dụng cụ hỗ trợ di chuyển | Chọn phương tiện đang dùng |

Với vật phẩm thông thường, chọn một ô để xem công dụng, thời hạn, giá gốc và giá giao dịch gần nhất. Nếu chưa có giao dịch, thẻ hiển thị giá gốc. Bản thử cũ có một túi 16 ô. Đợt chơi thử tách thêm hai túi Thú cưng và Phương tiện. Sức chứa ban đầu của từng túi được ghi trong trang cấu hình GM.

### Mua bán vật phẩm

**Bán** đưa nhân vật tới bác Ba để bán cho vựa. **Đăng tin** cho phép nhập đơn giá và số lượng món giống nhau bán ở chợ. Khi mua, chỉ tin còn nhiều món cùng loại, cùng phẩm, cùng người bán và cùng giá mới mở cửa sổ chọn số lượng, mặc định 1. Tổng tem thay đổi theo số lượng chọn. Món duy nhất mua ngay. Xe, thú cưng, kỷ vật, món có thuộc tính riêng và các phiên đấu giá luôn giao dịch riêng.

### Ném và nhặt vật phẩm ở sân khu phố

**Đồ thường trên sân** biến mất sau 1 phút, kể cả Mưa vật phẩm. GM đặt số phút cho các lượt rơi mới. Đồ trong thùng rác, hố cát và kỷ vật được miễn thời hạn này.

**Kệ vựa đồ cũ** giữ vật phẩm 24 giờ từ lúc bán vào. Tooltip hiển thị đồng hồ đếm ngược. Khi có người mua, thời hạn trên kệ kết thúc. Bán lại vào vựa sẽ bắt đầu một kỳ mới. Kỷ vật luôn được giữ trên kệ đến khi có người mua. Hết hạn sử dụng chỉ làm hết hiệu lực của món đồ. Quy tắc tiêu hao khi sử dụng thành công vẫn áp dụng riêng cho vật phẩm dùng một lần.

- **Ném** — Chọn món trong túi rồi bấm **Ném**. Nhân vật thả đồ gần chân. Món đó rời túi, ngừng cộng chỉ số cho người vứt và phát sáng theo màu phẩm chất trên mặt sân. Từ cấp **Sử thi, Huyền thoại đến Thần thoại**, người chơi phải xác nhận trước khi vứt ra sân, ném vào thùng rác hoặc hố cát.
- **Nhặt đồ** — Bấm vào món đồ để nhân vật đi tới và cúi xuống nhặt. Người đầu tiên hoàn tất động tác và có chỗ trong túi nhận được món đồ. Nếu túi đầy, món đồ vẫn ở sân và đồng hồ tiếp tục chạy.
- **Ném vào thùng rác hoặc hố cát** — Chạm vào địa điểm, chọn món trong túi rồi xác nhận ném. Mỗi thùng rác và hố cát giữ riêng đồ đã nhận. Khi bới hoặc đào trúng, người chơi nhận ngẫu nhiên một món từ đúng nơi đó theo [tỉ lệ tìm lại](#loot). Chỉ lấy món đó khỏi địa điểm khi đã chuyển thành công vào túi người nhặt.

Dù nhặt ở đâu, người chơi nhận lại chính món đồ cũ, giữ nguyên thông tin khắc tên, hạn sử dụng, trạng thái và lịch sử phá huỷ. Mỗi món chỉ ở một nơi tại một thời điểm.

### Bỏ vật phẩm trong kho

Chỉ người đang sở hữu mới có thể mở món đồ trong túi của mình, chọn **Bỏ** và xác nhận. Hộp xác nhận nêu rõ hậu quả trước khi người chơi quyết định.

| Loại vật phẩm | Sau khi xác nhận |
|---|---|
| Vật phẩm thông thường | Món đồ bị xoá vĩnh viễn khỏi kho. |
| Vô hiệu hoá kỷ vật có chữ ký hoặc khắc tên, như huy chương, cúp và nhẫn cưới | Món đồ vẫn nằm trong túi. Toàn bộ thuộc tính cộng, trừ và hiệu ứng đặc biệt mất vĩnh viễn. Giữ nguyên thông tin gốc và ghi thêm dòng **“Bị [tên người phá huỷ] phá huỷ”**. |

**Tiêu huỷ vĩnh viễn** là thao tác riêng, có xác nhận và chỉ dành cho người được trao ban đầu khi món đó nằm trong túi của họ. Hệ thống đối chiếu mã cư dân. Xoá kỷ vật không xoá thành tích đã đạt.

Kỷ vật đã bị vô hiệu hoá vẫn có thể bán, trade, đấu giá, tặng, vứt ra sân hoặc ném vào thùng rác, hố cát. Thẻ xem trước khi giao dịch hiển thị dòng ghi nhận phá huỷ. Chuyển chủ hoặc nhặt lại không khôi phục thuộc tính. Thành tích trong hồ sơ người được trao vẫn còn nguyên.

**Ví dụ** — Mai tặng Bình huy chương Lao động hạng Bạc khắc tên Mai. Bình phá huỷ rồi ném huy chương vào hố cát. Khi An đào được, huy chương vẫn ghi tên Mai, có thêm dòng **“Bị Bình phá huỷ”** và không còn cộng Sức mạnh, kể cả khi An trả lại cho Mai.

### Sự kiện Mưa vật phẩm

GM chọn giờ bắt đầu, danh sách vật phẩm, số lượng và số đợt thả. Hệ thống chọn ngẫu nhiên các vị trí nhân vật đi tới được trên khắp sân. Người chơi thấy đồ rơi xuống, phát sáng và có thể chạy tới tranh nhặt. Khi hết sự kiện, hệ thống ngừng thả thêm đồ. Những món chưa ai nhặt vẫn còn trên sân.

### Giấy tờ trong túi Bất động sản

Mỗi ô hiển thị bìa một cuốn sổ đỏ hoặc một giấy chứng nhận. Bấm vào ô để mở giấy tờ và xem tên cư dân, địa chỉ, ngày cấp cùng thông tin tương ứng.

| Giấy tờ đề xuất | Thông tin khi mở |
|---|---|
| Sổ đỏ nhà riêng hoặc biệt thự | Tên chủ nhà, giá mua, giá hiện tại và danh sách phòng cho thuê |
| Giấy chứng nhận sở hữu căn hộ chung cư | Mã căn (ví dụ `CC5-5000`), giá mua và điều kiện chuyển nhượng |
| Giấy chứng nhận đăng ký NOXH | Mã căn, người đăng ký, ngày nhận nhà, giới hạn hoạt động và thủ tục trả nhà |
| Giấy chứng nhận thuê phòng trọ hoặc phòng khách sạn | Số phòng, người cho thuê, đơn giá, số ngày, tổng tem đã trả và giờ nhận, trả phòng |
| Giấy chứng nhận quyền kinh doanh khách sạn | Tên khách sạn, số phòng, giá trúng đấu giá và thời hạn kinh doanh 7 ngày |

Khi giao dịch thành công, sổ đỏ hoặc giấy chứng nhận căn hộ chuyển sang túi người mua và cập nhật tên chủ mới. Giấy thuê phòng và giấy kinh doanh hết hiệu lực đúng thời điểm ghi trên giấy.

### Huy chương và cúp có khắc tên

Khi trao thưởng, hệ thống gắn vĩnh viễn thông tin **người được trao lần đầu** vào từng huy chương hoặc cúp. Mỗi chiếc là một kỷ vật riêng, kể cả khi có nhiều chiếc cùng tên và cùng hạng.

- **Thông tin khi bấm xem** giữ nguyên mã cư dân, tên người nhận tại thời điểm trao, tên giải, hạng nếu có, thành tích và ngày trao. Đổi tên ở ủy ban hay chuyển nhượng nhiều lần đều không làm thay đổi nội dung này.
- **Người đang giữ** có quyền tặng, bán ở chợ hoặc đưa kỷ vật vào phòng đấu giá vật phẩm. Sau giao dịch, chiếc cúp hoặc huy chương chuyển sang túi của người nhận. Giá bán và thông tin giao dịch được lưu riêng, không ghi đè lên thẻ kỷ vật.
- **Thành tích cá nhân** vẫn thuộc người đã đạt giải. Người mua có thể sưu tầm kỷ vật, nhưng không nhận danh hiệu, điểm công dân, kỷ lục hay tiến độ huy chương của người được trao.

**Ví dụ** — Mai nhận cúp “Chân sút sân đất” tháng 6, tặng cho Bình, rồi Bình bán đấu giá cho An. Chiếc cúp nằm trong túi Huy chương của An. Khi An bấm xem, trên cúp vẫn ghi tên Mai, tháng 6 và số bàn thắng ban đầu. Hồ sơ của Mai vẫn ghi nhận lần đoạt cúp đó.

**Đề xuất khi lên hạng** — Trao một chiếc mới ở mỗi mốc Đồng, Bạc, Vàng và Bạch kim. Nếu Mai đã bán huy chương Đồng rồi đạt hạng Bạc, chiếc Đồng trong túi người mua vẫn giữ nguyên và Mai nhận chiếc Bạc mới.

| Ví dụ trong bản thử | Tác dụng |
|---|---|
| Mũ đỏ | Bản thử cũ tăng tỉ lệ trúng vé tức thì từ 25% lên 30%. Thiết kế mới cộng 3 MM khi đội mũ, không ảnh hưởng xổ số. |
| Bánh quy | Tăng gấp đôi tốc độ kiếm tem online trong 10 phút |
| Nhà riêng | Có 2 phòng cho thuê, hiển thị số phòng đang có khách |
| Khách sạn | Bản thử cũ cho mua đứt. Bản mới có 2 khách sạn, mỗi khách sạn 10 phòng, đấu giá quyền kinh doanh 7 ngày. |

**Cân bằng thu nhập** — Giới hạn tem thưởng online theo ngày, giữ việc công ích và giải đố là nguồn thu chủ động. GM xem số ngày trung bình để mua căn hộ đầu tiên trước khi điều chỉnh giá.

### Sáu cấp phẩm chất vật phẩm

Với cùng một loại vật phẩm có chỉ số cộng, phẩm chất càng cao thì mức cộng càng lớn. Túi đồ, gian hàng và phòng đấu giá hiển thị cả tên cấp và màu viền.

| Cấp | Phẩm chất | Màu viền |
|---:|---|---|
| 1 | Thường | Trắng |
| 2 | Tốt | Xanh lá |
| 3 | Hiếm | Xanh dương |
| 4 | Sử thi | Tím |
| 5 | Huyền thoại | Cam |
| 6 | Thần thoại | Đỏ |

Độ hiếm cho biết một loại vật phẩm khó tìm đến mức nào. Phẩm chất cho biết mức chỉ số của từng món cùng loại. Khi đổi người giữ, món đồ vẫn giữ nguyên phẩm chất.

<a id="boxes"></a>

### Tiệm đồ cổ và bốn loại hộp chưa giám định

**Chỉ có bốn loại vật phẩm chưa giám định** trong Hapitown, theo thứ tự từ thấp đến cao là **Hộp gỗ → Hộp đồng → Hộp bạc → Hộp vàng**. “Hộp mù” là tên gọi chung của bốn loại này. Khi đào cát hoặc bới rác, cư dân có thể nhặt được hộp. Trong túi Vật dụng, người chơi thấy loại hộp, nơi tìm thấy và nhãn “Chưa giám định”. Món đồ bên trong vẫn là bí mật.

Khi giám định thành công, cửa sổ kết quả hiển thị hình, tên, phẩm, chỉ số, giá, công dụng, lời nguyền nếu có, phí và túi nhận đồ. **Xem vật phẩm** mở đúng món đã nhận theo mã riêng. **Đã rõ** quay về túi tương ứng.

Hộp càng cao cấp thì cơ hội nhận **loại vật phẩm hiếm** hoặc **món có phẩm chất cao** càng lớn. Ví dụ, Kéo cắt duyên là món khó tìm. Với cùng một loại nhẫn may mắn, chiếc có phẩm chất cao có thể cộng nhiều điểm May mắn hơn.

| Loại hộp | Phí giám định | Vật phẩm hiếm | Phẩm chất cao | Có lời nguyền |
|---|---:|---:|---:|---:|
| Hộp gỗ | 2 tem | 5% | 10% | 8% |
| Hộp đồng | 5 tem | 12% | 20% | 6% |
| Hộp bạc | 10 tem | 25% | 40% | 4% |
| Hộp vàng | 20 tem | 45% | 65% | 2% |

**Cách đọc bảng** — Mỗi hộp cho một món. Các cột là những lần xét riêng, có thể cùng đúng trên một món.

- Xét nhóm vật phẩm trước. Trong nhóm hiếm, Kéo cắt duyên chiếm 10%, các món hiếm khác chiếm 90%. Ví dụ, cơ hội mở Hộp bạc ra kéo là 25% × 10% = 2,5%.
- Với món có phẩm chất, nếu đạt nhóm cao thì chia theo Sử thi 75%, Huyền thoại 20%, Thần thoại 5%. Nếu không, chia theo Thường 60%, Tốt 30%, Hiếm 10%. Tên cấp “Hiếm” ở đây chỉ phẩm chất của món.
- Chỉ xét lời nguyền với trang bị. Kéo cắt duyên và các lễ vật không bị nguyền.

1. **Mở hộp tại tiệm đồ cổ** — Chủ tiệm báo phí bằng tem. Sau khi người chơi xác nhận, chủ tiệm mở hộp và công bố tên món đồ, độ hiếm, phẩm chất nếu có, chỉ số cộng hoặc trừ và điều kiện kích hoạt. Món đồ có thể mang lời nguyền. Kéo cắt duyên nhận từ hộp có thể giao dịch ngay.
2. **Đấu giá hộp nguyên trạng** — Người mua thấy loại hộp, nhãn “Chưa giám định” và cảnh báo về khả năng có thuộc tính bất lợi. Người thắng có thể mang hộp tới tiệm đồ cổ để mở.

**Ví dụ** — Bình đào được Hộp bạc và đem đấu giá. An thắng phiên rồi trả phí giám định. Chủ tiệm mở hộp, bên trong là một chiếc nhẫn may mắn phẩm chất cao.

**Đề xuất để giao dịch công bằng** — Hệ thống xác định món đồ và thuộc tính ẩn một lần khi hộp xuất hiện, theo tỉ lệ của loại hộp đó. Chuyển chủ không làm thay đổi kết quả. Sau khi mở hộp, người bán không thể che lại chỉ số bất lợi.

**Kích hoạt lời nguyền** — Giám định chỉ tiết lộ lời nguyền. Khi bấm trang bị, người chơi thấy trước chỉ số bị giảm và xác nhận. Lời nguyền có hiệu lực ngay khi đeo, mặc định trừ 3 điểm ở một chỉ số ghi trên thẻ và hết ngay khi tháo. Mua, nhặt hoặc giữ trong túi đều an toàn.

### Hiệu ứng huy chương theo người giữ

Phân biệt **người được khắc tên** khi trao giải với **người đang giữ** chiếc huy chương trong túi. Chỉ người đang giữ hưởng hiệu ứng. Người được trao hưởng mức cộng cao hơn khi tự giữ huy chương. Hệ thống đối chiếu mã cư dân để việc đổi tên không làm mất quyền lợi.

| Hạng huy chương Lao động | Người được khắc tên đang giữ | Cư dân khác đang giữ |
|---|---:|---:|
| Đồng | +3 SM | +1 SM |
| Bạc | +5 SM | +2 SM |
| Vàng | +10 SM | +4 SM |
| Bạch kim | +20 SM | +8 SM |

| Huy chương Lao động hạng Bạc | SM của Mai, người được trao | SM của An, người mua |
|---|---:|---:|
| Trước khi trao, mỗi người có 50 SM | 50 | 50 |
| Mai nhận và giữ huy chương | 55 (+5) | 50 |
| Mai bán cho An | 50 | 52 (+2) |
| An tặng lại cho Mai | 55 (+5) | 50 |

Phần khắc tên luôn được giữ nguyên. Hai mức thưởng trong bảng trên chỉ áp dụng khi kỷ vật chưa bị phá huỷ. Hồ sơ người chơi hiển thị mức thực nhận. Khi chuyển nhượng, người cũ mất hiệu ứng và người mới nhận đúng mức của mình. Việc giữ danh hiệu hoặc lịch sử thành tích trong hồ sơ không duy trì hiệu ứng của chiếc huy chương đã bán.

Đề xuất tạm dừng hiệu ứng nếu huy chương được gửi vào kho của chợ hoặc phòng đấu giá. Nếu rút tin hoặc phiên kết thúc mà không có người mua, huy chương trở lại túi và hiệu ứng được khôi phục.

### Trang bị trên người

Mở hồ sơ nhân vật để xem các ô trang bị quanh hình nhân vật. Từ túi đồ, chọn món rồi bấm **Mặc** để gắn vào vị trí phù hợp. Khi thay hoặc tháo, món cũ quay về túi. Có thể xem trước ngoại hình và mức thay đổi chỉ số trước khi xác nhận.

| Nhóm | Vị trí và ví dụ |
|---|---|
| Trang phục | Mũ, áo, quần, giày hoặc dép. Đồ theo bộ của tiệm may mặc ở ô phụ, cộng thêm buff và có thể ẩn |
| Đồ mang theo | Ba lô, túi xách |
| Trang sức và phụ kiện | Bông tai, dây chuyền, vòng tay, đồng hồ, nhẫn |
| Thiết bị cá nhân | Máy nghe nhạc, điện thoại |
| Thú cưng | Chọn một con vật đồng hành, ví dụ chó hoặc mèo chạy theo khi đi dạo |
| Phương tiện và dụng cụ hỗ trợ di chuyển | Xe đạp, xe máy, ô tô, xe lăn, nạng, mô tô, xe ba gác, xe kem và các phương tiện khác |

**Tiệm thú cưng và trạm thú y** ở hai bên cổng sân. Mỗi bé có tên, cấp, kinh nghiệm, sức khỏe, tốc độ, sức bền, tập trung và thành tích riêng. Ngay cả khi cùng loại và phẩm chất, từng bé có bộ chỉ số thi đấu riêng, cộng một chỉ số chính theo giống và một chỉ số phụ ngẫu nhiên cho chủ. Thú cưng Huyền thoại có thêm 1 buff đặc biệt, Thần thoại có 2 buff khác nhau. [Danh sách buff và giá trị mặc định](README.md#buff-đặc-biệt-của-thú-cưng). Bé chạy theo đường chủ vừa đi với độ trễ khoảng 150 ms. Lúc dừng bé cách chủ khoảng 42 đơn vị khi đi bộ, 52 khi đi xe. Hồ sơ theo bé khi đổi chủ. Bấm vào bé đi cùng để chăm sóc, cho ăn hoặc chọn đường đua. Trò đua thử với thú cưng của tiệm dùng một chỉ số chính cho mỗi nội dung. Đồ ăn giúp lên cấp và hồi sức khi bé còn trên ngưỡng yếu. Khi yếu, bé vẫn theo chủ, phải đến thú y chữa mới được ăn và thi đấu tiếp. Xem [quy tắc và giá mặc định](README.md#nuôi-thú-cưng).

Với món thuộc nhóm trang bị, chỉ số phụ có hiệu lực trong lúc đeo và còn hạn. Ví dụ, tháo vòng tay cộng KL thì phần cộng thêm biến mất. Trang bị đang mặc, thú cưng và phương tiện được thể hiện trên nhân vật ở sân chính lẫn trong hồ sơ tại bưu điện.

**Mặc định trang bị** — Có 5 ô trang sức, mỗi loại một ô. Tốc độ bằng tốc độ đi bộ gốc nhân với tổng hệ số gồm 100% cơ bản, 1% cho mỗi 10 NN và mức cộng của một phương tiện. Ví dụ, 50 NN và xe đạp cộng 20% cho tốc độ 125%. Với 100 NN và mô tô Thần thoại, tốc độ đạt 170% trước khi tính hiệu ứng thú cưng.

### Xí xọn · Hiệu ứng cho tên, danh hiệu và trò chuyện

> **Đã làm ngày 26/12/2026** — Mục Xí xọn trong tiệm tạp hóa của cô Hai.

Người chơi trang trí riêng cho **Tên**, **Danh hiệu** và **Trò chuyện**. Chữ trò chuyện không có viền và không có màu nền, vì màu nền dành cho tin của nhân vật, loa và khu phố. Hình xem trước nằm bên trái và luôn hiện khi kéo danh sách bên phải, nên có thể thử mọi món trước khi mua.

| Nhóm | Có gì | Giá gốc |
|---|---|---:|
| Kiểu chữ | In đậm, in nghiêng, gạch chân, gạch ngang | 15–20 tem |
| Màu chữ | 7 màu đơn, Vàng kim, Hoàng hôn, Cầu vồng chuyển động | 30–200 tem |
| Viền chữ | Trắng, đỏ, xanh, lục, tím, vàng | 25–40 tem |
| Hiệu ứng | Đổ bóng, phát sáng, nhấp nhô | 30–90 tem |

Mỗi nơi mua riêng. Mua một lần dùng mãi, bật tắt miễn phí. Các kiểu chữ dùng cùng lúc được. Màu, viền và hiệu ứng mỗi nhóm chỉ dùng một món. GM chỉnh giá chung theo phần trăm giá gốc.

### Tiệm xe máy

Chú Tư bán xe đạp, xe kem, xe máy, xe tay ga, ô tô và mô tô, mỗi mẫu có sáu phẩm. Xe chỉ thay đổi dáng nhân vật và tốc độ di chuyển. Mỗi bậc phẩm tăng thêm 3 điểm phần trăm tốc độ. Xe giảm 1 điểm độ bền sau 1.000 đơn vị đường đi và tự tháo khi về 0. Độ bền đi theo xe khi giao dịch. Chủ xe có thể sửa bất cứ lúc nào xe hao độ bền. [Xem giá và thông số từng xe](README.md#tiệm-xe-máy-của-chú-tư).

## Bầu khu phố trưởng mỗi tháng

Mỗi tháng, cư dân chọn **khu phố trưởng cho tháng kế tiếp** từ danh sách **2 đến 5 ứng viên**. Bảng tin là nơi xem hồ sơ, so sánh cam kết, bỏ phiếu và theo dõi kết quả.

### Lịch bầu cử theo giờ Việt Nam

| Thời điểm | Hoạt động |
|---|---|
| Ngày 1 đến hết ngày 25 | Tích lũy điểm công dân trong tháng hiện tại. Cuối ngày 25, hệ thống lưu điểm và tổng số cư dân để chọn ứng viên. |
| Ngày 26 | Công bố danh sách cố định trên bảng tin, gửi thông báo cho từng người chơi và mở bỏ phiếu bắt buộc. |
| Từ ngày 26 đến hết tháng | Bảng xếp hạng công dân tiếp tục cập nhật điểm và thứ hạng. Danh sách ứng viên giữ nguyên. |
| 00:00 ngày cuối tháng | Khóa phiếu mới và việc đổi phiếu. Lưu số phiếu hợp lệ và điểm công dân của từng ứng viên tại thời điểm khóa. |
| 16:00 ngày cuối tháng | Công khai số phiếu từng ứng viên và kết quả phân định nếu hòa phiếu. Chú An công bố người thắng trên loa phường và đăng kết quả lên bảng tin. |
| Ngày 1 tháng sau | Người thắng bắt đầu nhiệm kỳ. Hệ thống áp dụng chính sách đã cam kết và đặt lại điểm công dân cho tháng mới. |

### Chọn ứng viên từ điểm 25 ngày đầu tháng

Hệ thống chọn những cư dân có điểm cao nhất từ ngày 1 đến hết ngày 25. Số suất bằng **10% tổng số cư dân, làm tròn lên, tối thiểu 2 và tối đa 5**. Ví dụ, 24 cư dân có 3 suất và 52 cư dân có 5 suất.

Bảng tin ghi rõ **điểm xét ứng viên đến hết ngày 25** bên cạnh hồ sơ tranh cử. Bảng xếp hạng hiển thị **điểm hiện tại trong tháng**. Ví dụ, khu phố có 3 suất và Mai đứng thứ 3 khi chốt danh sách. Ngày 28, Bình vượt Mai trên bảng xếp hạng. Mai vẫn là ứng viên và các phiếu đã bầu cho Mai vẫn có hiệu lực.

### Bỏ phiếu bắt buộc và đổi lựa chọn

1. Khi mở bầu cử, thông báo hiện đồng loạt trên màn hình người chơi đang online. Thông báo hiển thị danh sách ứng viên, cam kết và nút chọn từng người. Người chơi có thể bỏ phiếu ngay tại đây. **Ứng viên được phép tự bầu cho mình** và có thể đổi phiếu như mọi cư dân khác.
2. Người chưa bỏ phiếu không thể tắt hay bỏ qua thông báo. Chỉ khi hệ thống ghi nhận lựa chọn thành công, thông báo mới đóng. Nếu mất kết nối trước khi gửi thành công, người chơi vẫn cần chọn khi vào lại.
3. Sau khi bỏ phiếu, cư dân có thể đến bảng tin để xem chi tiết và đổi lựa chọn bất cứ lúc nào trước khi khóa. **Mỗi cư dân chỉ có một phiếu có hiệu lực.** Nếu Mai chuyển từ An sang Bình thì phiếu cho An bị hủy và Bình nhận một phiếu. Chọn lại Bình không làm tăng số phiếu.
4. Người đang offline khi mở bầu cử sẽ thấy thông báo ở lần đăng nhập đầu tiên trong thời gian còn nhận phiếu. Sau khi khóa, hệ thống chỉ hiển thị trạng thái hoặc kết quả để tránh chặn người chơi bằng một yêu cầu đã hết hạn.
5. Trước 16:00 ngày cuối tháng, bảng tin chỉ hiển thị tỷ lệ cư dân đã bỏ phiếu. Số phiếu của từng ứng viên được giữ kín đến khi công bố kết quả.

**Không ai bỏ phiếu** — Không có người đắc cử, ủy ban tạm quản khu phố tháng tới. Lương tháng đó vào khoản dự phòng và thành ngân sách đầu tiên của khu phố trưởng kế tiếp.

### Xác định người thắng khi bằng phiếu

Người có nhiều phiếu hợp lệ nhất thắng cử. Nếu nhiều người cùng dẫn đầu, hệ thống so sánh **điểm công dân của những người đó lúc khóa phiếu**. Người có điểm cao hơn thắng. Các thay đổi điểm sau khi khóa vẫn hiện trên bảng xếp hạng tháng nhưng không ảnh hưởng đến kết quả bầu cử.

**Ví dụ** — Mai và Bình cùng nhận 12 phiếu. Lúc 00:00 ngày cuối tháng, Mai có 83 điểm và Bình có 81 điểm. Dù Bình đạt 85 điểm vào buổi trưa, Mai vẫn thắng khi loa phường công bố kết quả lúc 16:00.

**Ví dụ tháng 4** — Điểm từ 1/4 đến hết 25/4 quyết định danh sách công bố ngày 26/4. Phiếu được khóa lúc 00:00 ngày 30/4 nên cư dân được bầu và đổi phiếu đến hết 29/4. Loa phường thông báo kết quả lúc 16:00 ngày 30/4. Chính sách mới có hiệu lực từ 1/5.

### Cam kết tranh cử và quyền của khu phố trưởng

Trước khi mở phiếu, ứng viên công khai các mức giá, thuế và tiền phạt trong chương trình tranh cử. Hệ thống lưu bản cam kết mà cư dân dùng để bỏ phiếu. Khi ứng viên trúng cử, các mức này **giữ nguyên suốt nhiệm kỳ**. Khu phố trưởng có quyền dán thông báo chính thức lên bảng tin. Thông báo không thể thay đổi chính sách đã cam kết.

| Hạng mục | Mức ứng viên cam kết trước khi bỏ phiếu |
|---|---|
| Nhà ở xã hội | Giá đăng ký NOXH cho cư dân đủ điều kiện, giữ đây là loại nhà có giá thấp nhất |
| Chợ | Mức thuế áp dụng cho các gian hàng bán trong chợ |
| Trò chơi lô tô | Mức thuế đối với hoạt động lô tô |
| Nhà riêng | Mức thuế nhà riêng |
| Chung cư | Mức thuế căn hộ chung cư |
| Biệt thự | Mức thuế biệt thự |
| Vi phạm | Mức tiền phạt cho từng hành vi trong nội quy |

### Hồ sơ tranh cử và điểm công dân

**Điểm công dân chỉ tính trong từng tháng và không cộng dồn sang tháng sau.** Cả ba nhóm chỉ số bắt đầu lại từ 0 mỗi đầu tháng. Tổng tài sản, số dư ví và giá trị nhà đất không được tính điểm hoặc dùng để xếp hạng ứng viên.

| Nhóm đánh giá | Chỉ số ghi nhận | Ví dụ trong hồ sơ của Mai |
|---|---|---|
| Điểm công ích | Công việc có ích cho khu phố đã hoàn thành, kể cả khi ở trung tâm bảo trợ | 4 lượt tưới cây, 2 lượt xếp sách |
| Điểm may mắn | Số lần trúng xổ số và tổng số tem trúng trong tháng | 2 kỳ trúng, tổng cộng 520 tem |
| Điểm rèn luyện | Số câu trả lời đúng trên bảng hỏi đáp, số buổi tập thể dục sáng và số lần nhắc bạn bè tập thể dục | 12 câu đúng, 8 buổi tập, 5 lượt nhắc bạn |

Điểm may mắn ghi lại kết quả xổ số đã diễn ra. Chỉ số này không làm thay đổi xác suất trúng kỳ sau.

**Cách ghi nhận đề xuất để chơi thử**

- Mỗi nhiệm vụ công ích hoàn thành được ghi nhận một lần. Mở thêm việc công ích cho cư dân đã có chỗ ở để ai cũng có thể đóng góp.
- Đếm số kỳ trúng và cộng tiền của tất cả vé trúng. Nếu Mai có hai vé trúng cùng kỳ, mỗi vé nhận 200 tem, hồ sơ ghi một lần trúng và 400 tem. Nếu kỳ khác Mai nhận thêm 120 tem, tổng tháng là hai lần trúng và 520 tem.
- Mỗi câu hỏi chỉ tính lần trả lời đúng đầu tiên. Mỗi sáng chỉ tính một buổi tập. Mỗi người bạn chỉ được tính một lượt nhắc từ cùng người gửi trong ngày và có thể tắt lời nhắc.

**Thang điểm tháng** — Tổng ba nhóm tối đa 100 điểm trước khi cộng hoặc trừ đánh giá nhiệm kỳ.

| Nhóm | Cách tính | Trần |
|---|---|---:|
| Công ích | 2 điểm mỗi nhiệm vụ | 40 |
| Rèn luyện | 1 điểm mỗi câu đúng, 2 điểm mỗi buổi tập, 1 điểm mỗi lượt nhắc hợp lệ (tối đa 1 điểm nhắc/ngày) | 50 |
| May mắn | 2 điểm mỗi kỳ trúng và 1 điểm mỗi 100 tem trong tổng tiền trúng tháng, làm tròn xuống | 10 |

Nếu bằng điểm ở suất ứng viên cuối, ưu tiên điểm công ích, rồi điểm rèn luyện. Dùng cùng thứ tự khi các ứng viên cùng dẫn đầu bằng cả phiếu và điểm công dân lúc khóa. Nếu vẫn hòa, hệ thống bốc thăm một lần và lưu kết quả trên bảng tin.

### Đánh giá khu phố trưởng đương nhiệm

Trong nhiệm kỳ, cư dân bấm vào khu phố trưởng ở sân để điền **phiếu khảo sát**: thuế và chính sách, quà tặng và hoạt động, chăm lo và trang trí, mỗi câu 1–5 sao. GM đặt số lượt mỗi nhiệm kỳ, mặc định 3. Khu phố trưởng không được tự đánh giá, nhưng vẫn được tự bầu khi tranh cử.

| Thời điểm ghi nhận đánh giá | Tác động |
|---|---|
| Từ đầu tháng đến hết ngày 25 | Ảnh hưởng thứ hạng và khả năng lọt vào danh sách ứng viên nhiệm kỳ tiếp theo. |
| Từ ngày 26 đến trước lúc khóa phiếu | Vẫn thay đổi điểm công dân và có thể phân định kết quả hòa phiếu nếu khu phố trưởng đang tái tranh cử. Danh sách ứng viên giữ nguyên. |
| Từ lúc khóa phiếu đến hết nhiệm kỳ | Chỉ ảnh hưởng bảng xếp hạng và điểm tổng kết tháng đó. |

**Đã chốt ngày 26/12/2026** — Mỗi cư dân tính một phần bằng nhau, lấy trung bình các lượt của họ. Điểm công dân của người đương nhiệm cộng từ −1 (toàn 1 sao) đến +1 (toàn 5 sao) cho mỗi người đánh giá. Kết quả ẩn đến khi đủ số người tối thiểu. Khảo sát làm lại từ đầu khi sang tháng hoặc đổi khu phố trưởng.

### Đặc quyền trong nhiệm kỳ

Khu phố trưởng được dán thông báo chính thức và **dùng loa phường miễn phí** trong tháng đương nhiệm. Cư dân khác mua lượt phát loa bằng tem. Áp dụng cùng thời gian chờ giữa hai lượt phát cho mọi người để tránh làm phiền cả phố.

**Ý tưởng để team lựa chọn**

| Đặc quyền | Cách dùng trong phố |
|---|---|
| Chùm chìa khóa nhà văn hóa | Mở sân khấu tổ chức đêm nhạc, đố vui hoặc chiếu ảnh kỷ niệm của team. |
| Chủ nhật công ích | Chọn một công trình chung mỗi tuần. Khi cư dân hoàn thành đủ nhiệm vụ, cả phố mở khóa một thay đổi trên bản đồ như góc đá bóng có đèn hoặc hàng cây mới. |
| Đài phát thanh theo yêu cầu | Chọn bài nhạc mở đầu ngày mới từ danh sách cư dân đề cử và gửi lời chúc sinh nhật qua loa. |
| Con dấu khu phố | Mỗi tuần trao một giấy khen có tên người nhận và lời cảm ơn. Giấy khen lưu trong sổ kỷ niệm, không cộng điểm công dân. |
| Xe đạp công vụ | Mượn chiếc xe đạp có giỏ mây và chuông riêng để đi nhanh giữa các địa điểm trong nhiệm kỳ. |
| Gian phòng truyền thống | Cuối nhiệm kỳ, chọn một tấm ảnh tập thể và viết vài dòng lưu niệm vào cuốn kỷ yếu chung của khu phố. |

Đề xuất thu hồi các quyền điều hành và đồ dùng công vụ khi bàn giao. Công trình chung, giấy khen và kỷ yếu vẫn được lưu qua các nhiệm kỳ.

### Công khai và giám sát

Bảng tin lưu kết quả bầu cử, các mức thu có ngày hiệu lực, tổng thu và lương khu phố trưởng cuối tháng. Áp dụng trần thuế và khung tiền phạt để giới hạn quyền của khu phố trưởng. Cư dân có 48 giờ từ lúc nhận biên bản để gửi khiếu nại tại ủy ban. GM xem nhật ký và trả lời trong 72 giờ. Nếu hủy phạt, hệ thống hoàn tem và cập nhật sổ thu.

### Tiền của khu phố đi đâu?

Cuối mỗi tháng, hệ thống chốt tổng số tem khu phố thực thu trong tháng đó. Gọi tổng này là **T**.

| Khoản phân bổ | Cách tính |
|---|---|
| Lương khu phố trưởng đương nhiệm | Cố định theo mức hài lòng: Chưa đạt 50, Đạt 100, Tốt 200, Xuất sắc 300 tem. Tính theo số ngày tại nhiệm, trả từ ngân sách. GM chỉnh được |
| Quỹ xổ số tháng kế tiếp | Phần còn lại sau lương |
| Phần ngân sách tháng trước phân bổ cho mỗi kỳ quay | Quỹ xổ số ÷ số ngày của tháng kế tiếp |

**Cách bản chơi thử đang tính** — T là ngân sách còn lại cuối tháng, sau các khoản khu phố trưởng đã chi. Các nguồn thu gồm thuế, tiền phạt, phí dịch vụ, phí đăng đấu giá, chênh lệch thu mua nhà và khoản cư dân góp vào ngân sách.

Trong tháng, khu phố trưởng được dùng ngân sách để treo giải cho trò chơi, tặng quà cho mọi người hoặc mua ngoại thất. Mỗi khoản chi được ghi vào sổ ngân sách công khai.

**Đã chốt ngày 26/12/2026** — Lương không còn tính theo phần trăm ngân sách. Ngân sách thiếu thì trả phần còn lại. GM chỉ định hoặc miễn nhiệm khu phố trưởng được bất cứ lúc nào.

Mỗi ngày có một kỳ quay nên tháng 2 có 28 hoặc 29 phần, tháng 4 có 30 phần và tháng 5 có 31 phần. Tiền bán vé được tính trực tiếp vào giải trong ngày, tách khỏi tổng thu dùng để tính lương để tránh tính hai lần. Bản thảo tạm hiểu **lô tô** là trò chơi chịu thuế riêng, khác với xổ số ba chữ số.

## Thùng công ích tại nhà văn hóa

Mọi cư dân, kể cả khu phố trưởng (KPT), có thể quyên góp tem từ ví cá nhân. Mỗi lần góp, người chơi chọn số tiền và một trong hai mục đích.

| Ngăn thùng | Mục đích | Cách phân bổ đề xuất |
|---|---|---|
| Góp vui xổ số | Tăng giải thưởng chung | Chuyển vào quỹ xổ số cho kỳ quay gần nhất chưa chốt. Khoản góp từ 17 giờ được tính cho kỳ hôm sau. |
| Lá lành đùm lá rách | Hỗ trợ cư dân đang sống trong nhà ở xã hội | Cuối tháng chia đều cho cư dân đủ điều kiện tại thời điểm phát. Nếu chưa có người nhận, giữ quỹ cho đợt sau. |

Đề xuất chuyển **100% tiền quyên góp** vào ngăn đã chọn, hạch toán riêng với tổng thu T. Như vậy, tiền thiện nguyện không làm tăng lương khu phố trưởng. Bảng tin công khai số dư đầu kỳ, số nhận, số đã chi và số dư cuối kỳ của từng ngăn. Người góp nhận biên nhận ghi số tem, mục đích và thời gian.

## Sổ kỷ lục và tủ huy chương

Tại nhà văn hóa, cư dân có thể mở **sổ kỷ lục khu phố** để xem ai đang giữ kỷ lục, thành tích cụ thể và nhiệm kỳ đạt được. Mỗi người cũng có **tủ huy chương cá nhân** trên hồ sơ. Tủ trên hồ sơ lưu các thành tích đã đạt, còn túi Huy chương chứa những kỷ vật hiện đang sở hữu. Khi kỷ lục đổi chủ hoặc kỷ vật được chuyển nhượng, lịch sử thành tích vẫn được giữ nguyên.

### Ba kỷ lục dành cho khu phố trưởng

| Kỷ lục | Cách xét đề xuất |
|---|---|
| Chuỗi trúng cử dài nhất | Đếm số kỳ bầu cử liên tiếp một người thắng. Nếu đứt chuỗi, lần thắng kế tiếp bắt đầu từ 1. Lưu chuỗi dài nhất kể cả khi vượt 5 kỳ. |
| KPT được yêu thích nhất | So sánh tỷ lệ thích cuối nhiệm kỳ. Lấy số lượt thích còn hiệu lực chia cho tổng lượt thích và không thích. Đề xuất chỉ xét nhiệm kỳ có ít nhất một nửa số cư dân có quyền đánh giá đã phản hồi. Hiển thị cả số lượt và tỷ lệ. |
| KPT tận tâm nhất | So sánh tổng tem cá nhân mà từng KPT đã góp vào cả hai ngăn trong một nhiệm kỳ. Chỉ tính giao dịch thành công khi đang đương nhiệm. Mỗi nhiệm kỳ tính riêng, kể cả khi tái đắc cử. |

Đề xuất ghi nhận đồng kỷ lục nếu bằng thành tích. Chốt chuỗi thắng khi công bố kết quả bầu cử, chốt mức yêu thích và đóng góp khi kết thúc nhiệm kỳ.

### Bốn hạng huy chương cho mọi người chơi

Mỗi dòng là một huy chương có bốn hạng **Đồng → Bạc → Vàng → Bạch kim**. Các con số dưới đây là mốc tối thiểu đề xuất để chơi thử. Các mốc trúng cử lần lượt là 2, 3, 4 và 5 kỳ liên tiếp.

| Huy chương | Cách tính | Đồng | Bạc | Vàng | Bạch kim |
|---|---|---:|---:|---:|---:|
| Cử tri tín nhiệm | Số kỳ trúng cử liên tiếp | 2 | 3 | 4 | 5 |
| KPT được yêu thích | Mức hài lòng cuối nhiệm kỳ, ít nhất nửa số cư dân góp ý | 60% | 75% | 85% | 95% |
| KPT tận tâm | Tem cá nhân quyên góp trong một nhiệm kỳ | 25 | 50 | 100 | 200 |
| Tấm lòng vàng | Tem quyên góp tích lũy của cư dân | 25 | 100 | 250 | 500 |
| Vì khu phố xanh | Nhiệm vụ công ích hoàn thành | 5 | 15 | 30 | 60 |
| Dậy sớm cùng nhau | Số buổi tập thể dục sáng | 5 | 15 | 30 | 60 |
| Nhà thông thái | Số câu hỏi khác nhau trả lời đúng | 10 | 30 | 60 | 100 |
| Vợ chồng son | Số ngày hai người cùng tham gia hoạt động tại sân trong 30 ngày đầu của một cuộc hôn nhân | 1 | 5 | 10 | 20 |
| Đầu bạc răng long | Số tháng liên tục của cuộc hôn nhân dài nhất | 1 | 3 | 6 | 12 |
| Tình cũ không rủ cũng tới | Số lần tái hôn với người từng kết hôn với mình | 1 | 2 | 3 | 4 |
| Thay người yêu như thay áo | Số bạn đời khác nhau từng đăng ký kết hôn | 2 | 3 | 4 | 5 |

Các huy chương dành cho cư dân tính tích lũy qua các tháng. Hệ thống lưu hạng cao nhất, ngày đạt từng mốc và tiến độ tới hạng tiếp theo. Một số huy chương có thể tăng hoặc giảm chỉ số cá nhân của người giữ. Huy chương không trực tiếp cộng điểm công dân hay tăng số phiếu bầu. Người đạt mốc vẫn nhận huy chương dù chưa phá kỷ lục khu phố.

**Ví dụ** — Trong nhiệm kỳ tháng 4, Mai góp 40 tem cho xổ số và 60 tem cho nhà ở xã hội. Mai đạt 100 tem, nhận huy chương KPT tận tâm hạng Vàng. Nếu tái đắc cử, Mai bắt đầu tháng 5 với 0 tem đóng góp cho nhiệm kỳ mới và vẫn giữ huy chương Vàng trong tủ cá nhân.

### Bộ sưu tập “Chuyện xóm mình” · 25 huy chương đề xuất

#### 📢 Bảng vàng cuối tháng

Chú An đọc tên người đứng đầu từng hạng mục trên loa phường vào cuối tháng. Danh hiệu ghi rõ tháng đạt được. Huy chương cùng tên nâng hạng theo **số tháng từng đứng đầu**, không cần liên tiếp. Đề xuất đồng hạng nếu bằng thành tích và bỏ trống hạng mục nếu cả phố đều đạt 0.

| Danh hiệu | Ai đứng đầu tháng? | Đồng | Bạc | Vàng | Bạch kim |
|---|---|---:|---:|---:|---:|
| Ông Tám / Bà Tám | Cư dân mua nhiều lượt phát loa phường nhất bằng tem. Loại KPT đương nhiệm khỏi bảng này. | 1 | 2 | 3 | 5 |
| Cây văn nghệ tổ dân phố | Người có nhiều bài hát khác nhau được cư dân khác bình chọn phát nhất | 1 | 2 | 3 | 5 |
| Giáo sư đầu ngõ | Người có câu đố thu hút nhiều cư dân khác nhau tham gia giải nhất | 1 | 2 | 3 | 5 |
| Chân sút sân đất | Người ghi nhiều bàn nhất trong các trận bóng của khu phố | 1 | 2 | 3 | 5 |
| Mát tay mở hàng | Người bán cho nhiều khách khác nhau nhất ở chợ | 1 | 2 | 3 | 5 |
| Nhặt được của rơi | Cư dân nhặt được nhiều vật phẩm nhất trong tháng | 1 | 2 | 3 | 5 |
| Con nhà người ta | Người đứng đầu bảng điểm công dân khi kết thúc tháng | 1 | 2 | 3 | 5 |

**Cách tính đề xuất cho Nhặt được của rơi** — Tính đồ nhặt trên sân, kể cả Mưa vật phẩm, và đồ người khác ném vào thùng rác hoặc hố cát rồi được tìm lại. Mỗi mã vật phẩm chỉ tính một lần cho mỗi cư dân trong tháng. Bỏ qua đồ tự vứt rồi nhặt lại và phần thưởng mới sinh từ bảng đào cát, bới rác.

**Ví dụ** — Tháng 6, Linh mua 8 lượt loa trong 2 lần thanh toán, Nam mua 7 lượt và KPT phát miễn phí 30 lần. Linh nhận danh hiệu Bà Tám tháng 6. Nếu từng đứng đầu tháng 2, Linh được nâng lên hạng Bạc. Số lượt đã mua được tính ngay cả khi chưa phát, không cần liên tục gọi loa để giữ hạng.

#### 🏡 Hàng xóm láng giềng

Các nhóm bên dưới tính tích lũy qua nhiều tháng. Với tiêu chí đếm người, mỗi cư dân chỉ được tính một lần cho cùng một huy chương.

| Huy chương | Thành tích | Đồng | Bạc | Vàng | Bạch kim |
|---|---|---:|---:|---:|---:|
| Có gì ngon chia nhau | Số hàng xóm khác nhau được bạn tặng quà | 1 | 3 | 5 | 10 |
| Cổng nhà luôn mở | Số khách khác nhau từng ghé thăm nhà bạn | 1 | 3 | 5 | 10 |
| Ma cũ đón ma mới | Số người mới được bạn đón và cùng chơi một hoạt động đầu tiên | 1 | 2 | 4 | 8 |
| Chuông báo thức chạy bằng cơm | Số bạn khác nhau đã tập thể dục sau khi nhận lời nhắc của bạn trong cùng buổi sáng | 1 | 3 | 5 | 10 |
| Bưu tá xe đạp | Số ngày gửi ít nhất một lá thư được người nhận hồi âm | 1 | 5 | 15 | 30 |
| Một cây làm chẳng nên non | Số công trình chung đã khánh thành mà bạn có góp sức | 1 | 2 | 4 | 8 |

#### 🛵 Chợ cóc, nhà trọ và những phiên đấu giá

| Huy chương | Thành tích | Đồng | Bạc | Vàng | Bạch kim |
|---|---|---:|---:|---:|---:|
| Hết sạch từ sáng | Số ngày bán được hàng trước 9 giờ sáng | 1 | 5 | 15 | 30 |
| Khách quen cô tạp hóa | Số ngày ghé mua hàng ở tiệm tạp hóa | 3 | 10 | 30 | 60 |
| Chốt đơn phút 89 | Số phiên thắng bằng lượt trả giá trong 60 giây cuối của phiên dài ít nhất 15 phút | 1 | 3 | 5 | 10 |
| Chủ trọ mát tay | Số người thuê khác nhau đã gia hạn phòng tại nhà bạn | 1 | 3 | 5 | 10 |
| Treo biển hết phòng | Số tuần quản lý khách sạn có lúc toàn bộ số phòng do Game Master thiết lập cùng được thuê | 1 | 2 | 4 | 8 |
| Sổ đỏ trao tay | Số căn nhà riêng khác nhau từng đứng tên, mỗi địa chỉ chỉ tính một lần | 1 | 2 | 3 | 4 |

#### 📼 Tan học ra sân

| Huy chương | Thành tích | Đồng | Bạc | Vàng | Bạch kim |
|---|---|---:|---:|---:|---:|
| Đôi dép làm khung thành | Số trận bóng bạn cùng chơi với ít nhất một cư dân khác | 1 | 5 | 15 | 30 |
| Vua phá lưới | Số trận ghi được ít nhất 3 bàn | 1 | 3 | 7 | 15 |
| Cuốn băng tua đi tua lại | Số bài hát khác nhau do bạn đề cử được người khác yêu cầu phát lại | 1 | 3 | 7 | 15 |
| Đố vui có thưởng | Số câu đố bạn đăng có ít nhất 3 người khác trả lời đúng | 1 | 5 | 15 | 30 |
| Sổ liên lạc toàn điểm 10 | Số ngày giải đúng ít nhất 3 câu hỏi khác nhau ngay lần trả lời đầu | 1 | 3 | 10 | 20 |
| Đúng 5 giờ chiều | Số kỳ xổ số có ít nhất một vé trúng, mỗi kỳ chỉ tính một lần | 1 | 2 | 3 | 5 |

Một số huy chương cần thêm tính năng như ghé nhà, gửi thư, đá bóng nhiều người hoặc bình chọn nhạc. Có thể mở từng nhóm theo tiến độ phát triển. Đề xuất cho người chơi chọn danh hiệu muốn đeo, nhất là những biệt danh trêu vui.

#### 🟥 Gây sự và trại cải tạo

Chọn một cư dân đang ở sân khu phố, đến gần rồi bấm **Tấn công**. Mỗi lần gây sự cộng một thẻ vàng trên đầu người tấn công. Cả sân thấy hiệu ứng va chạm và thông báo của Chú An. Người bị đánh giữ nguyên tem, đồ và chỉ số.

Thẻ thứ ba đổi thành thẻ đỏ. Người gây sự vào trại quét sân tự động. Đồng hồ tiếp tục chạy khi thoát game. Trong trại vẫn bỏ phiếu được khi mở bầu cử. Hết giờ, hệ thống xoá thẻ và giữ lại số lần vào trại. Thời gian mặc định là 5 phút. Ứng viên TKP chọn từ 1 đến 60 phút trong cam kết. Chính sách mới chỉ áp dụng cho lượt vào trại bắt đầu từ nhiệm kỳ mới.

| Danh hiệu và huy chương | Thành tích tích luỹ | Đồng | Bạc | Vàng | Kim cương |
|---|---|---:|---:|---:|---:|
| Tiền án tiền sự | Số lần vào trại cải tạo | 1 | 3 | 5 | 10 |

## 20 huy chương ẩn · Chuyện chỉ trong xóm mới biết

Tủ huy chương có 37 huy chương thường và **20 huy chương ẩn**. Trước khi mở khóa, mỗi ô bí mật chỉ hiện ổ khóa, tên “???” và một câu gợi ý. Khi đạt điều kiện, người chơi nghe tiếng chuông xe đạp, thấy tên huy chương và có thể chọn đeo danh hiệu trên nhân vật.

Đề xuất lần khám phá đầu tiên mở hạng Đồng. Với các huy chương có thể lặp lại, đạt ở 2, 3 và 5 dịp khác nhau sẽ lần lượt mở Bạc, Vàng và Bạch kim. Mỗi sự kiện chỉ được ghi nhận một lần. Riêng **Ba đời làm KPT** tính theo chuỗi tháng đương nhiệm liên tiếp, với các mốc 3, 4, 5 và 6 tháng. Danh hiệu này có thể mở cùng huy chương Cử tri tín nhiệm hạng Bạc khi người thắng ba kỳ liên tiếp bắt đầu tháng thứ ba tại vị.

<details>
<summary>🔒 Mở danh sách điều kiện dành cho nhóm thiết kế · Có tiết lộ bí mật</summary>

| STT | Huy chương ẩn | Điều kiện mở khóa lần đầu |
|---:|---|---|
| 01 | Hôm nay trời đẹp | Tặng quà cho tất cả cư dân khác đang online khi bắt đầu lượt tặng, tối thiểu 3 người, trong 10 phút. |
| 02 | Hữu duyên thiên lý | Hai người gửi quà cho nhau trong cùng một phút. |
| 03 | Ba đời làm KPT | Trở thành khu phố trưởng **3 tháng liên tiếp**, kể cả chuỗi từ tháng 12 sang tháng 1. |
| 04 | Số trời đã định | Có vé trúng khi kết quả xổ số là 777. |
| 05 | Người vô hình | Đăng nhập 30 ngày liên tiếp mà không phát loa phường trong thời gian đó. Mỗi chu kỳ 30 ngày tính một lần. |
| 06 | Hai đứa một ngày sinh | Hai cư dân cùng ngày và tháng sinh, cùng bật chia sẻ sinh nhật và gửi thiệp cho nhau đúng ngày sinh nhật. |
| 07 | Cả xóm chung một thiệp | Cùng ít nhất 4 cư dân khác ký vào một thiệp sinh nhật tập thể. Tất cả người ký đều được ghi nhận. |
| 08 | Bài hát thay lời chúc | Đề tặng một bài hát và cùng người có sinh nhật nghe hết bài trong phòng nhạc. |
| 09 | Chuyến xe đạp cuối ngày | Gửi một lá thư trước nửa đêm và nhận hồi âm sau nửa đêm trong vòng 10 phút. |
| 10 | Đôi dép thần kỳ | Bóng chạm cột rồi vào lưới trong một trận ở sân bóng. |
| 11 | Cứu tinh phút chót | Ghi bàn gỡ hòa trong 10 giây cuối trận. |
| 12 | Đổi vai cho nhau | Giải đúng câu đố của một người đã giải đúng câu đố của mình trong cùng ngày. |
| 13 | Câu đố qua đêm | Là người đầu tiên giải đúng một câu đố đã được đăng ít nhất 24 giờ. |
| 14 | Chim sâu dậy sớm | Cùng ít nhất 3 cư dân hoàn thành buổi tập thể dục trước 6 giờ sáng. |
| 15 | Tình làng nghĩa xóm | Từng nhận hỗ trợ nhà ở xã hội rồi tự nguyện góp lại vào ngăn Lá lành đùm lá rách. Mỗi đợt nhận hỗ trợ chỉ tính một lần. |
| 16 | Viên gạch cuối cùng | Hoàn thành nhiệm vụ cuối cùng giúp một công trình chung đủ điều kiện khánh thành. |
| 17 | Từ khách thành chủ | Thắng quyền kinh doanh đúng khách sạn mình từng thuê phòng. |
| 18 | Chợ phiên đổi chác | Trong một phiên chợ, hai cư dân mua của nhau hai món khác loại. Mỗi cặp chỉ tính một lần mỗi phiên. |
| 19 | Bên A, bên B | Hai bài hát do bạn và một người bạn đề cử được phát liền nhau ở phòng nhạc, rồi cả hai cùng nghe lại theo thứ tự ngược. |
| 20 | Giao thừa đầu ngõ | Cùng ít nhất 2 người khác có mặt ở sân khu phố lúc chuyển năm theo giờ Việt Nam. |

</details>

## Sinh nhật trong xóm 🎂

**Thiệp cả xóm cùng ký** là món quà chung. Mỗi thành viên có thể để lại một lời chúc, một kỷ niệm hoặc hình dán. Người nhận mở thiệp bất cứ lúc nào, kể cả khi không online vào ngày sinh nhật.

### Một ngày sinh nhật diễn ra thế nào?

1. **Trước ngày sinh nhật** — Ngày, tháng, năm sinh khai lúc tạo nhân vật. Năm sinh không hiện cho hàng xóm. Mặc định giữ riêng tư. Chỉ khi chủ nhân đồng ý chia sẻ, ngày sinh nhật mới hiện trên lịch khu phố và hệ thống mới mời mọi người ký thiệp.
2. **Buổi sáng** — Bảng tin treo thiệp với tên nhân vật. Nếu chủ nhân đồng ý phát loa, chú An đọc lời chúc miễn phí. Người chơi có thể chọn chia sẻ trên bảng tin mà vẫn tắt loa.
3. **Trong ngày** — Bạn bè ký thiệp, tặng quà hoặc đề tặng bài hát. Cả nhóm có thể hẹn nhau ở sân khu phố để thổi nến.
4. **Sau buổi tiệc** — Bác Bưu chuyển thiệp vào sổ kỷ niệm cá nhân. Chủ nhân có thể đọc lại lời chúc theo từng năm. Việc nhận thiệp không phụ thuộc vào điểm danh.

> A lô, a lô! Hôm nay là sinh nhật Mai. Bà Mơ đã kê bàn dưới gốc phượng giữa sân khu phố. Ai đi ngang nhớ ghé ký thiệp nhé. Mai ơi, cả xóm chúc bạn tuổi mới thật nhiều niềm vui!

### Tiệc dưới gốc phượng

> **Đã có trong bản chơi thử** — Mở tiệc miễn phí, loa mời cả xóm, kéo ghế ngồi quanh bàn, đếm ngược 5 giây, thổi nến, pháo giấy, ảnh nhóm trong Album khu phố. Khách còn ở lại lúc nến tắt nhận một phần Bánh kem. Mỗi người thổi nến một lần mỗi năm.
>
> **Chưa làm** — Hẹn giờ nhận thiệp và thổi nến, thiệp tự gửi vào sổ kỷ niệm, hiệu ứng riêng quanh nhân vật cả ngày, tặng quà chung.

Chủ nhân được tổ chức tiệc miễn phí tại sân khu phố. Dây cờ và bóng bay giăng trước nhà văn hóa. Trên bàn nhựa có bánh kem, đĩa bánh kẹo và chai xá xị. Mọi người kéo ghế ngồi quanh bàn, cùng đếm ngược rồi chủ nhân bấm **Thổi nến**. Pháo giấy tung lên, hệ thống chụp ảnh các nhân vật dự tiệc và lưu vào album khu phố kèm ngày tháng.

Quà sinh nhật mỗi năm gồm 50 tem, bánh kem kỷ niệm, một lượt phát loa miễn phí và mũ sinh nhật dùng trong 24 giờ. Nhân vật có hiệu ứng bóng bay và pháo giấy nếu bật chia sẻ sinh nhật. Người giữ ngày sinh riêng tư vẫn nhận quà.

**Lịch mặc định** — Sinh nhật ngày 29/2 được tổ chức ngày 28/2 vào năm thường. Chủ nhân có thể chọn giờ nhận thiệp và hẹn thổi nến. Nếu không chọn, dùng 9 giờ và 16 giờ theo giờ Việt Nam.

## Quầy vé số · Mỗi ngày một kỳ quay lúc 17 giờ

Mỗi vé có **3 ô**, mỗi ô nhận một chữ số **từ 1 đến 9**. Cả vé và kết quả quay đều loại trừ chữ số 0. Chữ số được phép lặp lại trên vé và trong kết quả quay, ví dụ 119 hoặc 777. Có 9 × 9 × 9 = **729 bộ số**.

- **Tự chọn** — Người chơi chọn lần lượt `4` · `9` · `8` để tạo vé **498**.
- **Ngẫu nhiên** — Bấm một lần để hệ thống điền ngẫu nhiên cả 3 ô. Người chơi có thể bấm lại hoặc sửa từng ô trước khi xác nhận mua.

Mỗi người có thể mua bao nhiêu vé tùy thích trong phạm vi số dư tem, kể cả nhiều vé cùng số. Mỗi vé thuộc một kỳ quay cụ thể.

Lúc **17:00 giờ Việt Nam**, hệ thống chốt vé và quay ngẫu nhiên 3 chữ số từ 1 đến 9 cho cả khu phố. Vé trúng khi cả 3 chữ số khớp **đúng thứ tự**. Nếu kết quả là 498 thì vé 489 không trúng. Hệ thống chia đều giải theo số vé trúng. Ai giữ nhiều vé trúng nhận nhiều phần tương ứng.

**Tổng giải trong ngày = toàn bộ số tem người chơi mua vé cho kỳ quay trong ngày + số tem trích từ quỹ xổ số cho kỳ đó.**

Phần trích quỹ gồm khoản phân bổ hằng ngày từ 80% tổng thu tháng trước. Để giữ cơ chế quyên góp và cộng dồn, đề xuất đưa các khoản này vào quỹ trước khi trích cho kỳ tương ứng. Mỗi khoản chỉ được tính một lần.

**Tiền thưởng mỗi vé trúng** = tổng giải trong ngày ÷ tổng số vé trúng, khi có ít nhất một vé trúng.

Nếu không có vé trúng, toàn bộ giải được chuyển vào quỹ xổ số để trích cho kỳ tiếp theo, kể cả khi sang tháng mới. Sau mỗi kỳ quay, chú An đọc kết quả qua loa phường và lưu trên bảng tin.

### Ví dụ từ ngân sách tháng 3 đến kỳ quay ngày 1/4

Tháng 3 khu phố thu được **15.000 tem**. Cuối tháng, khu phố trưởng nhận 3.000 tem. Quỹ tháng 4 nhận 12.000 tem, chia đều cho 30 ngày, mỗi ngày 400 tem.

Ngày 1/4, người chơi mua tổng cộng 200 tem tiền vé. Quỹ trích 400 tem cho kỳ này. Tổng giải là **200 + 400 = 600 tem**. Lúc 17 giờ, hệ thống quay ra số **498**. Mai có hai vé 498 và Bình có một vé 498. Ba vé trúng cùng chia giải, mỗi vé nhận 200 tem. Mai nhận 400 tem, Bình nhận 200 tem.

<a id="gm"></a>

## Trang cấu hình Game Master (GM)

**Mở trang GM** — Trong **Sổ phố → Điều hành khu phố**, nhập mã GM. Khi chơi qua máy chủ, mã mặc định là `GM9999`. Hãy đặt mã riêng trước khi mời người khác vào, vì ai có mã cũng có toàn quyền GM. Chơi cá nhân không cần mã.

Đây là thiết kế cho trang quản trị. Các giá trị dưới đây là **mặc định cho đợt chơi thử**. GM có thể chỉnh từng mục, xem trước ảnh hưởng và khôi phục mặc định. Các bảng chi tiết trong từng phần là dữ liệu ban đầu cho cùng trang cấu hình.

### Thời gian và lượt mỗi ngày

| Mục trên trang GM | Có thể chỉnh | Mặc định |
|---|---|---|
| Số phút thật cho 1 ngày trong phố | 1–1440 | 1440 (như thật) |
| Độ tối ban đêm | 0–80% | 55% |
| Lượt có quà · hoa phượng / thùng rác / hố cát | 0–50 / 0–500 / 0–500 | 3 / 5 / 5 |
| Lượt thả tem ở giếng, lượt công ích | 0–500 | 10 / 10 |
| Số khách cưới tối thiểu | 1–1000 | 10 |

### Phần thưởng, vật phẩm và giám định

| Mục trên trang GM | Có thể chỉnh | Mặc định |
|---|---|---|
| [Đào cát, bới rác và mini game](#loot) | Tỉ lệ từng món theo nguồn, hệ số MM và mức trần | Theo bảng ở sân. Đào 4 giây, bới 3,5 giây |
| [Tiệm đồ cổ](#boxes) | Phí mỗi hộp, tỉ lệ đồ hiếm, phẩm chất, trọng số từng món và từng cấp | Gỗ 2, đồng 5, bạc 10, vàng 20 tem |
| Lời nguyền | Tỉ lệ theo loại hộp, chỉ số, mức trừ, lúc kích hoạt và kết thúc | 8%, 6%, 4%, 2% theo thứ tự trên. Trừ 3 khi đeo, hết khi tháo |
| Đồ trên sân | Thời gian tồn tại, màu phát sáng và ngưỡng xác nhận trước khi vứt | Theo màu phẩm chất, xác nhận từ Sử thi trở lên. Đồ thường tồn tại 1 phút, kỷ vật không hết hạn |
| Tìm lại đồ đã ném | Xác suất theo từng loại địa điểm nếu có đồ | 10% khi đào cát, 10% khi bới rác |
| Mưa vật phẩm | Giờ bắt đầu, danh sách món, số đợt, số món mỗi đợt, khoảng cách giữa các đợt | GM chủ động mở và chọn số đợt mỗi lần, mặc định 3 đợt cách nhau 30 giây, mỗi đợt 10 món |
| Kích cỡ trên sân | Nhân vật, NPC, thú cưng và vật phẩm rơi, mỗi loại một mức | Thú cưng và vật phẩm rơi x1,5, còn lại x1 |
| Hiệu ứng vật phẩm | Chỉ số, thời hạn, điều kiện, giới hạn cộng dồn, thưởng theo người giữ huy chương | Dùng các bảng hiệu ứng từng món. Mỗi loại huy chương chỉ lấy một hiệu ứng mạnh nhất |
| Huy chương và danh hiệu | Bật từng nhóm, đặt các mốc Đồng, Bạc, Vàng, Bạch kim và điều kiện mở khóa | Theo sổ huy chương trong tài liệu |

Trang GM hiển thị hai cột **tỉ lệ gốc** và **tỉ lệ sau MM** với thanh thử từ 0 đến mức tối đa. Mỗi nguồn chỉ được lưu khi các kết quả loại trừ nhau cộng đúng 100%, từng giá trị nằm trong 0–100% và ô bị trừ vẫn đủ ở mức MM cao nhất. Các lần xét độc lập như phẩm chất và lời nguyền được kiểm tra riêng. Nếu chỉnh phí trong lúc có người đang xem, hiển thị lại phí trước khi họ đồng ý. Hộp đã sinh giữ kết quả cũ.

### Nhân vật và sinh hoạt

| Mục | Giá trị mặc định GM có thể chỉnh |
|---|---|
| Tạo nhân vật | 30 tem một lần. Chia ngẫu nhiên 190 điểm cho 5 chỉ số, mỗi chỉ số từ 10 đến 60 |
| Tăng chỉ số | Cộng tối đa 40 mỗi chỉ số từ mọi nguồn, giá trị thực tế từ 0 đến 100. Mini game cộng 1/lần, tối đa 2/ngày, hiệu lực 7 ngày |
| Trang bị và di chuyển | 5 ô trang sức. Mỗi 10 NN cộng 1%. Xe đạp cộng 20%, xe máy 35%, ô tô 40%, mô tô 45% ở phẩm Thường |
| Tiệm xe máy | Tỷ lệ phí sửa từ 0 đến 100 độ bền | 20% giá niêm yết của xe theo phẩm |
| Túi con | Bất động sản 12 ô, Thời trang 40, Vật dụng 48, Huy chương 80, Thú cưng 48, Phương tiện 12. Không cho giảm xuống dưới số ô đang dùng |
| Thu nhập | Điểm danh 5 tem/ngày. Công ích nhẹ 3 tem/30 giây. Online 1 tem/10 phút, trần 6 tem/ngày kể cả thưởng thêm |
| Câu đố | Thưởng 2 tem cộng 1 tem mỗi 25 TT. Một gợi ý sau 30 giây. Bật thảo luận nhóm |
| Loa phường | 2 tem/lượt, khu phố trưởng miễn phí. Mỗi người chờ 5 phút giữa hai lần phát |
| Hộ tịch | Đổi tên 10 tem, giới tính 20 tem/lần. Kết hôn 30 tem, ly hôn 20 tem, thu từ người đứng đơn |
| Lễ vật tại quầy hệ thống | Chỉ se duyên 100 tem, trầu cau 5, cặp bánh 6, trà 4, đôi nến 5. Khóa bán Kéo cắt duyên tại quầy, cho phép cư dân giao dịch |
| Tên NPC | Đặt tên riêng cho 16 NPC, tối đa 14 ký tự. Để trống để dùng tên gốc |
| Xí xọn | 100% giá gốc, chỉnh từ 1% đến 1.000% |
| Tiệc sinh nhật | Chờ thổi nến tối đa 30 phút, chỉnh từ 5 đến 240 phút |
| Đổi ngày sinh | 1 lần mỗi năm, chỉnh từ 0 (khóa) đến 100. Lần khai đầu không tính |
| Sinh nhật | Bật hẹn giờ cá nhân, nhận thiệp 09:00, thổi nến 16:00, ngày thay thế 28/2 vào năm thường |

### Nhà ở và kinh doanh

| Mục | Giá trị mặc định GM có thể chỉnh |
|---|---|
| Thu mua nhà | Bà Mơ trả 70% giá cơ sở, chỉnh từ 1% đến 80%. Phần còn lại vào ngân sách |
| Đấu giá | Bước giá tối thiểu 1 tem. Phí đăng 1 tem mỗi 15 phút, tối đa 24 giờ |
| Nhà mới | Căn hộ 50 căn, 300 tem/căn. Nhà riêng 10 căn, 1.500 tem/căn. Biệt thự 7 căn, 7.500 tem/căn. Khách sạn 2. GM tăng hoặc giảm từng loại |
| TTBT và NOXH | Chỉnh quyền tham gia theo từng hoạt động trong bảng cư trú. NOXH xét số dư dưới 20 tem khi đăng ký, tắt xét lại. Giữ quyền tìm, mua và đấu giá nhà ở |
| Phòng cho thuê | Nhà riêng 2 phòng, biệt thự 4 phòng, khách sạn 10 phòng, chỉnh theo từng loại. Chủ cho thuê quyết định giá. Giá gợi ý lần lượt 5 và 8 tem/ngày |
| Khách sạn | Chỉ nhận ngày thuê trọn 24 giờ, không vượt kỳ quản lý 7 ngày. Mở lại sau 1 giờ nếu phiên đấu giá không có người tham gia |

### Bầu cử, ngân sách và xổ số

**Ranh giới quyền hạn** — GM đặt khung trước kỳ tranh cử. Ứng viên chọn mức trong khung. Chính sách của người thắng giữ nguyên suốt nhiệm kỳ. Cột mặc định dùng cho tháng đầu và điền sẵn vào bản cam kết để cư dân có thể sửa trước hạn.

| Chính sách | Mặc định | Khung GM đặt cho ứng viên |
|---|---:|---:|
| Phí đăng ký NOXH | 5 tem | 1–10 tem |
| Thuế chợ trên doanh thu bán hàng | 3% | 0–8% |
| Thuế lô tô trên tiền bán vé lô tô | 5% | 0–10% |
| Thuế căn hộ mỗi tháng | 2 tem | 0–5 tem |
| Thuế nhà riêng mỗi tháng | 10 tem | 0–25 tem |
| Thuế biệt thự mỗi tháng | 50 tem | 0–100 tem |
| Phạt theo từng hành vi | 5 tem | 1–30 tem |

| Mục GM | Mặc định và cách xử lý |
|---|---|
| Điểm công dân | Chỉnh điểm mỗi hoạt động và trần nhóm theo bảng điểm tháng (40 công ích, 50 rèn luyện, 10 may mắn). Đánh giá nhiệm kỳ cộng hoặc trừ 1 riêng. Khi hòa ưu tiên công ích, rèn luyện rồi bốc thăm |
| Danh sách bầu cử | Tính cư dân có chỗ ở hợp lệ gồm NOXH, loại TTBT khỏi tổng và yêu cầu bỏ phiếu. Chốt theo tình trạng cuối ngày 25. Cư dân có thể lưu cam kết đến hết ngày 25. Nếu chưa chỉnh, dùng bản mặc định |
| Thiếu ứng viên | Dưới 2 người đủ điều kiện thì bỏ qua kỳ bầu, không hiện yêu cầu bỏ phiếu. Ủy ban tạm quản theo chính sách hiện hành. Giữ phần lương chưa chi trong quỹ dự phòng |
| Khiếu nại | Hạn gửi 48 giờ, hạn GM phản hồi 72 giờ |
| Tổng thu T | Bật tính thuế và tiền phạt thực thu. Tắt tính phí NOXH, phí dịch vụ, tiền đấu giá quyền khách sạn, tiền vé xổ số và quyên góp. Thuế phần trăm tính trên doanh thu cộng dồn trong tháng của mỗi người, làm tròn xuống một lần |
| Vé số | 2 tem/vé. Từ 17:00 tính cho kỳ ngày mai. Tháng đầu cấp quỹ 10 tem cho mỗi ngày có kỳ quay |
| Chia tem nguyên | Làm tròn xuống phần lương, đưa phần còn lại vào quỹ xổ số. Chia đều quỹ cho các ngày, mỗi ngày đầu tháng nhận thêm 1 tem cho đến hết phần dư. Số dư sau khi chia cho các vé trúng chuyển sang kỳ sau |

Ví dụ, quỹ có 1.003 tem cho 30 ngày thì 13 ngày đầu nhận 34 tem/ngày và 17 ngày sau nhận 33 tem/ngày. Nếu tổng giải 601 tem có 3 vé trúng, mỗi vé nhận 200 tem và 1 tem chuyển sang kỳ kế tiếp.

### Lưu và áp dụng

GM xem giá trị cũ, giá trị mới và thời điểm hiệu lực trước khi lưu. Phí và phần thưởng áp dụng cho lượt mới. Thay đổi về điểm, thuế và khung tranh cử áp dụng từ chu kỳ tiếp theo, giữ nguyên cam kết đã công bố, hợp đồng và giao dịch đã hoàn tất. Nhật ký lưu người sửa, thời gian và phiên bản để GM có thể khôi phục.

## Đã có gì để thử?

Bản chơi thử có hai chế độ dùng chung bộ luật mới. Mở [index.html](index.html) để chơi cá nhân và chuyển vai trên một máy. Chạy `node server.js` để chơi chung qua máy chủ. Xem [hướng dẫn, phạm vi đã làm và giới hạn](README.md) trước khi thử với team.

Các đoạn nhắc đến “bản thử cũ” mô tả bản demo lưu để đối chiếu. Nhiều chi tiết trong brainstorm vẫn là thiết kế mục tiêu, nhất là hình ảnh, hoạt cảnh, điều kiện thành tích và mức độ tuỳ chỉnh của GM.

**Mới thêm ngày 28/12/2026**

- **Tiệm may của chị Lụa** — Mỗi mùa một bộ 7 món gồm mũ, áo, quần, giày, đeo lưng, cầm tay và phương tiện. Mặc càng nhiều món cùng bộ thì buff càng lớn, đủ bộ thì có nút Slay làm bộ đồ tỏa sáng từ phía sau nhân vật. Đồ tiệm may là lớp skin: mặc ở ô phụ chồng lên đồ chính, cộng dồn buff của cả hai, mỗi món tự chọn Hiển thị hoặc Ẩn.
- **Hành động và biểu cảm** — Nhảy, hát, cười, khóc, ngủ, thiền, vẫy tay, vỗ tay, thả tim, giận, bay lượn. Có 8 điệu nhảy, trong đó có Moonwalk với mũ phớt và găng trắng. Khung chat có bảng biểu cảm.
- **Ánh sáng ban đêm** — Vũng sáng hình elip dưới chân NPC và đèn, đèn pha xe, đèn pin, mũ thợ mỏ. Cảnh giữa sân sáng nhất. Nhảy và hát có đèn sân khấu.
- **Sân và phòng** — NPC đứng quanh bốn biên, tên chỉ còn chữ và nghề hiện ngay bên dưới. Phòng rộng gấp đôi, phóng cùng cỡ với sân.
- **Trang trí nhà** — Thử giấy dán tường và sàn cùng lúc, mua và dùng ngay trong cửa sổ trang trí.
- **Hoa Khôi** — Tính bằng điểm trang phục đang mặc cộng điểm thú cưng đi cùng. Hoa được tặng chỉ hiện trong hồ sơ.
- **Ngày sinh và tuổi** — Khai ngày, tháng, năm sinh khi tạo nhân vật, phải đủ 18 tuổi. Tuổi tự tính; 18 đến 20 tuổi người nhỏ hơn. GM đặt số lần đổi ngày sinh mỗi năm.
- **Hoá trang** — Cô Mây bán thêm râu, màu râu, hình vẽ trên má và trán, sẹo, và ba dáng người mảnh, vừa, đậm cho cả nam lẫn nữ.
- **Thú cưng** — Ngăn thú cưng có 48 ô, nới được thêm 40. Thú cưng hiện lớn hơn trên sân và trong túi.
- **Thú cưng sự kiện** — 28 bé theo từng dịp: Giáng sinh, 12 con giáp, Trung thu, Halloween, mùa hè và lễ nước nhà. Bắt ở công viên khi có lễ, hoặc nhận khi đủ bộ sưu tập của khách mời.
- **Hộp, chìa khoá, phong ấn** — Hộp bạch kim, kim cương và hộp sự kiện; chìa không bán; chú Sáu mở hộ và giám định dòng ẩn.
- **Hạng Kim cương** — Hạng thứ năm cho mọi danh hiệu.
- **Hướng dẫn** — Nút dấu hỏi mở cẩm nang ngắn có hình, chia 8 mục.
- **Giếng Thần** — Ông Bụt nâng món chính lên một bậc bằng vài món cùng loại, phẩm nào cũng được, hoặc đổi 3 món bất kỳ lấy 1 món ngẫu nhiên. Mỗi phẩm có 3 sao. Dung hợp có thể thất bại, May mắn và cỏ may mắn làm tăng tỉ lệ.
- **Đập trứng** — Ba loại trứng, gõ búa ba lần để nở ra thú cưng.
- **Công trình phố** — Cả phố góp tem xây bốn công trình, ai cũng được hưởng.
- **Bảng dẫn đầu theo tuần, tháng, năm** — Không còn kỷ lục vĩnh viễn ở trò giữa sân.
- **Trò giữa sân làm lại** — Hái lộc, Bắn súng nước, Nướng bánh, Xếp tháp quà. Mỗi lượt nửa phút, có chuỗi liên hoàn, 3 sao, kỷ lục khu phố, cảnh và mục tiêu đổi theo ngày hội.
- **GM** — Chọn số đợt cho từng cơn mưa vật phẩm, chỉnh riêng cỡ nhân vật, NPC, thú cưng và vật phẩm rơi.

**Mới thêm ngày 27/12/2026**

- **Trong các nhà** — Bản đồ và 26 cảnh bên trong vẽ mới, mỗi nơi một cửa sổ đúng việc. Phim, kịch, sút bóng, đình, công viên và phòng nhạc làm lại.
- **Khu vui chơi** — Ném vòng vào chai và vịt vàng đang bơi, nhớ thứ tự nguyên liệu để làm lễ vật cưới, đố vui 5 câu mỗi ngày cả phố chung đề. Mỗi trò ghi người dẫn đầu trong ngày.
- **Trò ở sân** — Đào cát có bốn cỡ bàn do GM chọn, phân loại rác trên băng chuyền, hứng hoa phượng bằng nhân vật của mình. Khéo léo giúp bắt thú và né đòn, Trí tuệ giúp thú cưng và ra trại sớm.
- **Hàng xóm** — Lưu bút, báo tường hằng tuần, vào nhà bạn chơi, nhiệm vụ đôi.
- **Trêu nhau và chịu phạt** — Đồ nghịch, bùa xui, Thiên Lôi, ẩu đả, thẻ vàng, trại cải tạo thành vườn cây.
- **Sân theo mùa** — Nền sân đổi theo bốn mùa, cảnh giữa sân theo từng ngày hội, NPC biết thở và nhìn quanh. Quầy vé số, quầy nhạc, khu vui chơi, cây thông và giếng nước vẽ lại.
- **Tiện dụng** — Thanh nhạc có âm lượng, đồ giống nhau tính một ô túi, đếm ngược tem online, mỗi danh hiệu một huy chương có cấp sao.

**Thêm tối 26/12/2026** — Kết bạn, thả tim và Đôi bạn cùng tiến, hộp thư, té nước và ném tuyết, khách mời theo ngày hội, 8 phương tiện và thú cưỡi, mã khôi phục nhân vật, thanh nút và cửa sổ kiểu gỗ, Sổ khu phố mới.

**Mới thêm ngày 26/12/2026** — Tiệc sinh nhật và album, bán nhà lại cho bà Mơ, kệ nhà đất dạng cửa hàng, ngăn Bất động sản trong túi, giới hạn số nhà và lương khu phố trưởng do GM đặt. Bản đồ vẽ lại, mỗi việc một NPC phụ trách, đổi giới tính tại hộ tịch, Xí xọn, ô nhập do game tự vẽ, GM đổi tên NPC và mã GM mặc định. Quầy vé số, cây phượng, thùng rác, hố cát và giếng nước được vẽ lại, có trò chơi riêng. GM đặt tốc độ thời gian, phố có ngày đêm và bốn mùa. Đủ 5 vật phẩm siêu hiếm, mỗi món một buff và danh hiệu, trọn bộ có hào quang. Trước đó là Cửa hàng vật tư, ngân sách khu phố, bước giá và phí đăng đấu giá.

## Buổi chơi thử đầu tiên · Đề xuất 30 phút

| Thời gian | Cả nhóm cùng làm |
|---|---|
| 5 phút | Tạo nhân vật, thử thuê phòng hoặc mua căn hộ rồi tìm bảng tin. Ghi lại chỗ nào cần người khác chỉ đường. |
| 10 phút | Một bạn đăng câu đố, một bạn đăng lời mời ra sân. Những người còn lại thử tìm nhau và cùng giải. |
| 5 phút | Một bạn mua mũ rồi mở phiên đấu giá 1 phút. Hai bạn khác trả giá và kiểm tra ví, túi đồ khi kết thúc. |
| 10 phút | Mỗi người kể một khoảnh khắc vui, một chỗ bị vướng và một lý do để quay lại. Cả nhóm chọn một thay đổi để thử tiếp. |

**Tiêu chí đề xuất** — Người mới tự tìm được hoạt động đầu tiên, có ít nhất một cuộc trò chuyện tự phát và mọi người hiểu vì sao số tem của mình thay đổi.

## Cùng chọn việc để làm

Có thể góp sức bằng một bản phác thảo, một câu đố hay một buổi chơi thử. Mỗi nhóm hãy ghi tên và chọn đầu việc đủ nhỏ để chia sẻ kết quả trong buổi gặp tiếp theo.

| Mảng | Đầu việc gợi ý | Người muốn cùng làm |
|---|---|---|
| Trải nghiệm người mới | Phác thảo 3 phút đầu từ lúc nhận tem đến khi có chỗ ở, kể cả khi phải ghé trung tâm bảo trợ | … |
| Mỹ thuật | Vẽ thử một góc sân khu phố, một NPC và ba biểu tượng vật phẩm | … |
| Nội dung và cộng đồng | Soạn 5 câu đố, lời thoại NPC và một sự kiện chào thành viên mới | … |
| Thiết kế game | Mô phỏng một tuần kiếm và tiêu tem của người chơi thường xuyên và người chơi ít | … |
| Giao diện | Thử túi đồ và đấu giá trên điện thoại, ghi lại thao tác dễ nhầm | … |
| Máy chủ và dữ liệu | Thử đăng nhập, khôi phục nhân vật và bảo vệ giao dịch khi mất kết nối | … |
| Kiểm thử | Tổ chức buổi chơi thử, tổng hợp lỗi và phản hồi | … |

### Mẫu góp ý để dán vào chat nhóm

> **Tên mình** — …  
> **Mình sẽ ghé phố để** — …  
> **Mình muốn rủ đồng đội cùng** — …  
> **Điều mình lo hoặc muốn bỏ bớt** — …  
> **Nếu chỉ chọn một tính năng cho lần thử tới, mình chọn** — …  
> **Mình có thể cùng làm** — …

Sau buổi góp ý, nhóm thống nhất **một trải nghiệm ưu tiên, người phụ trách và ngày chơi thử tiếp theo**. Những ý tưởng còn lại được giữ để cả nhóm quay lại khi cần.
