/* ==========================================================================
   線形代数アトラス (Linear Algebra Atlas) — Comprehensive Curriculum Data
   12 Chapters (Stage I–IV), Invertible Matrix Theorem (12 Equivalent Conditions),
   7 Matrix Decompositions, 6 Classic Pitfalls, 20 Graded Quizzes, 48 Glossary Terms.
   ========================================================================== */

(function (global) {
  "use strict";

  const STAGE_LABELS = {
    1: "Stage I · 基礎と幾何",
    2: "Stage II · 行列式と抽象構造",
    3: "Stage III · 直交・固有値・標準形",
    4: "Stage IV · 発展理論と現代応用"
  };

  const CHAPTERS = [
    {
      id: "ch-01",
      num: "01",
      stage: 1,
      title: "ベクトル・線形結合・張る空間",
      enTitle: "Vectors, Linear Combinations & Span",
      summary: "数ベクトルと幾何ベクトルの統一、内積・ノルム・コーシー＝シュワルツの不等式、張る空間（Span）と一次独立の幾何学的意味。",
      formulaPreview: "c₁v₁ + c₂v₂ + … + cₖvₖ",
      labTarget: "lab-2d",
      labLabel: "2D線形変換スタジオで基底を動かす",
      intuition:
        "線形代数の出発点は「スカラー倍」と「足し算」の2つの操作だけで作れる世界（線形結合）。平面上の2本のベクトルが平行でなければ、伸縮して足し合わせるだけで平面のあらゆる点へ到達できる（Span）。1本がもう1本の定数倍（一次従属）なら、到達できる領域は直線上に潰れる",
      theorems: [
        {
          name: "線形結合と張る空間（Span）",
          tex: "\\mathrm{span}(\\mathbf{v}_1, \\dots, \\mathbf{v}_k) = \\left\\{ \\sum_{i=1}^{k} c_i \\mathbf{v}_i \\;\\middle|\\; c_1, \\dots, c_k \\in \\mathbb{R} \\right\\}",
          note: "ベクトル群から線形結合によって生成される最小の部分空間。生成元の数ではなく「独立な方向の数」が空間の広がり（次元）を決める"
        },
        {
          name: "一次独立（線形独立）の定義",
          tex: "c_1\\mathbf{v}_1 + c_2\\mathbf{v}_2 + \\dots + c_k\\mathbf{v}_k = \\mathbf{0} \\implies c_1 = c_2 = \\dots = c_k = 0",
          note: "どのベクトルも他のベクトルの線形結合で表せない状態（冗長性ゼロ）。非自明な解が存在すれば「一次従属」"
        },
        {
          name: "コーシー＝シュワルツの不等式と三角不等式",
          tex: "|\\langle \\mathbf{u}, \\mathbf{v} \\rangle| \\le \\|\\mathbf{u}\\|\\|\\mathbf{v}\\|, \\qquad \\|\\mathbf{u} + \\mathbf{v}\\| \\le \\|\\mathbf{u}\\| + \\|\\mathbf{v}\\|",
          note: "等号成立は u と v が一次従属のとき。この不等式のおかげで高次元空間でも2つのベクトルのなす角 θ（cos θ = ⟨u,v⟩ / (‖u‖‖v‖)）が一貫して定義できる"
        }
      ],
      workedExample: {
        problem: "3本のベクトル $\\mathbf{v}_1 = (1, 2, 0)^\\top,\\; \\mathbf{v}_2 = (0, 1, 1)^\\top,\\; \\mathbf{v}_3 = (2, 5, 1)^\\top$ は一次独立か判定せよ。",
        steps: [
          "線形関係 $c_1\\mathbf{v}_1 + c_2\\mathbf{v}_2 + c_3\\mathbf{v}_3 = \\mathbf{0}$ を成分ごとの連立方程式に書き下す：$c_1 + 2c_3 = 0,\\; 2c_1 + c_2 + 5c_3 = 0,\\; c_2 + c_3 = 0$。",
          "第1式より $c_1 = -2c_3$、第3式より $c_2 = -c_3$。これらを第2式に代入すると $2(-2c_3) + (-c_3) + 5c_3 = 0$ となり恒等的に成立する。",
          "したがって $c_3 = 1$ と置けば $c_1 = -2, c_2 = -1, c_3 = 1$ という非自明解が存在し、$\\mathbf{v}_3 = 2\\mathbf{v}_1 + \\mathbf{v}_2$ と表せる。",
          "結論：3本は**一次従属**であり、$\\mathrm{span}(\\mathbf{v}_1, \\mathbf{v}_2, \\mathbf{v}_3)$ は $\\mathbb{R}^3$ 内の2次元平面になる。"
        ]
      },
      pitfall:
        "<strong>つまずきポイント：</strong>「どの2本も平行でない（ペアごとに一次独立）」でも、3本全体では一次従属になり得る。同一平面上にある3本のベクトルは、どの2本を選んでも平行でなくても全体では必ず一次従属",
      keywords: ["数ベクトル", "線形結合", "張る空間 (Span)", "一次独立", "内積", "ユークリッドノルム", "コーシー＝シュワルツの不等式"]
    },
    {
      id: "ch-02",
      num: "02",
      stage: 1,
      title: "行列と線形写像の幾何学",
      enTitle: "Matrices & Linear Transformations",
      summary: "行列積の本質（写像の合成）、非可換性、「行列の列は標準基底の行き先である」という最重要視点、逆行列と正則性。",
      formulaPreview: "T(c₁u + c₂v) = c₁T(u) + c₂T(v)",
      labTarget: "lab-2d",
      labLabel: "2D変換で列ベクトル＝基底の行き先を体感",
      intuition:
        "行列を単なる「数字の表」と見ると計算が苦行になるが、<strong>「空間を歪める線形写像（原点を固定し、直線と平行を保つ変換）」</strong>と捉えると見通しが開ける。行列 $\\mathbf{A}$ の第1列は $\\mathbf{e}_1=(1,0)^\\top$ の行き先、第2列は $\\mathbf{e}_2=(0,1)^\\top$ の行き先そのもの",
      theorems: [
        {
          name: "線形写像（Linear Map）の定義",
          tex: "T(\\mathbf{u} + \\mathbf{v}) = T(\\mathbf{u}) + T(\\mathbf{v}), \\qquad T(c\\mathbf{u}) = c\\,T(\\mathbf{u})",
          note: "加法性と斉次性の2条件。有限次元ではあらゆる線形写像 $T: \\mathbb{R}^n \\to \\mathbb{R}^m$ がただ1つの $m \\times n$ 行列 $\\mathbf{A} = [T(\\mathbf{e}_1)\\; \\cdots\\; T(\\mathbf{e}_n)]$ による積 $T(\\mathbf{x})=\\mathbf{A}\\mathbf{x}$ で表現される"
        },
        {
          name: "行列の積＝写像の合成",
          tex: "(\\mathbf{A}\\mathbf{B})\\mathbf{x} = \\mathbf{A}(\\mathbf{B}\\mathbf{x}), \\qquad (\\mathbf{A}\\mathbf{B})_{ij} = \\sum_{k=1}^{p} A_{ik} B_{kj}",
          note: "右から左へ適用される合成写像。回転してからせん断するのと、せん断してから回転するのは一般に異なるため、$\\mathbf{A}\\mathbf{B} \\neq \\mathbf{B}\\mathbf{A}$（非可換）"
        },
        {
          name: "逆行列と転置の積法則（順序の反転）",
          tex: "(\\mathbf{A}\\mathbf{B})^{-1} = \\mathbf{B}^{-1}\\mathbf{A}^{-1}, \\qquad (\\mathbf{A}\\mathbf{B})^\\top = \\mathbf{B}^\\top \\mathbf{A}^\\top",
          note: "靴下を履いて靴を履いた動作を元に戻すには、まず靴を脱ぎ、次に靴下を脱ぐ必要がある（Shoes-and-Socks の法則）"
        }
      ],
      workedExample: {
        problem: "平面を反時計回りに $\\theta = 90^\\circ$ 回転させ、その後 $x$ 軸方向に 2 倍する合成変換の行列を求めよ。",
        steps: [
          "$90^\\circ$ 回転行列 $\\mathbf{R}$ は $\\mathbf{e}_1 \\mapsto (0,1)^\\top,\\; \\mathbf{e}_2 \\mapsto (-1,0)^\\top$ より $\\mathbf{R} = \\begin{pmatrix} 0 & -1 \\\\ 1 & 0 \\end{pmatrix}$。",
          "$x$ 軸方向2倍の伸縮行列は $\\mathbf{S} = \\begin{pmatrix} 2 & 0 \\\\ 0 & 1 \\end{pmatrix}$。",
          "先に $\\mathbf{R}$、次に $\\mathbf{S}$ を施すので積は左から掛けて $\\mathbf{M} = \\mathbf{S}\\mathbf{R} = \\begin{pmatrix} 2 & 0 \\\\ 0 & 1 \\end{pmatrix}\\begin{pmatrix} 0 & -1 \\\\ 1 & 0 \\end{pmatrix} = \\begin{pmatrix} 0 & -2 \\\\ 1 & 0 \\end{pmatrix}$。",
          "検算：$\\mathbf{e}_1=(1,0)^\\top$ は回転で $(0,1)^\\top$、$x$ 方向2倍でも $(0,1)^\\top$（第1列と一致）。$\\mathbf{e}_2=(0,1)^\\top$ は回転で $(-1,0)^\\top$、2倍で $(-2,0)^\\top$（第2列と一致）。"
        ]
      },
      pitfall:
        "<strong>つまずきポイント：</strong>行列の積の順序を逆にしやすい。ベクトル $\\mathbf{x}$ は常に右側に置くため、「変換1 → 変換2」の順に適用する合成行列は $\\mathbf{A}_2 \\mathbf{A}_1$ になる。また $\\mathbf{A}\\mathbf{B}=\\mathbf{O}$ でも $\\mathbf{A}=\\mathbf{O}$ または $\\mathbf{B}=\\mathbf{O}$ とは限らない（零因子の存在）",
      keywords: ["線形写像", "行列積", "非可換性", "転置行列", "逆行列", "正則行列", "ブロック行列"]
    },
    {
      id: "ch-03",
      num: "03",
      stage: 1,
      title: "連立一次方程式・掃き出し法・階数",
      enTitle: "Gaussian Elimination, RREF & Rank",
      summary: "拡大係数行列、行基本変形、階段行列（REF）・行簡約階段行列（RREF）、階数（rank）、Rouché–Capelli の定理、LU分解。",
      formulaPreview: "rank(A) = rank([A | b])",
      labTarget: "lab-rref",
      labLabel: "掃き出し法ステップ計算機で1手ずつ確認",
      intuition:
        "掃き出し法（ガウス・ジョルダン消去法）は、解集合を変えない3種類の行基本変形だけで、連立方程式を「答えが一目で読める標準形（RREF）」へ整理するアルゴリズム。最終的に残った階段の段数（ピボット数）が、その行列の独立な方程式の数＝<strong>階数（rank）</strong>",
      theorems: [
        {
          name: "3つの行基本変形（可逆操作）",
          tex: "(1)\\; R_i \\leftrightarrow R_j \\quad (2)\\; R_i \\leftarrow cR_i\\;(c\\neq 0) \\quad (3)\\; R_i \\leftarrow R_i + cR_j\\;(i\\neq j)",
          note: "それぞれの操作は正則な基本行列 $\\mathbf{E}$ を左から掛けることに等しく、元の連立方程式 $\\mathbf{A}\\mathbf{x}=\\mathbf{b}$ と同値な方程式を与える"
        },
        {
          name: "Rouché–Capelli（ルーシェ＝カペリ）の定理",
          tex: "\\mathbf{A}\\mathbf{x}=\\mathbf{b}\\text{ が解を持つ} \\iff \\mathrm{rank}(\\mathbf{A}) = \\mathrm{rank}([\\mathbf{A}\\mid\\mathbf{b}])",
          note: "解が存在するとき、$\\mathrm{rank}(\\mathbf{A}) = n$（変数の数）ならただ1つの一意解、$\\mathrm{rank}(\\mathbf{A}) < n$ なら自由度 $n - \\mathrm{rank}(\\mathbf{A})$ の無限個の解を持つ"
        },
        {
          name: "LU分解（P A = L U）",
          tex: "\\mathbf{P}\\mathbf{A} = \\mathbf{L}\\mathbf{U}",
          note: "前進消去の倍率を下三角行列 $\\mathbf{L}$ に記録し、残った階段行列を上三角行列 $\\mathbf{U}$ とする分解。右辺 $\\mathbf{b}$ が何通りも変わる大規模計算では、一度LU分解すれば前進・後退代入だけで $O(n^2)$ で解ける"
        }
      ],
      workedExample: {
        problem: "拡大係数行列 $\\left(\\begin{array}{ccc|c} 1 & 2 & 1 & 4 \\\\ 2 & 4 & 2 & 8 \\\\ 1 & 2 & 2 & 6 \\end{array}\\right)$ をRREFにして一般解を求めよ。",
        steps: [
          "$R_2 \\leftarrow R_2 - 2R_1,\\; R_3 \\leftarrow R_3 - R_1$ を施すと $\\left(\\begin{array}{ccc|c} 1 & 2 & 1 & 4 \\\\ 0 & 0 & 0 & 0 \\\\ 0 & 0 & 1 & 2 \\end{array}\\right)$。",
          "$R_2 \\leftrightarrow R_3$ でピボットを整理し、$R_1 \\leftarrow R_1 - R_2$ で第3列を掃き出すと $\\left(\\begin{array}{ccc|c} 1 & 2 & 0 & 2 \\\\ 0 & 0 & 1 & 2 \\\\ 0 & 0 & 0 & 0 \\end{array}\\right)$。",
          "ピボット列は第1列と第3列なので $\\mathrm{rank}(\\mathbf{A}) = \\mathrm{rank}([\\mathbf{A}\\mid\\mathbf{b}]) = 2$。第2列の $x_2 = t$ が自由変数となる。",
          "一般解：$\\mathbf{x} = \\begin{pmatrix} 2 \\\\ 0 \\\\ 2 \\end{pmatrix} + t\\begin{pmatrix} -2 \\\\ 1 \\\\ 0 \\end{pmatrix}\\;(t \\in \\mathbb{R})$（特解＋同次解の形）。"
        ]
      },
      pitfall:
        "<strong>つまずきポイント：</strong>行簡約階段行列（RREF）は元の行列に対して<strong>一意に決まる</strong>が、途中の階段行列（REF）は一意ではない。行基本変形で「列の間の線形関係」は保たれるが「列空間そのもの」は変わるため、列空間の基底は RREF のピボット列に対応する<strong>元の行列の列</strong>を取る",
      keywords: ["拡大係数行列", "行基本変形", "階段行列 (REF)", "行簡約階段行列 (RREF)", "ピボット", "階数 (rank)", "自由変数", "LU分解"]
    },
    {
      id: "ch-04",
      num: "04",
      stage: 2,
      title: "行列式と体積・向きの幾何学",
      enTitle: "Determinants & Signed Volume",
      summary: "符号付き面積・体積としての行列式、多重線形性・交代性、ライプニッツの公式、余因子展開、積の法則、クラメルの公式。",
      formulaPreview: "det(AB) = det(A) det(B)",
      labTarget: "lab-2d",
      labLabel: "2D変換で単位正方形の面積変化と反転を観察",
      intuition:
        "行列式 $\\det(\\mathbf{A})$ は「行列 $\\mathbf{A}$ が空間の面積（2次元）や体積（3次元）を何倍に拡大縮小するか」を表すスカラー量。符号がマイナスになるのは空間が裏返る（鏡映・向きの反転）とき。<strong>$\\det(\\mathbf{A})=0$ は空間が低次元に潰れて元に戻せない（逆行列が存在しない）</strong>ことを意味する",
      theorems: [
        {
          name: "行列式を一意に特徴づける3公理",
          tex: "\\text{(1) 各列（行）に関する多重線形性}\\quad \\text{(2) 交代性（2列交換で符号反転）}\\quad \\text{(3) }\\det(\\mathbf{I}) = 1",
          note: "これら3つの幾何学的要請（体積の伸び縮み・裏返し・単位立方体の体積1）から、すべての $n$ 次行列式の公式が一意に導かれる"
        },
        {
          name: "ライプニッツの公式と余因子展開",
          tex: "\\det(\\mathbf{A}) = \\sum_{\\sigma \\in S_n} \\mathrm{sgn}(\\sigma)\\prod_{i=1}^n a_{i,\\sigma(i)} = \\sum_{j=1}^n (-1)^{i+j} a_{ij} M_{ij}",
          note: "余因子展開は任意の行・列に沿って次数を1つ下げて計算できる。実計算では行基本変形で三角化してから対角積をとる方が $O(n^3)$ で圧倒的に速い（余因子展開は $O(n!)$）"
        },
        {
          name: "積の公式と余因子行列による逆行列",
          tex: "\\det(\\mathbf{A}\\mathbf{B}) = \\det(\\mathbf{A})\\det(\\mathbf{B}), \\qquad \\mathbf{A}^{-1} = \\frac{1}{\\det(\\mathbf{A})}\\,\\mathrm{adj}(\\mathbf{A})",
          note: "変換 $\\mathbf{B}$ で体積が $\\det(\\mathbf{B})$ 倍され、さらに $\\mathbf{A}$ で $\\det(\\mathbf{A})$ 倍されるので合成倍率は積になる。また $\\det(\\mathbf{A}^\\top)=\\det(\\mathbf{A})$、$\\det(c\\mathbf{A})=c^n\\det(\\mathbf{A})$"
        }
      ],
      workedExample: {
        problem: "行列 $\\mathbf{A} = \\begin{pmatrix} 2 & 1 & 3 \\\\ 0 & 4 & 1 \\\\ 2 & 5 & 5 \\end{pmatrix}$ の行列式を行基本変形で求めよ。",
        steps: [
          "第3行から第1行を引く（$R_3 \\leftarrow R_3 - R_1$）：この操作は行列式の値を変えない。$\\begin{pmatrix} 2 & 1 & 3 \\\\ 0 & 4 & 1 \\\\ 0 & 4 & 2 \\end{pmatrix}$。",
          "さらに第3行から第2行を引く（$R_3 \\leftarrow R_3 - R_2$）：$\\begin{pmatrix} 2 & 1 & 3 \\\\ 0 & 4 & 1 \\\\ 0 & 0 & 1 \\end{pmatrix}$。",
          "上三角行列になったので対角成分の積をとる：$\\det(\\mathbf{A}) = 2 \\times 4 \\times 1 = 8$。",
          "体積を 8 倍にし、向き（右手系）を保つ正則変換であることがわかる。"
        ]
      },
      pitfall:
        "<strong>つまずきポイント：</strong>スカラー倍で $\\det(c\\mathbf{A}) = c\\det(\\mathbf{A})$ と誤りやすいが、$n$ 次正方行列の各行が $c$ 倍されるため正しくは <strong>$\\det(c\\mathbf{A}) = c^n \\det(\\mathbf{A})$</strong>。また $\\det(\\mathbf{A}+\\mathbf{B}) \\neq \\det(\\mathbf{A})+\\det(\\mathbf{B})$ にも注意",
      keywords: ["行列式", "符号付き体積", "多重線形性", "交代性", "置換と符号", "余因子展開", "余因子行列", "クラメルの公式"]
    },
    {
      id: "ch-05",
      num: "05",
      stage: 2,
      title: "抽象ベクトル空間・基底・次元・座標変換",
      enTitle: "Abstract Vector Spaces, Basis & Change of Basis",
      summary: "ベクトル空間の8公理、多項式・関数・行列も「ベクトル」として統一的に扱う視点、基底と次元、基底変換と相似変換。",
      formulaPreview: "A' = P⁻¹ A P",
      labTarget: "lab-2d",
      labLabel: "2D変換で新しい基底と座標系を視覚化",
      intuition:
        "「矢印」に限定せず、<strong>「足し算とスカラー倍ができて8つの自然なルール（公理）を満たす対象」</strong>なら何でもベクトルと呼ぶのが抽象線形代数。多項式 $a+bx+cx^2$ も音声波形（関数）も量子状態も同じ定理で扱える。基底を選ぶとは「空間に座標軸を引く」ことで、問題に合った基底へ乗り換える操作が基底変換 $\\mathbf{P}^{-1}\\mathbf{A}\\mathbf{P}$",
      theorems: [
        {
          name: "部分空間の判定条件",
          tex: "W \\subseteq V\\text{ が部分空間} \\iff (1)\\;\\mathbf{0}\\in W\\quad (2)\\;\\forall\\mathbf{u},\\mathbf{v}\\in W,\\; c_1,c_2\\in\\mathbb{K}:\\; c_1\\mathbf{u}+c_2\\mathbf{v}\\in W",
          note: "原点を含み、線形結合で閉じている部分集合。微分方程式の同次解空間や連続関数空間 $C[a,b]$、次数 $n$ 以下の多項式空間 $\\mathcal{P}_n$ などが代表例"
        },
        {
          name: "基底と次元の一意性（Steinitz の交換補題）",
          tex: "\\mathcal{B} = \\{\\mathbf{b}_1, \\dots, \\mathbf{b}_n\\}\\text{ が基底} \\iff \\text{一次独立かつ }\\mathrm{span}(\\mathcal{B}) = V",
          note: "任意のベクトル $\\mathbf{v}\\in V$ は基底の線形結合として<strong>ただ一通り</strong>に表せる。どの基底を選んでも元の個数 $n = \\dim V$ は常に不変"
        },
        {
          name: "基底変換と相似変換",
          tex: "[\\mathbf{v}]_{\\mathcal{E}} = \\mathbf{P}[\\mathbf{v}]_{\\mathcal{B}}, \\qquad [T]_{\\mathcal{B}} = \\mathbf{P}^{-1}[T]_{\\mathcal{E}}\\mathbf{P}",
          note: "新基底 $\\mathcal{B}$ のベクトルを並べた行列を $\\mathbf{P}$ とするとき、同じ線形変換 $T$ を新基底で見た表現行列は $\\mathbf{P}^{-1}\\mathbf{A}\\mathbf{P}$ になる。行列式・トレース・階数・固有値は相似不変量"
        }
      ],
      workedExample: {
        problem: "2次以下の多項式空間 $\\mathcal{P}_2$ 上の微分作用素 $D(p) = p'(x)$ の、標準基底 $\\{1, x, x^2\\}$ に関する表現行列を求めよ。",
        steps: [
          "各基底ベクトルに微分作用素 $D$ を適用する：$D(1) = 0,\\; D(x) = 1,\\; D(x^2) = 2x$。",
          "結果を基底 $\\{1, x, x^2\\}$ の座標ベクトルで書く：$[D(1)]=(0,0,0)^\\top,\\; [D(x)]=(1,0,0)^\\top,\\; [D(x^2)]=(0,2,0)^\\top$。",
          "これらを列に並べると表現行列 $\\mathbf{D} = \\begin{pmatrix} 0 & 1 & 0 \\\\ 0 & 0 & 2 \\\\ 0 & 0 & 0 \\end{pmatrix}$ を得る。",
          "実際 $p(x) = a + bx + cx^2$ の座標 $(a,b,c)^\\top$ に $\\mathbf{D}$ を掛けると $(b, 2c, 0)^\\top$ すなわち $b + 2cx = p'(x)$ と完全に一致する！"
        ]
      },
      pitfall:
        "<strong>つまずきポイント：</strong>基底変換行列 $\\mathbf{P}$ の向き（$\\mathbf{P}$ を掛けるか $\\mathbf{P}^{-1}$ を掛けるか）を混同しやすい。「新基底 $\\mathcal{B}$ の列を並べた $\\mathbf{P}$ は、新座標を旧座標に翻訳する（$\\mathbf{x}_{\\text{旧}} = \\mathbf{P}\\mathbf{x}_{\\text{新}}$）」と覚えれば、$\\mathbf{P}^{-1}\\mathbf{A}\\mathbf{P}$ は「新→旧に直して $\\mathbf{A}$ を施し、旧→新に戻す」と読める",
      keywords: ["ベクトル空間の公理", "部分空間", "基底", "次元", "座標ベクトル", "表現行列", "基底変換", "相似変換", "関数空間"]
    },
    {
      id: "ch-06",
      num: "06",
      stage: 2,
      title: "線形写像の核・像と4つの基本部分空間",
      enTitle: "Kernel, Image & Four Fundamental Subspaces",
      summary: "核空間（Ker）・像空間（Im）、次元定理（Rank–Nullity Theorem）、Gilbert Strang の「4つの基本部分空間」とその直交分解。",
      formulaPreview: "dim V = rank(T) + dim ker(T)",
      labTarget: "lab-rref",
      labLabel: "RREFでピボット列・零空間の次元を検証",
      intuition:
        "どんな $m \\times n$ 行列 $\\mathbf{A}$ にも、入力空間 $\\mathbb{R}^n$ を直交分割する「行空間と零空間」、出力空間 $\\mathbb{R}^m$ を直交分割する「列空間と左零空間」という<strong>4つの基本部分空間</strong>がある。行列 $\\mathbf{A}$ は零空間をすべて原点 $\\mathbf{0}$ へ潰し、行空間から列空間へは1対1対応（同型写像）を引き起こす",
      theorems: [
        {
          name: "核（Kernel / Null space）と像（Image / Column space）",
          tex: "\\ker(\\mathbf{A}) = \\{\\mathbf{x}\\in\\mathbb{R}^n \\mid \\mathbf{A}\\mathbf{x}=\\mathbf{0}\\}, \\qquad \\mathrm{im}(\\mathbf{A}) = \\{\\mathbf{A}\\mathbf{x} \\mid \\mathbf{x}\\in\\mathbb{R}^n\\}",
          note: "線形写像が単射であるための必要十分条件は $\\ker(T) = \\{\\mathbf{0}\\}$、全射である条件は $\\mathrm{im}(T) = W$"
        },
        {
          name: "次元定理（Rank–Nullity Theorem）",
          tex: "\\dim(\\mathrm{im}\\,\\mathbf{A}) + \\dim(\\ker\\,\\mathbf{A}) = \\mathrm{rank}(\\mathbf{A}) + \\mathrm{nullity}(\\mathbf{A}) = n",
          note: "「入力の次元 $n$ ＝ 生き残った次元（rank）＋ 潰れた次元（nullity）」。線形代数の保存則とも言える基本定理"
        },
        {
          name: "線形代数の基本定理（4つの基本部分空間と直交補空間）",
          tex: "(\\mathrm{row}\\,\\mathbf{A})^\\perp = \\ker(\\mathbf{A})\\;(\\subset\\mathbb{R}^n), \\qquad (\\mathrm{col}\\,\\mathbf{A})^\\perp = \\ker(\\mathbf{A}^\\top)\\;(\\subset\\mathbb{R}^m)",
          note: "行空間と列空間はともに次元 $r = \\mathrm{rank}(\\mathbf{A})$、零空間は次元 $n-r$、左零空間は次元 $m-r$ を持つ。この完全な構造が最小二乗法やSVDの土台になる"
        }
      ],
      workedExample: {
        problem: "行列 $\\mathbf{A} = \\begin{pmatrix} 1 & 2 & 3 \\\\ 2 & 4 & 6 \\end{pmatrix}$ の4つの基本部分空間の基底と次元をすべて求めよ。",
        steps: [
          "RREFは $\\begin{pmatrix} 1 & 2 & 3 \\\\ 0 & 0 & 0 \\end{pmatrix}$ なので $r = \\mathrm{rank}(\\mathbf{A}) = 1$（$m=2, n=3$）。",
          "<strong>行空間</strong> $\\mathrm{row}(\\mathbf{A}) \\subset \\mathbb{R}^3$（次元1）：基底 $\\{(1, 2, 3)^\\top\\}$。",
          "<strong>零空間</strong> $\\ker(\\mathbf{A}) \\subset \\mathbb{R}^3$（次元 $3-1=2$）：$x_1 + 2x_2 + 3x_3 = 0$ より基底 $\\{(-2, 1, 0)^\\top,\\; (-3, 0, 1)^\\top\\}$。実際 $(1,2,3)$ と直交する。",
          "<strong>列空間</strong> $\\mathrm{col}(\\mathbf{A}) \\subset \\mathbb{R}^2$（次元1）：ピボット列である元の第1列 $\\{(1, 2)^\\top\\}$。<strong>左零空間</strong> $\\ker(\\mathbf{A}^\\top) \\subset \\mathbb{R}^2$（次元 $2-1=1$）：基底 $\\{(-2, 1)^\\top\\}$。"
        ]
      },
      pitfall:
        "<strong>つまずきポイント：</strong>$\\mathbf{A}$ の列空間と行空間は次元こそ同じ $r$ だが、属する空間が $\\mathbb{R}^m$ と $\\mathbb{R}^n$ で異なる（$m \\neq n$ のとき比較できない）。非対称な正方行列でも一般に行空間 $\\neq$ 列空間",
      keywords: ["核空間 (Kernel)", "像空間 (Image)", "次元定理", "単射・全射・同型", "4つの基本部分空間", "列空間", "行空間", "左零空間"]
    },
    {
      id: "ch-07",
      num: "07",
      stage: 3,
      title: "内積空間・直交射影・QR分解・最小二乗法",
      enTitle: "Inner Products, Orthogonality, QR & Least Squares",
      summary: "一般内積と正規直交基底、グラム・シュミットの直交化法、QR分解、部分空間への直交射影、正規方程式と最小二乗法。",
      formulaPreview: "AᵀA x̂ = Aᵀb ,  A = QR",
      labTarget: "lab-ls-pca",
      labLabel: "最小二乗法＆PCA実験室で射影誤差を操作",
      intuition:
        "直交（内積 0）は線形代数の強力な性質。正規直交基底なら座標成分が内積で求まり、ピタゴラスの定理が高次元でも成り立つ。連立方程式 $\\mathbf{A}\\mathbf{x}=\\mathbf{b}$ に厳密解がないとき（データ点が直線に完全に乗らないとき）、$\\mathbf{b}$ から列空間へ<strong>垂直に影を落とす（直交射影）</strong>のが最小二乗法の本質",
      theorems: [
        {
          name: "グラム・シュミットの直交化法と QR 分解",
          tex: "\\mathbf{u}_k = \\mathbf{a}_k - \\sum_{j=1}^{k-1}\\frac{\\langle \\mathbf{a}_k, \\mathbf{q}_j\\rangle}{\\langle \\mathbf{q}_j, \\mathbf{q}_j\\rangle}\\mathbf{q}_j, \\quad \\mathbf{q}_k = \\frac{\\mathbf{u}_k}{\\|\\mathbf{u}_k\\|}, \\qquad \\mathbf{A} = \\mathbf{Q}\\mathbf{R}",
          note: "一次独立な列ベクトルから順に既存の直交成分を引き去って正規直交基底 $\\mathbf{Q}$ を作り、係数を上三角行列 $\\mathbf{R}$ にまとめます。"
        },
        {
          name: "部分空間への直交射影行列",
          tex: "\\mathbf{P} = \\mathbf{A}(\\mathbf{A}^\\top\\mathbf{A})^{-1}\\mathbf{A}^\\top \\quad (\\text{直交基底 }\\mathbf{Q}\\text{ なら }\\mathbf{P}=\\mathbf{Q}\\mathbf{Q}^\\top)",
          note: "射影行列は対称（$\\mathbf{P}^\\top=\\mathbf{P}$）かつ冪等（$\\mathbf{P}^2=\\mathbf{P}$：2回影を落としても同じ場所）という特徴を持つ"
        },
        {
          name: "最小二乗法と正規方程式（Normal Equations）",
          tex: "\\min_{\\mathbf{x}}\\|\\mathbf{b} - \\mathbf{A}\\mathbf{x}\\|_2^2 \\iff \\mathbf{A}^\\top(\\mathbf{b}-\\mathbf{A}\\hat{\\mathbf{x}})=\\mathbf{0} \\iff \\mathbf{A}^\\top\\mathbf{A}\\hat{\\mathbf{x}} = \\mathbf{A}^\\top\\mathbf{b}",
          note: "残差ベクトル $\\mathbf{e} = \\mathbf{b} - \\mathbf{A}\\hat{\\mathbf{x}}$ が列空間のすべての列と直交すること（$\\mathbf{e} \\in \\ker(\\mathbf{A}^\\top)$）が最小条件。QR分解を使えば $\\mathbf{R}\\hat{\\mathbf{x}} = \\mathbf{Q}^\\top\\mathbf{b}$ と数値安定に解ける"
        }
      ],
      workedExample: {
        problem: "3点 $(0, 1),\\; (1, 2),\\; (2, 5)$ に直線 $y = \\beta_0 + \\beta_1 x$ を最小二乗法で当てはめよ。",
        steps: [
          "計画行列 $\\mathbf{A} = \\begin{pmatrix} 1 & 0 \\\\ 1 & 1 \\\\ 1 & 2 \\end{pmatrix},\\; \\mathbf{b} = \\begin{pmatrix} 1 \\\\ 2 \\\\ 5 \\end{pmatrix}$ を立てる。",
          "$\\mathbf{A}^\\top\\mathbf{A} = \\begin{pmatrix} 3 & 3 \\\\ 3 & 5 \\end{pmatrix},\\; \\mathbf{A}^\\top\\mathbf{b} = \\begin{pmatrix} 8 \\\\ 12 \\end{pmatrix}$ を計算する。",
          "正規方程式 $\\begin{pmatrix} 3 & 3 \\\\ 3 & 5 \\end{pmatrix}\\begin{pmatrix} \\beta_0 \\\\ \\beta_1 \\end{pmatrix} = \\begin{pmatrix} 8 \\\\ 12 \\end{pmatrix}$ を解くと $\\beta_0 = \\frac{2}{3},\\; \\beta_1 = 2$。",
          "最適直線は $y = \\frac{2}{3} + 2x$。残差ベクトル $\\mathbf{e} = (1/3, -2/3, 1/3)^\\top$ は $\\mathbf{A}$ の両列と内積 0 で直交している！"
        ]
      },
      pitfall:
        "<strong>つまずきポイント：</strong>古典的グラム・シュミット法は浮動小数点計算で直交性が崩れやすいため、実装では逐次射影を引く「修正グラム・シュミット法」やハウスホルダー変換を使う。最小二乗法を正規方程式 $\\mathbf{A}^\\top\\mathbf{A}$ で直接解くと条件数が2乗に悪化するため、実務では QR 分解や SVD が標準",
      keywords: ["内積空間", "正規直交基底", "直交補空間", "グラム・シュミット法", "QR分解", "射影行列", "正規方程式", "最小二乗法"]
    },
    {
      id: "ch-08",
      num: "08",
      stage: 3,
      title: "固有値・固有ベクトルと対角化",
      enTitle: "Eigenvalues, Eigenvectors & Diagonalization",
      summary: "固有方程式、代数的・幾何的重複度、対角化可能条件、行列のべき乗・漸化式・マルコフ連鎖・微分方程式系への応用、ケーリー＝ハミルトンの定理。",
      formulaPreview: "A v = λ v ,  A = P D P⁻¹",
      labTarget: "lab-2d",
      labLabel: "2D変換スタジオで固有方向が回転せず伸び縮みする様子を見る",
      intuition:
        "線形変換 $\\mathbf{A}$ を施すとほとんどのベクトルは向きが変わるが、中には<strong>「向きが変わらず、$\\lambda$ 倍に伸縮するだけの特別な軸」</strong>がある。それが<strong>固有ベクトル</strong>、伸縮倍率が<strong>固有値</strong>。固有ベクトルを新しい基底に選べば、複雑な行列変換も各軸方向のスカラー倍（対角行列 $\\mathbf{D}$）に分解される",
      theorems: [
        {
          name: "固有値・固有ベクトルと固有方程式",
          tex: "\\mathbf{A}\\mathbf{v} = \\lambda\\mathbf{v}\\;(\\mathbf{v}\\neq\\mathbf{0}) \\iff \\det(\\mathbf{A} - \\lambda\\mathbf{I}) = 0",
          note: "特性多項式 $p(\\lambda)=\\det(\\mathbf{A}-\\lambda\\mathbf{I})$ の根が固有値。すべての固有値の和はトレース $\\mathrm{tr}(\\mathbf{A})$、積は行列式 $\\det(\\mathbf{A})$ に等しくなる"
        },
        {
          name: "対角化とべき乗計算",
          tex: "\\mathbf{A} = \\mathbf{P}\\mathbf{D}\\mathbf{P}^{-1} \\implies \\mathbf{A}^k = \\mathbf{P}\\mathbf{D}^k\\mathbf{P}^{-1}",
          note: "$n$ 次正方行列が対角化可能であるための必要十分条件は、一次独立な固有ベクトルを $n$ 本持つこと（すべての固有値で「幾何的重複度＝代数的重複度」が成り立つこと）。異なる固有値に属する固有ベクトルは必ず一次独立"
        },
        {
          name: "ケーリー＝ハミルトンの定理",
          tex: "p(\\mathbf{A}) = \\mathbf{O} \\qquad \\bigl(p(\\lambda) = \\det(\\lambda\\mathbf{I} - \\mathbf{A})\\bigr)",
          note: "あらゆる正方行列は自分自身の固有方程式を満たします。高次の行列べき乗や逆行列を低次の多項式へ次数下げする強力な道具です。"
        }
      ],
      workedExample: {
        problem: "行列 $\\mathbf{A} = \\begin{pmatrix} 4 & 1 \\\\ 2 & 3 \\end{pmatrix}$ を対角化し、$\\mathbf{A}^k$ の一般形を求めよ。",
        steps: [
          "固有方程式：$\\det(\\mathbf{A}-\\lambda\\mathbf{I}) = (4-\\lambda)(3-\\lambda) - 2 = \\lambda^2 - 7\\lambda + 10 = (\\lambda-5)(\\lambda-2) = 0$ より $\\lambda_1 = 5,\\; \\lambda_2 = 2$。",
          "$\\lambda_1=5$ のとき $(\\mathbf{A}-5\\mathbf{I})\\mathbf{v}=\\mathbf{0}$ より $\\mathbf{v}_1 = (1, 1)^\\top$。$\\lambda_2=2$ のとき $\\mathbf{v}_2 = (1, -2)^\\top$。",
          "$\\mathbf{P} = \\begin{pmatrix} 1 & 1 \\\\ 1 & -2 \\end{pmatrix},\\; \\mathbf{P}^{-1} = \\frac{1}{3}\\begin{pmatrix} 2 & 1 \\\\ 1 & -1 \\end{pmatrix},\\; \\mathbf{D} = \\begin{pmatrix} 5 & 0 \\\\ 0 & 2 \\end{pmatrix}$。",
          "よって $\\mathbf{A}^k = \\mathbf{P}\\mathbf{D}^k\\mathbf{P}^{-1} = \\frac{1}{3}\\begin{pmatrix} 2\\cdot 5^k + 2^k & 5^k - 2^k \\\\ 2\\cdot 5^k - 2\\cdot 2^k & 5^k + 2\\cdot 2^k \\end{pmatrix}$。"
        ]
      },
      pitfall:
        "<strong>つまずきポイント：</strong>① 零ベクトル $\\mathbf{0}$ は固有ベクトルに含めない（含めるとあらゆる $\\lambda$ が固有値になるため）。② せん断行列 $\\begin{pmatrix}1 & 1\\\\0 & 1\\end{pmatrix}$ のように固有値が重解（代数的重複度2）でも固有ベクトルが1方向しか取れず<strong>対角化できない行列</strong>がある",
      keywords: ["固有値", "固有ベクトル", "特性多項式", "固有空間", "代数的重複度", "幾何的重複度", "対角化", "ケーリー＝ハミルトンの定理", "マルコフ連鎖"]
    },
    {
      id: "ch-09",
      num: "09",
      stage: 3,
      title: "対称行列・スペクトル定理・二次形式",
      enTitle: "Symmetric Matrices, Spectral Theorem & Quadratic Forms",
      summary: "直交行列・ユニタリ行列・正規行列、スペクトル定理（実対称行列の直交対角化）、二次形式の主軸変換、正定値行列とレイリー商。",
      formulaPreview: "A = Q Λ Qᵀ = ∑ λᵢ qᵢ qᵢᵀ",
      labTarget: "lab-calc3",
      labLabel: "3×3分解計算機で対称行列の固有値と正定値性を判定",
      intuition:
        "実対称行列（$\\mathbf{A}^\\top=\\mathbf{A}$）は線形代数で最も扱いやすい。物理の慣性テンソル、統計の共分散行列、最適化のヘッセ行列、グラフのラプラシアンはすべて対称行列。スペクトル定理は<strong>「実対称行列は必ず実固有値だけを持ち、直交する軸で回転対角化できる」</strong>ことを保証する",
      theorems: [
        {
          name: "スペクトル定理（実対称行列／エルミート行列）",
          tex: "\\mathbf{A}^\\top = \\mathbf{A} \\implies \\mathbf{A} = \\mathbf{Q}\\boldsymbol{\\Lambda}\\mathbf{Q}^\\top = \\sum_{i=1}^{n} \\lambda_i \\mathbf{q}_i \\mathbf{q}_i^\\top \\quad (\\lambda_i \\in \\mathbb{R},\\; \\mathbf{Q}^\\top\\mathbf{Q}=\\mathbf{I})",
          note: "異なる固有値に対応する固有ベクトルは必ず互いに直交し、重解があっても直交基底が必ず取れる。複素行列では正規行列（$\\mathbf{A}^*\\mathbf{A}=\\mathbf{A}\\mathbf{A}^*$）がユニタリ対角化可能だ"
        },
        {
          name: "二次形式と主軸変換",
          tex: "Q(\\mathbf{x}) = \\mathbf{x}^\\top\\mathbf{A}\\mathbf{x} = \\sum_{i=1}^n \\lambda_i y_i^2 \\qquad (\\mathbf{y} = \\mathbf{Q}^\\top\\mathbf{x})",
          note: "交差項 $x_i x_j$ を含む二次曲面（楕円体・双曲面）も、固有ベクトル方向へ座標軸を回転するだけで交差項が消え、曲面の形状（椀型・鞍型）が固有値の符号だけで決まります。"
        },
        {
          name: "正定値行列の同値条件とレイリー商",
          tex: "\\mathbf{x}^\\top\\mathbf{A}\\mathbf{x} > 0\\;(\\forall\\mathbf{x}\\neq\\mathbf{0}) \\iff \\forall\\lambda_i > 0 \\iff \\text{全首座小行列式} > 0, \\quad \\lambda_{\\min} \\le \\frac{\\mathbf{x}^\\top\\mathbf{A}\\mathbf{x}}{\\mathbf{x}^\\top\\mathbf{x}} \\le \\lambda_{\\max}",
          note: "正定値対称行列はコレスキー分解 $\\mathbf{A}=\\mathbf{L}\\mathbf{L}^\\top$ が可能で、凸最適化で極小値を与える条件（ヘッセ行列の正定値性）そのもの"
        }
      ],
      workedExample: {
        problem: "二次形式 $Q(x, y) = 5x^2 + 4xy + 2y^2$ に対応する対称行列を直交対角化し、正定値性を判定せよ。",
        steps: [
          "交差項 $4xy$ を半分ずつ非対角に振り分け、対称行列 $\\mathbf{A} = \\begin{pmatrix} 5 & 2 \\\\ 2 & 2 \\end{pmatrix}$ を得る。",
          "固有方程式 $\\lambda^2 - 7\\lambda + 6 = (\\lambda-6)(\\lambda-1) = 0$ より $\\lambda_1 = 6,\\; \\lambda_2 = 1$。",
          "正規化固有ベクトルは $\\mathbf{q}_1 = \\frac{1}{\\sqrt{5}}(2, 1)^\\top,\\; \\mathbf{q}_2 = \\frac{1}{\\sqrt{5}}(-1, 2)^\\top$（内積 0 で直交）。",
          "回転座標 $(u, v)^\\top = \\mathbf{Q}^\\top(x, y)^\\top$ では $Q = 6u^2 + v^2$。固有値がともに正なので<strong>正定値</strong>（等高線は楕円）。"
        ]
      },
      pitfall:
        "<strong>つまずきポイント：</strong>二次形式 $ax^2 + bxy + cy^2$ を行列に直すとき、非対角成分は $b$ ではなく必ず <strong>$b/2$</strong>。行列の全成分が正でも固有値が負になることがあるため（例：$\\begin{pmatrix}1 & 3\\\\3 & 1\\end{pmatrix}$ の固有値は $4, -2$）、成分の符号だけで正定値性を判断してはいけない",
      keywords: ["実対称行列", "直交行列", "エルミート行列", "ユニタリ行列", "正規行列", "スペクトル定理", "二次形式", "正定値行列", "シルベスターの判定法", "レイリー商"]
    },
    {
      id: "ch-10",
      num: "10",
      stage: 4,
      title: "特異値分解（SVD）と疑似逆行列",
      enTitle: "Singular Value Decomposition (SVD) & Pseudoinverse",
      summary: "任意の m×n 行列に対する究極の分解 A = U Σ Vᵀ、回転→伸縮→回転の幾何学、エッカート＝ヤングの定理による低ランク近似、疑似逆行列と条件数。",
      formulaPreview: "A = U Σ Vᵀ = ∑ σᵢ uᵢ vᵢᵀ",
      labTarget: "lab-svd",
      labLabel: "SVD画像圧縮シミュレーターで低ランク近似を体験",
      intuition:
        "対角化は正方行列でもできない場合があるが、<strong>特異値分解（SVD）は長方形行列を含む「あらゆる行列」に対して必ず存在する</strong>。幾何学的には「どんな線形変換も、①入力空間の回転（$\\mathbf{V}^\\top$）→ ②軸に沿った非負の伸縮（$\\boldsymbol{\\Sigma}$）→ ③出力空間の回転（$\\mathbf{U}$）の3段階で分解できる」",
      theorems: [
        {
          name: "特異値分解（SVD）の存在定理",
          tex: "\\mathbf{A} = \\mathbf{U}\\boldsymbol{\\Sigma}\\mathbf{V}^\\top = \\sum_{i=1}^{r} \\sigma_i \\mathbf{u}_i \\mathbf{v}_i^\\top \\qquad (\\sigma_1 \\ge \\sigma_2 \\ge \\dots \\ge \\sigma_r > 0)",
          note: "$\\mathbf{U}\\in\\mathbb{R}^{m\\times m},\\; \\mathbf{V}\\in\\mathbb{R}^{n\\times n}$ は直交行列。右特異ベクトル $\\mathbf{v}_i$ は $\\mathbf{A}^\\top\\mathbf{A}$ の固有ベクトル、特異値 $\\sigma_i = \\sqrt{\\lambda_i(\\mathbf{A}^\\top\\mathbf{A})}$。非ゼロ特異値の個数が正確に $\\mathrm{rank}(\\mathbf{A})$ と一致する。"
        },
        {
          name: "エッカート＝ヤング＝ミルスキーの定理（最適低ランク近似）",
          tex: "\\mathbf{A}_k = \\sum_{i=1}^{k} \\sigma_i \\mathbf{u}_i \\mathbf{v}_i^\\top = \\arg\\min_{\\mathrm{rank}(\\mathbf{B})\\le k} \\|\\mathbf{A} - \\mathbf{B}\\|_F",
          note: "大きい上位 $k$ 個の特異値だけを残した打切りSVD $\\mathbf{A}_k$ が、ランク $k$ 以下のすべての行列の中でフロベニウスノルム・スペクトルノルムともに<strong>最良近似</strong>を与えます（画像圧縮・推薦システム・ノイズ除去・LoRAの数学的基盤）。"
        },
        {
          name: "ムーア＝ペンローズ疑似逆行列と条件数",
          tex: "\\mathbf{A}^+ = \\mathbf{V}\\boldsymbol{\\Sigma}^+\\mathbf{U}^\\top, \\qquad \\kappa_2(\\mathbf{A}) = \\frac{\\sigma_{\\max}}{\\sigma_{\\min}}",
          note: "非ゼロ特異値のみ逆数 $1/\\sigma_i$ をとる疑似逆行列 $\\mathbf{A}^+$ は、正則でない・長方形の連立方程式に対しても最小ノルム最小二乗解 $\\hat{\\mathbf{x}}=\\mathbf{A}^+\\mathbf{b}$ を与える。条件数 $\\kappa_2$ が大きいと入力の微小誤差が解で大きく増幅される"
        }
      ],
      workedExample: {
        problem: "行列 $\\mathbf{A} = \\begin{pmatrix} 3 & 0 \\\\ 0 & -2 \\end{pmatrix}$ の固有値分解と特異値分解（SVD）の違いを比べよ。",
        steps: [
          "固有値は $\\lambda_1 = 3,\\; \\lambda_2 = -2$（負の値を含む）。",
          "$\\mathbf{A}^\\top\\mathbf{A} = \\begin{pmatrix} 9 & 0 \\\\ 0 & 4 \\end{pmatrix}$ の固有値は $9, 4$ なので、特異値は必ず非負の $\\sigma_1 = 3,\\; \\sigma_2 = 2$。",
          "符号のマイナスは左特異ベクトル $\\mathbf{U}$ に吸収され、$\\mathbf{U} = \\begin{pmatrix} 1 & 0 \\\\ 0 & -1 \\end{pmatrix},\\; \\boldsymbol{\\Sigma} = \\begin{pmatrix} 3 & 0 \\\\ 0 & 2 \\end{pmatrix},\\; \\mathbf{V} = \\mathbf{I}_2$ となる。",
          "単位円はこの変換で長半径 $3$・短半径 $2$ の楕円へ写され、$\\sigma_1,\\sigma_2$ が楕円の半軸長にそのまま一致する。"
        ]
      },
      pitfall:
        "<strong>つまずきポイント：</strong>「特異値＝固有値の絶対値」と誤解されやすいが、成り立つのは<strong>正規行列（対称行列など）のときだけ</strong>。例えばせん断行列 $\\begin{pmatrix}1 & 2\\\\0 & 1\\end{pmatrix}$ の固有値は両方 $1$ だが、特異値は $\\sqrt{2}+1 \\approx 2.414$ と $\\sqrt{2}-1 \\approx 0.414$",
      keywords: ["特異値分解 (SVD)", "特異値", "左特異ベクトル", "右特異ベクトル", "エッカート＝ヤングの定理", "低ランク近似", "疑似逆行列", "条件数"]
    },
    {
      id: "ch-11",
      num: "11",
      stage: 4,
      title: "ジョルダン標準形・行列指数関数・双対空間とテンソル",
      enTitle: "Jordan Canonical Form, Matrix Exponential, Dual Spaces & Tensors",
      summary: "対角化できない行列の究極の標準形（ジョルダン細胞）、最小多項式、行列指数関数による連立微分方程式、双対空間 V* とテンソルの入口。",
      formulaPreview: "A = P J P⁻¹ ,  eᵗᴬ = ∑ (tA)ᵏ / k!",
      labTarget: "lab-2d",
      labLabel: "2D変換で「ジョルダン型せん断」プリセットを観察",
      intuition:
        "対角化できない行列でも、複素数体 $\\mathbb{C}$ 上では「対角成分のすぐ右上に $1$ が並ぶブロック（ジョルダン細胞）」まで必ず単純化できる。ベクトルからスカラーを返す線形関数を集めた「双対空間 $V^*$」を導入すると、相対性理論や深層学習に現れる<strong>テンソル（多重線形写像）</strong>へつながる",
      theorems: [
        {
          name: "ジョルダン標準形（Jordan Normal Form）",
          tex: "J_m(\\lambda) = \\begin{pmatrix} \\lambda & 1 & & 0 \\\\ & \\lambda & \\ddots & \\\\ & & \\ddots & 1 \\\\ 0 & & & \\lambda \\end{pmatrix}, \\qquad \\mathbf{A} = \\mathbf{P}\\,\\mathrm{diag}(J_{m_1}(\\lambda_1), \\dots, J_{m_s}(\\lambda_s))\\mathbf{P}^{-1}",
          note: "ブロックの並べ替えを除き一意。一般化固有空間 $\\ker(\\mathbf{A}-\\lambda\\mathbf{I})^k$ に基づいて構成され、対角化可能なのはすべてのジョルダン細胞のサイズが 1 のときに限る"
        },
        {
          name: "最小多項式と行列指数関数",
          tex: "\\frac{d\\mathbf{x}}{dt} = \\mathbf{A}\\mathbf{x} \\implies \\mathbf{x}(t) = e^{t\\mathbf{A}}\\mathbf{x}(0), \\qquad e^{t\\mathbf{A}} = \\sum_{k=0}^{\\infty} \\frac{t^k}{k!}\\mathbf{A}^k",
          note: "ジョルダン細胞 $J = \\lambda\\mathbf{I} + \\mathbf{N}$（$\\mathbf{N}$ は冪零行列）に対し $e^{tJ} = e^{\\lambda t}(\\mathbf{I} + t\\mathbf{N} + \\frac{t^2}{2!}\\mathbf{N}^2 + \\dots)$ と有限和で厳密に計算でき、共振項 $t e^{\\lambda t}$ が自然に現れる"
        },
        {
          name: "双対空間とテンソル積の入口",
          tex: "V^* = \\mathrm{Hom}(V, \\mathbb{K}), \\qquad \\varphi_i(\\mathbf{e}_j) = \\delta_{ij}, \\qquad T: \\underbrace{V^* \\times \\dots \\times V^*}_{p} \\times \\underbrace{V \\times \\dots \\times V}_{q} \\to \\mathbb{K}",
          note: "行ベクトルは列ベクトルに作用してスカラーを返す「双対ベクトル（コベクトル）」。$(p, q)$ 型テンソルとは基底の取り方に依存しない多重線形写像であり、スカラー・ベクトル・行列・内積をすべて統一する"
        }
      ],
      workedExample: {
        problem: "対角化不能なジョルダン細胞 $\\mathbf{J} = \\begin{pmatrix} 2 & 1 \\\\ 0 & 2 \\end{pmatrix}$ に対し、$\\mathbf{J}^k$ と $e^{t\\mathbf{J}}$ を求めよ。",
        steps: [
          "$\\mathbf{J} = 2\\mathbf{I} + \\mathbf{N}$ と分解する（ただし $\\mathbf{N} = \\begin{pmatrix} 0 & 1 \\\\ 0 & 0 \\end{pmatrix}$ は $\\mathbf{N}^2 = \\mathbf{O}$ となる冪零行列）。",
          "$2\\mathbf{I}$ と $\\mathbf{N}$ は可換なので二項定理が使え、$\\mathbf{J}^k = (2\\mathbf{I})^k + k(2\\mathbf{I})^{k-1}\\mathbf{N} = \\begin{pmatrix} 2^k & k\\cdot 2^{k-1} \\\\ 0 & 2^k \\end{pmatrix}$。",
          "同様に行列指数関数も $e^{t\\mathbf{J}} = e^{2t\\mathbf{I}} e^{t\\mathbf{N}} = e^{2t}(\\mathbf{I} + t\\mathbf{N}) = \\begin{pmatrix} e^{2t} & t e^{2t} \\\\ 0 & e^{2t} \\end{pmatrix}$。",
          "対角化できない重解固有値では、純粋な指数成長 $e^{2t}$ に多項式因子 $t$ が掛かる（臨界減衰・共振現象）。"
        ]
      },
      pitfall:
        "<strong>つまずきポイント：</strong>行列指数関数では一般に $e^{\\mathbf{A}+\\mathbf{B}} \\neq e^{\\mathbf{A}} e^{\\mathbf{B}}$。等号が成り立つのは $\\mathbf{A}\\mathbf{B} = \\mathbf{B}\\mathbf{A}$（可換）のときに限る。ジョルダン標準形は微小な数値摂動に敏感なため、数値計算ではユニタリ相似変換による「シューア分解（Schur decomposition）」を使う",
      keywords: ["ジョルダン標準形", "ジョルダン細胞", "冪零行列", "一般化固有ベクトル", "最小多項式", "行列指数関数", "双対空間", "テンソル"]
    },
    {
      id: "ch-12",
      num: "12",
      stage: 4,
      title: "線形代数の現代応用（AI・データ科学・CG・量子力学）",
      enTitle: "Modern Applications: ML, PCA, PageRank, 3D CG & Quantum",
      summary: "主成分分析（PCA）、深層学習・TransformerとLoRA、Google PageRank、3Dグラフィックス（同次座標）、量子力学、フーリエ変換まで一望。",
      formulaPreview: "Σ v₁ = λ₁ v₁ ,  ΔW = B A",
      labTarget: "lab-ls-pca",
      labLabel: "PCA＆SVD実験室でデータ次元削減と圧縮を実践",
      intuition:
        "線形代数は大学の必修科目にとどまらず、現代テクノロジーの「共通OS」。大規模言語モデル（LLM）の推論は巨大な行列積の連鎖、データ分析の次元削減（PCA）は共分散行列の固有分解、3Dゲームのカメラ移動は $4\\times 4$ 同次座標行列、量子コンピュータのゲート操作はユニタリ行列そのもの",
      theorems: [
        {
          name: "主成分分析（PCA）と共分散行列のスペクトル分解",
          tex: "\\boldsymbol{\\Sigma} = \\frac{1}{n-1}\\mathbf{X}_c^\\top\\mathbf{X}_c = \\mathbf{V}\\boldsymbol{\\Lambda}\\mathbf{V}^\\top, \\qquad \\text{第1主成分方向 }\\mathbf{v}_1 = \\arg\\max_{\\|\\mathbf{v}\\|=1} \\mathbf{v}^\\top\\boldsymbol{\\Sigma}\\mathbf{v}",
          note: "データの分散を最大化する直交軸が共分散行列の固有ベクトルであり、固有値がその軸の分散（情報量）に一致する。中心化データ行列 $\\mathbf{X}_c$ の SVD からも直接求まる"
        },
        {
          name: "深層学習・Attention・LoRA（低ランク適応）",
          tex: "\\mathrm{Attention}(\\mathbf{Q},\\mathbf{K},\\mathbf{V}) = \\mathrm{softmax}\\!\\left(\\frac{\\mathbf{Q}\\mathbf{K}^\\top}{\\sqrt{d_k}}\\right)\\mathbf{V}, \\qquad \\mathbf{W}' = \\mathbf{W}_0 + \\mathbf{B}\\mathbf{A}\\;(r \\ll d)",
          note: "Transformer の自己注意機構は内積による類似度行列と重み付き線形結合。さらに LoRA は巨大重み行列の更新分 $\\Delta\\mathbf{W}$ を低ランク積 $\\mathbf{B}\\mathbf{A}$ に制限することでパラメータ数を数百分の一へ劇的に削減する"
        },
        {
          name: "PageRank・3D同次座標・量子力学の統一",
          tex: "\\mathbf{p} = \\mathbf{G}\\mathbf{p}\\;(\\lambda=1\\text{の固有ベクトル}), \\quad \\mathbf{T} = \\begin{pmatrix} \\mathbf{R} & \\mathbf{t} \\\\ \\mathbf{0}^\\top & 1 \\end{pmatrix}, \\quad \\hat{H}|\\psi\\rangle = E|\\psi\\rangle",
          note: "Webページの重要度（PageRank）は確率遷移行列の最大固有値 1 の固有ベクトル（ペロン＝フロベニウスの定理）。3D CGでは平行移動まで行列積に組み込む $4\\times 4$ 同次座標を使い、量子力学では測定値がエルミート演算子の固有値として現れる"
        }
      ],
      workedExample: {
        problem: "サイズ $4096 \\times 4096$ の LLM 重み行列をランク $r = 8$ の LoRA（$\\Delta\\mathbf{W} = \\mathbf{B}\\mathbf{A}$）で微調整するとき、学習パラメータ数は何％に削減されるか。",
        steps: [
          "元の全パラメータ数：$4096 \\times 4096 = 16{,}777{,}216$（約 1,678 万）。",
          "ランク $8$ の低ランク分解では $\\mathbf{B}\\in\\mathbb{R}^{4096\\times 8}$、$\\mathbf{A}\\in\\mathbb{R}^{8\\times 4096}$ の2つの細い行列だけを学習する。",
          "LoRA パラメータ数：$4096\\times 8 + 8\\times 4096 = 65{,}536$（約 6.5 万）。",
          "削減率：$65{,}536 / 16{,}777{,}216 = 1/256 \\approx \\mathbf{0.39\\%}$！線形代数のランクの概念がそのまま現代 AI の劇的な効率化を支えている。"
        ]
      },
      pitfall:
        "<strong>つまずきポイント：</strong>PCA を行う前に各特徴量の「単位（スケール）」がバラバラ（例：身長 cm と体重 kg や年収）なまま共分散行列を使うと、桁が大きい変数だけが第1主成分を支配する。単位が異なる場合は標準化（相関行列の固有分解）を行うのが鉄則",
      keywords: ["主成分分析 (PCA)", "共分散行列", "Transformer Attention", "LoRA (低ランク適応)", "PageRank", "ペロン＝フロベニウスの定理", "同次座標", "エルミート演算子", "離散フーリエ変換 (DFT)"]
    }
  ];

  /* ------------------------------------------------------------------------
     Invertible Matrix Theorem — 12 Equivalent Conditions (Invertible vs Singular)
     ------------------------------------------------------------------------ */
  const INVERTIBLE_CONDITIONS = [
    {
      num: "01",
      invertible: "$\\mathbf{A}$ は正則（逆行列 $\\mathbf{A}^{-1}$ が存在する）",
      singular: "$\\mathbf{A}$ は特異（逆行列が存在しない）",
      note: "すべての出発点：元に戻せる可逆な変換である。",
      singularNote: "すべての出発点：一度変換すると元へ戻せない非可逆変換である。"
    },
    {
      num: "02",
      invertible: "$\\det(\\mathbf{A}) \\neq 0$",
      singular: "$\\det(\\mathbf{A}) = 0$",
      note: "体積倍率が 0 でない ⇔ 空間が潰れていない。",
      singularNote: "体積倍率が 0 ⇔ 空間がより低い次元へぺしゃんこに潰れる。"
    },
    {
      num: "03",
      invertible: "$\\mathrm{rank}(\\mathbf{A}) = n$（フルランク）",
      singular: "$\\mathrm{rank}(\\mathbf{A}) < n$（ランク落ち）",
      note: "ピボットがすべての行・列に1つずつ存在する。",
      singularNote: "ピボットの無い列（自由変数）が少なくとも1つ存在する。"
    },
    {
      num: "04",
      invertible: "$\\mathbf{A}$ の行簡約階段行列（RREF）は単位行列 $\\mathbf{I}_n$",
      singular: "RREF にすべて 0 の行が現れる",
      note: "掃き出し法で最後までピボットが途切れない。",
      singularNote: "掃き出し法の途中で独立な行が不足し、零行が生じる。"
    },
    {
      num: "05",
      invertible: "同次方程式 $\\mathbf{A}\\mathbf{x} = \\mathbf{0}$ は自明解 $\\mathbf{x} = \\mathbf{0}$ のみを持つ",
      singular: "$\\mathbf{A}\\mathbf{x} = \\mathbf{0}$ が非自明解（$\\mathbf{x} \\neq \\mathbf{0}$）を持つ",
      note: "核空間 $\\ker(\\mathbf{A}) = \\{\\mathbf{0}\\}$（nullity = 0）。",
      singularNote: "核空間 $\\ker(\\mathbf{A})$ が1次元以上（nullity ≥ 1）の非零ベクトルを含む。"
    },
    {
      num: "06",
      invertible: "任意の $\\mathbf{b}\\in\\mathbb{R}^n$ に対し $\\mathbf{A}\\mathbf{x} = \\mathbf{b}$ はただ1つの解を持つ",
      singular: "解を持たない $\\mathbf{b}$ が存在し、解があれば無限個になる",
      note: "方程式の一意可解性（全単射性）。",
      singularNote: "$\\mathbf{b}$ が列空間の外なら解なし、中なら零空間の分だけ無限個の解。"
    },
    {
      num: "07",
      invertible: "$\\mathbf{A}$ の $n$ 本の列ベクトルは一次独立である",
      singular: "$\\mathbf{A}$ の列ベクトルは一次従属である",
      note: "変換後の基底ベクトルが冗長にならない。",
      singularNote: "いずれかの列が他の列の線形結合で表せる（冗長がある）。"
    },
    {
      num: "08",
      invertible: "$\\mathbf{A}$ の列空間が $\\mathbb{R}^n$ 全体を張る（$\\mathrm{col}(\\mathbf{A}) = \\mathbb{R}^n$）",
      singular: "$\\mathrm{col}(\\mathbf{A})$ は $\\mathbb{R}^n$ の真部分空間に潰れる",
      note: "写像 $\\mathbf{x}\\mapsto\\mathbf{A}\\mathbf{x}$ が全射かつ単射（全単射）。",
      singularNote: "写像の出力が届かない領域が生じ、全射でも単射でもない。"
    },
    {
      num: "09",
      invertible: "$0$ は $\\mathbf{A}$ の固有値ではない（すべての $\\lambda_i \\neq 0$）",
      singular: "$0$ が $\\mathbf{A}$ の固有値である（$\\mathbf{A}\\mathbf{v}=0\\mathbf{v}$）",
      note: "固有値の積 $= \\det(\\mathbf{A}) \\neq 0$ より即座に従う。",
      singularNote: "固有値の積 $= \\det(\\mathbf{A}) = 0$ ゆえ、零空間の非零ベクトルが固有値0の固有ベクトル。"
    },
    {
      num: "10",
      invertible: "すべての特異値が正（$\\sigma_1 \\ge \\dots \\ge \\sigma_n > 0$）",
      singular: "最小特異値 $\\sigma_n = 0$ となる",
      note: "楕円のどの主軸長も 0 に潰れない。",
      singularNote: "少なくとも1つの主軸方向で長さが 0 に押し潰される。"
    },
    {
      num: "11",
      invertible: "転置行列 $\\mathbf{A}^\\top$ も正則である（行ベクトルも一次独立）",
      singular: "$\\mathbf{A}^\\top$ も特異である（行ベクトルも一次従属）",
      note: "行ランク＝列ランク $= n$ の双対性。",
      singularNote: "行ランク＝列ランク $< n$ となり、左零空間も非自明になる。"
    },
    {
      num: "12",
      invertible: "$\\mathbf{A}^\\top\\mathbf{A}$ が正定値対称行列である",
      singular: "$\\mathbf{A}^\\top\\mathbf{A}$ は特異（半正定値止まり）である",
      note: "正規方程式が一意に解けるための必要十分条件。",
      singularNote: "正規方程式に一意解がなく、最小ノルム解には疑似逆行列（SVD）が必要。"
    }
  ];

  /* ------------------------------------------------------------------------
     Matrix Decompositions Comprehensive Comparison Table
     ------------------------------------------------------------------------ */
  const DECOMPOSITIONS = [
    {
      name: "LU 分解",
      en: "LU Factorization",
      formula: "$\\mathbf{P}\\mathbf{A} = \\mathbf{L}\\mathbf{U}$",
      target: "任意の正方行列（一般 $m\\times n$ にも拡張可）",
      geometry: "ガウス消去法の手順を下三角 $\\mathbf{L}$ と上三角 $\\mathbf{U}$ に保存",
      uses: "大規模連立一次方程式の高速解法、行列式・逆行列の数値計算"
    },
    {
      name: "コレスキー分解",
      en: "Cholesky Decomposition",
      formula: "$\\mathbf{A} = \\mathbf{L}\\mathbf{L}^\\top$",
      target: "正定値実対称行列（複素なら正定値エルミート）",
      geometry: "対称性を活かした「行列の平方根」に相当する三角分解",
      uses: "LUの約2倍高速・安定。多変量正規分布サンプリング、カルマンフィルタ、有限要素法"
    },
    {
      name: "QR 分解",
      en: "QR Factorization",
      formula: "$\\mathbf{A} = \\mathbf{Q}\\mathbf{R}$",
      target: "任意の $m\\times n$ 行列（特に $m \\ge n$）",
      geometry: "列空間の正規直交基底 $\\mathbf{Q}$ と座標係数（上三角 $\\mathbf{R}$）への分離",
      uses: "数値安定な最小二乗法、固有値計算の QR アルゴリズム、グラム・シュミット直交化"
    },
    {
      name: "固有値分解（対角化）",
      en: "Eigendecomposition",
      formula: "$\\mathbf{A} = \\mathbf{P}\\mathbf{D}\\mathbf{P}^{-1}$",
      target: "$n$ 本の一次独立な固有ベクトルを持つ正方行列",
      geometry: "固有ベクトル軸へ斜交座標変換 → 各軸独立スカラー倍 → 元へ戻す",
      uses: "行列のべき乗 $\\mathbf{A}^k$、マルコフ連鎖の定常分布、線形微分方程式系"
    },
    {
      name: "スペクトル分解",
      en: "Spectral Decomposition",
      formula: "$\\mathbf{A} = \\mathbf{Q}\\boldsymbol{\\Lambda}\\mathbf{Q}^\\top$",
      target: "実対称行列（複素なら正規・エルミート行列）",
      geometry: "純粋な回転（直交変換 $\\mathbf{Q}$）だけで直交主軸に沿った伸縮へ分解",
      uses: "主成分分析 (PCA)、二次形式の主軸変換、量子力学の観測量、グラフスペクトル理論"
    },
    {
      name: "特異値分解（SVD）",
      en: "Singular Value Decomposition",
      formula: "$\\mathbf{A} = \\mathbf{U}\\boldsymbol{\\Sigma}\\mathbf{V}^\\top$",
      target: "あらゆる $m\\times n$ 行列（長方形・ランク落ちも常に存在）",
      geometry: "入力回転 $\\mathbf{V}^\\top$ → 軸に沿った非負伸縮 $\\boldsymbol{\\Sigma}$ → 出力回転 $\\mathbf{U}$",
      uses: "画像圧縮・低ランク近似、疑似逆行列、推薦システム、潜在意味解析、数値ランク判定"
    },
    {
      name: "ジョルダン標準形",
      en: "Jordan Canonical Form",
      formula: "$\\mathbf{A} = \\mathbf{P}\\mathbf{J}\\mathbf{P}^{-1}$",
      target: "複素数体 $\\mathbb{C}$ 上のすべての正方行列",
      geometry: "対角化できないせん断成分を最小限の上副対角 $1$ に集約",
      uses: "一般の行列指数関数 $e^{t\\mathbf{A}}$、制御理論の可制御性・安定性解析、理論証明"
    }
  ];

  /* ------------------------------------------------------------------------
     Classic Linear Algebra Pitfalls & Counterexamples
     ------------------------------------------------------------------------ */
  const PITFALLS = [
    {
      myth: "誤解 01 · 非可換性の見落とし",
      title: "$(A + B)^2 = A^2 + 2AB + B^2$ は一般に成り立たない",
      desc: "行列積は非可換（$\\mathbf{A}\\mathbf{B} \\neq \\mathbf{B}\\mathbf{A}$）なので、展開すると $\\mathbf{A}^2 + \\mathbf{A}\\mathbf{B} + \\mathbf{B}\\mathbf{A} + \\mathbf{B}^2$ になる。二項定理や $e^{\\mathbf{A}+\\mathbf{B}}=e^{\\mathbf{A}}e^{\\mathbf{B}}$ を使えるのは可換なときだけ",
      counter: "反例：$\\mathbf{A}=\\begin{pmatrix}0&1\\\\0&0\\end{pmatrix},\\;\\mathbf{B}=\\begin{pmatrix}0&0\\\\1&0\\end{pmatrix}$ では $\\mathbf{A}\\mathbf{B}=\\begin{pmatrix}1&0\\\\0&0\\end{pmatrix} \\neq \\mathbf{B}\\mathbf{A}=\\begin{pmatrix}0&0\\\\0&1\\end{pmatrix}$。"
    },
    {
      myth: "誤解 02 · すべての行列が対角化できるわけではない",
      title: "固有値が全部わかっても対角化できないことがある",
      desc: "重解を持つ固有値で「幾何的重複度（独立な固有ベクトルの本数）＜ 代数的重複度」となると、基底に十分な固有ベクトルが揃わず対角化できない（実対称行列なら重解があっても必ず対角化可能）",
      counter: "反例：せん断行列 $\\mathbf{A}=\\begin{pmatrix}1&1\\\\0&1\\end{pmatrix}$ は固有値 $\\lambda=1$（重複度2）だが固有空間は $\\mathrm{span}((1,0)^\\top)$ の1次元のみ。"
    },
    {
      myth: "誤解 03 · 行列式の線形性勘違い",
      title: "$\\det(A+B) \\neq \\det(A)+\\det(B)$ かつ $\\det(cA) = c^n \\det(A)$",
      desc: "行列式は「各列ごと」には線形だが、行列全体では線形ではない。$n$ 次行列を $c$ 倍すると各軸が $c$ 倍され、体積は $c^n$ 倍になる",
      counter: "反例：$\\mathbf{I}_2 + (-\\mathbf{I}_2) = \\mathbf{O}$ だが $\\det(\\mathbf{I}_2) + \\det(-\\mathbf{I}_2) = 1 + 1 = 2 \\neq 0$。"
    },
    {
      myth: "誤解 04 · 零ベクトルと固有値 0 の混同",
      title: "固有値 0 は許されるが、固有ベクトルに零ベクトルは禁止",
      desc: "$\\mathbf{A}\\mathbf{0} = \\lambda\\mathbf{0}$ はどんな $\\lambda$ でも自明に成り立つため、$\\mathbf{v}\\neq\\mathbf{0}$ を定義に課す。一方、固有値 $\\lambda = 0$ は立派な固有値であり、「$\\mathbf{A}$ が特異である（$\\ker\\mathbf{A}\\neq\\{\\mathbf{0}\\}$）」という重大情報を告げる",
      counter: "例：射影行列 $\\begin{pmatrix}1&0\\\\0&0\\end{pmatrix}$ は非零ベクトル $(0,1)^\\top$ に対して固有値 $\\lambda=0$ を持つ。"
    },
    {
      myth: "誤解 05 · 一次独立と直交の混同",
      title: "「直交すれば一次独立」だが逆は成り立たない",
      desc: "非零ベクトル群が互いに直交すれば自動的に一次独立になるが、一次独立なベクトルが直交しているとは限らない。直交させたいときはグラム・シュミット法を使う",
      counter: "例：$(1, 0)^\\top$ と $(1, 1)^\\top$ は一次独立で $\\mathbb{R}^2$ の基底だが、内積は $1 \\neq 0$ で直交していない。"
    },
    {
      myth: "誤解 06 · 数値計算で逆行列を直接求める罠",
      title: "連立方程式 $\\mathbf{A}\\mathbf{x}=\\mathbf{b}$ を解くのに $\\mathbf{A}^{-1}$ を計算してはいけない",
      desc: "数学の式では $\\mathbf{x} = \\mathbf{A}^{-1}\\mathbf{b}$ と書くが、実際に逆行列を作って掛けると計算量が約3倍かかり丸め誤差も増える。数値計算では LU 分解や QR 分解で直接解く（例：NumPy の `linalg.solve`）のが鉄則",
      counter: "目安：$n=1000$ の疎行列では $\\mathbf{A}^{-1}$ が密行列化してメモリ爆発を起こすが、LU なら高速に解ける。"
    }
  ];

  /* ------------------------------------------------------------------------
     Practice Quiz — 20 Graded Questions (Basic / Standard / Advanced)
     ------------------------------------------------------------------------ */
  const QUIZ_QUESTIONS = [
    {
      id: "q01",
      level: "basic",
      chapter: "第1章",
      question: "2つのベクトル $\\mathbf{u}=(2,-1,3)^\\top$ と $\\mathbf{v}=(1,5,1)^\\top$ の内積 $\\mathbf{u}\\cdot\\mathbf{v}$ と幾何学的関係として正しいものはどれか？",
      options: [
        "内積は $0$ であり、2つのベクトルは直交している",
        "内積は $10$ であり、なす角は鋭角である",
        "内積は $-2$ であり、なす角は鈍角である",
        "内積は $0$ であり、2つのベクトルは平行（一次従属）である"
      ],
      answer: 0,
      explanation: "$\\mathbf{u}\\cdot\\mathbf{v} = 2\\cdot 1 + (-1)\\cdot 5 + 3\\cdot 1 = 2 - 5 + 3 = 0$。非零ベクトルの内積が $0$ なので互いに直交（なす角 $90^\\circ$）し、一次独立"
    },
    {
      id: "q02",
      level: "basic",
      chapter: "第2章",
      question: "2×2行列 $\\mathbf{A} = \\begin{pmatrix} 3 & -1 \\\\ 2 & 4 \\end{pmatrix}$ が表す線形変換によって、標準基底 $\\mathbf{e}_2 = (0, 1)^\\top$ はどこへ写されるか？",
      options: [
        "$(3, 2)^\\top$",
        "$(-1, 4)^\\top$",
        "$(3, -1)^\\top$",
        "$(2, 4)^\\top$"
      ],
      answer: 1,
      explanation: "行列の第 $j$ 列がそのまま標準基底 $\\mathbf{e}_j$ の行き先。第2列を読み取れば $\\mathbf{A}\\mathbf{e}_2 = (-1, 4)^\\top$"
    },
    {
      id: "q03",
      level: "basic",
      chapter: "第2章",
      question: "正則な正方行列 $\\mathbf{A}, \\mathbf{B}$ に対して $(\\mathbf{A}\\mathbf{B})^{-1}$ と常に等しいものはどれか？",
      options: [
        "$\\mathbf{A}^{-1}\\mathbf{B}^{-1}$",
        "$\\mathbf{B}^{-1}\\mathbf{A}^{-1}$",
        "$(\\mathbf{B}\\mathbf{A})^{-1}$",
        "$\\mathbf{A}^\\top\\mathbf{B}^\\top$"
      ],
      answer: 1,
      explanation: "$(\\mathbf{A}\\mathbf{B})(\\mathbf{B}^{-1}\\mathbf{A}^{-1}) = \\mathbf{A}(\\mathbf{B}\\mathbf{B}^{-1})\\mathbf{A}^{-1} = \\mathbf{A}\\mathbf{I}\\mathbf{A}^{-1} = \\mathbf{I}$ となるため、逆行列をとると積の順序が反転する"
    },
    {
      id: "q04",
      level: "basic",
      chapter: "第3章",
      question: "連立一次方程式 $\\mathbf{A}\\mathbf{x} = \\mathbf{b}$（未知数 $4$ 個）で、$\\mathrm{rank}(\\mathbf{A}) = 2$ かつ $\\mathrm{rank}([\\mathbf{A}\\mid\\mathbf{b}]) = 3$ となった。この方程式の解はどうなるか？",
      options: [
        "ただ1つの一意解を持つ",
        "自由度 2 の無限個の解を持つ",
        "自由度 1 の無限個の解を持つ",
        "解を持たない（不能）"
      ],
      answer: 3,
      explanation: "Rouché–Capelli の定理より、$\\mathrm{rank}(\\mathbf{A}) < \\mathrm{rank}([\\mathbf{A}\\mid\\mathbf{b}])$ のとき拡大係数行列に $[0\\;0\\;0\\;0\\mid 1]$ のような矛盾行が現れ、解は存在しない"
    },
    {
      id: "q05",
      level: "basic",
      chapter: "第4章",
      question: "3次正方行列 $\\mathbf{A}$ の行列式が $\\det(\\mathbf{A}) = 5$ のとき、$\\det(2\\mathbf{A})$ の値はいくらか？",
      options: [
        "$10$",
        "$20$",
        "$40$",
        "$125$"
      ],
      answer: 2,
      explanation: "$n$ 次正方行列に対して $\\det(c\\mathbf{A}) = c^n \\det(\\mathbf{A})$ が成り立つ。ここでは $n=3, c=2$ なので $2^3 \\times 5 = 8 \\times 5 = 40$"
    },
    {
      id: "q06",
      level: "basic",
      chapter: "第6章",
      question: "$3 \\times 5$ 行列 $\\mathbf{A}$ の階数が $\\mathrm{rank}(\\mathbf{A}) = 3$ のとき、零空間 $\\ker(\\mathbf{A})$ の次元（nullity）はいくらか？",
      options: [
        "$0$",
        "$2$",
        "$3$",
        "$5$"
      ],
      answer: 1,
      explanation: "次元定理（Rank–Nullity Theorem）より $\\mathrm{rank}(\\mathbf{A}) + \\dim\\ker(\\mathbf{A}) = n$（列数）。ここでは $n = 5$ なので $\\dim\\ker(\\mathbf{A}) = 5 - 3 = 2$"
    },
    {
      id: "q07",
      level: "basic",
      chapter: "第8章",
      question: "行列 $\\mathbf{A} = \\begin{pmatrix} 5 & 2 \\\\ 0 & -3 \\end{pmatrix}$ の固有値はどれか？",
      options: [
        "$5$ と $-3$",
        "$5$ と $2$",
        "$2$ と $-3$",
        "$1$ と $-15$"
      ],
      answer: 0,
      explanation: "三角行列の固有値は対角成分そのまま。$\\det(\\mathbf{A}-\\lambda\\mathbf{I}) = (5-\\lambda)(-3-\\lambda) = 0$ より $\\lambda = 5, -3$"
    },
    {
      id: "q08",
      level: "standard",
      chapter: "第4章",
      question: "2D変換行列 $\\mathbf{A}$ の行列式が $\\det(\\mathbf{A}) = -3$ であるとき、幾何学的に何が起きているか？",
      options: [
        "面積が 3 倍になり、向き（右手系・左手系）は保たれる",
        "面積が 3 倍になり、空間が裏返る（向きが反転する）",
        "面積が $1/3$ 倍になり、空間が裏返る",
        "平面が直線に潰れて逆行列が存在しなくなる"
      ],
      answer: 1,
      explanation: "面積の拡大率は $|\\det(\\mathbf{A})| = 3$ 倍、符号が負なので鏡映を含み空間の向きが反転する。$\\det\\neq 0$ なので正則"
    },
    {
      id: "q09",
      level: "standard",
      chapter: "第5章",
      question: "次のうち、$\\mathbb{R}^3$ の部分空間**ではない**集合はどれか？",
      options: [
        "$\\{(x, y, z)^\\top \\mid x + 2y - z = 0\\}$",
        "$\\{(t, 3t, -t)^\\top \\mid t \\in \\mathbb{R}\\}$",
        "$\\{(x, y, z)^\\top \\mid x + y + z = 1\\}$",
        "$\\{(0, 0, 0)^\\top\\}$"
      ],
      answer: 2,
      explanation: "$x + y + z = 1$ は原点 $(0, 0, 0)^\\top$ を含まないため（$0+0+0=0\\neq 1$）部分空間ではない（アフィン部分空間）"
    },
    {
      id: "q10",
      level: "standard",
      chapter: "第7章",
      question: "部分空間 $W$ への直交射影行列 $\\mathbf{P}$ が常に満たす性質の正しい組み合わせはどれか？",
      options: [
        "$\\mathbf{P}^\\top = \\mathbf{P}$ かつ $\\mathbf{P}^2 = \\mathbf{I}$",
        "$\\mathbf{P}^\\top = \\mathbf{P}$ かつ $\\mathbf{P}^2 = \\mathbf{P}$",
        "$\\mathbf{P}^\\top = -\\mathbf{P}$ かつ $\\mathbf{P}^2 = \\mathbf{P}$",
        "$\\mathbf{P}^\\top\\mathbf{P} = \\mathbf{I}$ かつ $\\det(\\mathbf{P}) = 1$"
      ],
      answer: 1,
      explanation: "直交射影行列は対称（$\\mathbf{P}^\\top=\\mathbf{P}$）かつ冪等（$\\mathbf{P}^2=\\mathbf{P}$：一度射影したベクトルをもう一度射影しても動かない）。固有値は $0$ と $1$ のみ"
    },
    {
      id: "q11",
      level: "standard",
      chapter: "第7章",
      question: "最小二乗解 $\\hat{\\mathbf{x}}$ による残差ベクトル $\\mathbf{e} = \\mathbf{b} - \\mathbf{A}\\hat{\\mathbf{x}}$ は、どの部分空間に属するか？",
      options: [
        "$\\mathbf{A}$ の列空間 $\\mathrm{col}(\\mathbf{A})$",
        "$\\mathbf{A}$ の零空間 $\\ker(\\mathbf{A})$",
        "$\\mathbf{A}$ の左零空間 $\\ker(\\mathbf{A}^\\top)$",
        "$\\mathbf{A}$ の行空間 $\\mathrm{row}(\\mathbf{A})$"
      ],
      answer: 2,
      explanation: "正規方程式 $\\mathbf{A}^\\top(\\mathbf{b}-\\mathbf{A}\\hat{\\mathbf{x}}) = \\mathbf{0}$ は $\\mathbf{A}^\\top\\mathbf{e} = \\mathbf{0}$、つまり残差 $\\mathbf{e}$ が列空間の直交補空間＝左零空間 $\\ker(\\mathbf{A}^\\top)$ に属することを意味する"
    },
    {
      id: "q12",
      level: "standard",
      chapter: "第8章",
      question: "行列 $\\mathbf{A}$ の固有値が $2, 3, -1$ であるとき、$\\mathrm{tr}(\\mathbf{A})$ と $\\det(\\mathbf{A})$ の組として正しいものはどれか？",
      options: [
        "$\\mathrm{tr}(\\mathbf{A}) = 4,\\; \\det(\\mathbf{A}) = -6$",
        "$\\mathrm{tr}(\\mathbf{A}) = -6,\\; \\det(\\mathbf{A}) = 4$",
        "$\\mathrm{tr}(\\mathbf{A}) = 6,\\; \\det(\\mathbf{A}) = -6$",
        "固有ベクトルがわからないと定まらない"
      ],
      answer: 0,
      explanation: "トレースは固有値の和 $2 + 3 + (-1) = 4$、行列式は固有値の積 $2 \\times 3 \\times (-1) = -6$ に常に等しい"
    },
    {
      id: "q13",
      level: "standard",
      chapter: "第9章",
      question: "実対称行列 $\\mathbf{A} = \\begin{pmatrix} 2 & 3 \\\\ 3 & 2 \\end{pmatrix}$ の定値性として正しいものはどれか？",
      options: [
        "正定値（すべての固有値が正）",
        "半正定値（最小固有値が 0）",
        "不定値（正と負の固有値を持つ）",
        "負定値（すべての固有値が負）"
      ],
      answer: 2,
      explanation: "$\\mathrm{tr}(\\mathbf{A})=4,\\; \\det(\\mathbf{A})=4-9=-5$ より固有値は $\\lambda = 5, -1$。正負の固有値が混在するので不定値（鞍型）。全成分が正でも正定値とは限らない"
    },
    {
      id: "q14",
      level: "standard",
      chapter: "第10章",
      question: "任意の $m\\times n$ 行列 $\\mathbf{A}$ の特異値分解 $\\mathbf{A} = \\mathbf{U}\\boldsymbol{\\Sigma}\\mathbf{V}^\\top$ において、非ゼロ特異値の個数は何と必ず一致するか？",
      options: [
        "行列の行数 $m$",
        "行列のトレース $\\mathrm{tr}(\\mathbf{A})$",
        "行列の階数 $\\mathrm{rank}(\\mathbf{A})$",
        "行列の非ゼロ成分の個数"
      ],
      answer: 2,
      explanation: "$\\mathbf{U}, \\mathbf{V}$ は直交行列で階数を変えないため、$\\mathrm{rank}(\\mathbf{A}) = \\mathrm{rank}(\\boldsymbol{\\Sigma}) =$ 非ゼロ特異値の個数"
    },
    {
      id: "q15",
      level: "advanced",
      chapter: "第8章",
      question: "次のうち、実数上でも複素数上でも**対角化できない**行列はどれか？",
      options: [
        "$\\begin{pmatrix} 0 & -1 \\\\ 1 & 0 \\end{pmatrix}$",
        "$\\begin{pmatrix} 3 & 1 \\\\ 1 & 3 \\end{pmatrix}$",
        "$\\begin{pmatrix} 2 & 1 \\\\ 0 & 2 \\end{pmatrix}$",
        "$\\begin{pmatrix} 2 & 1 \\\\ 0 & 3 \\end{pmatrix}$"
      ],
      answer: 2,
      explanation: "(A)は複素固有値 $\\pm i$ が相異なるので複素数上で対角化可能、(B)は実対称行列、(D)は固有値 $2,3$ が相異なるので対角化可能。(C)はサイズ2のジョルダン細胞で、$\\lambda=2$ の固有空間が1次元しかなく複素数上でも対角化できない"
    },
    {
      id: "q16",
      level: "advanced",
      chapter: "第9章",
      question: "実対称行列 $\\mathbf{A}$ において、相異なる固有値 $\\lambda_1 \\neq \\lambda_2$ に属する固有ベクトル $\\mathbf{v}_1, \\mathbf{v}_2$ が必ず直交する証明の核心はどれか？",
      options: [
        "$\\lambda_1 (\\mathbf{v}_1^\\top\\mathbf{v}_2) = (\\mathbf{A}\\mathbf{v}_1)^\\top\\mathbf{v}_2 = \\mathbf{v}_1^\\top\\mathbf{A}^\\top\\mathbf{v}_2 = \\mathbf{v}_1^\\top\\mathbf{A}\\mathbf{v}_2 = \\lambda_2(\\mathbf{v}_1^\\top\\mathbf{v}_2)$",
        "$\\det(\\mathbf{A}) \\neq 0$ より $\\mathbf{v}_1, \\mathbf{v}_2$ が一次独立になるから",
        "グラム・シュミット法を適用すれば直交化できるから",
        "コーシー＝シュワルツの不等式の等号条件から"
      ],
      answer: 0,
      explanation: "$\\mathbf{A}^\\top = \\mathbf{A}$ を使うと $(\\lambda_1 - \\lambda_2)(\\mathbf{v}_1^\\top\\mathbf{v}_2) = 0$ が導かれ、$\\lambda_1 \\neq \\lambda_2$ より $\\mathbf{v}_1^\\top\\mathbf{v}_2 = 0$ が証明される。線形代数の代表的な3行証明"
    },
    {
      id: "q17",
      level: "advanced",
      chapter: "第10章",
      question: "行列 $\\mathbf{A}$ の特異値が $\\sigma_1 = 10,\\; \\sigma_2 = 3,\\; \\sigma_3 = 1$ のとき、ランク 1 の最良近似 $\\mathbf{A}_1$ のフロベニウス誤差 $\\|\\mathbf{A} - \\mathbf{A}_1\\|_F$ はいくらか？",
      options: [
        "$4$",
        "$\\sqrt{10}$",
        "$10$",
        "$\\sqrt{110}$"
      ],
      answer: 1,
      explanation: "エッカート＝ヤングの定理より、打切りSVD誤差の2乗は捨てた特異値の2乗和に等しい：$\\|\\mathbf{A}-\\mathbf{A}_1\\|_F = \\sqrt{\\sigma_2^2 + \\sigma_3^2} = \\sqrt{3^2 + 1^2} = \\sqrt{10}$"
    },
    {
      id: "q18",
      level: "advanced",
      chapter: "第11章",
      question: "冪零行列 $\\mathbf{N}$（ある $k$ で $\\mathbf{N}^k = \\mathbf{O}$）の固有値として取り得る値はどれか？",
      options: [
        "$0$ と $1$ のみ",
        "$0$ のみ",
        "絶対値が $1$ の複素数",
        "任意の非負実数"
      ],
      answer: 1,
      explanation: "$\\mathbf{N}\\mathbf{v} = \\lambda\\mathbf{v}\\;(\\mathbf{v}\\neq\\mathbf{0})$ の両辺に $\\mathbf{N}$ を繰り返しかけると $\\mathbf{0} = \\mathbf{N}^k\\mathbf{v} = \\lambda^k\\mathbf{v}$。よって $\\lambda^k = 0 \\implies \\lambda = 0$ のみ"
    },
    {
      id: "q19",
      level: "advanced",
      chapter: "第12章",
      question: "中心化済みデータ行列 $\\mathbf{X}_c \\in \\mathbb{R}^{n\\times d}$ の特異値分解 $\\mathbf{X}_c = \\mathbf{U}\\boldsymbol{\\Sigma}\\mathbf{V}^\\top$ を行ったとき、PCA の主成分方向（ローディング）はどれに対応するか？",
      options: [
        "左特異ベクトル $\\mathbf{U}$ の列",
        "右特異ベクトル $\\mathbf{V}$ の列",
        "特異値の逆数 $1/\\sigma_i$",
        "$\\mathbf{X}_c$ の RREF のピボット列"
      ],
      answer: 1,
      explanation: "共分散行列 $\\boldsymbol{\\Sigma}_{\\text{cov}} = \\frac{1}{n-1}\\mathbf{X}_c^\\top\\mathbf{X}_c = \\mathbf{V}\\left(\\frac{\\boldsymbol{\\Sigma}^2}{n-1}\\right)\\mathbf{V}^\\top$ となるため、右特異ベクトル $\\mathbf{V}$ の列がそのまま主成分軸、$\\sigma_i^2/(n-1)$ が各主成分の分散"
    },
    {
      id: "q20",
      level: "advanced",
      chapter: "第6章",
      question: "任意の $m\\times n$ 実行列 $\\mathbf{A}$ に対して、常に成り立つ等式はどれか？",
      options: [
        "$\\mathrm{rank}(\\mathbf{A}^\\top\\mathbf{A}) = \\mathrm{rank}(\\mathbf{A})$",
        "$\\mathrm{rank}(\\mathbf{A}^2) = \\mathrm{rank}(\\mathbf{A})$",
        "$\\mathrm{rank}(\\mathbf{A} + \\mathbf{B}) = \\mathrm{rank}(\\mathbf{A}) + \\mathrm{rank}(\\mathbf{B})$",
        "$\\mathrm{rank}(\\mathbf{A}\\mathbf{B}) = \\max(\\mathrm{rank}\\,\\mathbf{A}, \\mathrm{rank}\\,\\mathbf{B})$"
      ],
      answer: 0,
      explanation: "$\\mathbf{A}^\\top\\mathbf{A}\\mathbf{x}=\\mathbf{0} \\implies \\mathbf{x}^\\top\\mathbf{A}^\\top\\mathbf{A}\\mathbf{x} = \\|\\mathbf{A}\\mathbf{x}\\|^2 = 0 \\implies \\mathbf{A}\\mathbf{x}=\\mathbf{0}$ より $\\ker(\\mathbf{A}^\\top\\mathbf{A}) = \\ker(\\mathbf{A})$。次元定理から $\\mathrm{rank}(\\mathbf{A}^\\top\\mathbf{A}) = \\mathrm{rank}(\\mathbf{A})$ が常に成り立つ"
    }
  ];

  /* ------------------------------------------------------------------------
     Glossary — 48 Essential Linear Algebra Terms & Formulas
     ------------------------------------------------------------------------ */
  const GLOSSARY = [
    { term: "線形結合", en: "Linear Combination", cat: "ベクトル・空間", def: "複数ベクトルのスカラー倍の和。線形代数の全操作の基本単位。", formula: "$c_1\\mathbf{v}_1 + \\dots + c_k\\mathbf{v}_k$" },
    { term: "張る空間（Span）", en: "Linear Span", cat: "ベクトル・空間", def: "与えられたベクトル群のあらゆる線形結合からなる部分空間。", formula: "$\\mathrm{span}(\\mathbf{v}_1,\\dots,\\mathbf{v}_k)$" },
    { term: "一次独立", en: "Linear Independence", cat: "ベクトル・空間", def: "どのベクトルも他の線形結合で表せない、冗長性のない状態。", formula: "$\\sum c_i\\mathbf{v}_i=\\mathbf{0} \\Rightarrow \\forall c_i=0$" },
    { term: "ベクトル空間", en: "Vector Space", cat: "ベクトル・空間", def: "和とスカラー倍の8公理を満たす集合。数ベクトル・多項式・関数などを統一。", formula: "$(V, +, \\cdot)$" },
    { term: "部分空間", en: "Subspace", cat: "ベクトル・空間", def: "零ベクトルを含み、和とスカラー倍について閉じている部分集合。", formula: "$c_1\\mathbf{u}+c_2\\mathbf{v}\\in W$" },
    { term: "基底", en: "Basis", cat: "ベクトル・空間", def: "一次独立かつ空間全体を張るベクトル集合。空間に座標系を定める。", formula: "$\\mathcal{B}=\\{\\mathbf{b}_1,\\dots,\\mathbf{b}_n\\}$" },
    { term: "次元", en: "Dimension", cat: "ベクトル・空間", def: "基底に含まれるベクトルの本数。基底の選び方によらない空間の不変量。", formula: "$\\dim V = n$" },
    { term: "直和", en: "Direct Sum", cat: "ベクトル・空間", def: "共通部分が $\\{\\mathbf{0}\\}$ の部分空間の和。各元が一意に分解される。", formula: "$V = U \\oplus W$" },
    { term: "転置行列", en: "Transpose", cat: "行列・方程式", def: "行と列を入れ替えた行列。積に対しては順序が反転する。", formula: "$(\\mathbf{A}^\\top)_{ij} = A_{ji}$" },
    { term: "随伴行列（エルミート共役）", en: "Conjugate Transpose", cat: "行列・方程式", def: "複素行列の転置をとり各成分を複素共役にした行列。", formula: "$\\mathbf{A}^* = \\overline{\\mathbf{A}}^\\top$" },
    { term: "トレース（跡）", en: "Trace", cat: "行列・方程式", def: "正方行列の対角成分の和。相似不変量であり固有値の和に等しい。", formula: "$\\mathrm{tr}(\\mathbf{A}) = \\sum_{i=1}^n a_{ii} = \\sum \\lambda_i$" },
    { term: "逆行列・正則行列", en: "Inverse / Invertible Matrix", cat: "行列・方程式", def: "掛けると単位行列になる行列を持つ正方行列。可逆な線形変換。", formula: "$\\mathbf{A}\\mathbf{A}^{-1} = \\mathbf{A}^{-1}\\mathbf{A} = \\mathbf{I}$" },
    { term: "特異行列", en: "Singular Matrix", cat: "行列・方程式", def: "逆行列を持たない正方行列。$\\det(\\mathbf{A})=0$ と同値。", formula: "$\\det(\\mathbf{A}) = 0$" },
    { term: "行基本変形", en: "Elementary Row Operations", cat: "行列・方程式", def: "行の交換・非ゼロ定数倍・他行の定数倍の加算。解集合を不変に保つ。", formula: "$R_i \\leftarrow R_i + cR_j$" },
    { term: "行簡約階段行列（RREF）", en: "Reduced Row Echelon Form", cat: "行列・方程式", def: "全ピボットが 1 かつピボット列の他成分がすべて 0 の一意な標準形。", formula: "$\\mathrm{rref}(\\mathbf{A})$" },
    { term: "階数（ランク）", en: "Rank", cat: "行列・方程式", def: "独立な行（または列）の最大本数。RREFのピボット数と一致。", formula: "$\\mathrm{rank}(\\mathbf{A}) = \\dim\\mathrm{col}(\\mathbf{A})$" },
    { term: "LU分解", en: "LU Decomposition", cat: "行列・方程式", def: "行列を下三角行列 $\\mathbf{L}$ と上三角行列 $\\mathbf{U}$ の積に分解する手法。", formula: "$\\mathbf{P}\\mathbf{A} = \\mathbf{L}\\mathbf{U}$" },
    { term: "行列式", en: "Determinant", cat: "行列式・写像", def: "線形変換による符号付き面積・体積の拡大倍率を与える不変量。", formula: "$\\det(\\mathbf{A}\\mathbf{B}) = \\det(\\mathbf{A})\\det(\\mathbf{B})$" },
    { term: "余因子展開", en: "Cofactor Expansion", cat: "行列式・写像", def: "任意の行または列に沿って小行列式の重み付き和で行列式を求める公式。", formula: "$\\det(\\mathbf{A}) = \\sum_j (-1)^{i+j} a_{ij} M_{ij}$" },
    { term: "クラメルの公式", en: "Cramer's Rule", cat: "行列式・写像", def: "正則連立方程式の各解を行列式の比として明示する理論公式。", formula: "$x_i = \\det(\\mathbf{A}_i) / \\det(\\mathbf{A})$" },
    { term: "線形写像", en: "Linear Map", cat: "行列式・写像", def: "和とスカラー倍を保存するベクトル空間の間の写像。", formula: "$T(c_1\\mathbf{u}+c_2\\mathbf{v}) = c_1T(\\mathbf{u})+c_2T(\\mathbf{v})$" },
    { term: "核空間（カーネル／零空間）", en: "Kernel / Null Space", cat: "行列式・写像", def: "写像によって零ベクトル $\\mathbf{0}$ へ送られる入力ベクトルの全体。", formula: "$\\ker(\\mathbf{A}) = \\{\\mathbf{x} \\mid \\mathbf{A}\\mathbf{x}=\\mathbf{0}\\}$" },
    { term: "像空間（イメージ／列空間）", en: "Image / Column Space", cat: "行列式・写像", def: "線形写像の取り得る出力ベクトル全体。行列の列の Span に一致。", formula: "$\\mathrm{im}(\\mathbf{A}) = \\mathrm{col}(\\mathbf{A})$" },
    { term: "次元定理", en: "Rank–Nullity Theorem", cat: "行列式・写像", def: "像の次元（rank）と核の次元（nullity）の和が定義域の次元に等しい定理。", formula: "$\\mathrm{rank}(T) + \\dim\\ker(T) = \\dim V$" },
    { term: "相似変換", en: "Similarity Transformation", cat: "行列式・写像", def: "基底の取り替えに対応する行列変換。固有値・行列式・トレースを保存。", formula: "$\\mathbf{B} = \\mathbf{P}^{-1}\\mathbf{A}\\mathbf{P}$" },
    { term: "内積", en: "Inner Product", cat: "直交・内積", def: "2つのベクトルから長さや角度を定める双線形・正定値・対称な演算。", formula: "$\\langle \\mathbf{u}, \\mathbf{v}\\rangle = \\mathbf{u}^\\top\\mathbf{v}$" },
    { term: "ノルム", en: "Norm", cat: "直交・内積", def: "ベクトルの「長さ」を測る関数。ユークリッドノルムや $L_p$ ノルムがある。", formula: "$\\|\\mathbf{v}\\|_2 = \\sqrt{\\langle\\mathbf{v},\\mathbf{v}\\rangle}$" },
    { term: "コーシー＝シュワルツの不等式", en: "Cauchy–Schwarz Inequality", cat: "直交・内積", def: "内積の絶対値がノルムの積を超えない基本不等式。", formula: "$|\\langle\\mathbf{u},\\mathbf{v}\\rangle| \\le \\|\\mathbf{u}\\|\\|\\mathbf{v}\\|$" },
    { term: "正規直交基底", en: "Orthonormal Basis", cat: "直交・内積", def: "互いに直交し、かつ長さがすべて 1 の基底。座標計算が内積のみで完結。", formula: "$\\langle \\mathbf{q}_i, \\mathbf{q}_j\\rangle = \\delta_{ij}$" },
    { term: "直交行列・ユニタリ行列", en: "Orthogonal / Unitary Matrix", cat: "直交・内積", def: "長さ・角度を完全に保存する回転・鏡映行列。転置（随伴）が逆行列。", formula: "$\\mathbf{Q}^\\top\\mathbf{Q} = \\mathbf{I}$" },
    { term: "グラム・シュミット直交化", en: "Gram–Schmidt Process", cat: "直交・内積", def: "一次独立なベクトル列から逐次射影を引いて正規直交基底を作る手法。", formula: "$\\mathbf{u}_k = \\mathbf{a}_k - \\sum_{j<k}\\langle\\mathbf{a}_k,\\mathbf{q}_j\\rangle\\mathbf{q}_j$" },
    { term: "QR分解", en: "QR Decomposition", cat: "直交・内積", def: "行列を直交行列 $\\mathbf{Q}$ と上三角行列 $\\mathbf{R}$ の積に分ける分解。", formula: "$\\mathbf{A} = \\mathbf{Q}\\mathbf{R}$" },
    { term: "直交射影行列", en: "Orthogonal Projection", cat: "直交・内積", def: "ベクトルを部分空間上の最近点へ垂直に写す対称・冪等行列。", formula: "$\\mathbf{P}^\\top=\\mathbf{P},\\; \\mathbf{P}^2=\\mathbf{P}$" },
    { term: "正規方程式（最小二乗法）", en: "Normal Equations", cat: "直交・内積", def: "二乗残差 $\\|\\mathbf{b}-\\mathbf{A}\\mathbf{x}\\|^2$ を最小にする連立方程式。", formula: "$\\mathbf{A}^\\top\\mathbf{A}\\hat{\\mathbf{x}} = \\mathbf{A}^\\top\\mathbf{b}$" },
    { term: "固有値・固有ベクトル", en: "Eigenvalue & Eigenvector", cat: "固有値・分解", def: "変換で方向が変わらずスカラー倍される非零ベクトルとその倍率。", formula: "$\\mathbf{A}\\mathbf{v} = \\lambda\\mathbf{v}\\;(\\mathbf{v}\\neq\\mathbf{0})$" },
    { term: "特性多項式（固有方程式）", en: "Characteristic Polynomial", cat: "固有値・分解", def: "根が固有値となる $n$ 次多項式。", formula: "$p(\\lambda) = \\det(\\mathbf{A} - \\lambda\\mathbf{I}) = 0$" },
    { term: "対角化", en: "Diagonalization", cat: "固有値・分解", def: "正方行列を相似変換によって対角行列へ変換すること。", formula: "$\\mathbf{A} = \\mathbf{P}\\mathbf{D}\\mathbf{P}^{-1}$" },
    { term: "ケーリー＝ハミルトンの定理", en: "Cayley–Hamilton Theorem", cat: "固有値・分解", def: "正方行列が自身の特性多項式を零にする定理。", formula: "$p(\\mathbf{A}) = \\mathbf{O}$" },
    { term: "スペクトル定理", en: "Spectral Theorem", cat: "固有値・分解", def: "実対称行列（複素正規行列）は必ず直交（ユニタリ）対角化可能である定理。", formula: "$\\mathbf{A} = \\mathbf{Q}\\boldsymbol{\\Lambda}\\mathbf{Q}^\\top$" },
    { term: "二次形式", en: "Quadratic Form", cat: "固有値・分解", def: "対称行列によって定まる2次同次多項式。主軸変換で交差項を消せる。", formula: "$Q(\\mathbf{x}) = \\mathbf{x}^\\top\\mathbf{A}\\mathbf{x}$" },
    { term: "正定値行列", en: "Positive Definite Matrix", cat: "固有値・分解", def: "任意の非零ベクトルに対し $\\mathbf{x}^\\top\\mathbf{A}\\mathbf{x} > 0$ を満たす対称行列。", formula: "$\\forall\\lambda_i > 0$" },
    { term: "特異値分解（SVD）", en: "Singular Value Decomposition", cat: "固有値・分解", def: "任意の $m\\times n$ 行列を直交・対角・直交の積に分解する万能分解。", formula: "$\\mathbf{A} = \\mathbf{U}\\boldsymbol{\\Sigma}\\mathbf{V}^\\top$" },
    { term: "ムーア＝ペンローズ疑似逆行列", en: "Pseudoinverse", cat: "発展・応用", def: "非正則・長方形行列にも一般化された逆行列。SVDから直接構成できる。", formula: "$\\mathbf{A}^+ = \\mathbf{V}\\boldsymbol{\\Sigma}^+\\mathbf{U}^\\top$" },
    { term: "条件数", en: "Condition Number", cat: "発展・応用", def: "入力の相対誤差が出力で最大何倍に増幅され得るかを表す数値安定性指標。", formula: "$\\kappa_2(\\mathbf{A}) = \\sigma_{\\max}/\\sigma_{\\min}$" },
    { term: "ジョルダン標準形", en: "Jordan Canonical Form", cat: "発展・応用", def: "対角化不能な行列を含む全複素正方行列が到達するブロック三角標準形。", formula: "$\\mathbf{A} = \\mathbf{P}\\mathbf{J}\\mathbf{P}^{-1}$" },
    { term: "行列指数関数", en: "Matrix Exponential", cat: "発展・応用", def: "冪級数で定義される行列の指数関数。線形連立微分方程式の厳密解を与える。", formula: "$e^{t\\mathbf{A}} = \\sum_{k=0}^\\infty \\frac{t^k}{k!}\\mathbf{A}^k$" },
    { term: "双対空間・テンソル", en: "Dual Space & Tensor", cat: "発展・応用", def: "線形汎関数の空間 $V^*$ と、複数の空間の直積上で多重線形な量。", formula: "$V^* = \\mathrm{Hom}(V, \\mathbb{K})$" },
    { term: "主成分分析（PCA）", en: "Principal Component Analysis", cat: "発展・応用", def: "共分散行列の固有ベクトルへ射影し、分散最大の低次元軸を抽出する手法。", formula: "$\\boldsymbol{\\Sigma}\\mathbf{v}_i = \\lambda_i\\mathbf{v}_i$" }
  ];

  /* ------------------------------------------------------------------------
     HD Explainer Video Library (25 Videos across Overview, All 12 Chapters,
     5 Labs, Theorem Map, 7 Decompositions & 6 Pitfalls)
     Each video ends with a clean icon + text ONLY HisatorNotebook sponsor card.
     ------------------------------------------------------------------------ */
  const VIDEOS = [
    {
      id: "00-linear-algebra-overview",
      num: "00",
      stage: 0,
      stageKey: "overview",
      chapter: "overview",
      chapterLabel: "全体導入",
      sectionHref: "#videos",
      labTargets: [],
      title: "線形代数の全体像：空間変換から固有値・SVD・AIまで",
      desc: "ベクトルと行列の幾何学的直感から、掃き出し法・行列式・固有値・SVD・現代AI応用まで全12章のつながりを俯瞰。",
      formula: "Ax = b  |  Av = λv  |  A = U Σ Vᵀ",
      duration: "0:28",
      src: "./videos/00-linear-algebra-overview.mp4",
      poster: "./videos/posters/00-linear-algebra-overview.jpg"
    },
    {
      id: "01-vectors-span-independence",
      num: "01",
      stage: 1,
      stageKey: "stage-1",
      chapter: "ch-01",
      chapterLabel: "第1章 · ベクトルとSpan",
      sectionHref: "#curriculum",
      labTargets: [],
      title: "ベクトル・線形結合・張る空間 (Span) と一次独立",
      desc: "c₁v₁ + c₂v₂ が平面を埋め尽くす様子、一次従属で直線に潰れる瞬間、3Dで同一平面に載る3本ベクトルの罠を図解。",
      formula: "span(v₁, …, vₖ) = { c₁v₁ + ⋯ + cₖvₖ }",
      duration: "0:28",
      src: "./videos/01-vectors-span-independence.mp4",
      poster: "./videos/posters/01-vectors-span-independence.jpg"
    },
    {
      id: "02-dot-product-cauchy-schwarz",
      num: "02",
      stage: 1,
      stageKey: "stage-1",
      chapter: "ch-01",
      chapterLabel: "第1章 · 内積とノルム",
      sectionHref: "#curriculum",
      labTargets: [],
      title: "内積・ノルム・なす角とコーシー＝シュワルツの不等式",
      desc: "符号付き射影としての内積 ⟨u, v⟩、|cos θ| ≤ 1 を保証するコーシー＝シュワルツの不等式、三角不等式を可視化。",
      formula: "|⟨u, v⟩| ≤ ‖u‖‖v‖  |  ‖u + v‖ ≤ ‖u‖ + ‖v‖",
      duration: "0:28",
      src: "./videos/02-dot-product-cauchy-schwarz.mp4",
      poster: "./videos/posters/02-dot-product-cauchy-schwarz.jpg"
    },
    {
      id: "03-linear-transformations",
      num: "03",
      stage: 1,
      stageKey: "stage-1",
      chapter: "ch-02",
      chapterLabel: "第2章 · 線形写像",
      sectionHref: "#curriculum",
      labTargets: ["lab-2d"],
      title: "行列＝線形写像：標準基底の行き先が空間全体を決める",
      desc: "格子空間が平行を保ったまま変形する仕組みと、「行列の第1列＝Ae₁、第2列＝Ae₂」という最重要視点を解説。",
      formula: "A = [ T(e₁)  T(e₂) ]  |  Ax = x₁Ae₁ + x₂Ae₂",
      duration: "0:28",
      src: "./videos/03-linear-transformations.mp4",
      poster: "./videos/posters/03-linear-transformations.jpg"
    },
    {
      id: "04-matrix-multiplication-order",
      num: "04",
      stage: 1,
      stageKey: "stage-1",
      chapter: "ch-02",
      chapterLabel: "第2章 · 行列積と逆行列",
      sectionHref: "#curriculum",
      labTargets: ["lab-2d"],
      title: "行列積＝写像の合成・非可換性 (AB ≠ BA) と逆行列",
      desc: "「回転→伸縮 (SR)」と「伸縮→回転 (RS)」の比較、右から左への適用、靴下と靴の法則 (AB)⁻¹ = B⁻¹A⁻¹ と零因子。",
      formula: "(AB)x = A(Bx)  |  (AB)⁻¹ = B⁻¹A⁻¹",
      duration: "0:28",
      src: "./videos/04-matrix-multiplication-order.mp4",
      poster: "./videos/posters/04-matrix-multiplication-order.jpg"
    },
    {
      id: "05-gaussian-elimination-rref",
      num: "05",
      stage: 1,
      stageKey: "stage-1",
      chapter: "ch-03",
      chapterLabel: "第3章 · 掃き出し法と階数",
      sectionHref: "#curriculum",
      labTargets: ["lab-rref"],
      title: "掃き出し法 (RREF)・階数 rank・解の分類と LU 分解",
      desc: "拡大係数行列の1手ずつの行基本変形、ルーシェ＝カペリの定理による3分類、高速解法 PA = LU の流れを整理。",
      formula: "rank(A) = rank([A | b])  |  PA = LU",
      duration: "0:28",
      src: "./videos/05-gaussian-elimination-rref.mp4",
      poster: "./videos/posters/05-gaussian-elimination-rref.jpg"
    },
    {
      id: "06-determinant-signed-area",
      num: "06",
      stage: 2,
      stageKey: "stage-2",
      chapter: "ch-04",
      chapterLabel: "第4章 · 行列式の幾何学",
      sectionHref: "#curriculum",
      labTargets: [],
      title: "行列式の幾何学：符号付き面積・体積倍率と空間の反転",
      desc: "単位正方形が平行四辺形へ変わる面積倍率、det = 0 の潰滅、det < 0 の裏返し、det(cA) = cⁿdet(A) の根拠を直感化。",
      formula: "det(A) = ad − bc  |  det(cA) = cⁿ det(A)",
      duration: "0:28",
      src: "./videos/06-determinant-signed-area.mp4",
      poster: "./videos/posters/06-determinant-signed-area.jpg"
    },
    {
      id: "07-determinant-axioms-cofactor",
      num: "07",
      stage: 2,
      stageKey: "stage-2",
      chapter: "ch-04",
      chapterLabel: "第4章 · 行列式の計算法則",
      sectionHref: "#curriculum",
      labTargets: [],
      title: "行列式の3公理・余因子展開・三角化 O(n³) と積の法則",
      desc: "多重線形性・交代性・det(I)=1 の3公理、余因子展開 O(n!) vs 三角化 O(n³) の速度差、det(AB) = det(A)det(B)。",
      formula: "det(AB) = det(A) det(B)  |  det(A⁻¹) = 1/det(A)",
      duration: "0:28",
      src: "./videos/07-determinant-axioms-cofactor.mp4",
      poster: "./videos/posters/07-determinant-axioms-cofactor.jpg"
    },
    {
      id: "08-abstract-spaces-change-basis",
      num: "08",
      stage: 2,
      stageKey: "stage-2",
      chapter: "ch-05",
      chapterLabel: "第5章 · 抽象空間と基底変換",
      sectionHref: "#curriculum",
      labTargets: [],
      title: "抽象ベクトル空間・基底変換と相似変換 P⁻¹AP",
      desc: "多項式空間 𝒫₂ 上の微分行列 D、二重グリッドによる座標翻訳 [v]_E = P[v]_B、相似変換 P⁻¹AP の可換図式を図解。",
      formula: "[v]_E = P [v]_B  |  A' = P⁻¹ A P",
      duration: "0:28",
      src: "./videos/08-abstract-spaces-change-basis.mp4",
      poster: "./videos/posters/08-abstract-spaces-change-basis.jpg"
    },
    {
      id: "09-four-fundamental-subspaces",
      num: "09",
      stage: 2,
      stageKey: "stage-2",
      chapter: "ch-06",
      chapterLabel: "第6章 · 4つの基本部分空間",
      sectionHref: "#curriculum",
      labTargets: ["lab-rref"],
      title: "核・像・次元定理と Strang の「4つの基本部分空間」",
      desc: "row(A)⊥ker(A) と col(A)⊥ker(Aᵀ) の完全構造、核空間が 0 に潰れる写像、次元定理 rank + nullity = n を視覚化。",
      formula: "row(A)⊥ = ker(A)  |  rank(A) + nullity(A) = n",
      duration: "0:28",
      src: "./videos/09-four-fundamental-subspaces.mp4",
      poster: "./videos/posters/09-four-fundamental-subspaces.jpg"
    },
    {
      id: "10-gram-schmidt-qr",
      num: "10",
      stage: 3,
      stageKey: "stage-3",
      chapter: "ch-07",
      chapterLabel: "第7章 · 直交化とQR分解",
      sectionHref: "#curriculum",
      labTargets: ["lab-calc3"],
      title: "グラム＝シュミットの直交化法と QR 分解 (A = QR)",
      desc: "斜めの基底から射影を引いて直交フレームを構築する手順、直交行列 QᵀQ = I の強み、上三角 R への整理を解説。",
      formula: "uₖ = aₖ − Σ⟨aₖ, qⱼ⟩qⱼ  |  A = Q R",
      duration: "0:28",
      src: "./videos/10-gram-schmidt-qr.mp4",
      poster: "./videos/posters/10-gram-schmidt-qr.jpg"
    },
    {
      id: "11-orthogonal-projection-ls",
      num: "11",
      stage: 3,
      stageKey: "stage-3",
      chapter: "ch-07",
      chapterLabel: "第7章 · 射影と最小二乗法",
      sectionHref: "#curriculum",
      labTargets: ["lab-ls-pca"],
      title: "直交射影行列 P と最小二乗法 (AᵀA x̂ = Aᵀb)",
      desc: "残差 e ⊥ col(A) の幾何学、残差正方形の面積最小化、正規方程式の条件数悪化を避ける QR 解法 R x̂ = Qᵀb。",
      formula: "AᵀA x̂ = Aᵀb  |  R x̂ = Qᵀb  (P² = P)",
      duration: "0:28",
      src: "./videos/11-orthogonal-projection-ls.mp4",
      poster: "./videos/posters/11-orthogonal-projection-ls.jpg"
    },
    {
      id: "12-eigenvalues-eigenvectors",
      num: "12",
      stage: 3,
      stageKey: "stage-3",
      chapter: "ch-08",
      chapterLabel: "第8章 · 固有値と固有ベクトル",
      sectionHref: "#curriculum",
      labTargets: ["lab-2d"],
      title: "固有値・固有ベクトルの幾何学：回転せず伸縮する特別な軸",
      desc: "360°プローブで Av ∥ v となる固有方向を発見、特性多項式 det(A−λI)=0、実・複素・零固有値の3パターンを対比。",
      formula: "Av = λv  (v ≠ 0)  |  det(A − λI) = 0",
      duration: "0:28",
      src: "./videos/12-eigenvalues-eigenvectors.mp4",
      poster: "./videos/posters/12-eigenvalues-eigenvectors.jpg"
    },
    {
      id: "13-diagonalization-powers",
      num: "13",
      stage: 3,
      stageKey: "stage-3",
      chapter: "ch-08",
      chapterLabel: "第8章 · 対角化とマルコフ連鎖",
      sectionHref: "#curriculum",
      labTargets: [],
      title: "対角化 A = PDP⁻¹・行列のべき乗とマルコフ連鎖",
      desc: "Aᵏ = PDᵏP⁻¹ の高速計算、確率遷移行列が λ₁=1 の定常分布へ収束する過程、せん断行列が対角化不能な反例。",
      formula: "Aᵏ = P Dᵏ P⁻¹  |  Mᵏx₀ → v₁ (λ₁ = 1)",
      duration: "0:28",
      src: "./videos/13-diagonalization-powers.mp4",
      poster: "./videos/posters/13-diagonalization-powers.jpg"
    },
    {
      id: "14-spectral-theorem",
      num: "14",
      stage: 3,
      stageKey: "stage-3",
      chapter: "ch-09",
      chapterLabel: "第9章 · スペクトル定理",
      sectionHref: "#curriculum",
      labTargets: ["lab-calc3"],
      title: "実対称行列とスペクトル定理 (A = QΛQᵀ)",
      desc: "Aᵀ = A が実固有値と直交固有軸を保証する理由、Qᵀ → Λ → Q の3段階回転伸縮、ランク1射影和 ∑λᵢqᵢqᵢᵀ を図解。",
      formula: "Aᵀ = A  ⇒  A = Q Λ Qᵀ = Σ λᵢ qᵢ qᵢᵀ",
      duration: "0:28",
      src: "./videos/14-spectral-theorem.mp4",
      poster: "./videos/posters/14-spectral-theorem.jpg"
    },
    {
      id: "15-quadratic-forms-definiteness",
      num: "15",
      stage: 3,
      stageKey: "stage-3",
      chapter: "ch-09",
      chapterLabel: "第9章 · 二次形式と定値性",
      sectionHref: "#curriculum",
      labTargets: ["lab-calc3"],
      title: "二次形式の主軸変換・正定値性とレイリー商",
      desc: "交差項 4xy を回転で消す主軸変換、正定値（椀）・不定値（鞍）・半正定値（谷）の等高線、レイリー商の範囲を解説。",
      formula: "Q(x) = xᵀAx = Σ λᵢ yᵢ²  |  λ_min ≤ R(x) ≤ λ_max",
      duration: "0:28",
      src: "./videos/15-quadratic-forms-definiteness.mp4",
      poster: "./videos/posters/15-quadratic-forms-definiteness.jpg"
    },
    {
      id: "16-svd-geometry",
      num: "16",
      stage: 4,
      stageKey: "stage-4",
      chapter: "ch-10",
      chapterLabel: "第10章 · SVDの幾何学",
      sectionHref: "#curriculum",
      labTargets: ["lab-svd"],
      title: "特異値分解 (SVD) の幾何学：回転 → 伸縮 → 回転",
      desc: "単位円が Vᵀ → Σ → U の3段階で楕円へ変わる幾何学、任意 m×n 行列での普遍存在、せん断行列での σ ≠ |λ| の罠。",
      formula: "A = U Σ Vᵀ  |  σᵢ = √λᵢ(AᵀA) ≥ 0",
      duration: "0:28",
      src: "./videos/16-svd-geometry.mp4",
      poster: "./videos/posters/16-svd-geometry.jpg"
    },
    {
      id: "17-svd-low-rank-compression",
      num: "17",
      stage: 4,
      stageKey: "stage-4",
      chapter: "ch-10",
      chapterLabel: "第10章 · SVD圧縮と疑似逆行列",
      sectionHref: "#curriculum",
      labTargets: ["lab-svd"],
      title: "エッカート＝ヤングの定理・低ランク画像圧縮と疑似逆行列 A⁺",
      desc: "24×24 実画像の上位 k ランク再構成と特異値スペクトル・累積エネルギー、ムーア＝ペンローズ疑似逆行列 A⁺ と条件数 κ₂。",
      formula: "Aₖ = Σᵢ₌₁ᵏ σᵢ uᵢ vᵢᵀ  |  A⁺ = V Σ⁺ Uᵀ",
      duration: "0:28",
      src: "./videos/17-svd-low-rank-compression.mp4",
      poster: "./videos/posters/17-svd-low-rank-compression.jpg"
    },
    {
      id: "18-jordan-matrix-exp",
      num: "18",
      stage: 4,
      stageKey: "stage-4",
      chapter: "ch-11",
      chapterLabel: "第11章 · ジョルダン標準形",
      sectionHref: "#curriculum",
      labTargets: [],
      title: "ジョルダン標準形と行列指数関数 eᵗᴬ（臨界減衰・共振）",
      desc: "冪零分離 J = λI + N による厳密べき乗、対角化可能 vs ジョルダン型の相図比較、微分方程式の共振項 t e^{λt} を可視化。",
      formula: "J = λI + N (Nᵐ = O)  |  x(t) = eᵗᴬ x(0)",
      duration: "0:28",
      src: "./videos/18-jordan-matrix-exp.mp4",
      poster: "./videos/posters/18-jordan-matrix-exp.jpg"
    },
    {
      id: "19-dual-space-tensors",
      num: "19",
      stage: 4,
      stageKey: "stage-4",
      chapter: "ch-11",
      chapterLabel: "第11章 · 双対空間とテンソル",
      sectionHref: "#curriculum",
      labTargets: [],
      title: "双対空間 V*（コベクトル）とテンソル積の直感",
      desc: "コベクトルを「空間の等高線」として捉える幾何直感、反変と共変の変換則、ランク0スカラー〜ランク3テンソルの階層。",
      formula: "V* = Hom(V, ℝ)  |  φᵢ(eⱼ) = δᵢⱼ",
      duration: "0:28",
      src: "./videos/19-dual-space-tensors.mp4",
      poster: "./videos/posters/19-dual-space-tensors.jpg"
    },
    {
      id: "20-pca-dimensionality-reduction",
      num: "20",
      stage: 4,
      stageKey: "stage-4",
      chapter: "ch-12",
      chapterLabel: "第12章 · 主成分分析 (PCA)",
      sectionHref: "#curriculum",
      labTargets: ["lab-ls-pca"],
      title: "主成分分析 (PCA)：分散最大軸への直交射影と次元削減",
      desc: "回転する候補軸で射影分散が最大化する瞬間、2D→1D 直交圧縮と最小二乗法との違い、単位スケールを揃える標準化の鉄則。",
      formula: "Σ = (1/(n−1)) X_cᵀ X_c = V Λ Vᵀ",
      duration: "0:28",
      src: "./videos/20-pca-dimensionality-reduction.mp4",
      poster: "./videos/posters/20-pca-dimensionality-reduction.jpg"
    },
    {
      id: "21-ai-lora-pagerank-cg-quantum",
      num: "21",
      stage: 4,
      stageKey: "stage-4",
      chapter: "ch-12",
      chapterLabel: "第12章 · 現代AI・CG・量子応用",
      sectionHref: "#curriculum",
      labTargets: [],
      title: "現代AI・LoRA・PageRank・3D CG・量子力学の線形代数",
      desc: "Transformer Attention と 0.39% 低ランク LoRA、λ=1 の PageRank 収束、4×4 同次座標回転、ブロッホ球のユニタリ変換。",
      formula: "ΔW = BA (0.39%)  |  p = Gp  |  Ĥ|ψ⟩ = E|ψ⟩",
      duration: "0:28",
      src: "./videos/21-ai-lora-pagerank-cg-quantum.mp4",
      poster: "./videos/posters/21-ai-lora-pagerank-cg-quantum.jpg"
    },
    {
      id: "22-invertible-matrix-theorem",
      num: "22",
      stage: 5,
      stageKey: "stage-5",
      chapter: "reference",
      chapterLabel: "定理マップ · 同値定理",
      sectionHref: "#reference",
      labTargets: [],
      title: "正則行列の12の同値定理（正則 vs 特異の完全対照）",
      desc: "det≠0・フルランク・RREF=I・ker={0}・λᵢ≠0・σₙ>0 まで全12条件が、det=0 の瞬間に一斉に否定側へ反転する様子を図解。",
      formula: "det(A) ≠ 0 ⇔ rank(A) = n ⇔ ∀λᵢ ≠ 0 ⇔ σₙ > 0",
      duration: "0:28",
      src: "./videos/22-invertible-matrix-theorem.mp4",
      poster: "./videos/posters/22-invertible-matrix-theorem.jpg"
    },
    {
      id: "23-seven-decompositions-map",
      num: "23",
      stage: 5,
      stageKey: "stage-5",
      chapter: "reference",
      chapterLabel: "定理マップ · 7大行列分解",
      sectionHref: "#reference",
      labTargets: [],
      title: "7大行列分解の使い分けフローチャート (LU / QR / Cholesky / SVD)",
      desc: "LU・コレスキー・QR・固有値・スペクトル・SVD・ジョルダン標準形の適用条件と、実務で迷わない選択チャートを整理。",
      formula: "LU · LLᵀ · QR · PDP⁻¹ · QΛQᵀ · UΣVᵀ · PJP⁻¹",
      duration: "0:28",
      src: "./videos/23-seven-decompositions-map.mp4",
      poster: "./videos/posters/23-seven-decompositions-map.jpg"
    },
    {
      id: "24-six-pitfalls-exam-review",
      num: "24",
      stage: 5,
      stageKey: "stage-5",
      chapter: "quiz",
      chapterLabel: "総復習 · 6大トラップ",
      sectionHref: "#quiz-glossary",
      labTargets: [],
      title: "試験・実装で陥る線形代数6大トラップと決定的な反例",
      desc: "(A+B)² の展開、対角化不能なせん断、det(cA)=cⁿdet(A)、零ベクトル禁止、独立≠直交、A⁻¹ を使わない連立解法の総点検。",
      formula: "(A+B)² ≠ A²+2AB+B²  |  det(cA) = cⁿdet(A)",
      duration: "0:28",
      src: "./videos/24-six-pitfalls-exam-review.mp4",
      poster: "./videos/posters/24-six-pitfalls-exam-review.jpg"
    }
  ];

  global.LA_DATA = {
    STAGE_LABELS,
    CHAPTERS,
    INVERTIBLE_CONDITIONS,
    DECOMPOSITIONS,
    PITFALLS,
    QUIZ_QUESTIONS,
    GLOSSARY,
    VIDEOS
  };
})(window);
