export interface DayStats {
  /** Tổng số task (chương) của ngày đang xem */
  total: number;
  /** Số task đã hoàn thành */
  done: number;
  /** Số task đã quá giờ mà chưa xong */
  overdue: number;
  /** Tiêu đề task kế tiếp chưa xong (theo giờ), hoặc null */
  next: string | null;
  /** Giờ hiện tại 0–23 */
  hour: number;
  /** Ngày đang xem có phải hôm nay không */
  isToday: boolean;
}

/**
 * Người dẫn chuyện: biến số liệu của ngày thành MỘT câu văn ngắn,
 * hiển thị dưới lời chào ở đầu "Trang ngày".
 */
export function narrateDay(s: DayStats): string {
  const left = s.total - s.done;
  // 1. Trang trắng
  if (s.total === 0) return s.isToday ? "Trang hôm nay còn trắng — dòng đầu tiên sẽ là gì?" : "Ngày này chưa có chương nào.";
  // 2. Viết xong hết
  if (left === 0) return s.isToday ? `Trọn vẹn ${s.total}/${s.total} chương — bầu trời đêm nay sáng rực.` : `Ngày này đã khép lại trọn vẹn với ${s.total} chương.`;
  // 3. Ngày đã qua hoặc chưa tới: chỉ tóm tắt, không thúc giục
  if (!s.isToday) return `${s.done}/${s.total} chương đã viết, còn ${left} chương đang chờ.`;
  // 4. Có việc trễ: nhắc nhẹ, không trách
  if (s.overdue > 0) return `Có ${s.overdue} chương trôi qua giờ hẹn — không sao, viết tiếp từ chỗ dở là được.`;
  // 5. Còn việc kế tiếp: giọng kể đổi theo buổi
  const mood = s.hour < 11 ? "Buổi sáng còn dài" : s.hour < 18 ? "Nắng chiều còn đó" : "Đêm chưa khuya";
  return s.next ? `${mood}: chương tiếp theo là “${s.next}”.` : `${mood} — còn ${left} chương đang chờ.`;
}
