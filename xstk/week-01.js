/* ==========================================================================
   XSTK Tuần 01 — Interactive Widgets Engine (100% file:// Safe)
   ========================================================================== */
(function () {
  "use strict";

  /* ------------------------------------------------------------------------
     Widget 1: Claim & DGP Auditor (Unit 1)
     ------------------------------------------------------------------------ */
  var CLAIM_CASES = {
    clb: {
      contextTitle: "Bối cảnh A: Khảo sát điểm danh CLB AI UET (mẫu tự nguyện trả lời)",
      dgp: "Trường có 400 sinh viên K70. CLB gửi form tự nguyện lên nhóm chat; có 80 bạn trả lời, trong đó 75% (60 bạn) tự học Python trước khi vào trường.",
      statements: [
        {
          label: "Câu 1 (Tóm tắt)",
          text: "“75% trong số 80 sinh viên đã trả lời form từng tự học Python trước khi vào trường.”",
          type: "Tóm tắt (Summary)",
          badgeClass: "badge-ok",
          verdict: "Hợp lệ trực tiếp từ dữ liệu",
          chainOk: [true, true, true, true, true, true],
          gap: "Không nhảy cóc bước nào — phạm vi dừng đúng ở 80 người đã quan sát.",
          rewrite: "Giữ nguyên (câu đã chuẩn xác tuyệt đối)."
        },
        {
          label: "Câu 2 (Tổng quát hóa)",
          text: "“75% sinh viên K70 toàn trường từng tự học Python trước khi vào trường.”",
          type: "Tổng quát hóa (Generalization)",
          badgeClass: "badge-warn",
          verdict: "Đi xa hơn dữ liệu — cần kiểm tra thiết kế lấy mẫu",
          chainOk: [true, true, false, true, true, false],
          gap: "Bỏ qua thiên lệch tự lựa chọn (self-selection): những bạn hứng thú hoặc đã biết Python thường tích cực bấm vào form CLB AI hơn nhóm còn lại.",
          rewrite: "“Trong 80 sinh viên trả lời khảo sát CLB AI, 75% đã tự học Python; cần lấy mẫu ngẫu nhiên toàn khóa trước khi suy rộng cho cả K70.”"
        },
        {
          label: "Câu 3 (Dự đoán)",
          text: "“Dựa trên khóa học nền, ta dự đoán bạn Minh (sinh viên mới nhập học) có khả năng đã tự học Python.”",
          type: "Dự đoán (Prediction)",
          badgeClass: "badge-info",
          verdict: "Mục tiêu là giá trị chưa biết của MỘT cá thể mới",
          chainOk: [true, true, true, true, false, true],
          gap: "Khác với Tổng quát hóa (nói về tỷ lệ của cả quần thể K70), Dự đoán nhắm vào một trường hợp cụ thể chưa biết kết quả.",
          rewrite: "Cần đánh giá độ chính xác mô hình dự đoán trên các sinh viên mới tương tự trước khi áp dụng."
        },
        {
          label: "Câu 4 (Nhân quả)",
          text: "“Tham gia nhóm chat CLB AI làm sinh viên tự học Python trước khi vào đại học.”",
          type: "Khẳng định nhân quả (Causal claim)",
          badgeClass: "badge-danger",
          verdict: "Sai quy trình tạo dữ liệu (nhân quả ngược & không can thiệp)",
          chainOk: [true, false, false, false, true, false],
          gap: "Không có gán ngẫu nhiên can thiệp; thậm chí thời gian bị đảo ngược (người đã biết Python từ cấp 3 mới tìm vào nhóm CLB AI).",
          rewrite: "“Những sinh viên tự nguyện tham gia khảo sát CLB AI có tỷ lệ từng tự học Python là 75%.”"
        }
      ]
    },
    phudao: {
      contextTitle: "Bối cảnh B: Lớp phụ đạo tối & tỷ lệ qua môn Giải tích",
      dgp: "Dữ liệu quan sát ghi nhận tất cả sinh viên khóa trước: nhóm tự đăng ký đi học phụ đạo tối có tỷ lệ qua môn thấp hơn nhóm không đi học phụ đạo.",
      statements: [
        {
          label: "Câu A (Tóm tắt)",
          text: "“Trong khóa vừa qua, nhóm sinh viên tự đăng ký học phụ đạo tối có tỷ lệ qua môn thấp hơn nhóm không đăng ký.”",
          type: "Tóm tắt (Summary)",
          badgeClass: "badge-ok",
          verdict: "Hợp lệ — mô tả đúng sự thật trong bảng quan sát",
          chainOk: [true, true, true, true, true, true],
          gap: "Chỉ mô tả mối liên hệ quan sát được trong tập dữ liệu sẵn có.",
          rewrite: "Giữ nguyên (diễn đạt thận trọng, trung thực)."
        },
        {
          label: "Câu B (Lầm tưởng nhân quả ngược)",
          text: "“Đi học phụ đạo tối làm giảm xác suất qua môn của sinh viên.”",
          type: "Khẳng định nhân quả (Causal claim)",
          badgeClass: "badge-danger",
          verdict: "Ngược chiều nhân quả (Reverse Causation)",
          chainOk: [true, true, false, true, false, false],
          gap: "Cơ chế thực tế hợp lý: học lực yếu/trượt giữa kỳ xuất hiện TRƯỚC → thúc đẩy sinh viên đăng ký phụ đạo tối. Bảng quan sát không phân tách được tác động can thiệp.",
          rewrite: "“Sinh viên đi học phụ đạo tối có tỷ lệ qua môn thấp hơn trong dữ liệu quan sát, có thể do phần lớn người gặp khó khăn trước đó mới tìm đến lớp phụ đạo.”"
        },
        {
          label: "Câu C (Bẫy cỡ mẫu lớn)",
          text: "“Nếu thu thập đủ 100.000 hồ sơ sinh viên theo đúng cách ghi nhận trên, ta đủ cơ sở kết luận lớp phụ đạo làm giảm điểm.”",
          type: "Khẳng định nhân quả (Causal claim)",
          badgeClass: "badge-danger",
          verdict: "Sai bản chất — cỡ mẫu lớn không chữa được thiên lệch chọn mẫu",
          chainOk: [true, true, false, true, false, false],
          gap: "100.000 hàng vẫn là dữ liệu quan sát tự chọn, chỉ làm con số chênh lệch thêm chính xác về mặt mô tả chứ không biến thành thí nghiệm có đối chứng.",
          rewrite: "Muốn đánh giá tác động nhân quả phải thay đổi QUÁ TRÌNH TẠO DỮ LIỆU (gán ngẫu nhiên sinh viên có cùng xuất phát điểm vào nhóm học/không học)."
        }
      ]
    },
    marathon: {
      contextTitle: "Bối cảnh C: Khóa chạy bộ tự nguyện & sức bền cuối kỳ (Bước nhảy kép)",
      dgp: "Một câu lạc bộ ở Hà Nội mở khóa tập chạy tự nguyện. Sau 8 tuần, những thành viên HOÀN THÀNH khóa tập có nhịp tim nghỉ thấp hơn nhóm sinh viên còn lại. Một bài báo viết: “Khóa tập giúp mọi sinh viên Việt Nam giảm nhịp tim nghỉ.”",
      statements: [
        {
          label: "Bước nhảy 1: Tự chọn & Lọc hoàn thành",
          text: "“Những người hoàn thành khóa tập có nhịp tim thấp hơn nên khóa tập là nguyên nhân gây ra sự cải thiện này.”",
          type: "Khẳng định nhân quả (Causal claim)",
          badgeClass: "badge-danger",
          verdict: "Vướng 2 bộ lọc không ngẫu nhiên: Tự nguyện + Hoàn thành",
          chainOk: [true, true, false, true, false, false],
          gap: "Hai nhóm đã khác nhau TRƯỚC khi bắt đầu (thể lực nền, kỷ luật) và nhóm \"hoàn thành\" lại bị lọc thêm lần nữa (ai mệt/chấn thương bỏ cuộc bị rơi vào nhóm còn lại).",
          rewrite: "“Những thành viên tự nguyện tham gia và hoàn thành khóa tập tại CLB có nhịp tim nghỉ trung bình thấp hơn nhóm còn lại trong dữ liệu ghi nhận.”"
        },
        {
          label: "Bước nhảy 2: Mở rộng ngoài mẫu",
          text: "“...áp dụng cho MỌI sinh viên Việt Nam.”",
          type: "Tổng quát hóa (Generalization)",
          badgeClass: "badge-warn",
          verdict: "Bước nhảy kép (Double leap): vừa Nhân quả vừa Tổng quát hóa",
          chainOk: [true, true, false, false, false, false],
          gap: "Dữ liệu chỉ lấy từ người tự nguyện ở một CLB tại Hà Nội, hoàn toàn không đại diện ngẫu nhiên cho toàn bộ sinh viên Việt Nam.",
          rewrite: "Chỉ kết luận trên nhóm sinh viên đã quan sát ở CLB đó, hoặc nêu rõ giới hạn địa điểm & cơ chế tự nguyện."
        }
      ]
    }
  };

  function initClaimAuditor() {
    var root = document.getElementById("claimAuditor");
    if (!root) return;

    var state = { key: "clb", stmtIdx: 0 };

    function render() {
      var c = CLAIM_CASES[state.key];
      var s = c.statements[state.stmtIdx] || c.statements[0];
      var chainLabels = ["Câu hỏi", "Đơn vị & Biến", "Quá trình tạo DL", "Khung dữ liệu", "Phân tích", "Khẳng định"];
      var chainHtml = chainLabels.map(function (name, idx) {
        var ok = s.chainOk[idx];
        var arrow = idx < chainLabels.length - 1 ? '<span class="chain-arrow">→</span>' : "";
        return '<span class="chain-node ' + (ok ? "highlight" : "") + '" style="' + (!ok ? "border-color: var(--danger); color: var(--danger); background: var(--danger-soft);" : "") + '">' + (ok ? "✓ " : "✗ ") + name + "</span>" + arrow;
      }).join("");

      root.innerHTML =
        '<div class="tab-bar">' +
          Object.keys(CLAIM_CASES).map(function (k) {
            return '<button type="button" class="tab-btn ' + (state.key === k ? "active" : "") + '" data-audit-case="' + k + '">' + CLAIM_CASES[k].contextTitle.split(":")[0] + "</button>";
          }).join("") +
        "</div>" +
        '<p style="margin: 0 0 0.7rem; font-size: 0.92rem;"><strong>Quá trình tạo dữ liệu (DGP):</strong> ' + c.dgp + "</p>" +
        '<div style="display: flex; gap: 0.45rem; flex-wrap: wrap; margin-bottom: 0.85rem;">' +
          c.statements.map(function (st, i) {
            return '<button type="button" class="btn btn-sm ' + (state.stmtIdx === i ? "btn-primary" : "") + '" data-audit-stmt="' + i + '">' + st.label + "</button>";
          }).join("") +
        "</div>" +
        '<div style="background: var(--bg-elevated); border: 1px solid var(--border); border-radius: var(--radius-sm); padding: 1rem;">' +
          '<div style="display: flex; gap: 0.5rem; flex-wrap: wrap; align-items: center; margin-bottom: 0.55rem;">' +
            '<span class="badge ' + s.badgeClass + '">' + s.type + "</span>" +
            '<span class="badge">' + s.verdict + "</span>" +
          "</div>" +
          '<p style="font-weight: 600; margin: 0 0 0.75rem;">' + s.text + "</p>" +
          '<div style="font-size: 0.82rem; font-weight: 700; color: var(--text-soft); margin-bottom: 0.35rem;">ĐI NGƯỢC CHUỖI SUY LUẬN:</div>' +
          '<div class="step-chain">' + chainHtml + "</div>" +
          '<p style="margin: 0.6rem 0 0.4rem; font-size: 0.91rem;"><strong>Chẩn đoán:</strong> ' + s.gap + "</p>" +
          '<p style="margin: 0; font-size: 0.91rem; color: var(--ok);"><strong>Viết lại chuẩn điểm tối đa:</strong> ' + s.rewrite + "</p>" +
        "</div>";
    }

    root.addEventListener("click", function (e) {
      var caseBtn = e.target.closest("[data-audit-case]");
      if (caseBtn) {
        state.key = caseBtn.getAttribute("data-audit-case");
        state.stmtIdx = 0;
        render();
        return;
      }
      var stmtBtn = e.target.closest("[data-audit-stmt]");
      if (stmtBtn) {
        state.stmtIdx = parseInt(stmtBtn.getAttribute("data-audit-stmt"), 10) || 0;
        render();
      }
    });

    render();
  }

  /* ------------------------------------------------------------------------
     Widget 2: Variable Classifier & Binning Loss Lab (Unit 2)
     ------------------------------------------------------------------------ */
  var VAR_ITEMS = [
    {
      col: "ma_ho_so",
      samples: "25021824, 25021825, 25021830",
      dtype: "int64",
      statType: "Phân loại danh nghĩa (Nominal)",
      diffMeaning: "Vô nghĩa! Mã 25021825 − 25021824 = 1 không đo độ lớn hơn kém nào; tính trung bình các mã hồ sơ cũng vô nghĩa.",
      rule: "Lưu bằng số nguyên không làm nhãn định danh biến thành biến số."
    },
    {
      col: "muc_hai_long",
      samples: "1, 2, 3, 4, 5 (Rất tệ → Rất tốt)",
      dtype: "int64",
      statType: "Phân loại thứ bậc (Ordinal)",
      diffMeaning: "Có thứ tự (4 tốt hơn 2), nhưng hiệu 4 − 3 chưa chắc bằng khoảng cách 2 − 1 về mức độ hài lòng.",
      rule: "Đổi từ 1..5 sang nhãn chữ vẫn giữ nguyên là biến phân loại thứ bậc."
    },
    {
      col: "so_loi_code",
      samples: "0, 1, 2, 3, 5 lỗi",
      dtype: "int64",
      statType: "Biến số rời rạc (Discrete numerical)",
      diffMeaning: "Có ý nghĩa định lượng tự nhiên: 5 − 2 = 3 lỗi là thêm đúng 3 lỗi đếm được.",
      rule: "Các giá trị tách rời (thường là số đếm) và phép cộng/trừ/trung bình đều có ý nghĩa."
    },
    {
      col: "do_tre_ms",
      samples: "12.4, 18.9, 31.0, 71.8 ms",
      dtype: "float64",
      statType: "Biến số liên tục (Continuous numerical)",
      diffMeaning: "Có ý nghĩa định lượng đầy đủ trên trục số thực (ms).",
      rule: "Nếu ta chia khoảng thành Thấp/Vừa/Cao thì mới mất tính số học và đổi loại biến."
    },
    {
      col: "hang_tin_dung",
      samples: "A, B, C, D, E",
      dtype: "object",
      statType: "Phân loại thứ bậc (Ordinal)",
      diffMeaning: "Các mức chữ có thứ tự chất lượng rõ ràng (A > B > C) dù không lưu bằng số.",
      rule: "Phân biệt: chữ không tự động là danh nghĩa nếu giữa các mức có thứ bậc tự nhiên."
    },
    {
      col: "size_text",
      samples: "\"không có\", \"nhỏ\", \"lớn\" (như cột number trong email50)",
      dtype: "object",
      statType: "Phân loại thứ bậc (Ordinal)",
      diffMeaning: "Cảnh giác tên cột! Tên giống số nhưng thực chất lưu 3 mức kích thước có thứ tự.",
      rule: "Phải đọc ý nghĩa giá trị thực tế trong bảng, tuyệt đối không đoán theo tên cột."
    }
  ];

  var RAW_LATENCY = [12.4, 18.9, 24.1, 31.0, 44.5, 48.2, 71.8, 95.0];

  function initVariableLab() {
    var varRoot = document.getElementById("varInspector");
    var binRoot = document.getElementById("binningLab");

    if (varRoot) {
      var selected = 0;
      function renderVar() {
        var item = VAR_ITEMS[selected];
        varRoot.innerHTML =
          '<div style="display: flex; gap: 0.45rem; flex-wrap: wrap; margin-bottom: 0.85rem;">' +
            VAR_ITEMS.map(function (v, idx) {
              return '<button type="button" class="btn btn-sm ' + (idx === selected ? "btn-primary" : "") + '" data-var-idx="' + idx + '"><code>' + v.col + "</code></button>";
            }).join("") +
          "</div>" +
          '<div style="background: var(--bg-elevated); border: 1px solid var(--border); border-radius: var(--radius-sm); padding: 1rem;">' +
            '<div class="grid-3" style="margin-bottom: 0.75rem;">' +
              '<div><small style="color:var(--text-soft);">Giá trị quan sát</small><div style="font-weight:600;">' + item.samples + "</div></div>" +
              '<div><small style="color:var(--text-soft);">dtype phần mềm</small><div><code>' + item.dtype + "</code></div></div>" +
              '<div><small style="color:var(--text-soft);">Loại biến thống kê</small><div style="font-weight:700; color:var(--accent);">' + item.statType + "</div></div>" +
            "</div>" +
            '<p style="margin: 0 0 0.35rem; font-size: 0.91rem;"><strong>Kiểm tra hiệu hai giá trị:</strong> ' + item.diffMeaning + "</p>" +
            '<p style="margin: 0; font-size: 0.91rem; color: var(--text-muted);"><strong>Quy tắc rút ra:</strong> ' + item.rule + "</p>" +
          "</div>";
      }
      varRoot.addEventListener("click", function (e) {
        var btn = e.target.closest("[data-var-idx]");
        if (btn) {
          selected = parseInt(btn.getAttribute("data-var-idx"), 10) || 0;
          renderVar();
        }
      });
      renderVar();
    }

    if (binRoot) {
      var t1Input = document.getElementById("binT1");
      var t2Input = document.getElementById("binT2");
      var t1Label = document.getElementById("binT1Val");
      var t2Label = document.getElementById("binT2Val");
      var outEl = document.getElementById("binOutput");

      function updateBinning() {
        var t1 = parseInt(t1Input.value, 10);
        var t2 = parseInt(t2Input.value, 10);
        if (t2 <= t1 + 5) {
          t2 = t1 + 5;
          t2Input.value = String(t2);
        }
        t1Label.textContent = t1 + " ms";
        t2Label.textContent = t2 + " ms";

        var counts = { Thấp: 0, Vừa: 0, Cao: 0 };
        var rowsHtml = RAW_LATENCY.map(function (val) {
          var level = val < t1 ? "Thấp" : (val < t2 ? "Vừa" : "Cao");
          counts[level]++;
          var badge = level === "Thấp" ? "badge-ok" : (level === "Vừa" ? "badge-warn" : "badge-danger");
          return "<tr><td><strong>" + val.toFixed(1) + ' ms</strong> <span class="badge">Số liên tục</span></td><td><span class="badge ' + badge + '">' + level + '</span> <span class="badge">Phân loại thứ bậc</span></td></tr>';
        }).join("");

        outEl.innerHTML =
          '<div class="table-wrap" style="margin-top:0.5rem;"><table><thead><tr><th>Dữ liệu gốc (chính xác từng ms)</th><th>Sau khi chia khoảng (tự gộp mức)</th></tr></thead><tbody>' + rowsHtml + "</tbody></table></div>" +
          '<p style="margin: 0.55rem 0 0; font-size: 0.9rem;"><strong>Phân bố 3 mức:</strong> Thấp = ' + counts["Thấp"] + ", Vừa = " + counts["Vừa"] + ", Cao = " + counts["Cao"] + ". <strong>Thông tin mất vĩnh viễn:</strong> Hai gói tin <code>48.2 ms</code> và <code>95.0 ms</code> (hoặc các điểm cùng rơi vào mức <em>Cao</em>) bị gộp chung nhãn nên mất độ chênh lệch định lượng cụ thể và không thể tính lại trung bình chính xác.</p>";
      }

      if (t1Input && t2Input && outEl) {
        t1Input.addEventListener("input", updateBinning);
        t2Input.addEventListener("input", updateBinning);
        updateBinning();
      }
    }
  }

  /* ------------------------------------------------------------------------
     Widget 3: Simpson Reversal & Repeated-Measures Two-Means Simulator (Unit 3)
     ------------------------------------------------------------------------ */
  function initAggregationSims() {
    /* Part A: Simpson Reversal */
    var mMildN = document.getElementById("simMMildN");
    var mSevN  = document.getElementById("simMSevN");
    var nMildN = document.getElementById("simNMildN");
    var nSevN  = document.getElementById("simNSevN");
    var simpsonOut = document.getElementById("simpsonOutput");
    var resetSimpsonBtn = document.getElementById("resetSimpsonBtn");

    function renderSimpson() {
      if (!simpsonOut) return;
      var m1N = parseInt(mMildN.value, 10);
      var m2N = parseInt(mSevN.value, 10);
      var n1N = parseInt(nMildN.value, 10);
      var n2N = parseInt(nSevN.value, 10);

      document.getElementById("simMMildVal").textContent = m1N;
      document.getElementById("simMSevVal").textContent = m2N;
      document.getElementById("simNMildVal").textContent = n1N;
      document.getElementById("simNSevVal").textContent = n2N;

      /* Fixed subgroup rates: Clinic M beats Clinic N in BOTH Mild (90% > 85%) and Severe (40% > 30%) */
      var rM1 = 0.90, rM2 = 0.40;
      var rN1 = 0.85, rN2 = 0.30;

      var sM1 = Math.round(m1N * rM1), sM2 = Math.round(m2N * rM2);
      var sN1 = Math.round(n1N * rN1), sN2 = Math.round(n2N * rN2);

      var totM = m1N + m2N, totN = n1N + n2N;
      var totSM = sM1 + sM2, totSN = sN1 + sN2;

      var pM1 = (sM1 / m1N) * 100, pM2 = (sM2 / m2N) * 100;
      var pN1 = (sN1 / n1N) * 100, pN2 = (sN2 / n2N) * 100;
      var pMAll = (totSM / totM) * 100;
      var pNAll = (totSN / totN) * 100;

      var reversed = (pM1 > pN1) && (pM2 > pN2) && (pMAll < pNAll);

      simpsonOut.innerHTML =
        '<div class="table-wrap"><table>' +
          '<thead><tr><th>Nhóm bệnh</th><th>Phòng khám M (Thành công / Tổng)</th><th>Phòng khám N (Thành công / Tổng)</th><th>Bên cao hơn</th></tr></thead>' +
          '<tbody>' +
            '<tr><td><strong>Ca Nhẹ</strong></td><td>' + sM1 + "/" + m1N + " = <strong>" + pM1.toFixed(1) + "%</strong></td><td>" + sN1 + "/" + n1N + " = <strong>" + pN1.toFixed(1) + '%</strong></td><td><span class="badge badge-ok">M cao hơn</span></td></tr>' +
            '<tr><td><strong>Ca Nặng</strong></td><td>' + sM2 + "/" + m2N + " = <strong>" + pM2.toFixed(1) + "%</strong></td><td>" + sN2 + "/" + n2N + " = <strong>" + pN2.toFixed(1) + '%</strong></td><td><span class="badge badge-ok">M cao hơn</span></td></tr>' +
            '<tr style="background: var(--bg-subtle);"><td><strong>Gộp chung toàn bộ</strong></td><td>' + totSM + "/" + totM + " = <strong>" + pMAll.toFixed(1) + "%</strong></td><td>" + totSN + "/" + totN + " = <strong>" + pNAll.toFixed(1) + '%</strong></td><td>' +
              (reversed ? '<span class="badge badge-danger">ĐẢO CHIỀU: N cao hơn!</span>' : '<span class="badge badge-ok">Không đảo chiều</span>') +
            "</td></tr>" +
          "</tbody>" +
        "</table></div>" +
        '<div style="margin-top:0.75rem;">' +
          '<div class="bar-row"><span>Tỷ lệ gộp M</span><div class="bar-track"><div class="bar-fill" style="width:' + pMAll.toFixed(1) + '%; background: var(--accent);"></div></div><strong>' + pMAll.toFixed(1) + "%</strong></div>" +
          '<div class="bar-row"><span>Tỷ lệ gộp N</span><div class="bar-track"><div class="bar-fill" style="width:' + pNAll.toFixed(1) + '%; background: var(--ok);"></div></div><strong>' + pNAll.toFixed(1) + "%</strong></div>" +
        "</div>" +
        '<p style="margin:0.65rem 0 0; font-size:0.9rem;"><strong>Giải thích theo trọng số mẫu số:</strong> M có <strong>' + Math.round((m2N / totM) * 100) + "%</strong> hồ sơ rơi vào nhóm <em>Ca Nặng</em> (vốn tỷ lệ thành công thấp), nên tỷ lệ gộp của M bị kéo xuống theo nhóm Nặng; trong khi N có <strong>" + Math.round((n1N / totN) * 100) + "%</strong> hồ sơ là <em>Ca Nhẹ</em> nên kéo tỷ lệ gộp lên.</p>";
    }

    if (mMildN && mSevN && nMildN && nSevN) {
      [mMildN, mSevN, nMildN, nSevN].forEach(function (inp) {
        inp.addEventListener("input", renderSimpson);
      });
      if (resetSimpsonBtn) {
        resetSimpsonBtn.addEventListener("click", function () {
          mMildN.value = "20"; mSevN.value = "100";
          nMildN.value = "100"; nSevN.value = "10";
          renderSimpson();
        });
      }
      renderSimpson();
    }

    /* Part B: Repeated Measures Two Means */
    var repSlider = document.getElementById("repR2Count");
    var repCountVal = document.getElementById("repR2CountVal");
    var repOut = document.getElementById("repeatedMeanOutput");

    function renderRepeated() {
      if (!repSlider || !repOut) return;
      var m2 = parseInt(repSlider.value, 10);
      repCountVal.textContent = m2 + " phép đo";

      /* R1: [12, 16] (mean 14, m1=2), R2: m2 readings of 25 (mean 25), R3: [45] (mean 45, m3=1) */
      var m1 = 2, mean1 = 14;
      var mean2 = 25;
      var m3 = 1, mean3 = 45;

      var unitMean = (mean1 + mean2 + mean3) / 3; /* Always 28.00 ms */
      var totalObs = m1 + m2 + m3;
      var pooledMean = (m1 * mean1 + m2 * mean2 + m3 * mean3) / totalObs;

      var w1 = ((m1 / totalObs) * 100).toFixed(1);
      var w2 = ((m2 / totalObs) * 100).toFixed(1);
      var w3 = ((m3 / totalObs) * 100).toFixed(1);

      repOut.innerHTML =
        '<div class="grid-2" style="margin-bottom:0.75rem;">' +
          '<div style="background:var(--bg-elevated); border:1px solid var(--border); border-radius:8px; padding:0.85rem;">' +
            '<div style="font-size:0.8rem; font-weight:700; color:var(--accent);">1. TRUNG BÌNH CỦA CÁC TRUNG BÌNH ĐƠN VỊ</div>' +
            '<div style="font-size:1.35rem; font-weight:800; margin:0.2rem 0;">' + unitMean.toFixed(2) + " ms</div>" +
            '<div style="font-size:0.85rem; color:var(--text-muted);">Mỗi router (<code>R1, R2, R3</code>) nhận trọng số bằng nhau = <strong>1/3 (33.3%)</strong>. Phù hợp với câu hỏi: <em>“Độ trễ điển hình của một router?”</em></div>' +
          "</div>" +
          '<div style="background:var(--bg-elevated); border:1px solid var(--border); border-radius:8px; padding:0.85rem;">' +
            '<div style="font-size:0.8rem; font-weight:700; color:var(--warn);">2. TRUNG BÌNH GỘP TOÀN BỘ ' + totalObs + " PHÉP ĐO</div>" +
            '<div style="font-size:1.35rem; font-weight:800; margin:0.2rem 0;">' + pooledMean.toFixed(2) + " ms</div>" +
            '<div style="font-size:0.85rem; color:var(--text-muted);">Trọng số từng router bị lệch theo số hàng: R1 = ' + w1 + "%, R2 = <strong>" + w2 + "%</strong>, R3 = " + w3 + '%. Phù hợp với câu hỏi: <em>“Độ trễ điển hình của một phép đo ghi lại?”</em></div>' +
          "</div>" +
        "</div>" +
        '<p style="margin:0; font-size:0.89rem;"><strong>Chênh lệch hiện tại:</strong> <code>' + Math.abs(unitMean - pooledMean).toFixed(2) + " ms</code> (<code>" + totalObs + " hàng</code> trong bảng tuyệt đối không đồng nghĩa <code>" + totalObs + " router độc lập</code>!).</p>";
    }

    if (repSlider && repOut) {
      repSlider.addEventListener("input", renderRepeated);
      renderRepeated();
    }
  }

  /* ------------------------------------------------------------------------
     Widget 4: Interactive pandas Inspector (Unit 4)
     ------------------------------------------------------------------------ */
  var PANDAS_VIEWS = {
    head: {
      cmd: "orders.head()",
      meaning: "Xem nhanh 5 hàng đầu tiên và tên cột để đoán xem mỗi hàng đang đại diện cho đơn vị gì (ở đây mỗi hàng = 1 đơn hàng).",
      output:
        "   order_id channel    payment  wait_min  rating_1_5  is_returned\n" +
        "0   801021     App       Card      14.5           5        False\n" +
        "1   801022     Web        COD      32.0           2         True\n" +
        "2   801023     App  E-Wallet       9.8           4        False\n" +
        "3   801024   Store       Card      18.2           5        False\n" +
        "4   801025     Web       Card      27.4           3        False"
    },
    shape: {
      cmd: "orders.shape",
      meaning: "Trả về cặp (số hàng, số cột) = (8, 6). Cảnh báo: biết bảng có 8 hàng chưa cho biết 8 hàng đó là 8 khách hàng độc lập hay 8 đơn hàng của cùng 3 khách!",
      output: "(8, 6)"
    },
    columns: {
      cmd: "orders.columns",
      meaning: "Liệt kê tên các biến (cột). Cần kiểm tra ý nghĩa thực tế của từng cột thay vì suy đoán chỉ dựa trên tên (vd: rating_1_5 là thứ bậc, order_id là mã định danh).",
      output: "Index(['order_id', 'channel', 'payment', 'wait_min', 'rating_1_5', 'is_returned'], dtype='object')"
    },
    dtypes: {
      cmd: "orders.dtypes",
      meaning: "Cho biết kiểu lưu trữ phần mềm. Chú ý: order_id và rating_1_5 đều là int64 nhưng hoàn toàn KHÔNG phải biến số rời rạc!",
      output:
        "order_id        int64   # Lưu số nguyên nhưng là Phân loại danh nghĩa (mã định danh)\n" +
        "channel        object   # Phân loại danh nghĩa (App / Web / Store)\n" +
        "payment        object   # Phân loại danh nghĩa\n" +
        "wait_min      float64   # Biến số liên tục (phút)\n" +
        "rating_1_5      int64   # Lưu số nguyên nhưng là Phân loại thứ bậc (1..5)\n" +
        "is_returned      bool   # Phân loại danh nghĩa (nhị phân True/False)"
    }
  };

  function initPandasViewer() {
    var root = document.getElementById("pandasViewer");
    if (!root) return;
    var activeKey = "head";

    function render() {
      var view = PANDAS_VIEWS[activeKey];
      root.innerHTML =
        '<div style="display:flex; gap:0.45rem; flex-wrap:wrap; margin-bottom:0.75rem;">' +
          Object.keys(PANDAS_VIEWS).map(function (k) {
            return '<button type="button" class="btn btn-sm ' + (k === activeKey ? "btn-primary" : "") + '" data-pd-cmd="' + k + '"><code>' + PANDAS_VIEWS[k].cmd + "</code></button>";
          }).join("") +
        "</div>" +
        '<pre style="margin-top:0;">' + view.output + "</pre>" +
        '<p style="margin:0; font-size:0.91rem;"><strong>Cách đọc chuẩn thống kê:</strong> ' + view.meaning + "</p>";
    }

    root.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-pd-cmd]");
      if (btn) {
        activeKey = btn.getAttribute("data-pd-cmd");
        render();
      }
    });

    render();
  }

  document.addEventListener("DOMContentLoaded", function () {
    initClaimAuditor();
    initVariableLab();
    initAggregationSims();
    initPandasViewer();
  });
})();
