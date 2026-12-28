# Task List: Bugfix MCC (uni) mất cột 5 nhà khi cùng biển số khác chuyến
**Ngày:** 2026-11-28
**Lỗi:** Hóa đơn 00190475 trên `MCC (uni)` trống cột 5 nhà, cột O và thành tiền check. Nguồn sheet `MCC` dòng 14 vẫn có CLF 0.255, MCC 0.15, NDFC 0.316, 5 nhà 0.721.

---

## ⚙️ BACKEND TASKS

| ID | Task | Chi tiết kỹ thuật | Effort |
|------|------|-------------------|--------|
| BBE-01 | Cắt khối khi dòng cùng biển số tự mang số nhà | `readFactorySheet` trong `ndMccEngine.ts`: ngoài lúc đổi `Số tàu`, flush khối khi dòng mới có `CLF`…`5 nhà`. Dòng tiếp theo không mang số nhà vẫn ở khối cũ. Không cắt chỉ vì khác khung giá. | S |
| BBE-02 | Regression test | Cùng biển số: hóa đơn 26/10 slot CALOFIC HP mang 5 nhà riêng; hóa đơn 28/10 slot WH Unidepot mang 5 nhà riêng. `MCC (uni)` ghi số của hóa đơn Uni; `MCC-clv` giữ số của hóa đơn trước. | S |

## 📊 Thứ tự thực hiện
BBE-01 → BBE-02

## ⚠️ Lưu ý kỹ thuật
- Cột 5 nhà và thành tiền check sheet `(uni)` chỉ ghi khi `showHouseTotals`. Cờ này đang gắn vào dòng đầu khối, mà khối chỉ cắt theo biển số.
- Test `bills a different price frame on the same truck and day` phải giữ nguyên: dòng Pallet cùng ngày không mang số nhà thì không thành khối mới.
