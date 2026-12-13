import { hash } from "./time";

/** [tên sao, xích kinh giờ, phút, xích vĩ (độ), cấp sao biểu kiến] — J2000, làm tròn */
type RawStar = [string, number, number, number, number];

interface Sign {
  vi: string;
  latin: string;
  symbol: string;
  dates: string;
  stars: RawStar[];
  /** Cặp chỉ số sao nối thành hình */
  lines: [number, number][];
  /** Ghi chú ngắn về ngôi sao sáng nhất */
  guide: string;
  messages: string[];
}

const SIGNS: Sign[] = [
  {
    vi: "Bạch Dương", latin: "Aries", symbol: "♈", dates: "21/3 – 19/4",
    stars: [["Hamal", 2, 7, 23.5, 2.0], ["Sheratan", 1, 55, 20.8, 2.6], ["Mesarthim", 1, 54, 19.3, 3.9], ["41 Arietis", 2, 50, 27.3, 3.6]],
    lines: [[2, 1], [1, 0], [0, 3]],
    guide: "Hamal — sao khổng lồ cam, cách Trái Đất khoảng 66 năm ánh sáng.",
    messages: ["Bắt đầu là phần khó nhất — hãy làm việc đầu tiên trước khi kịp đắn đo.", "Năng lượng dồi dào hôm nay; dồn nó vào một việc quan trọng nhất.", "Đừng chạy quá nhanh mà quên nghỉ — 25 phút tập trung, 5 phút thở."],
  },
  {
    vi: "Kim Ngưu", latin: "Taurus", symbol: "♉", dates: "20/4 – 20/5",
    stars: [["Aldebaran", 4, 36, 16.5, 0.85], ["Elnath", 5, 26, 28.6, 1.65], ["Tianguan", 5, 38, 21.1, 3.0], ["Ain", 4, 29, 19.2, 3.5], ["Hyadum I", 4, 20, 15.6, 3.65], ["Delta¹ Tauri", 4, 23, 17.5, 3.75], ["Alcyone", 3, 47, 24.1, 2.85]],
    lines: [[4, 5], [5, 3], [3, 1], [4, 0], [0, 2], [3, 6]],
    guide: "Aldebaran — “mắt bò”, sao khổng lồ đỏ cách khoảng 65 năm ánh sáng.",
    messages: ["Chậm mà chắc: hoàn thành từng việc nhỏ cũng là tiến lên.", "Hôm nay hợp với những việc cần kiên nhẫn và đều tay.", "Chăm sóc bản thân cũng là một chương đáng viết."],
  },
  {
    vi: "Song Tử", latin: "Gemini", symbol: "♊", dates: "21/5 – 20/6",
    stars: [["Pollux", 7, 45, 28.0, 1.15], ["Castor", 7, 35, 31.9, 1.6], ["Alhena", 6, 38, 16.4, 1.9], ["Mebsuta", 6, 44, 25.1, 3.0], ["Tejat", 6, 23, 22.5, 2.9], ["Wasat", 7, 20, 22.0, 3.5], ["Propus", 6, 15, 22.5, 3.3]],
    lines: [[1, 0], [1, 3], [3, 4], [4, 6], [0, 5], [5, 2]],
    guide: "Pollux — sao khổng lồ cam gần nhất, cách khoảng 34 năm ánh sáng.",
    messages: ["Có hai ý tưởng cùng lúc? Ghi cả hai lại, rồi chọn một để làm trước.", "Một cuộc trò chuyện hôm nay có thể mở ra hướng đi mới.", "Học một điều nhỏ mới mẻ — tò mò là nhiên liệu của bạn."],
  },
  {
    vi: "Cự Giải", latin: "Cancer", symbol: "♋", dates: "21/6 – 22/7",
    stars: [["Tarf", 8, 17, 9.2, 3.5], ["Asellus Australis", 8, 45, 18.2, 3.9], ["Asellus Borealis", 8, 43, 21.5, 4.7], ["Acubens", 8, 58, 11.9, 4.25], ["Iota Cancri", 8, 47, 28.8, 4.0]],
    lines: [[0, 1], [1, 3], [1, 2], [2, 4]],
    guide: "Tarf — sao khổng lồ cam, sáng nhất của một chòm sao vốn rất mờ.",
    messages: ["Dành chút thời gian cho người thân — đó là chương ấm áp nhất trong ngày.", "Lắng nghe cảm xúc, nhưng đừng để nó viết thay bạn.", "Dọn gọn không gian quanh mình, đầu óc cũng sẽ gọn theo."],
  },
  {
    vi: "Sư Tử", latin: "Leo", symbol: "♌", dates: "23/7 – 22/8",
    stars: [["Regulus", 10, 8, 12.0, 1.35], ["Algieba", 10, 20, 19.8, 2.0], ["Denebola", 11, 49, 14.6, 2.1], ["Zosma", 11, 14, 20.5, 2.55], ["Chertan", 11, 14, 15.4, 3.3], ["Adhafera", 10, 17, 23.4, 3.4], ["Eta Leonis", 10, 7, 16.8, 3.5], ["Rasalas", 9, 53, 26.0, 3.9]],
    lines: [[0, 6], [6, 1], [1, 5], [5, 7], [1, 3], [3, 2], [2, 4], [4, 0], [3, 4]],
    guide: "Regulus — “tiểu vương”, hệ sao xanh trắng cách khoảng 79 năm ánh sáng.",
    messages: ["Việc khó nhất hôm nay chính là sân khấu của bạn.", "Tự tin trình bày điều bạn đã làm — công sức xứng đáng được thấy.", "Tỏa sáng không có nghĩa là làm tất cả; hãy chọn việc đáng làm."],
  },
  {
    vi: "Xử Nữ", latin: "Virgo", symbol: "♍", dates: "23/8 – 22/9",
    stars: [["Spica", 13, 25, -11.2, 0.97], ["Porrima", 12, 42, -1.4, 2.7], ["Vindemiatrix", 13, 2, 11.0, 2.8], ["Heze", 13, 35, -0.6, 3.4], ["Minelauva", 12, 56, 3.4, 3.4], ["Zavijava", 11, 51, 1.8, 3.6], ["Zaniah", 12, 20, -0.7, 3.9]],
    lines: [[5, 6], [6, 1], [1, 0], [1, 4], [4, 2], [4, 3]],
    guide: "Spica — cặp sao xanh nóng rực, cách khoảng 250 năm ánh sáng.",
    messages: ["Chi tiết nhỏ hôm nay sẽ tạo khác biệt lớn — rà lại trước khi gửi.", "Sắp xếp lại danh sách việc; một kế hoạch rõ ràng là nửa chặng đường.", "Đừng cầu toàn quá mức — xong còn hơn hoàn hảo."],
  },
  {
    vi: "Thiên Bình", latin: "Libra", symbol: "♎", dates: "23/9 – 22/10",
    stars: [["Zubeneschamali", 15, 17, -9.4, 2.6], ["Zubenelgenubi", 14, 51, -16.0, 2.75], ["Brachium", 15, 4, -25.3, 3.3], ["Gamma Librae", 15, 36, -14.8, 3.9]],
    lines: [[2, 1], [1, 0], [0, 3], [3, 1]],
    guide: "Zubeneschamali — “càng bắc”, hiếm hoi được mô tả có sắc xanh lục.",
    messages: ["Cân bằng giữa làm và nghỉ — đừng để một bên lấn át.", "Khi phân vân, hãy chọn phương án giúp ngày mai nhẹ nhàng hơn.", "Một lời cảm ơn hôm nay có giá trị hơn bạn nghĩ."],
  },
  {
    vi: "Bọ Cạp", latin: "Scorpius", symbol: "♏", dates: "23/10 – 21/11",
    stars: [["Antares", 16, 29, -26.4, 1.05], ["Shaula", 17, 34, -37.1, 1.6], ["Sargas", 17, 37, -43.0, 1.85], ["Dschubba", 16, 0, -22.6, 2.3], ["Larawag", 16, 50, -34.3, 2.3], ["Acrab", 16, 5, -19.8, 2.6], ["Lesath", 17, 31, -37.3, 2.7], ["Paikauhale", 16, 36, -28.2, 2.8], ["Fang", 15, 59, -26.1, 2.9], ["Mu¹ Scorpii", 16, 52, -38.0, 3.0]],
    lines: [[5, 3], [3, 8], [3, 0], [0, 7], [7, 4], [4, 9], [9, 2], [2, 1], [1, 6]],
    guide: "Antares — siêu khổng lồ đỏ, lớn gấp hàng trăm lần Mặt Trời, cách ~550 năm ánh sáng.",
    messages: ["Tập trung sâu vào một việc — hôm nay hợp để lặn thật sâu.", "Điều bạn trì hoãn lâu nhất có thể được giải quyết trong một phiên.", "Buông bớt một việc không cần thiết để giữ sức cho việc quan trọng."],
  },
  {
    vi: "Nhân Mã", latin: "Sagittarius", symbol: "♐", dates: "22/11 – 21/12",
    stars: [["Kaus Australis", 18, 24, -34.4, 1.8], ["Nunki", 18, 55, -26.3, 2.05], ["Ascella", 19, 3, -29.9, 2.6], ["Kaus Media", 18, 21, -29.8, 2.7], ["Kaus Borealis", 18, 28, -25.4, 2.8], ["Alnasl", 18, 6, -30.4, 3.0], ["Phi Sagittarii", 18, 46, -27.0, 3.2], ["Tau Sagittarii", 19, 7, -27.7, 3.3]],
    lines: [[5, 3], [3, 0], [0, 2], [2, 6], [6, 3], [3, 4], [4, 6], [6, 1], [1, 7], [7, 2]],
    guide: "Kaus Australis — đáy “ấm trà”, sao xanh trắng cách khoảng 143 năm ánh sáng.",
    messages: ["Nhìn xa một chút: việc hôm nay đưa bạn tới đâu sau một năm?", "Thử một cách làm khác — phiêu lưu nhỏ cũng là học hỏi.", "Lạc quan là tốt, nhưng hãy đặt giờ cụ thể cho từng việc."],
  },
  {
    vi: "Ma Kết", latin: "Capricornus", symbol: "♑", dates: "22/12 – 19/1",
    stars: [["Deneb Algedi", 21, 47, -16.1, 2.85], ["Dabih", 20, 21, -14.8, 3.05], ["Algedi", 20, 18, -12.5, 3.6], ["Nashira", 21, 40, -16.7, 3.7], ["Zeta Capricorni", 21, 27, -22.4, 3.7], ["Omega Capricorni", 20, 52, -26.9, 4.1], ["Theta Capricorni", 21, 6, -17.2, 4.1]],
    lines: [[2, 1], [1, 5], [5, 4], [4, 0], [0, 3], [3, 6], [6, 1]],
    guide: "Deneb Algedi — “đuôi dê”, cách Trái Đất chỉ khoảng 39 năm ánh sáng.",
    messages: ["Từng bậc thang nhỏ dẫn tới đỉnh núi — hoàn thành việc kế tiếp.", "Kỷ luật hôm nay là tự do của ngày mai.", "Đặt một mục tiêu đo được và đánh dấu khi xong."],
  },
  {
    vi: "Bảo Bình", latin: "Aquarius", symbol: "♒", dates: "20/1 – 18/2",
    stars: [["Sadalsuud", 21, 32, -5.6, 2.9], ["Sadalmelik", 22, 6, -0.3, 2.95], ["Skat", 22, 55, -15.8, 3.3], ["Lambda Aquarii", 22, 53, -7.6, 3.7], ["Albali", 20, 48, -9.5, 3.8], ["Sadachbia", 22, 22, -1.4, 3.85], ["Ancha", 22, 17, -7.8, 4.15]],
    lines: [[4, 0], [0, 1], [1, 5], [1, 6], [6, 3], [3, 2]],
    guide: "Sadalsuud — siêu khổng lồ vàng, cách khoảng 540 năm ánh sáng.",
    messages: ["Một ý tưởng khác thường có thể là lời giải hôm nay.", "Chia sẻ điều bạn biết — dạy lại là cách học sâu nhất.", "Đừng ngại làm theo cách của riêng bạn."],
  },
  {
    vi: "Song Ngư", latin: "Pisces", symbol: "♓", dates: "19/2 – 20/3",
    stars: [["Alpherg", 1, 31, 15.3, 3.6], ["Gamma Piscium", 23, 17, 3.3, 3.7], ["Alrescha", 2, 2, 2.8, 3.8], ["Omega Piscium", 23, 59, 6.9, 4.0], ["Iota Piscium", 23, 40, 5.6, 4.1], ["Epsilon Piscium", 1, 3, 7.9, 4.3], ["Omicron Piscium", 1, 45, 9.2, 4.3], ["Delta Piscium", 0, 49, 7.6, 4.4], ["Fumalsamakah", 23, 4, 3.8, 4.5], ["Phi Piscium", 1, 14, 24.6, 4.65]],
    lines: [[8, 1], [1, 4], [4, 3], [3, 7], [7, 5], [5, 2], [2, 6], [6, 0], [0, 9]],
    guide: "Alpherg — sao khổng lồ vàng, sáng nhất của Song Ngư dù khá mờ.",
    messages: ["Dành chút thời gian cho sáng tạo — vẽ, viết, hay chỉ mơ mộng.", "Lắng nghe trực giác khi chọn việc làm trước.", "Nghỉ ngơi đủ — giấc ngủ cũng là một phần của câu chuyện."],
  },
];

export interface SkyStar { name: string; x: number; y: number; mag: number }
export interface DaySky {
  vi: string; latin: string; symbol: string; dates: string; guide: string; message: string;
  stars: SkyStar[];
  lines: [number, number][];
  /** Thứ tự thắp sao: sáng nhất (cấp sao nhỏ nhất) trước */
  order: number[];
}

/** Khung vẽ 150 × 100 (tỉ lệ 3:2) */
export const VIEW_W = 150;
export const VIEW_H = 100;

/** Chiếu xích kinh/xích vĩ lên mặt phẳng; phía đông nằm bên trái như khi ngước nhìn trời */
function project(raw: RawStar[]): SkyStar[] {
  const ra0 = raw[0][1] * 15 + raw[0][2] * 0.25;
  const pts = raw.map(([name, h, m, dec, mag]) => {
    let ra = h * 15 + m * 0.25;
    if (ra - ra0 > 180) ra -= 360; // chòm sao vắt qua 0h (Song Ngư)
    if (ra0 - ra > 180) ra += 360;
    return { name, ra, dec, mag };
  });
  const decMid = pts.reduce((s, p) => s + p.dec, 0) / pts.length;
  const k = Math.cos((decMid * Math.PI) / 180);
  const flat = pts.map((p) => ({ name: p.name, mag: p.mag, x: -p.ra * k, y: -p.dec }));
  const minX = Math.min(...flat.map((p) => p.x)), maxX = Math.max(...flat.map((p) => p.x));
  const minY = Math.min(...flat.map((p) => p.y)), maxY = Math.max(...flat.map((p) => p.y));
  const padX = 18, padY = 14;
  const scale = Math.min((VIEW_W - 2 * padX) / Math.max(maxX - minX, 1e-6), (VIEW_H - 2 * padY) / Math.max(maxY - minY, 1e-6));
  const offX = (VIEW_W - (maxX - minX) * scale) / 2;
  const offY = (VIEW_H - (maxY - minY) * scale) / 2;
  return flat.map((p) => ({ name: p.name, mag: p.mag, x: offX + (p.x - minX) * scale, y: offY + (p.y - minY) * scale }));
}

const cache = new Map<string, DaySky>();

/** Mỗi ngày một chòm sao + một thông điệp; cùng ngày luôn ra cùng kết quả */
export function skyForDay(dateKey: string): DaySky {
  const hit = cache.get(dateKey);
  if (hit) return hit;
  const h = hash(`daytale-sky-${dateKey}`);
  const sign = SIGNS[h % SIGNS.length];
  const stars = project(sign.stars);
  const order = stars.map((_, i) => i).sort((a, b) => stars[a].mag - stars[b].mag);
  const sky: DaySky = {
    vi: sign.vi, latin: sign.latin, symbol: sign.symbol, dates: sign.dates, guide: sign.guide,
    message: sign.messages[(h >>> 8) % sign.messages.length],
    stars, lines: sign.lines, order,
  };
  cache.set(dateKey, sky);
  return sky;
}

/** Vị trí (theo % khung) của ngôi sao sẽ được thắp ở lượt thứ `rank` */
export function starTarget(dateKey: string, rank: number) {
  const sky = skyForDay(dateKey);
  const s = sky.stars[sky.order[Math.min(rank, sky.order.length - 1)]];
  return { x: (s.x / VIEW_W) * 100, y: (s.y / VIEW_H) * 100 };
}
