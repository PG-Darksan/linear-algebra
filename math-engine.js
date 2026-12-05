/* ==========================================================================
   線形代数アトラス (Linear Algebra Atlas) — Mathematical Computation Engine
   Pure JS exact rational arithmetic, RREF stepper, 2x2/3x3 analyzers,
   Jacobi Eigendecomposition, SVD, Least Squares, and 2D PCA.
   ========================================================================== */

(function (global) {
  "use strict";

  const EPS = 1e-10;

  /* ------------------------------------------------------------------------
     1. Exact Rational Number (Fraction) for Step-by-Step RREF
     ------------------------------------------------------------------------ */
  function gcd(a, b) {
    a = Math.abs(a);
    b = Math.abs(b);
    while (b !== 0) {
      const t = a % b;
      a = b;
      b = t;
    }
    return a || 1;
  }

  class Frac {
    constructor(num, den = 1) {
      if (!Number.isFinite(num) || !Number.isFinite(den) || den === 0) {
        this.n = 0;
        this.d = 1;
        return;
      }
      if (den < 0) {
        num = -num;
        den = -den;
      }
      // Keep integers exact; fallback rounding if floating inputs creep in
      if (!Number.isInteger(num) || !Number.isInteger(den)) {
        const scale = 10000;
        num = Math.round(num * scale);
        den = Math.round(den * scale);
      }
      if (num === 0) {
        this.n = 0;
        this.d = 1;
      } else {
        const g = gcd(num, den);
        this.n = num / g;
        this.d = den / g;
      }
      // Prevent integer overflow on extreme matrices
      if (Math.abs(this.n) > 1e12 || Math.abs(this.d) > 1e12) {
        const approx = this.n / this.d;
        const scale = 10000;
        const rn = Math.round(approx * scale);
        const g = gcd(rn, scale);
        this.n = rn / g;
        this.d = scale / g;
      }
    }

    static from(val) {
      if (val instanceof Frac) return new Frac(val.n, val.d);
      if (typeof val === "number") {
        if (!Number.isFinite(val)) return new Frac(0, 1);
        if (Number.isInteger(val)) return new Frac(val, 1);
        const s = val.toFixed(6).replace(/0+$/, "");
        return Frac.parse(s);
      }
      return Frac.parse(String(val));
    }

    static parse(str) {
      const s = String(str || "0").trim().replace(/\s+/g, "");
      if (!s) return new Frac(0, 1);
      if (s.includes("/")) {
        const parts = s.split("/");
        const a = Number(parts[0]);
        const b = Number(parts[1]);
        if (Number.isFinite(a) && Number.isFinite(b) && b !== 0) {
          return new Frac(a, b);
        }
        return new Frac(0, 1);
      }
      if (s.includes(".")) {
        const sign = s.startsWith("-") ? -1 : 1;
        const clean = s.replace(/^[+-]/, "");
        const [intPart, decPart = ""] = clean.split(".");
        const decLen = Math.min(decPart.length, 6);
        const den = Math.pow(10, decLen);
        const num = sign * (parseInt(intPart || "0", 10) * den + parseInt(decPart.slice(0, decLen) || "0", 10));
        if (Number.isFinite(num)) return new Frac(num, den);
      }
      const n = Number(s);
      return Number.isFinite(n) ? new Frac(n, 1) : new Frac(0, 1);
    }

    isZero() { return this.n === 0; }
    isOne() { return this.n === 1 && this.d === 1; }
    neg() { return new Frac(-this.n, this.d); }
    inv() { return this.n === 0 ? new Frac(0, 1) : new Frac(this.d, this.n); }
    add(o) { return new Frac(this.n * o.d + o.n * this.d, this.d * o.d); }
    sub(o) { return new Frac(this.n * o.d - o.n * this.d, this.d * o.d); }
    mul(o) { return new Frac(this.n * o.n, this.d * o.d); }
    div(o) { return new Frac(this.n * o.d, this.d * o.n); }
    toNumber() { return this.n / this.d; }
    toString() { return this.d === 1 ? String(this.n) : `${this.n}/${this.d}`; }
  }

  /* ------------------------------------------------------------------------
     2. Step-by-Step Gauss-Jordan Elimination (RREF)
     ------------------------------------------------------------------------ */
  function cloneFracMatrix(M) {
    return M.map((row) => row.map((v) => new Frac(v.n, v.d)));
  }

  function formatRowOpScalar(f) {
    if (f.d === 1) return String(f.n);
    return `(${f.n}/${f.d})`;
  }

  function computeRREFSteps(rawMatrix, isAugmented = true) {
    const m = rawMatrix.length;
    const totalCols = rawMatrix[0].length;
    const varCols = isAugmented ? totalCols - 1 : totalCols;

    const M = rawMatrix.map((row) => row.map((v) => Frac.from(v)));
    const steps = [
      {
        matrix: cloneFracMatrix(M),
        op: "初期行列（入力）",
        detail: isAugmented
          ? "拡大係数行列 [A | b] から掃き出し法を開始します。"
          : "与えられた行列から行基本変形を開始します。",
        activeRows: [],
        pivots: []
      }
    ];

    const pivots = [];
    let pivotRow = 0;

    for (let col = 0; col < varCols && pivotRow < m; col++) {
      // Find first non-zero row at or below pivotRow
      let found = -1;
      for (let r = pivotRow; r < m; r++) {
        if (!M[r][col].isZero()) {
          found = r;
          break;
        }
      }
      if (found === -1) continue;

      if (found !== pivotRow) {
        const tmp = M[pivotRow];
        M[pivotRow] = M[found];
        M[found] = tmp;
        steps.push({
          matrix: cloneFracMatrix(M),
          op: `R${pivotRow + 1} ↔ R${found + 1}`,
          detail: `第 ${col + 1} 列のピボットを先頭に持ってくるため、第 ${pivotRow + 1} 行と第 ${found + 1} 行を入れ替えます。`,
          activeRows: [pivotRow, found],
          pivots: pivots.slice()
        });
      }

      const pivVal = M[pivotRow][col];
      if (!pivVal.isOne()) {
        const scale = pivVal.inv();
        for (let c = 0; c < totalCols; c++) {
          M[pivotRow][c] = M[pivotRow][c].mul(scale);
        }
        steps.push({
          matrix: cloneFracMatrix(M),
          op: `R${pivotRow + 1} ← ${formatRowOpScalar(scale)} · R${pivotRow + 1}`,
          detail: `ピボット成分 (${pivVal.toString()}) を 1 に正規化します。`,
          activeRows: [pivotRow],
          pivots: pivots.concat([[pivotRow, col]])
        });
      }

      pivots.push([pivotRow, col]);

      // Eliminate all other rows in this column (Gauss-Jordan)
      for (let r = 0; r < m; r++) {
        if (r === pivotRow) continue;
        const factor = M[r][col];
        if (factor.isZero()) continue;
        const negFactor = factor.neg();
        for (let c = 0; c < totalCols; c++) {
          M[r][c] = M[r][c].add(negFactor.mul(M[pivotRow][c]));
        }
        const signStr = negFactor.n > 0 ? `+ ${formatRowOpScalar(negFactor)}` : `- ${formatRowOpScalar(negFactor.neg())}`;
        steps.push({
          matrix: cloneFracMatrix(M),
          op: `R${r + 1} ← R${r + 1} ${signStr} · R${pivotRow + 1}`,
          detail: `第 ${pivotRow + 1} 行を使って第 ${r + 1} 行の第 ${col + 1} 列成分を 0 に消去します。`,
          activeRows: [r],
          pivots: pivots.slice()
        });
      }

      pivotRow++;
    }

    // Final analysis
    const pivotColSet = new Set(pivots.map((p) => p[1]));
    const pivotCols = pivots.map((p) => p[1]);
    const freeCols = [];
    for (let c = 0; c < varCols; c++) {
      if (!pivotColSet.has(c)) freeCols.push(c);
    }

    const rankA = pivots.length;
    let inconsistent = false;
    if (isAugmented) {
      for (let r = 0; r < m; r++) {
        let allVarZero = true;
        for (let c = 0; c < varCols; c++) {
          if (!M[r][c].isZero()) {
            allVarZero = false;
            break;
          }
        }
        if (allVarZero && !M[r][varCols].isZero()) {
          inconsistent = true;
          break;
        }
      }
    }
    const rankAug = isAugmented ? (inconsistent ? rankA + 1 : rankA) : rankA;
    const nullity = varCols - rankA;

    // Build solution summary for augmented system
    let solutionType = "rref";
    let solutionLines = [];
    if (isAugmented) {
      if (inconsistent) {
        solutionType = "none";
        solutionLines = [
          "0 = 非零 となる矛盾行が現れたため、連立一次方程式は解を持ちません（不能）。",
          `rank(A) = ${rankA} < rank([A | b]) = ${rankAug}（Rouché–Capelli の定理）`
        ];
      } else if (freeCols.length === 0) {
        solutionType = "unique";
        const vals = [];
        for (let i = 0; i < pivots.length; i++) {
          const [r, c] = pivots[i];
          vals.push(`x_${c + 1} = ${M[r][varCols].toString()}`);
        }
        solutionLines = [
          "ただ1つの一意解が存在します（フル列ランク）。",
          vals.join(" ,   ")
        ];
      } else {
        solutionType = "infinite";
        const paramNames = ["s", "t", "u", "v"];
        const freeMap = new Map();
        freeCols.forEach((fc, idx) => freeMap.set(fc, paramNames[idx] || `t_${idx + 1}`));
        const eqs = [];
        const pivotRowByCol = new Map(pivots.map(([r, c]) => [c, r]));
        for (let c = 0; c < varCols; c++) {
          if (freeMap.has(c)) {
            eqs.push(`x_${c + 1} = ${freeMap.get(c)}  (自由変数)`);
          } else {
            const r = pivotRowByCol.get(c);
            const rhs = M[r][varCols];
            const terms = [];
            if (!rhs.isZero()) terms.push(rhs.toString());
            for (const fc of freeCols) {
              const coeff = M[r][fc].neg();
              if (coeff.isZero()) continue;
              const pName = freeMap.get(fc);
              if (terms.length === 0) {
                if (coeff.isOne()) terms.push(pName);
                else if (coeff.neg().isOne()) terms.push(`-${pName}`);
                else terms.push(`${coeff.toString()}${pName}`);
              } else {
                const absC = coeff.n < 0 ? coeff.neg() : coeff;
                const sign = coeff.n < 0 ? " - " : " + ";
                terms.push(`${sign}${absC.isOne() ? "" : absC.toString()}${pName}`);
              }
            }
            eqs.push(`x_${c + 1} = ${terms.length ? terms.join("") : "0"}`);
          }
        }
        solutionLines = [
          `自由変数が ${freeCols.length} 個あるため、解は無限個存在します（解空間の次元 = ${freeCols.length}）。`,
          ...eqs
        ];
      }
    }

    return {
      steps,
      rref: M,
      pivots,
      pivotCols,
      freeCols,
      rankA,
      rankAug,
      nullity,
      inconsistent,
      solutionType,
      solutionLines
    };
  }

  /* ------------------------------------------------------------------------
     3. 2x2 Matrix Deep Analysis (Det, Trace, Inverse, Eigen, Exact 2x2 SVD)
     ------------------------------------------------------------------------ */
  function normalize2(x, y) {
    const n = Math.hypot(x, y);
    if (n < EPS) return [1, 0];
    return [x / n, y / n];
  }

  function analyze2x2(a, b, c, d) {
    const det = a * d - b * c;
    const trace = a + d;
    const normF = Math.hypot(a, b, c, d);

    let rank = 2;
    if (Math.abs(det) < 1e-9) {
      rank = normF < 1e-9 ? 0 : 1;
    }

    const inverse = Math.abs(det) >= 1e-9
      ? [[d / det, -b / det], [-c / det, a / det]]
      : null;

    // Eigenvalues of [[a, b], [c, d]]
    const disc = trace * trace - 4 * det;
    let eigenType = "real_distinct";
    let eigenvalues = [];
    let eigenvectors = [];

    if (disc > 1e-9) {
      const sq = Math.sqrt(disc);
      const l1 = (trace + sq) / 2;
      const l2 = (trace - sq) / 2;
      eigenvalues = [
        { re: l1, im: 0 },
        { re: l2, im: 0 }
      ];
      eigenvectors = [findEigenvector2x2(a, b, c, d, l1), findEigenvector2x2(a, b, c, d, l2)];
    } else if (disc < -1e-9) {
      eigenType = "complex";
      const re = trace / 2;
      const im = Math.sqrt(-disc) / 2;
      eigenvalues = [
        { re, im },
        { re, im: -im }
      ];
      eigenvectors = [];
    } else {
      const l = trace / 2;
      eigenvalues = [
        { re: l, im: 0 },
        { re: l, im: 0 }
      ];
      const offZero = Math.abs(b) < 1e-9 && Math.abs(c) < 1e-9 && Math.abs(a - d) < 1e-9;
      if (offZero) {
        eigenType = "scalar";
        eigenvectors = [[1, 0], [0, 1]];
      } else {
        eigenType = "defective";
        eigenvectors = [findEigenvector2x2(a, b, c, d, l)];
      }
    }

    // Exact 2x2 SVD via analytic symmetric eigendecomposition of A^T A
    const svd = computeSVD2x2(a, b, c, d);

    return {
      matrix: [[a, b], [c, d]],
      det,
      trace,
      normF,
      rank,
      inverse,
      eigenType,
      eigenvalues,
      eigenvectors,
      svd
    };
  }

  function findEigenvector2x2(a, b, c, d, lambda) {
    // Solve (A - lambda I)v = 0
    const r1x = a - lambda;
    const r1y = b;
    const r2x = c;
    const r2y = d - lambda;
    const n1 = Math.hypot(r1x, r1y);
    const n2 = Math.hypot(r2x, r2y);
    if (n1 >= n2 && n1 > EPS) {
      return normalize2(-r1y, r1x);
    }
    if (n2 > EPS) {
      return normalize2(-r2y, r2x);
    }
    return [1, 0];
  }

  function computeSVD2x2(a, b, c, d) {
    // G = A^T A = [[g11, g12], [g12, g22]]
    const g11 = a * a + c * c;
    const g22 = b * b + d * d;
    const g12 = a * b + c * d;

    // Rotation angle theta for symmetric 2x2 G
    let theta = 0;
    if (Math.abs(g12) > 1e-12 || Math.abs(g11 - g22) > 1e-12) {
      theta = 0.5 * Math.atan2(2 * g12, g11 - g22);
    }
    const ct = Math.cos(theta);
    const st = Math.sin(theta);

    // Candidate eigenvectors of G
    let v1 = [ct, st];
    let v2 = [-st, ct];

    let av1 = [a * v1[0] + b * v1[1], c * v1[0] + d * v1[1]];
    let av2 = [a * v2[0] + b * v2[1], c * v2[0] + d * v2[1]];
    let s1 = Math.hypot(av1[0], av1[1]);
    let s2 = Math.hypot(av2[0], av2[1]);

    if (s2 > s1) {
      [s1, s2] = [s2, s1];
      [v1, v2] = [v2, v1];
      [av1, av2] = [av2, av1];
    }

    let u1, u2;
    if (s1 > 1e-9) {
      u1 = [av1[0] / s1, av1[1] / s1];
    } else {
      u1 = [1, 0];
    }
    if (s2 > 1e-9) {
      u2 = [av2[0] / s2, av2[1] / s2];
    } else {
      u2 = [-u1[1], u1[0]];
    }

    return {
      s: [s1, s2],
      v: [v1, v2],
      u: [u1, u2]
    };
  }

  /* ------------------------------------------------------------------------
     4. General Symmetric Jacobi Eigenvalue Algorithm
     ------------------------------------------------------------------------ */
  function jacobiEigen(symmetricMatrix, maxSweeps = 40) {
    const n = symmetricMatrix.length;
    const A = symmetricMatrix.map((row) => row.slice());
    const V = Array.from({ length: n }, (_, i) =>
      Array.from({ length: n }, (_, j) => (i === j ? 1 : 0))
    );

    for (let sweep = 0; sweep < maxSweeps; sweep++) {
      let maxOff = 0;
      for (let p = 0; p < n; p++) {
        for (let q = p + 1; q < n; q++) {
          const apq = Math.abs(A[p][q]);
          if (apq > maxOff) maxOff = apq;
        }
      }
      if (maxOff < 1e-11) break;

      for (let p = 0; p < n; p++) {
        for (let q = p + 1; q < n; q++) {
          const apq = A[p][q];
          if (Math.abs(apq) < 1e-13) continue;

          const app = A[p][p];
          const aqq = A[q][q];
          const tau = (aqq - app) / (2 * apq);
          const t = tau >= 0
            ? 1 / (tau + Math.hypot(1, tau))
            : -1 / (-tau + Math.hypot(1, tau));
          const c = 1 / Math.hypot(1, t);
          const s = t * c;

          A[p][p] = app - t * apq;
          A[q][q] = aqq + t * apq;
          A[p][q] = 0;
          A[q][p] = 0;

          for (let k = 0; k < n; k++) {
            if (k === p || k === q) continue;
            const akp = A[k][p];
            const akq = A[k][q];
            const newKp = c * akp - s * akq;
            const newKq = s * akp + c * akq;
            A[k][p] = newKp;
            A[p][k] = newKp;
            A[k][q] = newKq;
            A[q][k] = newKq;
          }

          for (let k = 0; k < n; k++) {
            const vkp = V[k][p];
            const vkq = V[k][q];
            V[k][p] = c * vkp - s * vkq;
            V[k][q] = s * vkp + c * vkq;
          }
        }
      }
    }

    // Extract and sort descending by eigenvalue
    const pairs = [];
    for (let i = 0; i < n; i++) {
      const vec = new Array(n);
      for (let r = 0; r < n; r++) vec[r] = V[r][i];
      pairs.push({ val: A[i][i], vec });
    }
    pairs.sort((a, b) => b.val - a.val);

    return {
      values: pairs.map((p) => p.val),
      vectors: pairs.map((p) => p.vec)
    };
  }

  /* ------------------------------------------------------------------------
     5. 3x3 Matrix Comprehensive Analyzer (Det, Inv, Rank, QR, Cubic/Jacobi Eigen)
     ------------------------------------------------------------------------ */
  function solveCubicRealCoeff(a, b, c, d) {
    // Solves a*x^3 + b*x^2 + c*x + d = 0 (a != 0)
    const p = (3 * a * c - b * b) / (3 * a * a);
    const q = (2 * b * b * b - 9 * a * b * c + 27 * a * a * d) / (27 * a * a * a);
    const shift = -b / (3 * a);
    const disc = (q * q) / 4 + (p * p * p) / 27;

    if (disc > 1e-11) {
      const sqrtD = Math.sqrt(disc);
      const u = Math.cbrt(-q / 2 + sqrtD);
      const v = Math.cbrt(-q / 2 - sqrtD);
      const r1 = u + v + shift;
      const re = -(u + v) / 2 + shift;
      const im = (Math.sqrt(3) / 2) * Math.abs(u - v);
      return [
        { re: r1, im: 0 },
        { re, im },
        { re, im: -im }
      ];
    }
    if (Math.abs(disc) <= 1e-11) {
      if (Math.abs(q) < 1e-12) {
        return [
          { re: shift, im: 0 },
          { re: shift, im: 0 },
          { re: shift, im: 0 }
        ];
      }
      const u = Math.cbrt(-q / 2);
      const r1 = 2 * u + shift;
      const r2 = -u + shift;
      const roots = [r1, r2, r2].sort((x, y) => y - x);
      return roots.map((re) => ({ re, im: 0 }));
    }
    // 3 distinct real roots (Casus irreducibilis — trigonometric formula)
    const r = Math.sqrt(-p / 3);
    const cosArg = Math.max(-1, Math.min(1, (-q / 2) / (r * r * r)));
    const phi = Math.acos(cosArg);
    const roots = [
      2 * r * Math.cos(phi / 3) + shift,
      2 * r * Math.cos((phi + 2 * Math.PI) / 3) + shift,
      2 * r * Math.cos((phi + 4 * Math.PI) / 3) + shift
    ].sort((x, y) => y - x);
    return roots.map((re) => ({ re, im: 0 }));
  }

  function matMul(A, B) {
    const m = A.length;
    const kLen = B.length;
    const n = B[0].length;
    const C = Array.from({ length: m }, () => new Array(n).fill(0));
    for (let i = 0; i < m; i++) {
      for (let k = 0; k < kLen; k++) {
        const aik = A[i][k];
        if (aik === 0) continue;
        for (let j = 0; j < n; j++) {
          C[i][j] += aik * B[k][j];
        }
      }
    }
    return C;
  }

  function transpose(A) {
    const m = A.length;
    const n = A[0].length;
    const T = Array.from({ length: n }, () => new Array(m).fill(0));
    for (let i = 0; i < m; i++) {
      for (let j = 0; j < n; j++) T[j][i] = A[i][j];
    }
    return T;
  }

  function frobeniusNorm(A) {
    let s = 0;
    for (let i = 0; i < A.length; i++) {
      for (let j = 0; j < A[0].length; j++) s += A[i][j] * A[i][j];
    }
    return Math.sqrt(s);
  }

  function computeRankFloat(M) {
    const m = M.length;
    const n = M[0].length;
    const A = M.map((r) => r.slice());
    let rank = 0;
    for (let col = 0; col < n && rank < m; col++) {
      let maxRow = rank;
      let maxVal = Math.abs(A[rank][col]);
      for (let r = rank + 1; r < m; r++) {
        const v = Math.abs(A[r][col]);
        if (v > maxVal) {
          maxVal = v;
          maxRow = r;
        }
      }
      if (maxVal < 1e-9) continue;
      if (maxRow !== rank) {
        const tmp = A[rank];
        A[rank] = A[maxRow];
        A[maxRow] = tmp;
      }
      const piv = A[rank][col];
      for (let r = rank + 1; r < m; r++) {
        const f = A[r][col] / piv;
        for (let c = col; c < n; c++) A[r][c] -= f * A[rank][c];
      }
      rank++;
    }
    return rank;
  }

  function computeQR(A) {
    const m = A.length;
    const n = A[0].length;
    const Qcols = [];
    const R = Array.from({ length: n }, () => new Array(n).fill(0));

    for (let j = 0; j < n; j++) {
      const v = new Array(m);
      for (let i = 0; i < m; i++) v[i] = A[i][j];

      // Modified Gram-Schmidt (2 passes for numerical stability)
      for (let pass = 0; pass < 2; pass++) {
        for (let i = 0; i < j; i++) {
          let dot = 0;
          for (let r = 0; r < m; r++) dot += Qcols[i][r] * v[r];
          R[i][j] += dot;
          for (let r = 0; r < m; r++) v[r] -= dot * Qcols[i][r];
        }
      }

      let norm = 0;
      for (let r = 0; r < m; r++) norm += v[r] * v[r];
      norm = Math.sqrt(norm);
      R[j][j] = norm;

      if (norm > 1e-9) {
        Qcols.push(v.map((x) => x / norm));
      } else {
        // Complete with an orthogonal basis vector so Q stays orthonormal
        let candidate = null;
        for (let e = 0; e < m; e++) {
          const u = new Array(m).fill(0);
          u[e] = 1;
          for (let i = 0; i < Qcols.length; i++) {
            let dot = 0;
            for (let r = 0; r < m; r++) dot += Qcols[i][r] * u[r];
            for (let r = 0; r < m; r++) u[r] -= dot * Qcols[i][r];
          }
          let un = 0;
          for (let r = 0; r < m; r++) un += u[r] * u[r];
          un = Math.sqrt(un);
          if (un > 1e-6) {
            candidate = u.map((x) => x / un);
            break;
          }
        }
        Qcols.push(candidate || new Array(m).fill(0));
      }
    }

    const Q = Array.from({ length: m }, (_, r) =>
      Array.from({ length: n }, (_, c) => Qcols[c][r])
    );

    // Check orthogonality error ||Q^T Q - I||_F
    const QtQ = matMul(transpose(Q), Q);
    let orthoErr = 0;
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        const diff = QtQ[i][j] - (i === j ? 1 : 0);
        orthoErr += diff * diff;
      }
    }

    return { Q, R, orthoError: Math.sqrt(orthoErr) };
  }

  function analyze3x3(M) {
    const a = M[0][0], b = M[0][1], c = M[0][2];
    const d = M[1][0], e = M[1][1], f = M[1][2];
    const g = M[2][0], h = M[2][1], i = M[2][2];

    const det =
      a * (e * i - f * h) -
      b * (d * i - f * g) +
      c * (d * h - e * g);
    const trace = a + e + i;
    const normF = frobeniusNorm(M);
    const rank = computeRankFloat(M);

    const isSymmetric =
      Math.abs(b - d) < 1e-9 &&
      Math.abs(c - g) < 1e-9 &&
      Math.abs(f - h) < 1e-9;

    // Cofactor inverse for 3x3
    let inverse = null;
    if (Math.abs(det) >= 1e-9) {
      inverse = [
        [(e * i - f * h) / det, (c * h - b * i) / det, (b * f - c * e) / det],
        [(f * g - d * i) / det, (a * i - c * g) / det, (c * d - a * f) / det],
        [(d * h - e * g) / det, (b * g - a * h) / det, (a * e - b * d) / det]
      ];
    }

    // Characteristic polynomial: lambda^3 - c2*lambda^2 + c1*lambda - c0 = 0
    // c2 = tr(M), c1 = sum of 2x2 principal minors, c0 = det(M)
    const c2 = trace;
    const c1 = (a * e - b * d) + (a * i - c * g) + (e * i - f * h);
    const c0 = det;

    let eigenvalues;
    let eigenvectors = null;
    let definiteness = "非対称行列（対称行列のみ対象）";

    if (isSymmetric) {
      const jac = jacobiEigen(M);
      eigenvalues = jac.values.map((re) => ({ re, im: 0 }));
      eigenvectors = jac.vectors;
      const minE = Math.min(...jac.values);
      const maxE = Math.max(...jac.values);
      if (minE > 1e-8) definiteness = "正定値（Positive Definite: 全固有値 > 0）";
      else if (minE >= -1e-8 && maxE > 1e-8) definiteness = "半正定値（Positive Semi-Definite: 全固有値 ≥ 0）";
      else if (maxE < -1e-8) definiteness = "負定値（Negative Definite: 全固有値 < 0）";
      else if (maxE <= 1e-8 && minE < -1e-8) definiteness = "半負定値（Negative Semi-Definite: 全固有値 ≤ 0）";
      else if (Math.abs(minE) <= 1e-8 && Math.abs(maxE) <= 1e-8) definiteness = "零行列（全固有値 = 0）";
      else definiteness = "不定値（Indefinite: 正負の固有値が混在）";
    } else {
      eigenvalues = solveCubicRealCoeff(1, -c2, c1, -c0);
    }

    const qr = computeQR(M);

    return {
      matrix: M,
      det,
      trace,
      normF,
      rank,
      nullity: 3 - rank,
      isSymmetric,
      definiteness,
      inverse,
      charPoly: { c2, c1, c0 },
      eigenvalues,
      eigenvectors,
      qr
    };
  }

  /* ------------------------------------------------------------------------
     6. General m x n SVD via Jacobi Eigendecomposition of A^T A
     ------------------------------------------------------------------------ */
  function computeSVD(A) {
    const m = A.length;
    const n = A[0].length;
    // Form G = A^T A (n x n symmetric positive semi-definite)
    const At = transpose(A);
    const G = matMul(At, A);
    const jac = jacobiEigen(G, 35);

    const kMax = Math.min(m, n);
    const s = new Array(kMax);
    const V = new Array(kMax); // list of right singular vectors (length n)
    const U = new Array(kMax); // list of left singular vectors (length m)

    for (let k = 0; k < kMax; k++) {
      const val = Math.max(0, jac.values[k]);
      const sigma = Math.sqrt(val);
      s[k] = sigma;
      const vk = jac.vectors[k];
      V[k] = vk;

      const uk = new Array(m).fill(0);
      if (sigma > 1e-8) {
        for (let i = 0; i < m; i++) {
          let sum = 0;
          for (let j = 0; j < n; j++) sum += A[i][j] * vk[j];
          uk[i] = sum / sigma;
        }
        // Normalize uk for extra precision
        let un = 0;
        for (let i = 0; i < m; i++) un += uk[i] * uk[i];
        un = Math.sqrt(un);
        if (un > 1e-9) {
          for (let i = 0; i < m; i++) uk[i] /= un;
        }
      }
      U[k] = uk;
    }

    const totalEnergy = s.reduce((acc, v) => acc + v * v, 0);
    return { m, n, s, U, V, totalEnergy };
  }

  function reconstructSVD(svd, rankK) {
    const { m, n, s, U, V, totalEnergy } = svd;
    const k = Math.max(1, Math.min(rankK, s.length));
    const out = Array.from({ length: m }, () => new Array(n).fill(0));
    let keptEnergy = 0;

    for (let idx = 0; idx < k; idx++) {
      const sigma = s[idx];
      if (sigma < 1e-12) continue;
      keptEnergy += sigma * sigma;
      const u = U[idx];
      const v = V[idx];
      for (let i = 0; i < m; i++) {
        const su = sigma * u[i];
        for (let j = 0; j < n; j++) {
          out[i][j] += su * v[j];
        }
      }
    }

    const energyRatio = totalEnergy > 1e-12 ? keptEnergy / totalEnergy : 1;
    const storedParams = k * (m + n + 1);
    const originalParams = m * n;
    return {
      matrix: out,
      rankK: k,
      energyRatio,
      storedParams,
      originalParams,
      compressionRatio: storedParams / originalParams
    };
  }

  /* ------------------------------------------------------------------------
     7. Least Squares Regression (Degree 1 & 2) & 2D PCA
     ------------------------------------------------------------------------ */
  function solveLinearSystemSmall(A, b) {
    // Gaussian elimination with partial pivoting for small dense systems
    const n = A.length;
    const M = A.map((row, i) => row.concat([b[i]]));
    for (let col = 0; col < n; col++) {
      let maxRow = col;
      for (let r = col + 1; r < n; r++) {
        if (Math.abs(M[r][col]) > Math.abs(M[maxRow][col])) maxRow = r;
      }
      if (Math.abs(M[maxRow][col]) < 1e-12) return null;
      if (maxRow !== col) {
        const tmp = M[col];
        M[col] = M[maxRow];
        M[maxRow] = tmp;
      }
      const piv = M[col][col];
      for (let c = col; c <= n; c++) M[col][c] /= piv;
      for (let r = 0; r < n; r++) {
        if (r === col) continue;
        const f = M[r][col];
        for (let c = col; c <= n; c++) M[r][c] -= f * M[col][c];
      }
    }
    return M.map((row) => row[n]);
  }

  function fitLeastSquares(points, degree = 1) {
    if (!points || points.length < degree + 1) return null;
    const p = degree + 1;
    const XtX = Array.from({ length: p }, () => new Array(p).fill(0));
    const Xty = new Array(p).fill(0);

    for (const pt of points) {
      const row = new Array(p);
      let pow = 1;
      for (let j = 0; j < p; j++) {
        row[j] = pow;
        pow *= pt.x;
      }
      for (let i = 0; i < p; i++) {
        Xty[i] += row[i] * pt.y;
        for (let j = 0; j < p; j++) XtX[i][j] += row[i] * row[j];
      }
    }

    const beta = solveLinearSystemSmall(XtX, Xty);
    if (!beta) return null;

    const meanY = points.reduce((acc, pt) => acc + pt.y, 0) / points.length;
    let sse = 0;
    let sst = 0;
    const preds = points.map((pt) => {
      let yHat = 0;
      let pow = 1;
      for (let j = 0; j < p; j++) {
        yHat += beta[j] * pow;
        pow *= pt.x;
      }
      const resid = pt.y - yHat;
      sse += resid * resid;
      sst += (pt.y - meanY) * (pt.y - meanY);
      return { x: pt.x, y: pt.y, yHat, resid };
    });

    const r2 = sst > 1e-12 ? Math.max(0, 1 - sse / sst) : 1;
    return { degree, beta, sse, sst, r2, preds, XtX, Xty };
  }

  function computePCA2D(points) {
    if (!points || points.length < 2) return null;
    const n = points.length;
    let mx = 0, my = 0;
    for (const pt of points) {
      mx += pt.x;
      my += pt.y;
    }
    mx /= n;
    my /= n;

    let cxx = 0, cxy = 0, cyy = 0;
    for (const pt of points) {
      const dx = pt.x - mx;
      const dy = pt.y - my;
      cxx += dx * dx;
      cxy += dx * dy;
      cyy += dy * dy;
    }
    const denom = n > 1 ? n - 1 : 1;
    cxx /= denom;
    cxy /= denom;
    cyy /= denom;

    const tr = cxx + cyy;
    const det = cxx * cyy - cxy * cxy;
    const disc = Math.max(0, tr * tr - 4 * det);
    const l1 = Math.max(0, (tr + Math.sqrt(disc)) / 2);
    const l2 = Math.max(0, (tr - Math.sqrt(disc)) / 2);

    const theta = Math.abs(cxy) < 1e-12 && Math.abs(cxx - cyy) < 1e-12
      ? 0
      : 0.5 * Math.atan2(2 * cxy, cxx - cyy);
    let v1 = [Math.cos(theta), Math.sin(theta)];
    let v2 = [-Math.sin(theta), Math.cos(theta)];

    // Verify v1 corresponds to larger variance l1
    const var1 = v1[0] * (cxx * v1[0] + cxy * v1[1]) + v1[1] * (cxy * v1[0] + cyy * v1[1]);
    const var2 = v2[0] * (cxx * v2[0] + cxy * v2[1]) + v2[1] * (cxy * v2[0] + cyy * v2[1]);
    if (var2 > var1) {
      [v1, v2] = [v2, v1];
    }

    const totalVar = l1 + l2;
    const ratio1 = totalVar > 1e-12 ? l1 / totalVar : 1;
    const ratio2 = totalVar > 1e-12 ? l2 / totalVar : 0;

    // Projected coordinates onto PC1
    const projected = points.map((pt) => {
      const dx = pt.x - mx;
      const dy = pt.y - my;
      const t = dx * v1[0] + dy * v1[1];
      return {
        x: mx + t * v1[0],
        y: my + t * v1[1]
      };
    });

    return {
      mean: [mx, my],
      cov: [[cxx, cxy], [cxy, cyy]],
      eigenvalues: [l1, l2],
      eigenvectors: [v1, v2],
      ratios: [ratio1, ratio2],
      projected
    };
  }

  /* ------------------------------------------------------------------------
     Formatting helpers
     ------------------------------------------------------------------------ */
  function fmtNum(x, digits = 3) {
    if (!Number.isFinite(x)) return "—";
    if (Math.abs(x) < 1e-9) return "0";
    const s = x.toFixed(digits).replace(/\.?0+$/, "");
    return s === "-0" ? "0" : s;
  }

  function fmtComplex(c, digits = 3) {
    const re = Math.abs(c.re) < 1e-8 ? 0 : c.re;
    const im = Math.abs(c.im) < 1e-8 ? 0 : c.im;
    if (im === 0) return fmtNum(re, digits);
    const sign = im >= 0 ? "+" : "-";
    const absIm = fmtNum(Math.abs(im), digits);
    if (re === 0) return `${im < 0 ? "-" : ""}${absIm}i`;
    return `${fmtNum(re, digits)} ${sign} ${absIm}i`;
  }

  function formatMatrixText(M, digits = 3) {
    const strs = M.map((row) => row.map((v) => fmtNum(v, digits)));
    const colWidths = M[0].map((_, c) =>
      Math.max(...strs.map((row) => row[c].length))
    );
    return strs
      .map((row) => "[ " + row.map((s, c) => s.padStart(colWidths[c], " ")).join("  ") + " ]")
      .join("\n");
  }

  const API = {
    Frac,
    computeRREFSteps,
    analyze2x2,
    computeSVD2x2,
    jacobiEigen,
    analyze3x3,
    computeQR,
    computeSVD,
    reconstructSVD,
    fitLeastSquares,
    computePCA2D,
    matMul,
    transpose,
    frobeniusNorm,
    fmtNum,
    fmtComplex,
    formatMatrixText
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = API;
  } else {
    global.LA_ENGINE = API;
  }
})(typeof window !== "undefined" ? window : globalThis);
