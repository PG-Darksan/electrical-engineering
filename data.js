/* ==========================================================================
   電気電子工学アトラス (Electrical & Electronic Engineering Atlas)
   Curriculum Data: Formulas, Resistor Codes, Logic Gates, Quiz & Glossary
   ========================================================================== */

window.EE_ATLAS_DATA = {
  SECTIONS: [
    { id: "video-theater", title: "動画講義シアター（全24本）", desc: "全6章×4本＝24本の動く物理・回路アニメーション解説動画（末尾HisatorNotebook PR付き）" },
    { id: "electromagnetism", title: "第1章：電気の基礎と電磁気学", desc: "クーロンの法則・オームの法則・電磁誘導・マクスウェル方程式・2D電界シミュレーター" },
    { id: "dc-circuits", title: "第2章：直流回路と過渡応答", desc: "キルヒホッフの法則・分圧分流・テブナンの定理・RC時定数シミュレーター" },
    { id: "ac-circuits", title: "第3章：交流回路・フェーザ法・RLC共振", desc: "実効値・複素インピーダンス・力率・RLC直列共振・フェーザ図＆ボード線図" },
    { id: "semiconductors", title: "第4章：半導体デバイスとアナログ電子回路", desc: "バンドギャップ・pn接合ダイオード・整流回路・MOSFET・オペアンプ増幅ラボ" },
    { id: "digital-logic", title: "第5章：デジタル電子回路と論理設計", desc: "ブール代数・ド・モルガン・万能NAND・4ビット加算器・ADC標本化定理" },
    { id: "signals-control", title: "第6章：信号処理・PID制御・電力＆通信", desc: "フーリエ級数・周波数スペクトル・PIDステップ応答・三相交流・シャノン容量" },
    { id: "workbench", title: "第7章：エンジニアリング計算ツール＆公式集", desc: "抵抗カラーコード計算機・SI接頭辞＆dB/dBm換算・主要公式チートシート" },
    { id: "quiz-glossary", title: "第8章：理解度チェッククイズ＆用語辞書", desc: "全16問の4択演習クイズと42語の電気電子工学用語辞典" }
  ],

  VIDEOS: [
    // Chapter 1: 電磁気学
    { id: "01_coulomb_efield", num: "01", chapter: 1, chapterId: "electromagnetism", chapterName: "第1章 電磁気学", title: "クーロンの法則と電界・等電位面", formula: "F = k · q₁q₂ / r² , E = −∇V", duration: "0:20", summary: "電荷間の距離変化による 1/r² クーロン力と、電気力線・等電位面の直交関係をアニメーション解説。", src: "./videos/01_coulomb_efield.mp4", poster: "./videos/posters/01_coulomb_efield.jpg" },
    { id: "02_ohm_joule", num: "02", chapter: 1, chapterId: "electromagnetism", chapterName: "第1章 電磁気学", title: "オームの法則とジュール熱 (P = I²R)", formula: "V = R · I , P = V·I = I²R", duration: "0:20", summary: "自由電子のドリフト速度と原子格子衝突による発熱が電流の2乗で急増する仕組みを可視化。", src: "./videos/02_ohm_joule.mp4", poster: "./videos/posters/02_ohm_joule.jpg" },
    { id: "03_faraday_induction", num: "03", chapter: 1, chapterId: "electromagnetism", chapterName: "第1章 電磁気学", title: "ファラデーの電磁誘導とレンツの法則", formula: "e = −N · (dΦ / dt) [V]", duration: "0:20", summary: "磁石の接近・離反による磁束変化率と誘導起電力波形のリアルタイム連動を解説。", src: "./videos/03_faraday_induction.mp4", poster: "./videos/posters/03_faraday_induction.jpg" },
    { id: "04_maxwell_emwave", num: "04", chapter: 1, chapterId: "electromagnetism", chapterName: "第1章 電磁気学", title: "マクスウェル方程式と電磁波の伝播", formula: "∇×E = −∂B/∂t , c = 1/√(ε₀μ₀)", duration: "0:20", summary: "互いに直交する電界 E と磁界 B が連鎖しながら光速 c で空間を進む電磁波の立体可視化。", src: "./videos/04_maxwell_emwave.mp4", poster: "./videos/posters/04_maxwell_emwave.jpg" },

    // Chapter 2: 直流回路
    { id: "05_kirchhoff_laws", num: "05", chapter: 2, chapterId: "dc-circuits", chapterName: "第2章 直流・過渡", title: "キルヒホッフの法則 (KCL / KVL)", formula: "ΣI_in = ΣI_out , ΣV_loop = 0", duration: "0:20", summary: "節点での電流保存と閉ループ一周の電位高低差プロファイルを左右連動で理解。", src: "./videos/05_kirchhoff_laws.mp4", poster: "./videos/posters/05_kirchhoff_laws.jpg" },
    { id: "06_series_parallel", num: "06", chapter: 2, chapterId: "dc-circuits", chapterName: "第2章 直流・過渡", title: "直列・並列回路と分圧・分流の法則", formula: "R_s = R₁+R₂ , R_p = R₁R₂/(R₁+R₂)", duration: "0:20", summary: "直列の分圧比と並列の分流比・和分の積を動く電流粒子アニメーションで対比。", src: "./videos/06_series_parallel.mp4", poster: "./videos/posters/06_series_parallel.jpg" },
    { id: "07_thevenin_matching", num: "07", chapter: 2, chapterId: "dc-circuits", chapterName: "第2章 直流・過渡", title: "テブナンの定理と最大電力供給", formula: "P_L max ⇔ R_L = R_th (効率50%)", duration: "0:20", summary: "等価回路縮約と、負荷抵抗 R_L = R_th で出力電力がピークを迎える整合条件を解説。", src: "./videos/07_thevenin_matching.mp4", poster: "./videos/posters/07_thevenin_matching.jpg" },
    { id: "08_rc_transient", num: "08", chapter: 2, chapterId: "dc-circuits", chapterName: "第2章 直流・過渡", title: "RC過渡現象と時定数 τ = RC", formula: "v_C(t) = E(1 − e^(−t/τ)) , τ = RC", duration: "0:20", summary: "コンデンサ電圧が 1τ で 63.2%、5τ で 99.3% に充電され電流が減衰する過渡応答。", src: "./videos/08_rc_transient.mp4", poster: "./videos/posters/08_rc_transient.jpg" },

    // Chapter 3: 交流・共振
    { id: "09_ac_rms_power", num: "09", chapter: 3, chapterId: "ac-circuits", chapterName: "第3章 交流・共振", title: "なぜ交流？実効値 (RMS) と高電圧送電", formula: "V_rms = V_m / √2 , P_loss = I²R", duration: "0:20", summary: "100V実効値 vs 141.4V最大値と、10倍昇圧で送電損失 I²R が 1/100 になる理由を可視化。", src: "./videos/09_ac_rms_power.mp4", poster: "./videos/posters/09_ac_rms_power.jpg" },
    { id: "10_phasor_impedance", num: "10", chapter: 3, chapterId: "ac-circuits", chapterName: "第3章 交流・共振", title: "フェーザ法と複素インピーダンス", formula: "Z_R = R , Z_L = jωL , Z_C = 1/(jωC)", duration: "0:20", summary: "回転ベクトルから正弦波が生まれる仕組みと、L(+90°)・C(−90°)の位相差を直感理解。", src: "./videos/10_phasor_impedance.mp4", poster: "./videos/posters/10_phasor_impedance.jpg" },
    { id: "11_rlc_resonance", num: "11", chapter: 3, chapterId: "ac-circuits", chapterName: "第3章 交流・共振", title: "RLC直列共振と Q 値の鋭さ", formula: "f₀ = 1/(2π√(LC)) , |Z(f₀)| = R", duration: "0:20", summary: "周波数掃引で X_L と X_C が一致して打ち消し合い、共振電流が跳ね上がる現象を解説。", src: "./videos/11_rlc_resonance.mp4", poster: "./videos/posters/11_rlc_resonance.jpg" },
    { id: "12_filters_bode", num: "12", chapter: 3, chapterId: "ac-circuits", chapterName: "第3章 交流・共振", title: "RCフィルタ (LPF / HPF) とボード線図", formula: "f_c = 1/(2πRC) (−3.01 dB 遮断点)", duration: "0:20", summary: "遮断周波数 f_c を境に高周波が減衰していくボード線図と出力波形を同時アニメーション。", src: "./videos/12_filters_bode.mp4", poster: "./videos/posters/12_filters_bode.jpg" },

    // Chapter 4: 半導体・アナログ
    { id: "13_pn_junction_diode", num: "13", chapter: 4, chapterId: "semiconductors", chapterName: "第4章 半導体・回路", title: "pn接合ダイオードと空乏層の仕組み", formula: "I = I_S(e^(V/nV_T) − 1) , V_F ≈ 0.7V", duration: "0:20", summary: "順バイアスで空乏層が縮みキャリアが流れ、逆バイアスで遮断される整流作用を可視化。", src: "./videos/13_pn_junction_diode.mp4", poster: "./videos/posters/13_pn_junction_diode.jpg" },
    { id: "14_rectifier_smoothing", num: "14", chapter: 4, chapterId: "semiconductors", chapterName: "第4章 半導体・回路", title: "全波ブリッジ整流とコンデンサ平滑", formula: "AC 正弦波 → 全波脈流 → 平滑DC", duration: "0:20", summary: "交流正弦波が全波整流を経て平滑コンデンサで安定直流電源に変わる3ステップを解説。", src: "./videos/14_rectifier_smoothing.mp4", poster: "./videos/posters/14_rectifier_smoothing.jpg" },
    { id: "15_mosfet_cmos", num: "15", chapter: 4, chapterId: "semiconductors", chapterName: "第4章 半導体・回路", title: "MOSFET のチャネル制御と CMOS 低消費電力", formula: "I_D = ½ μ C_ox (W/L) (V_GS − V_th)²", duration: "0:20", summary: "ゲート電圧で反転層チャネルが開閉する断面アニメーションと伝達特性カーブを連動表示。", src: "./videos/15_mosfet_cmos.mp4", poster: "./videos/posters/15_mosfet_cmos.jpg" },
    { id: "16_opamp_feedback", num: "16", chapter: 4, chapterId: "semiconductors", chapterName: "第4章 半導体・回路", title: "オペアンプの負帰還と電源クリッピング", formula: "反転: A_v = −R_f / R_in (V₊ ≈ V₋)", duration: "0:20", summary: "バーチャルショートによる抵抗比増幅と、±Vcc 電源レール超過時のクリッピング歪みを解説。", src: "./videos/16_opamp_feedback.mp4", poster: "./videos/posters/16_opamp_feedback.jpg" },

    // Chapter 5: デジタル論理
    { id: "17_boolean_demorgan", num: "17", chapter: 5, chapterId: "digital-logic", chapterName: "第5章 デジタル論理", title: "ブール代数・ド・モルガンと万能NAND", formula: "(A · B)̄ = Ā + B̄ , NAND = 万能ゲート", duration: "0:20", summary: "NANDゲートとド・モルガン等価回路の全入力パターン一致をリアルタイム切替で実証。", src: "./videos/17_boolean_demorgan.mp4", poster: "./videos/posters/17_boolean_demorgan.jpg" },
    { id: "18_binary_adder", num: "18", chapter: 5, chapterId: "digital-logic", chapterName: "第5章 デジタル論理", title: "全加算器と4ビット桁上がり伝播 (Ripple Carry)", formula: "S = A⊕B⊕C_in , C_out = AB + C_in(A⊕B)", duration: "0:20", summary: "0101(5)+0011(3)=1000(8) でキャリー信号が下位から上位へ波及する様子を可視化。", src: "./videos/18_binary_adder.mp4", poster: "./videos/posters/18_binary_adder.jpg" },
    { id: "19_flipflop_clock", num: "19", chapter: 5, chapterId: "digital-logic", chapterName: "第5章 デジタル論理", title: "Dフリップフロップとクロック同期・分周", formula: "Q(t+1) = D(t) @ CLK ↑", duration: "0:20", summary: "クロック立ち上がりエッジでのみデータを取り込むタイミングチャートと1/2分周動作。", src: "./videos/19_flipflop_clock.mp4", poster: "./videos/posters/19_flipflop_clock.jpg" },
    { id: "20_adc_sampling", num: "20", chapter: 5, chapterId: "digital-logic", chapterName: "第5章 デジタル論理", title: "ADC標本化定理 (f_s > 2f_max) とエイリアシング", formula: "f_s > 2 f_max , SQNR ≈ 6.02N + 1.76dB", duration: "0:20", summary: "標本化不足で偽の低周波波形が現れるエイリアシングと適正サンプリングを対比解説。", src: "./videos/20_adc_sampling.mp4", poster: "./videos/posters/20_adc_sampling.jpg" },

    // Chapter 6: 信号・制御・電力通信
    { id: "21_fourier_series", num: "21", chapter: 6, chapterId: "signals-control", chapterName: "第6章 信号・制御", title: "フーリエ級数展開とギブズ現象", formula: "f(t) = (4/π) Σ (1/n) sin(nωt)", duration: "0:20", summary: "奇数次正弦波を重ねるほど鋭い矩形波が浮かび上がる波形合成と周波数スペクトル。", src: "./videos/21_fourier_series.mp4", poster: "./videos/posters/21_fourier_series.jpg" },
    { id: "22_pid_control", num: "22", chapter: 6, chapterId: "signals-control", chapterName: "第6章 信号・制御", title: "PIDフィードバック制御 (P・I・Dの役割)", formula: "u(t) = K_p e + K_i ∫e dt + K_d (de/dt)", duration: "0:20", summary: "P制御の定常偏差、PI制御のオーバーシュート、最適PIDによる高速安定収束を比較。", src: "./videos/22_pid_control.mp4", poster: "./videos/posters/22_pid_control.jpg" },
    { id: "23_three_phase_motor", num: "23", chapter: 6, chapterId: "signals-control", chapterName: "第6章 信号・制御", title: "三相交流 (120°位相差) と回転磁界モーター", formula: "P = √3 · V_L · I_L · cosφ", duration: "0:20", summary: "U・V・W 三相正弦波の合成ベクトルが滑らかに回転しモーターを回す仕組みを可視化。", src: "./videos/23_three_phase_motor.mp4", poster: "./videos/posters/23_three_phase_motor.jpg" },
    { id: "24_modulation_shannon", num: "24", chapter: 6, chapterId: "signals-control", chapterName: "第6章 信号・制御", title: "AM / FM / デジタル変調とシャノン限界", formula: "C = B · log₂(1 + S/N) [bps]", duration: "0:20", summary: "情報波を振幅 (AM) や周波数 (FM) に載せて送る変調波形とシャノン通信路容量。", src: "./videos/24_modulation_shannon.mp4", poster: "./videos/posters/24_modulation_shannon.jpg" }
  ],

  FORMULAS: [
    {
      cat: "電磁気",
      name: "クーロンの法則",
      eq: "F = k · q₁q₂ / r²  (k = 1 / 4πε₀)",
      desc: "2つの点電荷 q₁, q₂ 間に働く静電気力。距離 r の2乗に反比例し、真空では k ≈ 8.99×10⁹ N·m²/C²"
    },
    {
      cat: "電磁気",
      name: "静電容量（平行平板）",
      eq: "C = ε₀ εᵣ (S / d)  [F]",
      desc: "電極面積 S に比例し、電極間距離 d に反比例。誘電率 εᵣ の大きい誘電体を挟むほど蓄電量が増える"
    },
    {
      cat: "電磁気",
      name: "ファラデーの電磁誘導",
      eq: "e = −N · (dΦ / dt)  [V]",
      desc: "コイルを貫く磁束 Φ の時間変化率が誘導起電力を生む。マイナス符号は変化を妨げる向き（レンツの法則）"
    },
    {
      cat: "電磁気",
      name: "ローレンツ力",
      eq: "F = q(E + v × B)  [N]",
      desc: "電界 E と磁界 B 中を速度 v で動く電荷 q が受ける力。モーターや荷電粒子加速器の動作原理"
    },
    {
      cat: "直流回路",
      name: "オームの法則と電力",
      eq: "V = R · I ,   P = V · I = I²R = V² / R",
      desc: "抵抗 R での電圧降下と消費電力（ジュール熱）。送電損失 I²R を減らすため高電圧送電が行われる"
    },
    {
      cat: "直流回路",
      name: "キルヒホッフの法則 (KCL / KVL)",
      eq: "Σ I_in = Σ I_out ,   Σ V_loop = 0",
      desc: "節点での電荷保存（KCL）と閉ループでのエネルギー保存（KVL）。集中定数回路解析の出発点"
    },
    {
      cat: "直流回路",
      name: "分圧の法則",
      eq: "V₂ = E · R₂ / (R₁ + R₂)",
      desc: "直列抵抗に電源電圧 E を加えると、各抵抗に抵抗値の比で電圧が分配される"
    },
    {
      cat: "直流回路",
      name: "RC回路の充電応答・時定数",
      eq: "v_C(t) = E(1 − e^(−t / τ)),   τ = R · C",
      desc: "t = τ で最終値の 63.2%、t = 5τ で約 99.3% 充電される。RL回路では τ = L / R"
    },
    {
      cat: "交流・共振",
      name: "正弦波の実効値 (RMS)",
      eq: "V_rms = V_m / √2 ≈ 0.707 V_m",
      desc: "同じ抵抗で直流と同じ平均消費電力を生む電圧。日本の家庭用 100 V の最大値は約 141.4 V"
    },
    {
      cat: "交流・共振",
      name: "複素インピーダンス",
      eq: "Z_R = R ,  Z_L = jωL ,  Z_C = 1 / (jωC)",
      desc: "コイルは電流より電圧が 90° 進み、コンデンサは電流が電圧より 90° 進む（ω = 2πf）"
    },
    {
      cat: "交流・共振",
      name: "RLC直列共振周波数",
      eq: "f₀ = 1 / (2π √(LC))  [Hz]",
      desc: "誘導性リアクタンス ωL と容量性リアクタンス 1/(ωC) が打ち消し合い、|Z| = R で最小、電流は最大になる"
    },
    {
      cat: "交流・共振",
      name: "交流電力と力率",
      eq: "P = V_rms I_rms cosφ [W],  Q = VI sinφ [var],  S = VI [VA]",
      desc: "仕事をする有効電力 P、往復する無効電力 Q、皮相電力 S。力率 cosφ = P/S が 1 に近いほど高効率"
    },
    {
      cat: "交流・共振",
      name: "RC一次フィルタの遮断周波数",
      eq: "f_c = 1 / (2π R C)  [Hz]",
      desc: "出力電圧が入力の 1/√2（−3.01 dB、電力半分）になる境界周波数。LPF/HPF設計の基本式"
    },
    {
      cat: "半導体・アナログ",
      name: "ショックレーのダイオード方程式",
      eq: "I = I_S ( e^(V / (n V_T)) − 1 )",
      desc: "pn接合の指数関数的なI-V特性。室温(300K)の熱電圧は V_T = kT/q ≈ 25.9 mV"
    },
    {
      cat: "半導体・アナログ",
      name: "MOSFET 飽和領域ドレイン電流",
      eq: "I_D = (1/2) μ_n C_ox (W/L) (V_GS − V_th)²",
      desc: "ゲート電圧 V_GS がしきい値 V_th を超えるとチャネルが形成され、入力電流ほぼゼロで電流を制御できる"
    },
    {
      cat: "半導体・アナログ",
      name: "オペアンプ反転・非反転増幅率",
      eq: "反転: A_v = −R_f / R_in  |  非反転: A_v = 1 + R_f / R_in",
      desc: "負帰還によるバーチャルショート（V₊ ≈ V₋）により、増幅率が抵抗比だけで高精度に決まる"
    },
    {
      cat: "デジタル論理",
      name: "ド・モルガンの法則",
      eq: "NOT(A · B) = NOT(A) + NOT(B) ,  NOT(A + B) = NOT(A) · NOT(B)",
      desc: "ANDとORを否定で相互変換する法則。NANDゲートだけであらゆる論理回路を構成できる根拠"
    },
    {
      cat: "デジタル論理",
      name: "全加算器 (Full Adder) の論理式",
      eq: "S = A ⊕ B ⊕ C_in ,   C_out = (A·B) + C_in·(A ⊕ B)",
      desc: "下位桁からの桁上がり C_in を含めて2進1桁を加算する。N 個直列に接続すると N ビット加算器になる"
    },
    {
      cat: "デジタル論理",
      name: "標本化定理と量子化SN比",
      eq: "f_s > 2 f_max ,   SQNR ≈ 6.02 N + 1.76 [dB]",
      desc: "最大周波数 f_max の2倍超でサンプリングすれば原信号を復元できる。量子化ビット N が1増えるとSN比は約6 dB向上"
    },
    {
      cat: "信号・制御・電力",
      name: "連続時間フーリエ変換",
      eq: "X(f) = ∫ x(t) e^(−j2πft) dt",
      desc: "時間波形 x(t) を周波数成分 X(f) へ分解する。フィルタ設計、無線通信、音声・画像圧縮の数学的基盤"
    },
    {
      cat: "信号・制御・電力",
      name: "PID制御器の出力式",
      eq: "u(t) = K_p e(t) + K_i ∫e(τ)dτ + K_d (de/dt)",
      desc: "偏差 e(t) に対し、現在の大きさ(P)・過去の蓄積(I)・未来の変化率(D)を組み合わせて目標値へ安定して追従させる"
    },
    {
      cat: "信号・制御・電力",
      name: "三相交流の有効電力（平衡負荷）",
      eq: "P = √3 · V_L · I_L · cosφ  [W]",
      desc: "120°ずつ位相がずれた三相交流は瞬時電力が一定で脈動せず、産業用モーターや長距離送電の標準方式"
    },
    {
      cat: "信号・制御・電力",
      name: "シャノン＝ハートレーの定理",
      eq: "C = B · log₂(1 + S / N)  [bps]",
      desc: "帯域幅 B [Hz] と信号対雑音比 S/N で決まる、誤りなし通信の理論上限（チャネル容量）。5GやWi-Fiの設計限界"
    },
    {
      cat: "信号・制御・電力",
      name: "デシベル (dB) 定義",
      eq: "電力比: 10 log₁₀(P₂/P₁) ,  電圧比: 20 log₁₀(V₂/V₁)",
      desc: "何桁にもわたるゲインや減衰を加減算で扱える対数単位。+3 dB で電力2倍、+20 dB で電圧10倍（電力100倍）"
    }
  ],

  RESISTOR_COLORS: [
    { name: "黒 (0)", digit: 0, mult: 1, hex: "#1b1d20", text: "#ffffff", tol: null },
    { name: "茶 (1)", digit: 1, mult: 10, hex: "#6f3f1d", text: "#ffffff", tol: "±1%" },
    { name: "赤 (2)", digit: 2, mult: 100, hex: "#c82829", text: "#ffffff", tol: "±2%" },
    { name: "橙 (3)", digit: 3, mult: 1000, hex: "#e67e22", text: "#181c22", tol: null },
    { name: "黄 (4)", digit: 4, mult: 10000, hex: "#f1c40f", text: "#181c22", tol: null },
    { name: "緑 (5)", digit: 5, mult: 100000, hex: "#27874b", text: "#ffffff", tol: "±0.5%" },
    { name: "青 (6)", digit: 6, mult: 1000000, hex: "#2466b0", text: "#ffffff", tol: "±0.25%" },
    { name: "紫 (7)", digit: 7, mult: 10000000, hex: "#7d4ea3", text: "#ffffff", tol: "±0.1%" },
    { name: "灰 (8)", digit: 8, mult: null, hex: "#7f8c8d", text: "#ffffff", tol: "±0.05%" },
    { name: "白 (9)", digit: 9, mult: null, hex: "#f2f4f7", text: "#181c22", tol: null },
    { name: "金 (×0.1)", digit: null, mult: 0.1, hex: "#c9a23f", text: "#181c22", tol: "±5%" },
    { name: "銀 (×0.01)", digit: null, mult: 0.01, hex: "#aeb6bf", text: "#181c22", tol: "±10%" }
  ],

  LOGIC_GATES: {
    AND: {
      name: "AND（論理積）",
      expr: "Y = A · B",
      inputs: ["A", "B"],
      cmos: "6個（NAND 4個 + NOT 2個）",
      desc: "すべての入力が 1 (HIGH) のときだけ出力が 1。条件の同時成立判定（安全インターロック等）に使う",
      eval: (a, b) => ({ Y: a & b })
    },
    OR: {
      name: "OR（論理和）",
      expr: "Y = A + B",
      inputs: ["A", "B"],
      cmos: "6個（NOR 4個 + NOT 2個）",
      desc: "1つ以上の入力が 1 なら出力が 1。複数センサーの異常警報の統合などに使う",
      eval: (a, b) => ({ Y: a | b })
    },
    NOT: {
      name: "NOT（否定・インバータ）",
      expr: "Y = Ā",
      inputs: ["A"],
      cmos: "2個（pMOS 1個 + nMOS 1個）",
      desc: "入力の 0 と 1 を反転する。CMOS構成では定常時に電源からGNDへの貫通電流が流れず、消費電力が極めて低い",
      eval: (a) => ({ Y: a ? 0 : 1 })
    },
    NAND: {
      name: "NAND（否定論理積・万能ゲート）",
      expr: "Y = (A · B)̄",
      inputs: ["A", "B"],
      cmos: "4個（最も効率的な基本ゲート）",
      desc: "ANDの反転。NANDだけでNOT・AND・OR・XORを含むあらゆる論理回路を構築できる（機能的完全性）",
      eval: (a, b) => ({ Y: (a & b) ? 0 : 1 })
    },
    NOR: {
      name: "NOR（否定論理和・万能ゲート）",
      expr: "Y = (A + B)̄",
      inputs: ["A", "B"],
      cmos: "4個",
      desc: "ORの反転。すべての入力が 0 のときだけ 1。NANDと同様、NOR単独であらゆる論理を表現できる",
      eval: (a, b) => ({ Y: (a | b) ? 0 : 1 })
    },
    XOR: {
      name: "XOR（排他的論理和）",
      expr: "Y = A ⊕ B",
      inputs: ["A", "B"],
      cmos: "8〜12個",
      desc: "2つの入力が異なるときだけ 1。2進数の1桁加算（和 S）、パリティチェック、暗号処理の中核",
      eval: (a, b) => ({ Y: a ^ b })
    },
    XNOR: {
      name: "XNOR（同値・一致ゲート）",
      expr: "Y = (A ⊕ B)̄",
      inputs: ["A", "B"],
      cmos: "8〜12個",
      desc: "2つの入力が一致するとき 1 を出力する。ビット列の一致比較回路（コンパレータ）に直結する",
      eval: (a, b) => ({ Y: (a ^ b) ? 0 : 1 })
    },
    FULL_ADDER: {
      name: "全加算器 (Full Adder)",
      expr: "S = A ⊕ B ⊕ C_in,  C_out = (A·B) + C_in·(A⊕B)",
      inputs: ["A", "B", "Cin"],
      cmos: "約28個",
      desc: "A・B・下位からの桁上がり C_in の3入力を足し、その桁の和 S と上位への桁上がり C_out を出力する。CPUのALUの最小構成単位",
      eval: (a, b, c) => ({ S: a ^ b ^ c, Cout: (a & b) | (c & (a ^ b)) })
    }
  },

  QUIZ_QUESTIONS: [
    {
      id: "q1",
      cat: "電磁気",
      difficulty: "基礎",
      question: "真空中に置かれた2つの点電荷の距離を 2 倍にすると、両者の間に働くクーロン力の大きさは何倍になるか？",
      options: ["1/2 倍", "1/4 倍", "2 倍", "4 倍"],
      answer: 1,
      explanation: "クーロンの法則 F = k·q₁q₂/r² より、力は距離 r の2乗に反比例する。距離が 2 倍なら 1/(2²) = 1/4 倍"
    },
    {
      id: "q2",
      cat: "電磁気",
      difficulty: "標準",
      question: "ファラデーの電磁誘導の法則 e = −N(dΦ/dt) におけるマイナス符号（レンツの法則）が表す物理的意味として正しいものはどれか？",
      options: [
        "誘導起電力は必ず負の電圧になる",
        "磁束の変化を妨げる向きに誘導起電力が生じる",
        "コイルの巻き数 N が多いほど誘導起電力が小さくなる",
        "直流電流が流れている間だけ起電力が生じる"
      ],
      answer: 1,
      explanation: "レンツの法則はエネルギー保存則の現れ。磁束が増えようとすれば打ち消す向き、減ろうとすれば補う向きに誘導電流・起電力が生じる"
    },
    {
      id: "q3",
      cat: "直流回路",
      difficulty: "基礎",
      question: "6 Ω と 3 Ω の抵抗を並列に接続したときの合成抵抗は何 Ω か？",
      options: ["9 Ω", "4.5 Ω", "2 Ω", "1.5 Ω"],
      answer: 2,
      explanation: "並列合成抵抗は「和分の積」R_p = (R₁·R₂)/(R₁+R₂) = (6×3)/(6+3) = 18/9 = 2 Ω。並列の合成抵抗は必ず最小の抵抗値より小さい"
    },
    {
      id: "q4",
      cat: "直流回路",
      difficulty: "標準",
      question: "抵抗 R = 10 kΩ とコンデンサ C = 100 μF の直列RC回路に直流電圧 E を印加したとき、時定数 τ = RC は何秒か？",
      options: ["0.01 秒", "0.1 秒", "1.0 秒", "10 秒"],
      answer: 2,
      explanation: "τ = R × C = (10×10³ Ω) × (100×10⁻⁶ F) = 10⁴ × 10⁻⁴ = 1.0 秒。1.0 秒後にコンデンサ電圧は E の約 63.2% に達する"
    },
    {
      id: "q5",
      cat: "直流回路",
      difficulty: "応用",
      question: "内部抵抗 R_th をもつ直流電源に可変負荷抵抗 R_L を接続したとき、負荷 R_L の消費電力が最大となる条件はどれか？",
      options: ["R_L = 0（短絡）", "R_L = R_th（インピーダンス整合）", "R_L = 2 R_th", "R_L → ∞（開放）"],
      answer: 1,
      explanation: "最大電力供給の定理より、P_L = E² R_L / (R_th + R_L)² を R_L で微分して 0 とおくと、R_L = R_th で最大電力となる（伝送効率は 50%）"
    },
    {
      id: "q6",
      cat: "交流・共振",
      difficulty: "基礎",
      question: "日本の家庭用コンセント（実効値 100 V の正弦波交流）において、電圧の最大値（ピーク値）に最も近い値はどれか？",
      options: ["約 70.7 V", "100 V", "約 141.4 V", "約 200 V"],
      answer: 2,
      explanation: "正弦波の実効値 V_rms と最大値 V_m の関係は V_m = √2 · V_rms。100 × 1.414 ≈ 141.4 V（ピーク間 V_pp は約 282.8 V）"
    },
    {
      id: "q7",
      cat: "交流・共振",
      difficulty: "標準",
      question: "RLC直列回路が共振周波数 f₀ = 1/(2π√(LC)) で駆動されているとき、回路全体のインピーダンス Z と力率 cosφ はどうなるか？",
      options: [
        "Z = ∞（電流ゼロ）、力率 0",
        "Z = R（最小・純抵抗）、力率 1",
        "Z = jωL（誘導性）、力率 0.707",
        "Z = R + j(ωL + 1/ωC)、力率 0.5"
      ],
      answer: 1,
      explanation: "直列共振点では ωL = 1/(ωC) でリアクタンス成分が完全に打ち消し合い、Z = R、電流は最大、電圧と電流は同相（φ = 0°、力率 cosφ = 1）"
    },
    {
      id: "q8",
      cat: "交流・共振",
      difficulty: "標準",
      question: "送電線で同じ電力を送るとき、送電電圧を 10 倍に昇圧すると送電線の抵抗による電力損失（ジュール損）は何倍になるか？",
      options: ["1/10 倍", "1/100 倍", "10 倍", "変わらない"],
      answer: 1,
      explanation: "電力 P = VI より、電圧 V を 10 倍にすると電流 I は 1/10 倍。送電損失は P_loss = I²R なので (1/10)² = 1/100 倍に減る。これが交流昇圧送電の最大の理由"
    },
    {
      id: "q9",
      cat: "半導体・アナログ",
      difficulty: "基礎",
      question: "真性シリコン (Si) にごく微量のリン (P：5価元素) をドープすると、どの型の半導体になり、多数キャリアは何になるか？",
      options: [
        "n型半導体・多数キャリアは自由電子",
        "p型半導体・多数キャリアは正孔",
        "n型半導体・多数キャリアは正孔",
        "p型半導体・多数キャリアは自由電子"
      ],
      answer: 0,
      explanation: "4価の Si に価電子が5個のリン (P) を加えると、共有結合から電子が1個余り、自由電子が多数キャリアとなる n型（negative）半導体になる"
    },
    {
      id: "q10",
      cat: "半導体・アナログ",
      difficulty: "標準",
      question: "理想オペアンプを用いた反転増幅回路で、入力抵抗 R_in = 10 kΩ、帰還抵抗 R_f = 100 kΩ としたときの電圧利得 A_v はいくらか？",
      options: ["+10 倍", "−10 倍", "+11 倍", "−11 倍"],
      answer: 1,
      explanation: "反転増幅回路の電圧利得は A_v = −R_f / R_in = −100 kΩ / 10 kΩ = −10 倍（位相が180°反転し振幅が10倍）。非反転増幅なら 1 + R_f/R_in = +11 倍"
    },
    {
      id: "q11",
      cat: "半導体・アナログ",
      difficulty: "応用",
      question: "パワーエレクトロニクスで Si（シリコン）に代わり SiC や GaN が注目される最大の物理的理由はどれか？",
      options: [
        "バンドギャップが狭く、室温で金属のように振る舞うため",
        "バンドギャップが広く、高耐圧・高温動作・低オン抵抗を両立できるため",
        "電気を一切通さない完全な絶縁体であるため",
        "p型半導体しか作れず構造が単純なため"
      ],
      answer: 1,
      explanation: "SiC (3.26 eV) や GaN (3.4 eV) は Si (1.12 eV) の約3倍のワイドバンドギャップを持ち、絶縁破壊電界が約10倍高い。EVインバータや高速充電器の小型化・高効率化につながる"
    },
    {
      id: "q12",
      cat: "デジタル論理",
      difficulty: "基礎",
      question: "ド・モルガンの法則により、NOT(A OR B) と論理的に完全に等価な式はどれか？",
      options: [
        "NOT(A) OR NOT(B)",
        "NOT(A) AND NOT(B)",
        "A AND B",
        "A XOR B"
      ],
      answer: 1,
      explanation: "ド・モルガンの法則より (A + B)̄ = Ā · B̄。「AでもBでもない」は「Aではなく、かつBでもない」と同じ"
    },
    {
      id: "q13",
      cat: "デジタル論理",
      difficulty: "標準",
      question: "音声帯域の上限が 20 kHz のアナログ信号をエイリアシング（折り返し雑音）なくデジタル化するための最小サンプリング周波数（ナイキストレート）はどれか？",
      options: ["10 kHz", "20 kHz", "40 kHz 超（CDは 44.1 kHz）", "200 kHz"],
      answer: 2,
      explanation: "シャノン＝ナイキストの標本化定理より f_s > 2 f_max が必要。20 kHz × 2 = 40 kHz を超える必要があり、音楽CDではフィルタの遷移帯域の余裕を見て 44.1 kHz を採用"
    },
    {
      id: "q14",
      cat: "信号・制御・電力",
      difficulty: "標準",
      question: "PIDフィードバック制御において、目標値と現在値の間に残る「定常偏差（オフセット）」をゼロに追い込む働きを主として担う要素はどれか？",
      options: [
        "P（比例）動作",
        "I（積分）動作",
        "D（微分）動作",
        "開ループフィードフォワードのみ"
      ],
      answer: 1,
      explanation: "I（積分）動作は偏差を時間で積分して蓄積し続けるため、わずかでも偏差が残る限り操作量を増減し、最終的に定常偏差をゼロにする。D（微分）は振動やオーバーシュートを抑えるブレーキ役"
    },
    {
      id: "q15",
      cat: "信号・制御・電力",
      difficulty: "標準",
      question: "電力比で「+3 dB」と電圧比で「+20 dB」は、それぞれ元の何倍を意味するか？",
      options: [
        "電力 約2倍 ／ 電圧 10倍",
        "電力 約3倍 ／ 電圧 20倍",
        "電力 約10倍 ／ 電圧 100倍",
        "電力 約1.4倍 ／ 電圧 100倍"
      ],
      answer: 0,
      explanation: "電力比は 10 log₁₀(2) ≈ 3.01 dB なので +3 dB で電力約2倍。電圧比は 20 log₁₀(10) = 20 dB なので +20 dB で電圧10倍（電力は 10² = 100倍）"
    },
    {
      id: "q16",
      cat: "信号・制御・電力",
      difficulty: "応用",
      question: "理想的な矩形波をフーリエ級数展開したときに含まれる周波数成分の特徴として正しいものはどれか？",
      options: [
        "基本波と偶数次高調波（2f, 4f, 6f…）のみ",
        "基本波と奇数次高調波（3f, 5f, 7f…）のみ（振幅は 1/n に比例）",
        "基本波のみ（高調波は一切含まれない）",
        "すべての整数次高調波が同じ振幅で含まれる"
      ],
      answer: 1,
      explanation: "対称な矩形波は奇関数・半波対称なので、奇数次高調波 (1, 3, 5, 7, ...) のみで構成され、n次高調波の振幅は 1/n に反比例する。不連続点付近には約9%のオーバーシュート（ギブズ現象）が現れる"
    }
  ],

  GLOSSARY: [
    { term: "オームの法則", en: "Ohm's Law", cat: "直流回路", formula: "V = R · I", desc: "導体を流れる電流は両端の電位差に比例し、電気抵抗に反比例する、電気工学で最も基本的な法則" },
    { term: "キルヒホッフの法則", en: "Kirchhoff's Laws (KCL/KVL)", cat: "直流回路", formula: "ΣI = 0, ΣV = 0", desc: "節点に流入・流出する電流の和が0（KCL）、閉回路の電圧降下の和が0（KVL）となる、回路網解析の基本原理" },
    { term: "テブナンの定理", en: "Thévenin's Theorem", cat: "直流回路", formula: "V_th, R_th", desc: "複雑な線形回路を、等価電圧源 V_th と直列内部抵抗 R_th だけの単純な回路に置き換えられる定理" },
    { term: "時定数", en: "Time Constant (τ)", cat: "直流回路", formula: "τ = RC または L/R", desc: "RC・RL回路の過渡応答の速さを表す指標。1τ で変化量の 63.2%、約 5τ でほぼ定常状態に達する" },
    { term: "クーロンの法則", en: "Coulomb's Law", cat: "電磁気", formula: "F = k q₁q₂ / r²", desc: "2つの静止電荷の間に働く静電気力は、電荷の積に比例し、距離の2乗に反比例する" },
    { term: "電界（電場）", en: "Electric Field (E)", cat: "電磁気", formula: "E = F / q [V/m]", desc: "空間の各点に +1 C の試験電荷を置いたときに受ける静電気力。等電位面に直交し、高電位から低電位へ向かう" },
    { term: "マクスウェル方程式", en: "Maxwell's Equations", cat: "電磁気", formula: "∇·E, ∇·B, ∇×E, ∇×B", desc: "電磁気現象を記述する4本の方程式。電界と磁界の相互作用から電磁波の存在と光速 c を予言した" },
    { term: "電磁誘導", en: "Electromagnetic Induction", cat: "電磁気", formula: "e = −N dΦ/dt", desc: "回路を貫く磁束が時間変化すると起電力が発生する現象。発電機・変圧器・IH調理器・ワイヤレス充電の原理" },
    { term: "表皮効果", en: "Skin Effect", cat: "電磁気", formula: "δ = √(2 / (ωμσ))", desc: "高周波交流が導体を流れるとき、内部の自己誘導で電流が導体表面付近に偏り、実効抵抗が増える現象" },
    { term: "コンデンサ（キャパシタ）", en: "Capacitor", cat: "直流回路", formula: "i = C dv/dt", desc: "2枚の導体板の間に誘電体を挟み、電界の形でエネルギー ½CV² を蓄える受動素子。直流を遮断し交流を通す" },
    { term: "インダクタ（コイル）", en: "Inductor", cat: "直流回路", formula: "v = L di/dt", desc: "導線を巻いて磁界の形でエネルギー ½LI² を蓄える受動素子。電流の急変を妨げ、高周波を通しにくい" },
    { term: "実効値", en: "RMS Value", cat: "交流・共振", formula: "V_rms = V_m / √2", desc: "交流の二乗平均平方根。同じ抵抗に流したとき直流と同じ発熱量（平均電力）を生む等価な値" },
    { term: "複素インピーダンス", en: "Complex Impedance (Z)", cat: "交流・共振", formula: "Z = R + jX [Ω]", desc: "交流回路の抵抗 R とリアクタンス X（位相のズレ）を複素数1つにまとめて扱う概念" },
    { term: "フェーザ法", en: "Phasor Method", cat: "交流・共振", formula: "V̇ = V_rms ∠ φ", desc: "同じ周波数の正弦波を振幅と位相の回転ベクトル（複素数）で表し、微積分を代数計算に変換する手法" },
    { term: "直列共振", en: "Series Resonance", cat: "交流・共振", formula: "f₀ = 1/(2π√LC)", desc: "RLC直列回路で ωL = 1/(ωC) となり、インピーダンス最小・電流最大になる現象。ラジオの同調回路などに利用" },
    { term: "力率", en: "Power Factor (cosφ)", cat: "交流・共振", formula: "PF = P / S = cosφ", desc: "皮相電力 S に対する有効電力 P の比。1 に近いほど無効電流が少なく、設備容量や送電損失を節約できる" },
    { term: "ボード線図", en: "Bode Plot", cat: "交流・共振", formula: "Gain [dB] & Phase [°]", desc: "横軸を対数周波数とし、ゲイン（dB）と位相（度）の周波数特性を2段で描くグラフ。フィルタや制御安定性の解析に必須" },
    { term: "遮断周波数", en: "Cutoff Frequency (f_c)", cat: "交流・共振", formula: "−3 dB 点 (1/√2)", desc: "フィルタの通過帯域と阻止帯域の境界の周波数。出力振幅が最大値の 70.7%、電力が半分になる点" },
    { term: "インピーダンス整合", en: "Impedance Matching", cat: "交流・共振", formula: "Z_L = Z_S*", desc: "信号源と負荷のインピーダンスを合わせ、高周波信号の反射を防いで最大電力を伝送する設計技術（50Ω系など）" },
    { term: "バンドギャップ", en: "Band Gap (E_g)", cat: "半導体・アナログ", formula: "Si: 1.12 eV / SiC: 3.26 eV", desc: "価電子帯と伝導帯のエネルギー差。金属は 0、半導体は約 0.5〜4 eV、絶縁体は大きく電子が励起されにくい" },
    { term: "pn接合", en: "p-n Junction", cat: "半導体・アナログ", formula: "V_F ≈ 0.7 V (Si)", desc: "p型とn型の半導体を接合した構造。界面に空乏層ができ、一方向にのみ電流を流す整流作用を生む" },
    { term: "整流回路", en: "Rectifier Circuit", cat: "半導体・アナログ", formula: "AC → 脈流 → DC", desc: "ダイオードで交流を直流に変換する回路。4個のダイオードを使うブリッジ全波整流と平滑コンデンサが定番" },
    { term: "MOSFET", en: "Metal-Oxide-Semiconductor FET", cat: "半導体・アナログ", formula: "V_GS で I_D を制御", desc: "絶縁酸化膜を介した電界で半導体チャネルの導通を制御するトランジスタ。CPU・メモリ・電源の主役" },
    { term: "CMOS", en: "Complementary MOS", cat: "半導体・アナログ", formula: "pMOS + nMOS 相補構成", desc: "pチャネルとnチャネルのMOSFETを対にして組むデジタル回路方式。スイッチ切替時以外は消費電力が極めて小さい" },
    { term: "オペアンプ", en: "Operational Amplifier", cat: "半導体・アナログ", formula: "V_out = A(V₊ − V₋)", desc: "差動利得が極めて高いIC増幅器。外部抵抗で負帰還をかけると、増幅・加算・積分・フィルタを構成できる" },
    { term: "バーチャルショート", en: "Virtual Short", cat: "半導体・アナログ", formula: "V₊ ≈ V₋ (負帰還時)", desc: "オペアンプに負帰還をかけると、反転入力と非反転入力の電位がほぼ等しくなる現象。アナログ回路解析の鍵" },
    { term: "ブール代数", en: "Boolean Algebra", cat: "デジタル論理", formula: "{0, 1}, AND/OR/NOT", desc: "真偽値 0 と 1 の演算規則を定めた代数学。デジタル論理回路の簡単化と設計の基礎" },
    { term: "ド・モルガンの法則", en: "De Morgan's Laws", cat: "デジタル論理", formula: "(A·B)̄ = Ā+B̄", desc: "論理積と論理和の否定を相互変換する法則。ゲート数の削減やNANDゲート統一設計に不可欠" },
    { term: "カルノー図", en: "Karnaugh Map", cat: "デジタル論理", formula: "グレーコード隣接簡約", desc: "真理値表を2次元配列に並べ、隣接する1の塊を囲んで論理式を視覚的に最小化する手法" },
    { term: "フリップフロップ", en: "Flip-Flop (D-FF)", cat: "デジタル論理", formula: "1ビット記憶素子", desc: "クロック信号の立ち上がりエッジ等で1ビットの状態を保持する順序回路の基本素子。レジスタやカウンタを構成する" },
    { term: "標本化定理", en: "Sampling Theorem", cat: "デジタル論理", formula: "f_s > 2 f_max", desc: "アナログ信号を離散標本化するとき、最大周波数の2倍より高い周波数で標本化すれば元の連続波形を完全に復元できるという定理" },
    { term: "PWM（パルス幅変調）", en: "Pulse Width Modulation", cat: "信号・制御・電力", formula: "Duty = T_on / T", desc: "一定周期の矩形波のON時間比率（デューティ比）を変えて、LED調光・モーター速度制御・DCDC電源を高効率に制御する技術" },
    { term: "フーリエ変換", en: "Fourier Transform / FFT", cat: "信号・制御・電力", formula: "時間領域 ⇄ 周波数領域", desc: "複雑な時間波形を正弦波の周波数成分へ分解する数学変換。高速アルゴリズム FFT はスペアナ・通信・音声処理に不可欠" },
    { term: "ギブズ現象", en: "Gibbs Phenomenon", cat: "信号・制御・電力", formula: "約 9% オーバーシュート", desc: "矩形波のような不連続点を持つ波形を有限個の正弦波（フーリエ級数）で近似したとき、不連続点の縁に約9%の角が残る現象" },
    { term: "PID制御", en: "PID Control", cat: "信号・制御・電力", formula: "P(比例) + I(積分) + D(微分)", desc: "工場・ロボット・空調など、産業界の9割以上のフィードバック制御で使われる汎用アルゴリズム" },
    { term: "伝達関数", en: "Transfer Function G(s)", cat: "信号・制御・電力", formula: "G(s) = Y(s) / U(s)", desc: "システムの入力と出力の比をラプラス変換領域で表したもの。極（分母=0の解）の位置で安定性を判定できる" },
    { term: "三相交流", en: "Three-Phase AC", cat: "信号・制御・電力", formula: "120°位相差・P=√3 VI cosφ", desc: "位相が120°ずつ異なる3系統の交流。単相より少ない電線で効率よく送電でき、回転磁界を作ってモーターを回せる" },
    { term: "変圧器（トランス）", en: "Transformer", cat: "信号・制御・電力", formula: "V₂/V₁ = N₂/N₁ = I₁/I₂", desc: "共通の鉄心に巻いた2つのコイルの電磁誘導で交流電圧を変換する機器。電力系統の昇圧・降圧の要" },
    { term: "インバータ", en: "Inverter (DC → AC)", cat: "信号・制御・電力", formula: "半導体スイッチング変換", desc: "直流から任意の周波数・電圧の交流を作る電力変換装置。EVモーター駆動・エアコン省エネ・太陽光連系に不可欠" },
    { term: "シャノン限界", en: "Shannon Limit", cat: "信号・制御・電力", formula: "C = B log₂(1 + S/N)", desc: "雑音のある通信路で誤りなく送れるデータ速度の理論上限。変調方式や誤り訂正符号（LDPC等）の到達目標" },
    { term: "デシベル", en: "Decibel (dB / dBm)", cat: "信号・制御・電力", formula: "10log(P₂/P₁), 20log(V₂/V₁)", desc: "電力比や電圧比を常用対数で表す無次元単位。dBm は 1 mW を 0 dBm 基準とした絶対電力表記" },
    { term: "熱雑音（ジョンソン＝ナイキスト雑音）", en: "Thermal Noise", cat: "信号・制御・電力", formula: "P_n = k_B T B [W]", desc: "抵抗体内の電子の熱運動で生じる避けられない白色雑音。受信機の感度限界を決める物理的ノイズフロア" }
  ]
};
