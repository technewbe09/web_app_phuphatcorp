# Test cases: phụ phí đại lý và hoa thường tên khách
**Ngày:** 2026-12-02
**Task:** docs/tasks/20261202_bugfix-surcharge-name-case-tasks.md

| ID | Mô tả | Kỳ vọng |
|----|--------|---------|
| TC-01 | `resolveFees` với tên `CÔNG TY TNHH DỊCH VỤ EB`, điểm 1224, vùng `tinh`, khung `le_2_5`, ngày 2026-10-27 | Param SQL thứ hai là `công ty tnhh dịch vụ eb`. Bốc xếp 90000 `dai_ly`. Phụ phí giao hàng 270000 `dai_ly`. Chuyển tải `NO_RULE`. |
