// The landmark in the middle of the town. One big plot, one landmark on it at a time: the chief picks which,
// as often in a term as the GM allows. A new one has to be built; one built before is unlocked for good and only waits to be picked again.
// The one that stands can be raised to higher levels, and every level opens one more gift for all residents.
// Money, shifts of the residents and days: a site is done when all three are there.
// Each landmark also has a special gift. Two ways lead to it: a hidden task to meet while building, or enough right
// answers of the whole town about the real place.
// Shared by the town and the browser; pages are in landmark-ui.js.
const townLandmark = (() => {
  const HOUR = 3600000, MOST = 7
  // What a gift is, in words. The first five are the abilities, in the order of attributes() in live.js.
  const gifts = {
    luck: (n) => 'May mắn +' + n,
    strength: (n) => 'Sức mạnh +' + n,
    wisdom: (n) => 'Trí tuệ +' + n,
    agility: (n) => 'Nhanh nhẹn +' + n,
    craft: (n) => 'Khéo léo +' + n,
    daily: (n) => 'Điểm danh +' + n + ' tem',
    wage: (n) => 'Mỗi lượt công ích +' + n + ' tem',
    duo: (n) => 'Nhiệm vụ đôi +' + n + ' tem mỗi người',
    online: (n) => 'Mỗi lần nhận tem online +' + n + ' tem',
    tamer: (n) => 'Bắt thú hoang dễ hơn ' + n + '%',
    listing: (n) => 'Phí đăng đấu giá giảm ' + n + '%',
    search: (n) => 'Phân loại rác +' + n + ' lượt mỗi ngày',
    dig: (n) => 'Đào cát +' + n + ' lượt mỗi ngày',
    well: (n) => 'Trò giữa sân +' + n + ' lượt mỗi ngày',
    work: (n) => 'Công ích +' + n + ' lượt mỗi ngày',
    vet: (n) => 'Phí khám thú cưng giảm ' + n + '%',
    shrine: (n) => 'Phí Giếng Thần giảm ' + n + '%',
    // Only the hidden tasks give these.
    star: (n) => 'Trò giữa sân: mỗi sao +' + n + ' tem',
    petxp: (n) => 'Thú cưng nhận thêm ' + n + '% kinh nghiệm',
    fuse: (n) => 'Dung hợp dễ thành công hơn ' + n + '%',
    walk: (n) => 'Đi lại nhanh hơn ' + n + '%',
    repair: (n) => 'Phí sửa xe và chăm thú cưỡi giảm ' + n + '%',
  }
  const abilities = Object.keys(gifts).slice(0, 5)
  // name, a line about the real one, [tem, shifts, days] of the first level, and the gift each level opens.
  const kinds = {
    khue: { name: 'Khuê Văn Các', about: 'Gác sao Khuê trong Văn Miếu, Hà Nội.', cost: [4000, 50, 2], opens: [['wisdom', 3], ['daily', 2], ['craft', 2], ['well', 2], ['wisdom', 4], ['duo', 2], ['luck', 3]] },
    pagoda: { name: 'Chùa Một Cột', about: 'Đóa sen gỗ trên một cột đá, Hà Nội.', cost: [4000, 50, 2], opens: [['luck', 3], ['well', 2], ['daily', 2], ['wisdom', 2], ['luck', 4], ['tamer', 5], ['shrine', 15]] },
    bridge: { name: 'Chùa Cầu', about: 'Cây cầu có mái của phố cổ Hội An.', cost: [5000, 60, 2], opens: [['tamer', 5], ['agility', 3], ['search', 2], ['dig', 2], ['tamer', 5], ['craft', 3], ['well', 3]] },
    market: { name: 'Chợ Bến Thành', about: 'Tháp đồng hồ cửa Nam, TP. Hồ Chí Minh.', cost: [8000, 80, 3], opens: [['listing', 50], ['craft', 3], ['daily', 3], ['search', 2], ['listing', 25], ['wage', 1], ['vet', 20]] },
    church: { name: 'Nhà thờ Đức Bà', about: 'Hai tháp chuông gạch đỏ, TP. Hồ Chí Minh.', cost: [8000, 90, 3], opens: [['duo', 2], ['strength', 3], ['luck', 2], ['daily', 3], ['duo', 3], ['agility', 3], ['luck', 4]] },
    bitexco: { name: 'Tòa nhà Bitexco', about: 'Búp sen kính có sân đỗ trực thăng, TP. Hồ Chí Minh.', cost: [12000, 120, 4], opens: [['wage', 2], ['agility', 3], ['vet', 20], ['work', 2], ['strength', 3], ['wisdom', 3], ['wage', 2]] },
    landmark81: { name: 'Landmark 81', about: 'Tòa nhà cao nhất Việt Nam, TP. Hồ Chí Minh.', cost: [20000, 160, 5], opens: [['wage', 1], ['daily', 3], ['strength', 3], ['work', 2], ['agility', 3], ['duo', 3], ['online', 1]] },
    lamvien: { name: 'Quảng trường Lâm Viên', about: 'Nụ hoa Atisô và hoa dã quỳ bằng kính, Đà Lạt.', cost: [9000, 90, 3], opens: [['luck', 3], ['daily', 3], ['tamer', 5], ['well', 2], ['wisdom', 3], ['online', 1], ['luck', 4]] },
    station: { name: 'Ga Đà Lạt', about: 'Ba mái nhọn như núi Langbiang và chuyến tàu hơi nước, Đà Lạt.', cost: [7000, 80, 3], opens: [['agility', 3], ['work', 1], ['daily', 2], ['duo', 2], ['search', 2], ['craft', 3], ['agility', 4]] },
    turtle: { name: 'Tháp Rùa', about: 'Tháp cổ giữa hồ Hoàn Kiếm và cầu Thê Húc, Hà Nội.', cost: [5000, 60, 2], opens: [['wisdom', 3], ['luck', 2], ['well', 2], ['daily', 2], ['strength', 3], ['tamer', 5], ['wisdom', 4]] },
    ngomon: { name: 'Ngọ Môn', about: 'Cổng Hoàng thành với lầu Ngũ Phụng, Huế.', cost: [9000, 100, 3], opens: [['strength', 3], ['wage', 1], ['wisdom', 2], ['duo', 2], ['daily', 3], ['listing', 25], ['shrine', 15]] },
    dragon: { name: 'Cầu Rồng', about: 'Rồng vàng phun lửa trên sông Hàn, Đà Nẵng.', cost: [10000, 110, 4], opens: [['strength', 3], ['tamer', 5], ['agility', 3], ['wage', 1], ['well', 2], ['duo', 3], ['strength', 4]] },
    golden: { name: 'Cầu Vàng', about: 'Dải cầu trên đôi bàn tay đá ở Bà Nà, Đà Nẵng.', cost: [9000, 100, 3], opens: [['craft', 3], ['daily', 2], ['luck', 3], ['online', 1], ['listing', 25], ['agility', 3], ['shrine', 15]] },
    ponagar: { name: 'Tháp Bà Ponagar', about: 'Cụm tháp Chăm bằng gạch đỏ, Nha Trang.', cost: [6000, 70, 2], opens: [['craft', 3], ['dig', 2], ['luck', 2], ['search', 2], ['wisdom', 3], ['dig', 2], ['craft', 4]] },
    halong: { name: 'Vịnh Hạ Long', about: 'Đảo đá vôi và thuyền buồm nâu, Quảng Ninh.', cost: [7000, 80, 3], opens: [['dig', 2], ['tamer', 5], ['agility', 2], ['daily', 3], ['dig', 3], ['luck', 3], ['tamer', 5]] },
    lungcu: { name: 'Cột cờ Lũng Cú', about: 'Lá cờ nơi cực Bắc, trên đỉnh núi Rồng, cao nguyên Đồng Văn.', cost: [8000, 100, 3], opens: [['strength', 3], ['daily', 3], ['wage', 1], ['agility', 3], ['work', 2], ['duo', 2], ['strength', 4]] },
    buddha: { name: 'Tượng Phật nằm', about: 'Tượng Phật trắng nằm nghỉ trên núi Tà Cú, gần Phan Thiết.', cost: [8000, 90, 3], opens: [['wisdom', 3], ['luck', 3], ['daily', 2], ['tamer', 5], ['well', 2], ['daily', 3], ['shrine', 15]] },
    thienmu: { name: 'Chùa Thiên Mụ', about: 'Tháp Phước Duyên bảy tầng bên sông Hương, Huế.', cost: [7000, 80, 3], opens: [['luck', 3], ['wisdom', 2], ['search', 2], ['daily', 3], ['craft', 3], ['well', 2], ['shrine', 15]] },
    christ: { name: 'Tượng Chúa Kitô Vua', about: 'Dang tay trên núi Nhỏ, nhìn ra biển Vũng Tàu.', cost: [8000, 90, 3], opens: [['duo', 2], ['daily', 2], ['luck', 3], ['wisdom', 3], ['duo', 2], ['strength', 3], ['daily', 3]] },
    rong: { name: 'Nhà rông Kon Tum', about: 'Mái tranh cao vút của buôn làng Tây Nguyên.', cost: [5000, 70, 2], opens: [['strength', 3], ['duo', 2], ['tamer', 5], ['craft', 2], ['work', 1], ['dig', 2], ['vet', 20]] },
    floating: { name: 'Chợ nổi Cái Răng', about: 'Ghe trái cây với cây bẹo trước mũi, Cần Thơ.', cost: [6000, 70, 2], opens: [['listing', 25], ['craft', 3], ['search', 2], ['daily', 2], ['listing', 25], ['online', 1], ['agility', 3]] },
    camau: { name: 'Mũi Cà Mau', about: 'Con tàu căng buồm ở cực Nam, giữa rừng đước.', cost: [6000, 80, 2], opens: [['agility', 3], ['dig', 2], ['luck', 2], ['tamer', 5], ['wage', 1], ['strength', 3], ['vet', 20]] },
    terraces: { name: 'Ruộng bậc thang', about: 'Mùa lúa chín ở Mù Cang Chải, Tây Bắc.', cost: [5000, 80, 2], opens: [['work', 1], ['craft', 2], ['dig', 2], ['strength', 3], ['daily', 3], ['work', 1], ['craft', 4]] },
  }
  // A few words about the real place, for the page of each landmark.
  const stories = {
    khue: 'Gác được dựng năm 1805, đầu triều Nguyễn, trong Văn Miếu – Quốc Tử Giám. Khuê là tên ngôi sao tượng trưng cho văn chương. Bốn mặt gác có cửa sổ tròn tỏa tia như mặt trời, nay là biểu tượng của Hà Nội.',
    pagoda: 'Vua Lý Thái Tông cho dựng chùa năm 1049, sau giấc mơ thấy Phật Bà ngồi trên đài sen. Ngôi chùa gỗ nhỏ đặt trên một cột đá giữa hồ, trông như đóa sen vươn khỏi mặt nước. Chùa ngày nay được dựng lại năm 1955.',
    bridge: 'Các thương nhân Nhật Bản dựng cầu vào khoảng thế kỷ 17, khi Hội An là thương cảng sầm uất. Trên cầu có mái ngói và một miếu nhỏ, hai đầu có tượng khỉ và tượng chó canh giữ. Hình Chùa Cầu được in trên tờ 20.000 đồng.',
    market: 'Chợ hiện nay khánh thành năm 1914. Tháp đồng hồ ở cửa Nam là hình ảnh quen thuộc nhất của Sài Gòn. Bên trong là hàng ăn, vải vóc và quà quê đủ mọi miền.',
    church: 'Nhà thờ xây từ năm 1877 đến năm 1880, gạch đỏ chở từ Marseille sang và đến nay vẫn giữ màu. Hai tháp chuông cao gần 60 mét nhìn ra công viên giữa trung tâm thành phố.',
    bitexco: 'Tòa tháp 68 tầng cao 262 mét, hoàn thành năm 2010, lấy dáng từ búp sen. Sân đỗ trực thăng vươn ra ở tầng 52 giống một cánh sen vừa hé.',
    landmark81: 'Cao 461 mét với 81 tầng, đây là tòa nhà cao nhất Việt Nam, khánh thành năm 2018 bên sông Sài Gòn. Các khối tháp cao thấp ghép lại như một bó tre, biểu tượng của sự đoàn kết.',
    lamvien: 'Quảng trường nằm bên hồ Xuân Hương, giữa lòng Đà Lạt. Hai công trình bằng kính mang hình hai loài hoa của cao nguyên: dã quỳ vàng rực mỗi độ đầu đông, và nụ Atisô xanh.',
    station: 'Nhà ga xây trong những năm 1930, ba chóp mái gợi hình núi Langbiang và mái nhà rông. Ngày trước, tàu bám đường ray răng cưa để leo đèo từ Phan Rang lên. Nay du khách vẫn đi được chuyến tàu ngắn tới Trại Mát.',
    turtle: 'Tháp được xây cuối thế kỷ 19 trên gò nhỏ giữa hồ Hoàn Kiếm. Tương truyền vua Lê Lợi đã trả gươm thần cho Rùa Vàng tại hồ này. Cầu Thê Húc đỏ son dẫn vào đền Ngọc Sơn ở gần đó.',
    ngomon: 'Cổng chính phía nam của Hoàng thành Huế, xây năm 1833 dưới thời vua Minh Mạng. Lầu Ngũ Phụng ở trên là nơi vua dự các đại lễ. Tháng 8 năm 1945, vua Bảo Đại đọc chiếu thoái vị tại đây.',
    dragon: 'Cầu dài 666 mét bắc qua sông Hàn, thông xe năm 2013. Thân rồng bằng thép uốn lượn suốt chiều dài cầu. Tối cuối tuần, rồng phun lửa rồi phun nước cho người dân và du khách xem.',
    golden: 'Cây cầu đi bộ dài gần 150 mét ở Bà Nà, mở cửa năm 2018, nằm trên độ cao khoảng 1.400 mét. Đôi bàn tay khổng lồ trông như đá phủ rêu, nâng dải cầu vàng giữa mây núi.',
    ponagar: 'Người Chăm xây cụm tháp này trong khoảng thế kỷ 8 đến 13 để thờ nữ thần Po Nagar, Mẹ Xứ Sở. Gạch xây khít đến mức gần như không thấy mạch vữa. Lễ hội Tháp Bà diễn ra vào tháng ba âm lịch.',
    halong: 'Gần hai nghìn hòn đảo đá vôi nhô lên từ mặt nước xanh. Truyền thuyết kể rằng rồng mẹ hạ xuống đây, nhả ngọc thành đảo để giúp dân giữ nước. UNESCO công nhận vịnh là di sản thiên nhiên thế giới từ năm 1994.',
    lungcu: 'Cột cờ đứng trên đỉnh núi Rồng ở vùng cực Bắc, cao hơn 1.400 mét so với mực nước biển. Lá cờ rộng 54 mét vuông, tượng trưng cho 54 dân tộc. Cuối thu, hoa tam giác mạch nở hồng khắp các triền đá.',
    buddha: 'Pho tượng dài 49 mét nằm trên sườn núi Tà Cú, hoàn thành trong những năm 1960. Phật nằm nghiêng, đầu gối lên tay phải, gương mặt an nhiên. Muốn tới nơi, du khách đi cáp treo hoặc leo bộ xuyên rừng.',
    thienmu: 'Chúa Nguyễn Hoàng cho dựng chùa năm 1601 trên đồi Hà Khê, nhìn xuống sông Hương. Tháp Phước Duyên bảy tầng, cao khoảng 21 mét, được vua Thiệu Trị xây thêm năm 1844. Tiếng chuông Thiên Mụ đã đi vào ca dao xứ Huế.',
    christ: 'Tượng cao 32 mét, dang tay hơn 18 mét trên đỉnh núi Nhỏ. Cầu thang xoắn bên trong dẫn lên tới vai tượng, từ đó nhìn được cả thành phố và biển.',
    rong: 'Nhà rông là nơi cả buôn làng họp mặt, tiếp khách và mở hội. Mái tranh dốc cao như lưỡi rìu dựng ngược, khung nhà ghép bằng gỗ, tre và dây buộc. Mái càng cao càng cho thấy sức mạnh của làng.',
    floating: 'Chợ họp trên sông từ lúc trời còn mờ sáng. Ghe bán gì thì treo món đó lên cây sào trước mũi, gọi là cây bẹo, để khách nhìn từ xa cũng biết. Người ta mua bán, ăn sáng và uống cà phê ngay trên ghe.',
    camau: 'Đây là điểm cực Nam trên đất liền của Tổ quốc, nơi rừng đước mỗi năm lại lấn thêm ra biển. Biểu tượng con tàu căng buồm hướng ra khơi, cạnh đó là mốc tọa độ quốc gia.',
    terraces: 'Người Mông đã khoét núi thành ruộng qua nhiều đời, từng bậc ôm lấy sườn đồi. Mùa nước đổ, ruộng loáng như gương. Đến tháng chín, tháng mười, cả thung lũng vàng rực lúa chín.',
  }
  // Things residents find and bring to the site instead of money, each worth so many tem.
  const goods = { trash: 1, daisy: 2, phoenix: 4, sunflower: 4, wood: 5, rose: 6, lotus: 10, bronze: 12, pearl: 20, silver: 25 }
  // The hidden tasks: a riddle everybody may read and the special gift. The tips for the chief, the answers and the
  // checks are in landmark-secrets.js, which only the server reads.
  const secrets = {
    khue: ['Sĩ tử đỗ đầu nhờ bài nào cũng đạt điểm tuyệt đối.', ['wisdom', 6]],
    pagoda: ['Vua nằm mơ thấy đài sen. Ai dâng sen cho chùa?', ['luck', 6]],
    bridge: ['Một đầu cầu là khỉ, một đầu là chó. Hai bên nặng bằng nhau thì cầu mới vững.', ['duo', 5]],
    market: ['Chợ đông mới vui. Mỗi nhà góp một ít tiền chợ.', ['star', 1]],
    church: ['Chuông ngân hay nhất vào ngày lễ.', ['duo', 6]],
    bitexco: ['Búp sen kính nở nhanh như thang máy lên tầng 52.', ['wage', 3]],
    landmark81: ['Một cây tre dễ gãy. Cả bó tre thì không.', ['online', 1]],
    lamvien: ['Hai bông hoa bằng kính đang nhớ hoa thật.', ['petxp', 50]],
    station: ['Tàu không đợi ai. Quá hai ngày là lỡ chuyến.', ['walk', 15]],
    turtle: ['Rùa Vàng chỉ nổi lên khi phố đã lên đèn đi ngủ.', ['fuse', 5]],
    ngomon: ['Vua đóng cửa kho. Dân tự dựng cổng.', ['work', 3]],
    dragon: ['Cuối tuần, 9 giờ tối, rồng mới phun lửa.', ['tamer', 15]],
    golden: ['Hai bàn tay khổng lồ nâng cả cây cầu.', ['craft', 6]],
    ponagar: ['Mẹ Xứ Sở gọi các con gái về dựng tháp.', ['vet', 60]],
    halong: ['Rồng mẹ nhả ngọc xuống biển thành đảo.', ['dig', 4]],
    lungcu: ['Đường lên cực Bắc dốc đứng, phải nhờ mấy anh khiêng cột cờ.', ['strength', 6]],
    buddha: ['Người nằm yên mỉm cười. Cứ thong thả mà làm.', ['well', 3]],
    thienmu: ['Tiếng chuông đầu ngày gọi người dậy sớm.', ['shrine', 25]],
    christ: ['Hai cánh tay cùng dang rộng: tay góp của, tay góp công.', ['daily', 5]],
    rong: ['Cồng nổi lên, cả buôn họp mặt trong một ngày.', ['search', 4]],
    floating: ['Cây bẹo trước mũi ghe treo đủ thứ hàng.', ['repair', 50]],
    camau: ['Rừng đước lấn biển mỗi ngày một chút, không nghỉ ngày nào.', ['agility', 6]],
    terraces: ['Ruộng trên núi chờ nước trời mới cấy được lúa.', ['craft', 5]],
  }
  // The other way to the special gift: ten questions about the real place. Every right answer of anybody is a point
  // for the town, kept for good. A wrong one may be tried again the next day. The questions are in landmark-quiz.js.
  const QUESTIONS = 10
  const points = (state, key) => Object.values(state?.quiz?.[key] || {}).reduce((n, v) => n + v.right.length, 0)
  // Questions this resident may still answer today, at most `daily` of them a day.
  function open(state, key, id, date, daily) {
    const mine = state?.quiz?.[key]?.[id], today = mine?.day === date, shut = [...(mine?.right || []), ...(today ? mine.wrong : [])]
    return Array.from({ length: QUESTIONS }, (_, i) => i).filter((i) => !shut.includes(i)).slice(0, Math.max(0, daily - (today ? mine.today || 0 : 0)))
  }
  const newTally = () => ({ perfect: 0, slow: 0, night: 0, dawn: 0, wet: 0, fire: 0, fest: 0, budget: 0, goods: {}, days: {} })
  const special = (key) => { const [what, n] = secrets[key][1]; return gifts[what](n) }
  // Boxes for those who give a good part of a site: from this share of all it needs, this box. Once for each person and site.
  const thanks = [[0.02, 'wood'], [0.06, 'bronze'], [0.15, 'silver']]
  const share = (now, id) => { const [tem, work] = now.by[id] || [0, 0]; return (tem / now.need.tem + work / now.need.work) / 2 }
  const known = (key) => typeof key === 'string' && Object.hasOwn(kinds, key)
  const say = (key, level) => { const [what, n] = kinds[key].opens[level - 1]; return gifts[what](n) }
  const part = (n, percent) => Math.max(1, Math.round((n * percent) / 100))
  // Every level costs half of the first one more than the level before.
  function needs(key, level, cfg) {
    const [tem, work, days] = kinds[key].cost, more = (level + 1) / 2
    return { tem: part(tem * more, cfg.landmarkCost), work: part(work * more, cfg.landmarkWork), days: (days * cfg.landmarkDays) / 100 }
  }
  const level = (state, key) => state?.built?.[key]?.level || 0
  // The work going on, on the plot. The site of a landmark that was taken away waits with everything given to it.
  const site = (state) => state?.sites?.[state.spot]
  // What the landmark on the plot gives. Those that wait in the architect's book give nothing.
  function bonus(state, what) {
    const key = state?.spot
    if (!known(key)) return 0
    const given = kinds[key].opens.slice(0, level(state, key))
    if (state.built?.[key]?.secret) given.push(secrets[key][1])
    return given.reduce((n, [k, v]) => n + (k === what ? v : 0), 0)
  }
  // A price with what the landmark takes off it.
  const off = (fee, state, what) => Math.ceil((fee * (100 - Math.min(100, bonus(state, what)))) / 100)
  const listingFee = (fee, state) => off(fee, state, 'listing')
  // How far a site is, 0 to 1. The slower of money and shifts counts.
  const progress = (now) => Math.min(now.given / now.need.tem, now.work / now.need.work, 1)
  const ready = (now, t) => now.given >= now.need.tem && now.work >= now.need.work && t >= now.until
  // For the map: which one, and 1 digging, 2 half way up, 3 standing. A landmark being raised further keeps standing.
  function scene(state) {
    const key = known(state?.spot) ? state.spot : null, now = site(state)
    return key ? { key, stage: level(state, key) ? 3 : now && progress(now) >= 0.5 ? 2 : 1, level: level(state, key) } : { key: null, stage: 0, level: 0 }
  }
  // How much of a site is there, money and shifts alike, from 0 to 1.
  const ratio = (n, need) => (need ? Math.min(1, n / need) : 1)
  const given = (now) => (ratio(now.given, now.need.tem) + ratio(now.work, now.need.work)) / 2
  // The site on the plot the chief has to finish before another landmark may come: a good part is there and people still
  // give. So no term throws away what the town gave, and a site nobody cares for does not block the plot for ever.
  function held(state, t, cfg) {
    const now = site(state)
    return now && given(now) * 100 >= cfg.landmarkLock && t - (now.last ?? now.from) < cfg.landmarkIdle * 24 * HOUR ? now : undefined
  }
  // Strong hands are quicker, as with every work for the town.
  const shift = (cfg, strength) => Math.round(cfg.landmarkShift * 60000 * (1 - Math.min(100, strength) / 500))
  // Those who gave most come first. A shift counts as much as its share of the money.
  function honours(now) {
    const worth = now.need.tem / now.need.work
    return Object.entries(now.by).map(([id, [tem, work]]) => [+id, tem + work * worth]).sort((a, b) => b[1] - a[1]).map(([id]) => id)
  }
  return { HOUR, MOST, kinds, stories, gifts, abilities, goods, secrets, QUESTIONS, points, open, newTally, special, thanks, share, off, known, say, needs, level, site, bonus, listingFee, given, held, progress, ready, scene, shift, honours }
})()
if (typeof module !== 'undefined') module.exports = townLandmark
