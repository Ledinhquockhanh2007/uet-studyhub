/* ==========================================================================
   UET StudyHub — 42-Day (6 x 7-Day Weeks) Exam Campaign & Countdown Engine
   100% file:// Safe, Local Timezone (UTC+7 Safe)
   ========================================================================== */
(function (global) {
  "use strict";

  var EXAMS = [
    {
      id: "dsa",
      code: "261_UET.CS1058 9",
      name: "DSA",
      fullName: "Cấu trúc dữ liệu & Giải thuật",
      iso: "2027-01-09T08:00:00+07:00",
      displayTime: "08h00 · Thứ Bảy, 09/01/2027",
      room: "(301,302)-B",
      format: "TL (Thi viết)",
      colorVar: "var(--dsa)"
    },
    {
      id: "xstk",
      code: "261_UET.MAT1052 9",
      name: "XSTK",
      fullName: "Xác suất thống kê",
      iso: "2027-01-11T13:00:00+07:00",
      displayTime: "13h00 · Thứ Hai, 11/01/2027",
      room: "(204,205)-B",
      format: "TL (Thi viết)",
      colorVar: "var(--xstk)"
    },
    {
      id: "vldc2",
      code: "261_UET.PHY1096 9",
      name: "VLDC2",
      fullName: "Vật lý đại cương 2",
      iso: "2027-01-13T13:00:00+07:00",
      displayTime: "13h00 · Thứ Tư, 13/01/2027",
      room: "(203,204)-B",
      format: "TL (Thi viết)",
      colorVar: "var(--vldc2)"
    },
    {
      id: "csdl",
      code: "261_UET.IS2099 13",
      name: "CSDL",
      fullName: "Cơ sở dữ liệu",
      iso: "2027-01-20T08:00:00+07:00",
      displayTime: "Mục III · Cô nộp điểm < 20/01/2027",
      room: "P.106-G2 (theo lịch cô Trang)",
      format: "Mục III (Vấn đáp / Đánh giá lớp)",
      colorVar: "var(--csdl)"
    }
  ];

  var WEEKS = [
    {
      week: 1,
      id: "cw-1",
      title: "Tuần 1 (09/12 – 15/12/2026) · Ngày 01–07",
      subtitle: "Phục hồi giấc ngủ (09/12) → Vào kỷ luật 07:00 · Chốt Cụm 1 XSTK (T1–4), DSA T10–12, VLDC2 Bài 1–3, CSDL Chặng 1–3A",
      targetBadge: "Chốt 20% đầu XSTK + Xong cây/băm DSA"
    },
    {
      week: 2,
      id: "cw-2",
      idNum: 2,
      title: "Tuần 2 (16/12 – 22/12/2026) · Ngày 08–14",
      subtitle: "Xử gọn Cụm 2 XSTK (T5–7), xong toàn bộ Đồ thị–MST–SP DSA + vòng T1–2, VLDC2 Bài 4–6, CSDL trọn LAB03–08 & ER/Ánh xạ",
      targetBadge: "Xong sạch LAB01–09 & Đồ thị DSA"
    },
    {
      week: 3,
      id: "cw-3",
      title: "Tuần 3 (23/12 – 29/12/2026) · Ngày 15–21",
      subtitle: "Đánh chiếm 40% trọng tâm Cụm 3 + Cụm 4 XSTK (T9–15), xong vòng ôn DSA T3–9, VLDC2 Bài 7, CSDL Chặng 6 Chuẩn hóa",
      targetBadge: "Mốc 29/12: Chốt 100% kiến thức cả 4 môn!"
    },
    {
      week: 4,
      id: "cw-4",
      title: "Tuần 4 (30/12/2026 – 05/01/2027) · Ngày 22–28",
      subtitle: "Luyện đề bấm giờ gối đầu ngược lịch thi: XSTK Đề 2025–26 & 2026 · 3 đề mẫu tự luận VLDC2 · 3 đề thật DSA 2022–2024 · Diễn tập CSDL",
      targetBadge: "Mốc 03/01: Khóa sổ Sao Đỏ · Gối đầu trước tuần thi"
    },
    {
      week: 5,
      id: "cw-5",
      title: "Tuần 5 (06/01 – 12/01/2027) · Ngày 29–35",
      subtitle: "Nước rút & Thi liên hoàn 48h: Tổng lực DSA → THI DSA (08h00 T7 09/01) → 48h XSTK → THI XSTK (13h00 T2 11/01) → Mở màn 44h VLDC2",
      targetBadge: "Chinh phục Ca 1 DSA & Ca 2 XSTK"
    },
    {
      week: 6,
      id: "cw-6",
      title: "Tuần 6 (13/01 – 19/01/2027) · Ngày 36–42",
      subtitle: "THI VLDC2 (13h00 T4 13/01) → 6 ngày hoàn thiện/tổng ôn CSDL Mục III (& dự phòng PLDC Mục II) trước hạn nộp điểm 20/01",
      targetBadge: "Về đích trọn vẹn kỳ thi HK I"
    }
  ];

  var DAYS = [
    /* ===================== TUẦN 1: 09/12 – 15/12/2026 ===================== */
    {
      dayNum: 1, id: "plan-d01", date: "2026-12-09", dow: "T4", week: 1,
      subjects: ["XSTK", "DSA"],
      badge: "Khởi động muộn · Bù ngủ đến 11:30",
      isExamDay: false,
      morning: "🌙 NGỦ BÙ ĐẾN 11:30 (lúc đặt lịch là 03:46 sáng). Cấm cày cố thiếu ngủ — ngủ đủ ~7.5–8h, ăn trưa gọn, KHÔNG ngủ trưa để tối nay vào giấc 23:30.",
      afternoon: "13:30–17:00 | XSTK: Học trọn 5 Unit Tuần 01 trên StudyHub (week-01.html) + làm tay Bài 1–6 của problem_set_01.",
      evening: "19:00–21:45 | XSTK: Làm nốt Bài 7–10 problem_set_01. · DSA: Làm 50% bài Core LO Tuần 10 (BST & 2-3 tree, tạm gác bài dấu *).",
      recall: "21:45–22:30 | Lật 8 Thẻ Bẫy XSTK Tuần 01 (traps.html), ghi nháp A4 bảng phân loại biến & 4 khẳng định. Tắt màn hình 22:45, ngủ 23:15–23:30."
    },
    {
      dayNum: 2, id: "plan-d02", date: "2026-12-10", dow: "T5", week: 1,
      subjects: ["DSA", "VLDC2", "CSDL"],
      badge: "Vào kỷ luật 07:00 · Hạn phản hồi lịch thi",
      isExamDay: false,
      morning: "07:45–11:15 | DSA: Hoàn tất 100% bài Core LO Tuần 10 (LLRB & 4 ca xoay AVL, đối chiếu Bài tập Tuần 9–11). Kiểm tra lại lịch thi dự kiến (hạn phản hồi PĐT).",
      afternoon: "14:00–17:30 | VLDC2: Học Bài 1 phần 1 (1.4 Điện trường & Lực điện [BT], 1.5 Đường sức [LT]) + làm câu 1.4 trong BTTT Tuần 1.",
      evening: "19:30–22:15 | CSDL: Xử trọn Chặng 1 (Chương 1 Nhập môn CSDL + LAB01 cấu hình MySQL 8 utf8mb4 + Câu hỏi ôn tập Ch.1). Hỏi cô Trang lịch/hình thức Mục III.",
      recall: "22:15–22:55 | D+1 XSTK Tuần 01 (nhẩm 3 bẫy Freedman & Simpson) + D+1 DSA Tuần 10 (tự vẽ lại 3 phép sửa LLRB & 4 ca AVL ra giấy trắng)."
    },
    {
      dayNum: 3, id: "plan-d03", date: "2026-12-11", dow: "T6", week: 1,
      subjects: ["XSTK", "VLDC2"],
      badge: "Học XSTK T02 + Xong Bài 1 VLDC2",
      isExamDay: false,
      morning: "07:45–11:15 | XSTK: Học trọn week02.pdf (Bảng liên hợp, tỷ lệ biên/đồng thời/có điều kiện, hình dạng phân phối, mean/median, SD/IQR).",
      afternoon: "14:00–17:30 | VLDC2: Xong Bài 1 phần 2 (1.6 Lưỡng cực [LT], 2.2 Định luật Gauss cầu/trụ/phẳng [BT]) + giải trọn phần 2.2 trong BTTT Tuần 1.",
      evening: "19:30–22:15 | XSTK: Giải trọn bộ bài trong problem_set_02 (tính tỷ lệ có điều kiện, đọc box plot/histogram, biện luận độ lệch).",
      recall: "22:15–22:55 | D+1 VLDC2 Bài 1 (viết lại điều kiện đối xứng Gauss & chứng minh E trên mặt đẳng thế) + chép lỗi sai vào Sổ Sao Đỏ."
    },
    {
      dayNum: 4, id: "plan-d04", date: "2026-12-12", dow: "T7", week: 1,
      subjects: ["DSA", "CSDL"],
      badge: "Xong Tuần 11 DSA + Chặng 2 CSDL",
      isExamDay: false,
      morning: "07:45–11:15 | DSA: Học 34HashTables.pdf (Separate Chaining vs Linear Probing, hệ số tải α, rehashing) + làm trọn Core LO Bảng băm Tuần 11.",
      afternoon: "14:00–17:30 | CSDL: Học Chặng 2 (Chương 3 mục 3.1, 3.2, 3.3.1: siêu khóa, khóa dự tuyển, toàn vẹn thực thể & tham chiếu).",
      evening: "19:30–22:15 | CSDL: Gõ thực hành đối chiếu lại LAB02 (DDL PK/FK/CHECK chuẩn MySQL 8) + LAB09 (INSERT/UPDATE/DELETE & CASCADE/RESTRICT).",
      recall: "22:15–22:55 | D+3 XSTK Tuần 01 + D+1 DSA Hash (nhẩm xác suất cụm trong Linear Probing & phân biệt siêu khóa vs khóa tối thiểu)."
    },
    {
      dayNum: 5, id: "plan-d05", date: "2026-12-13", dow: "CN", week: 1,
      subjects: ["XSTK", "VLDC2", "CSDL"],
      badge: "Xong XSTK T03 + Bài 2 VLDC2",
      isExamDay: false,
      morning: "07:45–11:15 | XSTK: Học week03.pdf (Grammar of Graphics, pipeline lọc/nhóm pandas, đọc hiểu plotnine).",
      afternoon: "14:00–17:30 | VLDC2: Học trọn Bài 2 (3.3 Bề mặt đẳng thế [LT], 4.4 Điện môi trong tụ khi ngắt nguồn vs nối nguồn [LT]) + đọc lướt BTTT Tuần 2.",
      evening: "19:30–22:15 | XSTK: Giải problem_set_03 (tập trung đọc hiểu code pandas/plotnine). · CSDL: Làm sạch câu hỏi Ch.3 mục 3.1–3.2 trong sách.",
      recall: "22:15–22:55 | D+1 VLDC2 Bài 2 (kẻ bảng 5 đại lượng Q, U, C, E, W khi chèn điện môi κ) + D+3 DSA Tuần 10."
    },
    {
      dayNum: 6, id: "plan-d06", date: "2026-12-14", dow: "T2", week: 1,
      subjects: ["XSTK", "DSA"],
      badge: "Công bố Lịch thi chính thức + Chốt Cụm 1 XSTK",
      isExamDay: false,
      morning: "07:45–11:15 | KIỂM TRA LỊCH THI CHÍNH THỨC PĐT (14/12). · XSTK: Học week04.pdf (Hệ số tương quan r, Hồi quy tuyến tính đơn & bội, R², phần dư).",
      afternoon: "14:00–17:30 | DSA: Học 41UndirectedGraphs.pdf (Biểu diễn đồ thị, DFS, BFS, Connected Components) + làm trọn Core LO Tuần 12.",
      evening: "19:30–22:15 | XSTK: Giải trọn problem_set_04 — CHỐT XONG CỤM 1 (Tuần 01–04 · 20% điểm cuối kỳ).",
      recall: "22:15–22:55 | D+1 XSTK T04 (viết nháp công thức b₀, b₁, tính chất r & ngoại suy) + D+1 DSA DFS vs BFS."
    },
    {
      dayNum: 7, id: "plan-d07", date: "2026-12-15", dow: "T3", week: 1,
      subjects: ["VLDC2", "CSDL", "EXAM"],
      badge: "Bài 3 VLDC2 + Tổng duyệt Tuần 1",
      isExamDay: false,
      morning: "07:45–11:15 | VLDC2: Học Bài 3 (Tuần 3 chỉ Ch.6: 6.2 Quy tắc Kirchhoff & 6.3 Mạch R-C nạp/phóng tụ [BT]) + làm nửa đầu câu Ch.6 trong BTTT Tuần 3.",
      afternoon: "14:00–17:30 | CSDL: Học Chặng 3A Đại số Quan hệ (σ, π, ρ, ∪, ∩, −) + làm đối chiếu LAB03, LAB04, LAB05 trên MySQL 8.",
      evening: "19:30–22:15 | 🛡️ TỔNG DUYỆT TRỘN TUẦN 1 (90'): Tự làm không mở sách 2 câu XSTK T1–4 + 1 bài Gauss/RC + 1 bài cây AVL/Hash + 1 bài khóa/SELECT CSDL.",
      recall: "22:15–22:55 | Chấm lỗi tổng duyệt, cập nhật Sổ Sao Đỏ của cả 4 môn. Rà lại tiến độ Tuần 1 trước khi ngủ."
    },

    /* ===================== TUẦN 2: 16/12 – 22/12/2026 ===================== */
    {
      dayNum: 8, id: "plan-d08", date: "2026-12-16", dow: "T4", week: 2,
      subjects: ["XSTK", "VLDC2", "CSDL"],
      badge: "Mở Cụm 2 XSTK + Xong R-C VLDC2",
      isExamDay: false,
      morning: "07:45–11:15 | XSTK: Học week05.pdf (Xác suất tiên đề, điều kiện, quy tắc nhân/cộng, Bayes, phân biệt xung khắc vs độc lập).",
      afternoon: "14:00–17:30 | VLDC2: Làm nốt toàn bộ bài tập Kirchhoff & Mạch R-C trong BTTT Tuần 3 (luyện chuẩn trình bày tự luận từng bước phương trình vòng).",
      evening: "19:30–22:15 | XSTK: Giải trọn problem_set_05. · CSDL: Học Chặng 3B (Tích ×, θ-join, Natural Join, Outer Join) ↔ LAB07.",
      recall: "22:15–22:55 | D+1 XSTK T05 (phân biệt A∩B=∅ với P(A∩B)=P(A)P(B)) + D+1 VLDC2 (nghiệm q(t), i(t) lúc t=0 và t→∞)."
    },
    {
      dayNum: 9, id: "plan-d09", date: "2026-12-17", dow: "T5", week: 2,
      subjects: ["DSA", "VLDC2"],
      badge: "Đồ thị có hướng DSA + Bài 4 VLDC2",
      isExamDay: false,
      morning: "07:45–11:15 | DSA: Học 42DirectedGraphs.pdf (Digraph DFS/BFS, Topological Sort, Kosaraju-Sharir SCC) + làm Core LO Tuần 13.",
      afternoon: "14:00–17:30 | VLDC2: Học trọn Bài 4 (7.1 Từ trường [LT], 7.2 Đường sức & Từ thông [LT], 7.3 Hạt mang điện trong B [BT], 7.5 Lực từ dây dẫn [BT]).",
      evening: "19:30–22:15 | VLDC2: Giải toàn bộ các câu thuộc 7.3 & 7.5 trong BTTT Tuần 5 (quỹ đạo tròn/xoắn ốc, bộ lọc vận tốc, dây cong).",
      recall: "22:15–22:55 | D+1 DSA Digraph (thứ tự Postorder ngược cho Topo & Kosaraju) + D+1 VLDC2 (Gauss từ trường = 0 & chiều q(v×B))."
    },
    {
      dayNum: 10, id: "plan-d10", date: "2026-12-18", dow: "T6", week: 2,
      subjects: ["XSTK", "CSDL"],
      badge: "XSTK T06 + SQL GROUP BY/HAVING",
      isExamDay: false,
      morning: "07:45–11:15 | XSTK: Học week06 (1).pdf (Biến ngẫu nhiên rời rạc, phân phối Nhị thức vs Siêu bội, Poisson, hàm CDF).",
      afternoon: "14:00–17:30 | CSDL: Học Chặng 3C (Hàm gộp & Gom nhóm ℱ) ↔ gõ LAB06 (GROUP BY, HAVING, bẫy ONLY_FULL_GROUP_BY & sửa công thức SUM(priceEach*quantityOrdered)).",
      evening: "19:30–22:15 | XSTK: Giải trọn problem_set_06 (phân biệt rõ lấy mẫu có hoàn lại Nhị thức vs không hoàn lại Siêu bội).",
      recall: "22:15–22:55 | D+3 XSTK T05 + D+1 XSTK T06 + D+1 CSDL (thứ tự thực thi mệnh đề SQL: FROM→WHERE→GROUP BY→HAVING→SELECT→ORDER BY)."
    },
    {
      dayNum: 11, id: "plan-d11", date: "2026-12-19", dow: "T7", week: 2,
      subjects: ["DSA", "VLDC2", "CSDL"],
      badge: "MST DSA + Bài 5 VLDC2 + Phép chia SQL",
      isExamDay: false,
      morning: "07:45–11:15 | DSA: Học 43MinimumSpanningTrees.pdf (Tính chất Cut, Kruskal dùng Union-Find, Prim Lazy & Eager) + làm Core LO Tuần 14.",
      afternoon: "14:00–17:30 | VLDC2: Học & giải trọn Bài 5 (8.1 Điện tích chuyển động [BT], 8.3 Dây dẫn thẳng [BT], 8.4 Vòng dây tròn [BT]) + giải câu Ch.8 trong BTTT Tuần 5.",
      evening: "19:30–22:15 | CSDL: Học Chặng 3D (Phép chia ÷ 'với mọi' trong ĐSQH + Subquery/EXISTS) ↔ LAB08 + Giải BT ĐSQH cuối Ch.3. — XONG TRỌN LAB01–09!",
      recall: "22:15–22:55 | D+1 DSA MST (chạy tay trace Cut & cạnh chọn) + D+1 CSDL (công thức viết phép chia ĐSQH và 2×NOT EXISTS)."
    },
    {
      dayNum: 12, id: "plan-d12", date: "2026-12-20", dow: "CN", week: 2,
      subjects: ["XSTK", "DSA"],
      badge: "Chốt Cụm 2 XSTK + Xong Đường đi ngắn nhất DSA",
      isExamDay: false,
      morning: "07:45–11:15 | XSTK: Học week07 (2).pdf (Kỳ vọng, Phương sai, biến i.i.d., Box model tổng/trung bình, phân phối chuẩn & Định lý giới hạn trung tâm CLT).",
      afternoon: "14:00–17:30 | DSA: Học 44ShortestPaths.pdf (Dijkstra cạnh không âm, DAG SP thứ tự Topo, Bellman-Ford chu trình âm) + làm trọn Core LO Tuần 15.",
      evening: "19:30–22:15 | XSTK: Giải trọn problem_set_07 — CHỐT XONG CỤM 2 (Tuần 05–07 · 20% điểm cuối kỳ) + làm thử Midterm_Review.pdf.",
      recall: "22:15–22:55 | D+1 XSTK CLT (phân biệt SD của mẫu vs SE của trung bình tổng/tỷ lệ) + D+1 DSA (so sánh 3 thuật toán Shortest Path)."
    },
    {
      dayNum: 13, id: "plan-d13", date: "2026-12-21", dow: "T2", week: 2,
      subjects: ["VLDC2", "CSDL"],
      badge: "Bài 6 VLDC2 (Ch.9 Maxwell) + Chặng 4 ER/EER",
      isExamDay: false,
      morning: "07:45–11:15 | VLDC2: Học trọn Bài 6 (Cả Ch.9: 9.1→9.7 — 100% TỰ LUẬN LÝ THUYẾT: Thí nghiệm cảm ứng, Faraday, Lenz, E xoáy, Dòng xoáy, Dòng điện dịch & 4 PT Maxwell).",
      afternoon: "14:00–17:30 | CSDL: Học Chặng 4 (Chương 2: Thiết kế ER Chen vs Crow's foot vs (min,max), thực thể yếu, bậc 3; EER kế thừa d/o, total/partial, category).",
      evening: "19:30–22:15 | CSDL: Thực hành MySQL Workbench TH10 (Reverse Engineer classicmodels) + vẽ bài tập TRƯỜNG, THƯ VIỆN cuối Ch.2. · VLDC2: Đọc lướt bài tập Ch.9 (30').",
      recall: "22:15–22:55 | D+1 VLDC2 Ch.9 (viết đủ 4 phương trình Maxwell dạng tích phân & ý nghĩa vật lý) + D+1 CSDL (bẫy đọc ngược chiều Chen vs (min,max))."
    },
    {
      dayNum: 14, id: "plan-d14", date: "2026-12-22", dow: "T3", week: 2,
      subjects: ["DSA", "CSDL", "EXAM"],
      badge: "Vòng ôn DSA T1–2 + Chặng 5 Ánh xạ + Tổng duyệt Tuần 2",
      isExamDay: false,
      morning: "07:45–11:15 | DSA: Vòng lại ôn & làm Core LO Tuần 01 (Union-Find: Quick-Find, Quick-Union, Weighted + Path Compression) + Tuần 02 (Phân tích độ phức tạp ~, Big-O).",
      afternoon: "14:00–17:30 | CSDL: Học trọn Chặng 5 (7 bước chuyển ER → Quan hệ + bù mục 3.5 các phương án 8A–8D EER → Quan hệ) + ánh xạ tay CONGTY, TRƯỜNG, THƯ VIỆN.",
      evening: "19:30–22:15 | 🛡️ TỔNG DUYỆT TRỘN TUẦN 2 (90'): Bốc ngẫu nhiên câu cũ Tuần 1 + làm 1 bài CLT + 1 bài Prim/Dijkstra + 1 bài Từ trường + 1 bài ánh xạ ER→SQL.",
      recall: "22:15–22:55 | Cập nhật Sổ Sao Đỏ của cả 4 môn + kiểm tra bảng tiến độ (đến đây đã xong sạch 100% bài sau giữa kỳ DSA & 100% SQL/ER CSDL!)."
    },

    /* ===================== TUẦN 3: 23/12 – 29/12/2026 ===================== */
    {
      dayNum: 15, id: "plan-d15", date: "2026-12-23", dow: "T4", week: 3,
      subjects: ["XSTK", "DSA"],
      badge: "Vào Cụm 3 (40% XSTK): Tuần 09 CI + DSA T3–4",
      isExamDay: false,
      morning: "07:45–11:15 | XSTK: Học sâu week09.pdf (Mẫu → Quần thể, nguồn sai số lấy mẫu, phân phối lấy mẫu, SE, Khoảng tin cậy CI cho trung bình & tỷ lệ).",
      afternoon: "14:00–17:30 | DSA: Vòng lại ôn & làm Core LO Tuần 03 (Stack, Queue, Resizing Array, Linked List) + Tuần 04 (Selection, Insertion, Shellsort).",
      evening: "19:30–22:15 | XSTK: Giải trọn problem_set_09 (luyện kỹ câu diễn giải đúng ý nghĩa “95% tin cậy” — không viết nhầm xác suất của tham số cố định!).",
      recall: "22:15–22:55 | D+1 XSTK T09 (tự viết 3 mẫu diễn giải CI chuẩn A+) + D+1 DSA (so sánh bất biến Insertion vs Selection sort)."
    },
    {
      dayNum: 16, id: "plan-d16", date: "2026-12-24", dow: "T5", week: 3,
      subjects: ["XSTK", "VLDC2"],
      badge: "XSTK Tuần 10 (Bootstrap/p-value) + VLDC2 Bài 7.1",
      isExamDay: false,
      morning: "07:45–11:15 | XSTK: Học sâu week10_ver2.pdf / week10.pdf (Bootstrap resampling, cấu trúc kiểm định giả thuyết H₀/Hₐ, thống kê kiểm định & bản chất p-value).",
      afternoon: "14:00–17:30 | VLDC2: Học Bài 7 phần 1 (12.1, 12.2 Sóng điện từ phẳng [LT]; 13.1 Bản chất ánh sáng, 13.4 Tán sắc, 13.7 Huygens [LT] — 100% Tự luận Lý thuyết).",
      evening: "19:30–22:15 | XSTK: Giải trọn problem_set_10 (nắm chắc các câu bẫy hiểu nhầm p-value = P(H₀ đúng)).",
      recall: "22:15–22:55 | D+1 XSTK T10 (Blurting định nghĩa p-value bằng 1 câu chuẩn) + D+1 VLDC2 (tam diện thuận E×B chỉ chiều truyền, chiều tăng chiết suất)."
    },
    {
      dayNum: 17, id: "plan-d17", date: "2026-12-25", dow: "T6", week: 3,
      subjects: ["XSTK", "VLDC2"],
      badge: "Chốt Cụm 3 (40% XSTK) + Xong 30/30 mục VLDC2!",
      isExamDay: false,
      morning: "07:45–11:15 | XSTK: Học week11.pdf (Kiểm định nhiều tỷ lệ Chi-square, 1 phía vs 2 phía, mức ý nghĩa α, Sai lầm loại I/II & Lực kiểm định Power).",
      afternoon: "14:00–17:30 | VLDC2: Học & giải trọn Bài 7 phần 2 (14.2 Giao thoa 2 nguồn, 14.3 Cường độ vân, 14.4 Bản mỏng [BT]) + làm hết câu Ch.14 BTTT Tuần 11.",
      evening: "19:30–22:15 | XSTK: Giải trọn problem_set_11 — HOÀN TẤT CỤM 3 (40% điểm thi cuối kỳ!).",
      recall: "22:15–22:55 | D+1 XSTK T11 (bảng 2×2 Sai lầm I/II & quan hệ α–β–Power) + D+1 VLDC2 (điều kiện đảo pha π bản mỏng). 🎉 Đã xong 30/30 mục VLDC2!"
    },
    {
      dayNum: 18, id: "plan-d18", date: "2026-12-26", dow: "T7", week: 3,
      subjects: ["DSA", "CSDL"],
      badge: "Vòng ôn Merge/Quick DSA + Chặng 6 Chuẩn hóa CSDL",
      isExamDay: false,
      morning: "07:45–11:15 | DSA: Vòng lại ôn & làm Core LO Tuần 05–06 (Mergesort top-down/bottom-up, Quicksort phân hoạch Hoare/3-way, tính ổn định).",
      afternoon: "14:00–17:30 | CSDL: Học trọn Chặng 6A (Ch.4: 4 dị thường, tiên đề Armstrong, bao đóng X⁺, tìm MỌI khóa dự tuyển, phủ tối thiểu 3 bước).",
      evening: "19:30–22:15 | CSDL: Học & giải trọn Chặng 6B (1NF→2NF→3NF→BCNF phân biệt theo PK 4.3 vs tổng quát 4.4.1, thuật toán tổng hợp 3NF & phân rã BCNF). 🎉 XONG 100% CSDL!",
      recall: "22:15–22:55 | D+1 CSDL Ch.4 (viết nháp đủ 3 bước phủ tối thiểu & bẫy 3NF vs BCNF) + D+3 XSTK Cụm 3."
    },
    {
      dayNum: 19, id: "plan-d19", date: "2026-12-27", dow: "CN", week: 3,
      subjects: ["XSTK", "DSA", "VLDC2"],
      badge: "XSTK T12 + Xong vòng DSA T1–9 + Đề mẫu VLDC2 #1",
      isExamDay: false,
      morning: "07:45–11:15 | XSTK: Học week12 (1).pdf (Suy luận nhân quả, kết quả phản thực tế Counterfactuals, thí nghiệm RCT & đối chứng) + giải problem_set_12.",
      afternoon: "14:00–17:30 | DSA: Vòng lại ôn & làm Core LO Tuần 07 (Binary Heap, Heapsort) + Tuần 09 (Symbol Tables, BST xóa Hibbard, Floor/Rank/LCA). 🎉 XONG 100% LÝ THUYẾT & CORE LO 14 TUẦN DSA!",
      evening: "19:30–22:15 | VLDC2: Giải bấm giờ Đề mẫu tự luận #1 từ thư mục Drive; chấm từng bước trình bày & ghi lỗi vào Sổ Sao Đỏ.",
      recall: "22:15–22:55 | D+1 XSTK T12 (tại sao RCT cân bằng được nhiễu chưa đo) + D+3 CSDL Chuẩn hóa (làm 1 bài tìm khóa & BCNF ngắn)."
    },
    {
      dayNum: 20, id: "plan-d20", date: "2026-12-28", dow: "T2", week: 3,
      subjects: ["XSTK", "CSDL"],
      badge: "XSTK T13 + Diễn tập tổng hợp CSDL",
      isExamDay: false,
      morning: "07:45–11:15 | XSTK: Học week13.pdf (Nhân quả trong nghiên cứu quan sát, biến nhiễu Confounding, thiết kế trước–sau & bắt cặp) + giải problem_set_13.",
      afternoon: "14:00–17:30 | CSDL: Tổng luyện bộ bài tập Chuẩn hóa cuối Ch.4 (tr. 122–123) + bài nâng cao Elmasri Ch.14–15 (phân biệt BCNF mất phụ thuộc vs 3NF).",
      evening: "19:30–22:15 | CSDL: Diễn tập full 3 lớp (1 bài vẽ ER/EER + 1 bài viết ĐSQH & SQL + 1 bài chuẩn hóa 3NF/BCNF từ đầu đến cuối).",
      recall: "22:15–22:55 | D+1 XSTK T13 + Quét lại Thẻ Bẫy Cụm 3 (p-value, sai lầm loại I/II, khoảng tin cậy)."
    },
    {
      dayNum: 21, id: "plan-d21", date: "2026-12-29", dow: "T3", week: 3,
      subjects: ["XSTK", "EXAM"],
      badge: "Xong XSTK T14–15 · MỐC CHỐT 100% KIẾN THỨC 4 MÔN!",
      isExamDay: false,
      morning: "07:45–11:15 | XSTK: Kéo & học week14.pdf + week15.pdf từ Portal (Hồi quy dự đoán bình phương tối thiểu, Overfitting, Train/Test & Hồi quy Logistic).",
      afternoon: "14:00–17:30 | XSTK: Giải trọn problem_set_14 & problem_set_15 — 🎉 CHỐT XONG 100% 15 TUẦN XSTK!",
      evening: "19:30–22:15 | 🛡️ TỔNG DUYỆT TRỘN TUẦN 3 (90'): Bốc đề ngẫu nhiên cả 4 môn (kiểm định XSTK + đồ thị/cây DSA + quang/từ VLDC2 + chuẩn hóa CSDL).",
      recall: "22:15–22:55 | Chốt Sổ Sao Đỏ giai đoạn học mới. Từ ngày mai (30/12) chuyển 100% sang chế độ Luyện đề, vá lỗ hổng & bài mở rộng!"
    },

    /* ===================== TUẦN 4: 30/12/2026 – 05/01/2027 ===================== */
    {
      dayNum: 22, id: "plan-d22", date: "2026-12-30", dow: "T4", week: 4,
      subjects: ["VLDC2", "DSA"],
      badge: "Đề mẫu VLDC2 #2 + Bài mở rộng DSA Tuần 10–13",
      isExamDay: false,
      morning: "07:45–11:15 | VLDC2: Giải bấm giờ Đề mẫu tự luận #2 từ Drive (làm giấy thật, bấm đồng hồ đúng thời gian thi, không nhìn công thức).",
      afternoon: "14:00–17:30 | DSA: Làm các bài tập thường còn lại & thử sức 2–3 bài dấu * quan trọng của Tuần 10–13 (Cây cân bằng, Hash, Đồ thị).",
      evening: "19:30–22:15 | VLDC2: Tự chấm Đề mẫu #2 thật khắt khe (kiểm tra vẽ hình đường sức/mặt Gauss/đảo pha, đơn vị SI), làm lại ngay các câu sai.",
      recall: "22:15–22:55 | Blurting tờ A4 trắng: 18 mục Lý thuyết VLDC2 (Đẳng thế, Điện môi, Từ thông, cả Chương 9 Maxwell, Sóng ĐT, Tán sắc, Huygens)."
    },
    {
      dayNum: 23, id: "plan-d23", date: "2026-12-31", dow: "T5", week: 4,
      subjects: ["XSTK", "CSDL"],
      badge: "Giải đề CK2 XSTK 25–26 + Vấn đáp/SQL CSDL",
      isExamDay: false,
      morning: "07:45–11:15 | XSTK: Giải bấm giờ 90' Đề CK2 XSTK 2025-2026.pdf (tính tay với máy tính bỏ túi, tra bảng Z/t như đi thi thật).",
      afternoon: "14:00–17:30 | CSDL: Ôn kỹ 20 bẫy trắc nghiệm & vấn đáp (MySQL 8 NULL/JOIN/HAVING, phản ví dụ 2 dòng, 3NF PK vs tổng quát, EER 8A–8D).",
      evening: "19:30–22:15 | XSTK: Chấm kỹ Đề CK2 25–26, đối chiếu từng câu lập luận với mẫu chuẩn, đưa các lỗi mất điểm vào Sổ Sao Đỏ XSTK.",
      recall: "22:15–22:55 | D+1 VLDC2 Sao Đỏ + đọc lại toàn bộ Sổ tay Công thức XSTK (handbook.html)."
    },
    {
      dayNum: 24, id: "plan-d24", date: "2027-01-01", dow: "T6", week: 4,
      subjects: ["DSA", "VLDC2"],
      badge: "Đề thi thật DSA 2022 + Vá yếu VLDC2",
      isExamDay: false,
      morning: "07:45–11:15 | DSA: Giải bấm giờ Đề thi cuối kỳ thật DSA_FINAL_2022.pdf trên Portal (làm tay 100%, không dùng IDE).",
      afternoon: "14:00–17:30 | VLDC2: Luyện giải lại 5 dạng Bài tập trọng tâm khó nhất (Gauss trụ/cầu phân bố khối, Kirchhoff+RC quá độ, Biot–Savart vòng dây, Giao thoa bản mỏng).",
      evening: "19:30–22:15 | DSA: Chữa kỹ DSA_FINAL_2022.pdf, mở rộng làm bài thường/bài * Tuần 14–15 (Prim, Kruskal, Dijkstra, Bellman-Ford).",
      recall: "22:15–22:55 | D+1 XSTK (nhẩm lại toàn bộ 4 bước lập khoảng tin cậy & 4 bước kiểm định giả thuyết)."
    },
    {
      dayNum: 25, id: "plan-d25", date: "2027-01-02", dow: "T7", week: 4,
      subjects: ["XSTK", "DSA"],
      badge: "Giải Đề thi XSTK 2026 + Đề thật DSA 2023",
      isExamDay: false,
      morning: "07:45–11:15 | XSTK: Giải bấm giờ 90' Đề thi 2026.pdf (Ca 1 10/01/2026 — câu xác suất, Poisson, phân phối mũ, khoảng tin cậy, kiểm định tỷ lệ, hồi quy).",
      afternoon: "14:00–17:30 | DSA: Giải bấm giờ Đề thi cuối kỳ thật DSA_FINAL_2023.pdf trên Portal.",
      evening: "19:30–22:15 | Chấm & phân tích lỗi sai của cả 2 đề thi thật (XSTK 2026 + DSA 2023); vá ngay phần kiến thức hổng tương ứng.",
      recall: "22:15–22:55 | Blurting A4 trắng: 5 công thức xác suất–phân phối XSTK + bảng độ phức tạp Best/Avg/Worst mọi thuật toán DSA."
    },
    {
      dayNum: 26, id: "plan-d26", date: "2027-01-03", dow: "CN", week: 4,
      subjects: ["VLDC2", "CSDL"],
      badge: "Đề mẫu VLDC2 #3 + Tổng kiểm tra CSDL (Mốc 03/01)",
      isExamDay: false,
      morning: "07:45–11:15 | VLDC2: Giải bấm giờ Đề mẫu tự luận #3 từ Drive (kiểm tra tốc độ trình bày cả phần Lý thuyết lẫn Bài tập).",
      afternoon: "14:00–17:30 | CSDL: Tự thi thử CSDL trong 90' (vẽ EER + ánh xạ 7 bước + 4 câu ĐSQH/SQL phức tạp + tìm mọi khóa & tách BCNF) — khóa chắc nền CSDL.",
      evening: "19:30–22:15 | DSA: Làm bù nốt các bài tập ôn tập Tuần 01–09 còn vướng trong BaiTapTuan1DenTuan3 & BaiTapTuan4DenTuan7.",
      recall: "22:15–22:55 | 🔒 MỐC 03/01: Đóng gói 4 tờ Sổ Sao Đỏ gọn nhẹ (mỗi môn 1 tờ duy nhất) chuẩn bị bước vào Tuần nước rút."
    },
    {
      dayNum: 27, id: "plan-d27", date: "2027-01-04", dow: "T2", week: 4,
      subjects: ["VLDC2", "XSTK", "DSA"],
      badge: "Gối đầu ngược lịch: Neo chặt VLDC2 & XSTK",
      isExamDay: false,
      morning: "07:45–11:15 | VLDC2 (Gối đầu trước tuần thi): Tổng rà lại trọn bộ 18 mục Lý thuyết + làm lại toàn bộ câu Sao Đỏ trong 3 đề mẫu Drive.",
      afternoon: "14:00–17:30 | XSTK (Gối đầu trước tuần thi): Làm lại toàn bộ câu sai của Đề CK2 25–26 & Đề 2026, ôn kỹ Cụm 3 (40% điểm) & Cụm 4.",
      evening: "19:30–22:15 | DSA: Giải bấm giờ Đề thi cuối kỳ thật dsa2024.pdf trên Portal.",
      recall: "22:15–22:55 | Chấm dsa2024.pdf và khoanh vùng mọi chủ đề còn lấn cấn để đánh dứt điểm trong 4 ngày tới."
    },
    {
      dayNum: 28, id: "plan-d28", date: "2027-01-05", dow: "T3", week: 4,
      subjects: ["DSA", "EXAM"],
      badge: "Chữa dsa2024 + Tổng duyệt cuối trước tuần thi",
      isExamDay: false,
      morning: "07:45–11:15 | DSA: Rà toàn bộ tài liệu Ôn thi Tuần 15 (Google Doc Ôn thi + DSA_On_Thi.docx + Bài tập ôn tập tổng hợp.docx).",
      afternoon: "14:00–17:30 | DSA: Luyện tay không nhìn code 6 thao tác xương sống: QuickSort partition, Heap swim/sink, BST delete Hibbard, LLRB insert, AVL 4 ca, Dijkstra/Prim trace.",
      evening: "19:30–22:15 | 🛡️ TỔNG DUYỆT TRỘN TUẦN 4 (90'): Quét 4 tờ Sao Đỏ của cả 4 môn (mỗi môn 20' nhắc lại toàn bộ bẫy sai).",
      recall: "22:15–22:55 | Chuẩn bị tinh thần: từ ngày mai 06/01 dồn 80% hỏa lực cho Ca thi 1 (DSA), chỉ giữ 30–40' tối duy trì XSTK/VLDC2."
    },

    /* ===================== TUẦN 5: 06/01 – 12/01/2027 ===================== */
    {
      dayNum: 29, id: "plan-d29", date: "2027-01-06", dow: "T4", week: 5,
      subjects: ["DSA", "XSTK"],
      badge: "Nước rút DSA (Còn 3 ngày) · Duy trì XSTK",
      isExamDay: false,
      morning: "07:45–11:15 | DSA (80% hỏa lực): Tổng ôn nửa đầu kỳ (Tuần 1–7): Union-Find, Độ phức tạp ~, Stack/Queue, Sorts (tính ổn định, in-place), Heap/Priority Queue.",
      afternoon: "14:00–17:30 | DSA: Làm lại toàn bộ các câu trắc nghiệm & tự luận nửa đầu kỳ trong 3 đề 2022–2024 và Bài tập ôn tập tổng hợp.",
      evening: "19:30–22:15 | DSA: Rà các bẫy độ phức tạp trường hợp xấu nhất/trung bình & chứng minh bất biến.",
      recall: "22:15–22:55 | Duy trì chống quên (35'): Lật toàn bộ Kho Thẻ Bẫy XSTK (traps.html) + nhẩm lại khung lập luận Cụm 3."
    },
    {
      dayNum: 30, id: "plan-d30", date: "2027-01-07", dow: "T5", week: 5,
      subjects: ["DSA", "VLDC2"],
      badge: "Nước rút DSA (Còn 2 ngày) · Duy trì VLDC2",
      isExamDay: false,
      morning: "07:45–11:15 | DSA: Tổng ôn nửa sau kỳ (Tuần 9–15): BST, Cây 2-3, LLRB (tương ứng 1-1), AVL, Hash Tables, DFS/BFS/Topo/SCC, Prim/Kruskal, Dijkstra/Bellman-Ford.",
      afternoon: "14:00–17:30 | DSA: Tự vẽ trace bằng tay 4 bộ test chuẩn: LLRB, AVL, Kosaraju SCC, Dijkstra & Prim (giống format câu tự luận đề 2022–2024).",
      evening: "19:30–22:15 | DSA: Tổng hợp & làm lại toàn bộ câu nằm trong tờ Sao Đỏ DSA cho đến khi không vấp câu nào.",
      recall: "22:15–22:55 | Duy trì chống quên (35'): Đọc lướt tờ phao 30 mục VLDC2 + 4 phương trình Maxwell."
    },
    {
      dayNum: 31, id: "plan-d31", date: "2027-01-08", dow: "T6", week: 5,
      subjects: ["DSA"],
      badge: "Trước ngày thi DSA · Ngủ sớm 22:30",
      isExamDay: false,
      morning: "07:45–11:15 | DSA: Đọc lại 1 lượt các Learning Outcomes từ Tuần 1→15, kiểm tra xem còn LO nào chưa tự tin thì vá ngay.",
      afternoon: "14:00–17:00 | DSA: Ôn nhẹ tờ Sao Đỏ + bảng so sánh Best/Avg/Worst & tính chất các CTDL; làm vài câu nháp nhanh giữ cảm giác tay.",
      evening: "19:00–21:15 | Chuẩn bị thẻ sinh viên, bút viết, kiểm tra lại giờ (08h00) & phòng thi (301,302)-B. Nghỉ đầu óc sớm.",
      recall: "21:15–22:00 | Thư giãn nhẹ, CẤM nhồi kiến thức mới. Lên giường ngủ trước 22:30 để sáng 09/01 tỉnh táo 100%!"
    },
    {
      dayNum: 32, id: "plan-d32", date: "2027-01-09", dow: "T7", week: 5,
      subjects: ["DSA", "XSTK", "EXAM"],
      badge: "🎯 THI DSA 08h00 · Mở màn 48h XSTK!",
      isExamDay: true,
      morning: "07:00 Dậy sớm ăn sáng nhẹ · 08h00 🎯 THI CUỐI KỲ DSA (261_UET.CS1058 9) tại Phòng (301,302)-B (Thi viết TL). Thi xong nghỉ ăn trưa, chợp mắt 45'.",
      afternoon: "14:30–17:30 | Chuyển 100% hỏa lực sang XSTK (48h Sprint): Quét nhanh toàn bộ Cụm 1 (Tuần 1–4) + Cụm 2 (Tuần 5–7: xác suất, phân phối, Box model, CLT).",
      evening: "19:30–22:15 | XSTK: Giải lại các câu Xác suất, Biến ngẫu nhiên, Poisson & Phân phối mũ trong Đề CK2 25–26 & Đề 2026.",
      recall: "22:15–22:55 | Lật lại Kho Thẻ Bẫy XSTK + ngủ đủ giấc 23:30–07:00 (còn 1 ngày nguyên vẹn 10/01!)."
    },
    {
      dayNum: 33, id: "plan-d33", date: "2027-01-10", dow: "CN", week: 5,
      subjects: ["XSTK"],
      badge: "48h Toàn lực XSTK (Cụm 3 = 40% + Cụm 4)",
      isExamDay: false,
      morning: "07:45–11:15 | XSTK: Tổng tấn công Cụm 3 (40% điểm thi — Tuần 09–11): Khoảng tin cậy, SE vs SD, Bootstrap, Kiểm định giả thuyết, p-value, Chi-square, Sai lầm I/II & Power.",
      afternoon: "14:00–17:30 | XSTK: Tổng ôn Cụm 4 (20% — Tuần 12–15: RCT, Confounding, Hồi quy dự đoán, Overfitting, Logistic) + ôn lại kỹ phần đọc hiểu code Python.",
      evening: "19:30–22:00 | XSTK: Giải lại toàn bộ câu từng sai trong Sổ Sao Đỏ XSTK + đọc thuộc khung diễn giải tự luận chuẩn điểm tối đa.",
      recall: "22:00–22:30 | Kiểm tra máy tính bỏ túi, thẻ SV, ngủ trước 23:00 để đầu óc sắc bén cho chiều 11/01."
    },
    {
      dayNum: 34, id: "plan-d34", date: "2027-01-11", dow: "T2", week: 5,
      subjects: ["XSTK", "VLDC2", "EXAM"],
      badge: "🎯 THI XSTK 13h00 · Tối mở màn 44h VLDC2!",
      isExamDay: true,
      morning: "08:00–10:30 | XSTK (Ôn nhẹ): Đọc Sổ tay Công thức (handbook.html), tập tra bảng chuẩn Z & Student t, nghỉ ăn trưa + chợp mắt 20' trước giờ G.",
      afternoon: "13h00 🎯 THI CUỐI KỲ XSTK (261_UET.MAT1052 9) tại Phòng (204,205)-B (Thi viết TL). Sau khi thi về nghỉ ngơi hoàn toàn tới 19:00.",
      evening: "19:30–22:15 | Chuyển 100% sang VLDC2 (44h Sprint): Tổng rà 18 mục Lý thuyết Tự luận (4 cụm LT: Đường sức/Lưỡng cực/Đẳng thế/Điện môi, Từ trường/Từ thông, cả Ch.9 Maxwell, Sóng ĐT/Ánh sáng/Tán sắc/Huygens).",
      recall: "22:15–22:55 | Nhẩm lại & tự vẽ các hình bắt buộc cho câu tự luận Lý thuyết VLDC2; ngủ đủ 23:30–07:00."
    },
    {
      dayNum: 35, id: "plan-d35", date: "2027-01-12", dow: "T3", week: 5,
      subjects: ["VLDC2"],
      badge: "44h Toàn lực VLDC2 (12 mục Bài tập + Đề mẫu)",
      isExamDay: false,
      morning: "07:45–11:15 | VLDC2: Luyện giải tay cả 5 Chuyên đề Bài tập (BT1 Gauss, BT2 Kirchhoff+RC, BT3 Hạt & Dây trong B, BT4 Biot–Savart dây thẳng/vòng tròn, BT5 Giao thoa & Bản mỏng).",
      afternoon: "14:00–17:30 | VLDC2: Giải lại toàn bộ các câu trong 3 đề mẫu tự luận Drive + kiểm tra quy ước dấu, vectơ & đơn vị SI.",
      evening: "19:30–22:00 | VLDC2: Ôn trọn tờ Sao Đỏ VLDC2 + rà lại khung trình bày 3 bước tự luận cho cả 12 mục Bài tập & 18 mục Lý thuyết.",
      recall: "22:00–22:30 | Chuẩn bị máy tính bỏ túi, thước kẻ (để vẽ mặt Gauss/tia sáng đẹp), ngủ sớm trước 23:00."
    },

    /* ===================== TUẦN 6: 13/01 – 19/01/2027 ===================== */
    {
      dayNum: 36, id: "plan-d36", date: "2027-01-13", dow: "T4", week: 6,
      subjects: ["VLDC2", "CSDL", "EXAM"],
      badge: "🎯 THI VLDC2 13h00 · Xong 3 môn thi viết!",
      isExamDay: true,
      morning: "08:00–10:30 | VLDC2 (Ôn nhẹ): Đọc lướt tờ công thức 30 mục & lưu ý bẫy đảo pha bản mỏng, mạch RC, chiều lực từ; ăn trưa + nghỉ 20'.",
      afternoon: "13h00 🎯 THI CUỐI KỲ VLDC2 (261_UET.PHY1096 9) tại Phòng (203,204)-B (Thi viết TL).",
      evening: "19:30–21:30 | 🛌 HỒI SỨC SAU 3 CA THI LIÊN HOÀN. Chỉ cần xem nhẹ lịch đánh giá/vấn đáp CSDL Mục III của cô Trang (và lịch THL1057 nếu đã có).",
      recall: "21:30–23:00 | Ngủ sâu phục hồi hoàn toàn thể lực."
    },
    {
      dayNum: 37, id: "plan-d37", date: "2027-01-14", dow: "T5", week: 6,
      subjects: ["CSDL"],
      badge: "Toàn lực CSDL Mục III — Ngày 1 (ER/EER & Ánh xạ)",
      isExamDay: false,
      morning: "08:00–11:15 | CSDL: Tổng rà Chặng 4 (Vẽ ER/EER đúng ký hiệu Chen, Crow's foot & (min,max), thực thể yếu, phân biệt subclass chia sẻ vs category).",
      afternoon: "14:00–17:30 | CSDL: Tổng rà Chặng 5 (Ánh xạ 7 bước ER + 8A–8D EER → Lược đồ quan hệ) + tự làm lại hoàn chỉnh sơ đồ CONGTY, TRƯỜNG, THƯ VIỆN.",
      evening: "19:30–21:45 | CSDL: Thực hành gõ lại DDL & kiểm tra ràng buộc khóa ngoại trên MySQL Workbench/MySQL 8 (nếu cô kiểm tra vấn đáp thực hành/dự án).",
      recall: "21:45–22:30 | Điểm danh mọi bẫy ký hiệu ER/EER và trường hợp đặt khóa ngoại ở quan hệ 1:1 / M:N / N-ngôi."
    },
    {
      dayNum: 38, id: "plan-d38", date: "2027-01-15", dow: "T6", week: 6,
      subjects: ["CSDL"],
      badge: "Toàn lực CSDL Mục III — Ngày 2 (ĐSQH & MySQL 8)",
      isExamDay: false,
      morning: "08:00–11:15 | CSDL: Ôn toàn bộ phép toán Đại số Quan hệ (σ, π, ⋈, outer join, ℱ, phép chia ÷) và viết thành thạo truy vấn nhiều bước cho CONGTY & THƯ VIỆN.",
      afternoon: "14:00–17:30 | CSDL: Thực chiến truy vấn SQL MySQL 8 từ LAB03→LAB08 (JOIN nhiều bảng, GROUP BY/HAVING, Subquery tương quan, NOT EXISTS biểu diễn phép chia).",
      evening: "19:30–21:45 | CSDL: Tập trả lời miệng (giả lập vấn đáp) giải thích vì sao truy vấn SQL chạy sai khi gặp NULL ở NOT IN / LEFT JOIN.",
      recall: "21:45–22:30 | Rà lại bảng dịch song ngữ ĐSQH ↔ SQL trên Sổ tay."
    },
    {
      dayNum: 39, id: "plan-d39", date: "2027-01-16", dow: "T7", week: 6,
      subjects: ["CSDL"],
      badge: "Toàn lực CSDL Mục III — Ngày 3 (Chuẩn hóa 1NF–BCNF)",
      isExamDay: false,
      morning: "08:00–11:15 | CSDL: Ôn trọn Chương 4 (Armstrong, bao đóng X⁺, tìm mọi khóa dự tuyển, phủ tối thiểu đúng 3 bước).",
      afternoon: "14:00–17:30 | CSDL: Luyện tay 5 bài chuẩn hóa tổng hợp (phân biệt chuẩn theo PK 4.3 vs tổng quát 4.4.1, kiểm tra kết nối không mất thông tin & bảo toàn PTH, 3NF tổng hợp & BCNF phân rã).",
      evening: "19:30–21:45 | CSDL: Ghép lại dự án / bài tập lớn / script SQL cá nhân (nếu Mục III yêu cầu nộp hoặc vấn đáp trên bài làm).",
      recall: "21:45–22:30 | Tự kiểm tra thuộc lòng định nghĩa 2NF, 3NF, BCNF và điều kiện dừng của thuật toán phân rã."
    },
    {
      dayNum: 40, id: "plan-d40", date: "2027-01-17", dow: "CN", week: 6,
      subjects: ["CSDL", "EXAM"],
      badge: "Thi thử CSDL Full 3 lớp + Dự phòng PLDC",
      isExamDay: false,
      morning: "08:00–11:15 | CSDL: Thi thử tổng hợp 1 đề hoàn chỉnh gồm đủ cả ER/EER + ĐSQH/SQL + Chuẩn hóa; chấm chặt từng bước.",
      afternoon: "14:00–17:30 | CSDL (hoặc PLDC Mục II nếu ĐH Luật xếp lịch sát ngày này): Vá lại những phần còn yếu trong Sổ Sao Đỏ CSDL.",
      evening: "19:30–21:30 | Tập diễn giải ngắn gọn, mạch lạc như đang trả lời vấn đáp trước cô Trang (giải thích bản chất thay vì đọc vẹt).",
      recall: "21:30–22:30 | Ngủ đủ giấc, sẵn sàng bảo vệ / kiểm tra CSDL."
    },
    {
      dayNum: 41, id: "plan-d41", date: "2027-01-18", dow: "T2", week: 6,
      subjects: ["CSDL"],
      badge: "Tổng duyệt CSDL Mục III (Trước hạn 20/01)",
      isExamDay: false,
      morning: "08:00–11:15 | CSDL: Kiểm tra chéo toàn bộ bài Lab, bài tập lớn hoặc câu hỏi ôn tập vấn đáp của lớp.",
      afternoon: "14:00–17:30 | CSDL: Ôn lại trọn tờ Sao Đỏ CSDL & các ví dụ phản ví dụ 2 dòng.",
      evening: "19:30–21:30 | Nghỉ ngơi nhẹ nhàng, hoàn tất file/bài chuẩn bị nộp hoặc bảo vệ.",
      recall: "21:30–22:30 | Ngủ sớm trước 23:00."
    },
    {
      dayNum: 42, id: "plan-d42", date: "2027-01-19", dow: "T3", week: 6,
      subjects: ["CSDL", "EXAM"],
      badge: "🎯 Chốt hạ CSDL Mục III (Hạn nộp điểm 20/01)",
      isExamDay: true,
      morning: "08:00–11:30 | CSDL: Tham dự buổi vấn đáp / kiểm tra cuối kỳ Mục III hoặc hoàn tất xác nhận điểm quá trình–cuối kỳ với cô Trang trước ngày nộp điểm 20/01/2027.",
      afternoon: "14:00–17:30 | Rà lại môn phụ trợ (Nhà nước & Pháp luật đại cương 261_THL1057 thi TTM theo lịch Trường ĐH Luật nếu rơi sau mốc này).",
      evening: "19:30–21:30 | 🎉 Tổng kết chiến dịch 42 ngày HK I 2026–2027 — Nghỉ ngơi xứng đáng!",
      recall: "21:30 | Hoàn tất toàn bộ chiến dịch 4 môn với giấc ngủ trọn vẹn."
    }
  ];

  function getLocalTodayKey() {
    var d = new Date();
    var y = d.getFullYear();
    var m = String(d.getMonth() + 1);
    if (m.length < 2) m = "0" + m;
    var day = String(d.getDate());
    if (day.length < 2) day = "0" + day;
    return y + "-" + m + "-" + day;
  }

  function formatDisplayDate(isoDate) {
    var parts = isoDate.split("-");
    return parts[2] + "/" + parts[1] + "/" + parts[0];
  }

  function formatRemaining(targetIso) {
    var now = Date.now();
    var target = new Date(targetIso).getTime();
    var diffMs = target - now;
    if (isNaN(target)) return "Chưa rõ";
    if (diffMs <= 0) return "Đã tới / Đã qua giờ thi";
    var totalHours = Math.floor(diffMs / 3600000);
    var days = Math.floor(totalHours / 24);
    var hours = totalHours % 24;
    if (days > 0) return "Còn " + days + " ngày " + hours + " giờ";
    return "Còn " + hours + " giờ";
  }

  function subjectBadgesHtml(subjects) {
    var map = {
      XSTK: "badge-accent",
      DSA: "badge-info",
      VLDC2: "badge-warn",
      CSDL: "badge-ok",
      EXAM: "badge-danger"
    };
    return subjects.map(function (s) {
      var label = s === "EXAM" ? "THI / DUYỆT" : s;
      return '<span class="badge ' + (map[s] || "") + '">' + label + "</span>";
    }).join(" ");
  }

  function renderCountdowns() {
    var els = document.querySelectorAll("[data-exam-countdown]");
    for (var i = 0; i < els.length; i++) {
      var id = els[i].getAttribute("data-exam-countdown");
      for (var j = 0; j < EXAMS.length; j++) {
        if (EXAMS[j].id === id) {
          els[i].textContent = formatRemaining(EXAMS[j].iso);
          break;
        }
      }
    }

    var strip = document.getElementById("examStrip");
    if (strip) {
      strip.innerHTML = EXAMS.map(function (ex) {
        return (
          '<div style="background:var(--bg-subtle); border:1px solid var(--border); border-left:4px solid ' + ex.colorVar + '; border-radius:10px; padding:0.7rem 0.9rem;">' +
            '<div style="display:flex; justify-content:space-between; align-items:center; gap:0.4rem; margin-bottom:0.2rem;">' +
              '<strong style="font-size:0.95rem;">' + ex.name + "</strong>" +
              '<span class="badge" style="color:' + ex.colorVar + '; font-weight:700;">' + formatRemaining(ex.iso) + "</span>" +
            "</div>" +
            '<div style="font-size:0.82rem; color:var(--text-muted); font-weight:600;">' + ex.displayTime + "</div>" +
            '<div style="font-size:0.78rem; color:var(--text-soft);">' + ex.room + " · " + ex.format + "</div>" +
          "</div>"
        );
      }).join("");
    }
  }

  function findActiveDay() {
    var todayKey = getLocalTodayKey();
    for (var i = 0; i < DAYS.length; i++) {
      if (DAYS[i].date === todayKey) return DAYS[i];
    }
    if (todayKey < DAYS[0].date) return DAYS[0];
    return DAYS[DAYS.length - 1];
  }

  function renderTodaySpotlight() {
    var box = document.getElementById("todaySpotlight");
    var jumpBtn = document.getElementById("jumpTodayBtn");
    var todayLabel = document.getElementById("activeWeekLabel");
    var active = findActiveDay();
    var todayKey = getLocalTodayKey();
    var isExactToday = active.date === todayKey;

    if (jumpBtn) {
      jumpBtn.setAttribute("href", "#day-" + active.date);
    }
    if (todayLabel) {
      todayLabel.textContent = "Ngày " + active.dayNum + "/42 (" + active.dow + " " + formatDisplayDate(active.date) + ") · Tuần " + active.week;
    }

    if (!box) return;

    box.innerHTML =
      '<div style="background:var(--bg-subtle); border:1px solid var(--accent-border); border-left:4px solid var(--accent); border-radius:12px; padding:1rem 1.15rem;">' +
        '<div style="display:flex; justify-content:space-between; align-items:center; gap:0.65rem; flex-wrap:wrap; margin-bottom:0.65rem;">' +
          '<div style="display:flex; align-items:center; gap:0.5rem; flex-wrap:wrap;">' +
            '<span class="badge badge-danger">' + (isExactToday ? "🔥 NHIỆM VỤ HÔM NAY" : "📌 NGÀY MỤC TIÊU") + "</span>" +
            '<strong>Ngày ' + active.dayNum + " · " + active.dow + ", " + formatDisplayDate(active.date) + "</strong>" +
            '<span class="badge">' + active.badge + "</span>" +
            subjectBadgesHtml(active.subjects) +
          "</div>" +
          '<label style="display:inline-flex; align-items:center; gap:0.4rem; font-size:0.85rem; font-weight:600; cursor:pointer;">' +
            '<input type="checkbox" class="toc-check" data-done-id="' + active.id + '" /> Đánh dấu xong ngày hôm nay' +
          "</label>" +
        "</div>" +
        '<div class="grid-2" style="gap:0.65rem; font-size:0.89rem;">' +
          '<div style="background:var(--bg-elevated); border:1px solid var(--border); border-radius:8px; padding:0.65rem 0.8rem;"><strong>☀️ Sáng:</strong> ' + active.morning + "</div>" +
          '<div style="background:var(--bg-elevated); border:1px solid var(--border); border-radius:8px; padding:0.65rem 0.8rem;"><strong>🌤️ Chiều:</strong> ' + active.afternoon + "</div>" +
          '<div style="background:var(--bg-elevated); border:1px solid var(--border); border-radius:8px; padding:0.65rem 0.8rem;"><strong>🌙 Tối:</strong> ' + active.evening + "</div>" +
          '<div style="background:var(--bg-elevated); border:1px solid var(--accent-border); border-radius:8px; padding:0.65rem 0.8rem;"><strong>🧠 Chống quên 22:15:</strong> ' + active.recall + "</div>" +
        "</div>" +
      "</div>";
  }

  function renderDailySchedule() {
    var container = document.getElementById("dailyWeeksContainer");
    if (!container) return;

    var state = { week: "all", subj: "all" };
    var todayKey = getLocalTodayKey();

    function draw() {
      var html = WEEKS.map(function (w) {
        if (state.week !== "all" && String(w.week) !== state.week) return "";

        var weekDays = DAYS.filter(function (d) {
          if (d.week !== w.week) return false;
          if (state.subj !== "all" && d.subjects.indexOf(state.subj) === -1) return false;
          return true;
        });

        if (!weekDays.length) return "";

        var rowsHtml = weekDays.map(function (d) {
          var isToday = d.date === todayKey;
          var rowStyle = isToday
            ? "background: var(--accent-soft); outline: 2px solid var(--accent);"
            : (d.isExamDay ? "background: var(--danger-soft);" : "");
          return (
            '<tr id="day-' + d.date + '" style="' + rowStyle + '">' +
              '<td>' +
                '<div style="font-weight:800; font-size:0.95rem;">Ngày ' + String(d.dayNum).padStart(2, "0") + "</div>" +
                '<div style="font-weight:700; color:var(--accent);">' + d.dow + " · " + formatDisplayDate(d.date) + "</div>" +
                '<div style="margin-top:0.35rem; display:flex; flex-wrap:wrap; gap:0.25rem;">' +
                  (isToday ? '<span class="badge badge-danger">🔥 Hôm nay</span>' : "") +
                  subjectBadgesHtml(d.subjects) +
                "</div>" +
                '<div style="font-size:0.78rem; color:var(--text-soft); margin-top:0.3rem;">' + d.badge + "</div>" +
              "</td>" +
              '<td style="font-size:0.88rem;">' +
                '<div style="margin-bottom:0.42rem;"><strong>☀️ Sáng:</strong> ' + d.morning + "</div>" +
                '<div style="margin-bottom:0.42rem;"><strong>🌤️ Chiều:</strong> ' + d.afternoon + "</div>" +
                '<div style="margin-bottom:0.42rem;"><strong>🌙 Tối:</strong> ' + d.evening + "</div>" +
                '<div style="color:var(--accent); font-weight:500;"><strong>🧠 Chống quên:</strong> ' + d.recall + "</div>" +
              "</td>" +
              '<td style="text-align:center;">' +
                '<input type="checkbox" class="toc-check" data-done-id="' + d.id + '" aria-label="Hoàn thành ngày ' + d.date + '" />' +
              "</td>" +
            "</tr>"
          );
        }).join("");

        return (
          '<article id="' + w.id + '" class="card" style="margin-bottom:1.35rem; border-top:4px solid var(--accent);">' +
            '<div class="card-header-row">' +
              '<div>' +
                '<span class="badge badge-accent">' + w.targetBadge + "</span>" +
                '<h3 style="margin-top:0.35rem;">' + w.title + "</h3>" +
                '<p style="margin:0.2rem 0 0; font-size:0.89rem; color:var(--text-muted);">' + w.subtitle + "</p>" +
              "</div>" +
            "</div>" +
            '<div class="table-wrap">' +
              "<table>" +
                '<thead><tr><th style="width:175px;">Ngày &amp; Môn</th><th>Lịch 4 ca chi tiết (Sáng · Chiều · Tối · Chống quên 22:15)</th><th style="width:60px;">Xong</th></tr></thead>' +
                "<tbody>" + rowsHtml + "</tbody>" +
              "</table>" +
            "</div>" +
          "</article>"
        );
      }).join("");

      container.innerHTML = html || '<div class="card"><p style="margin:0;">Không có ngày nào khớp bộ lọc hiện tại.</p></div>';
      if (global.StudyHub && global.StudyHub.refreshProgress) {
        global.StudyHub.refreshProgress();
      }
    }

    var weekBar = document.getElementById("weekFilterBar");
    var subjBar = document.getElementById("campaignFilterBar");

    if (weekBar) {
      weekBar.addEventListener("click", function (e) {
        var btn = e.target.closest("[data-week-filter]");
        if (!btn) return;
        state.week = btn.getAttribute("data-week-filter");
        var all = weekBar.querySelectorAll("[data-week-filter]");
        for (var i = 0; i < all.length; i++) all[i].classList.toggle("active", all[i] === btn);
        draw();
      });
    }

    if (subjBar) {
      subjBar.addEventListener("click", function (e) {
        var btn = e.target.closest("[data-subj-filter]");
        if (!btn) return;
        state.subj = btn.getAttribute("data-subj-filter");
        var all = subjBar.querySelectorAll("[data-subj-filter]");
        for (var i = 0; i < all.length; i++) all[i].classList.toggle("active", all[i] === btn);
        draw();
      });
    }

    draw();
  }

  global.StudyScheduleData = {
    EXAMS: EXAMS,
    WEEKS: WEEKS,
    DAYS: DAYS,
    getLocalTodayKey: getLocalTodayKey
  };

  document.addEventListener("DOMContentLoaded", function () {
    renderCountdowns();
    renderTodaySpotlight();
    renderDailySchedule();
    if (global.StudyHub && global.StudyHub.refreshProgress) {
      global.StudyHub.refreshProgress();
    }
  });
})(window);
