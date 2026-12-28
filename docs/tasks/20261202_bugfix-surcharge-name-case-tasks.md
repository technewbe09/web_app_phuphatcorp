# Task List: Bugfix phụ phí đại lý bị bỏ qua khi tên khách viết hoa
**Ngày:** 2026-12-02
**Lỗi:** CÔNG TY TNHH DỊCH VỤ EB trên ND-MCC 26-29.10 trống phí bốc xếp và phụ phí giao hàng dù `customer_surcharge_rules` có rule đại lý đang mở.

---

## ⚙️ BACKEND TASKS

| ID | Task | Chi tiết kỹ thuật | Effort |
|------|------|-------------------|--------|
| BBE-01 | Chuẩn hóa tên trước khi so rule đại lý | `resolveFees` trong `customerSurchargeService.ts` đưa `ten_khach_hang` qua `nameKey` trước khi gán `$2`. SQL vẫn là `lower(trim(ten_khach_hang)) = $2`. | S |
| BBE-02 | Regression test | `resolveFees('CÔNG TY TNHH DỊCH VỤ EB', …)` gửi param đã viết thường và trả bốc xếp 90000, phụ phí giao hàng 270000. Không có rule chuyển tải thì `NO_RULE`. | S |

## 📊 Thứ tự thực hiện
BBE-01 → BBE-02

## ⚠️ Lưu ý kỹ thuật
- `lookup` API đã gọi `nameKey` trước `resolveFees`. Hàm tra cứu của bảng kê (`lookupSurcharges`) gửi tên Excel nguyên bản.
- Rule theo `customer_id` không đi qua so sánh tên. Rule đại lý (`customer_id` null) mới bị lệch hoa thường.
- Phí chuyển tải của EB không có rule. Cột đó vẫn trống sau khi sửa.
