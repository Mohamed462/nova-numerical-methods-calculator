/* NOVA Numerical Lab — client-side numerical methods engine */

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];

const METHODS = [
  { id: "bisection", family: "roots", code: "BR", category: "ROOT FINDING · 01", title: "طريقة التنصيف", subtitle: "Bisection Method", description: "تحديد الجذر داخل فترة محاطة بتغير في الإشارة.", formula: "c = (a + b) / 2", note: "تأكد من وجود الجذر بين a و b، أي f(a) × f(b) < 0", type: "root" },
  { id: "false-position", family: "roots", code: "FP", category: "ROOT FINDING · 02", title: "طريقة الوضع الكاذب", subtitle: "False Position", description: "تقريب الجذر بخط مستقيم يصل بين طرفي الفترة.", formula: "c = (a·f(b) − b·f(a)) / (f(b) − f(a))", note: "تحتاج الطريقة إلى فترة تحيط بالجذر مع اختلاف الإشارة.", type: "root" },
  { id: "fixed-point", family: "roots", code: "FP", category: "ROOT FINDING · 03", title: "نقطة التثبيت", subtitle: "Fixed-Point Iteration", description: "تحويل المعادلة إلى الصورة x = g(x) ومراقبة التكرار.", formula: "xₙ₊₁ = g(xₙ)", note: "للتقارب محليًا يُفضّل أن يكون |g′(x)| < 1 بالقرب من الجذر.", type: "fixed" },
  { id: "newton", family: "roots", code: "NR", category: "ROOT FINDING · 04", title: "نيوتن–رافسون", subtitle: "Newton–Raphson", description: "طريقة سريعة تعتمد على ميل المماس عند كل تقدير.", formula: "xₙ₊₁ = xₙ − f(xₙ) / f′(xₙ)", note: "تأكد أن المشتقة ليست قريبة من الصفر عند نقاط التكرار.", type: "newton" },
  { id: "secant", family: "roots", code: "SC", category: "ROOT FINDING · 05", title: "القاطع", subtitle: "Secant Method", description: "تقريب المشتقة باستخدام نقطتين سابقتين دون اشتقاق صريح.", formula: "xₙ₊₁ = xₙ − f(xₙ)·(xₙ−xₙ₋₁)/(f(xₙ)−f(xₙ₋₁))", note: "اختر تقديرين ابتدائيين قريبين من الجذر المطلوب.", type: "secant" },
  { id: "gaussian", family: "linear", code: "GE", category: "LINEAR SYSTEMS · 01", title: "حذف جاوس", subtitle: "Gaussian Elimination", description: "تحويل النظام إلى صورة مثلثية ثم الحل بالتعويض العكسي.", formula: "A x = b  →  U x = y", note: "تستخدم الطريقة تبديلًا جزئيًا للمحاور لتحسين الثبات العددي.", type: "linear" },
  { id: "jacobi", family: "linear", code: "JB", category: "LINEAR SYSTEMS · 02", title: "جاكوبي", subtitle: "Jacobi Iteration", description: "حل تكراري للأنظمة الخطية مع عرض خطأ كل تكرار.", formula: "xᵢ⁽ᵏ⁺¹⁾ = (bᵢ − Σaᵢⱼxⱼ⁽ᵏ⁾) / aᵢᵢ", note: "التقارب مضمون غالبًا عند تحقق السيادة القطرية الصارمة.", type: "iterative-linear" },
  { id: "seidel", family: "linear", code: "GS", category: "LINEAR SYSTEMS · 03", title: "جاوس–سايدل", subtitle: "Gauss–Seidel", description: "يستفيد من القيم المحدثة فورًا لتسريع التقارب.", formula: "xᵢ⁽ᵏ⁺¹⁾ = (bᵢ − Σaᵢⱼxⱼ) / aᵢᵢ", note: "تحقق من السيادة القطرية وتجنب العناصر القطرية الصفرية.", type: "iterative-linear" },
  { id: "lagrange", family: "interpolation", code: "LI", category: "INTERPOLATION · 01", title: "استيفاء لاجرانج", subtitle: "Lagrange Interpolation", description: "إنشاء كثير حدود يمر بجميع النقاط المعطاة.", formula: "P(x) = Σ yᵢ Lᵢ(x)", note: "تأكد من عدم تكرار قيم x في جدول البيانات.", type: "interpolation" },
  { id: "newton-interpolation", family: "interpolation", code: "NI", category: "INTERPOLATION · 02", title: "استيفاء نيوتن", subtitle: "Newton Divided Difference", description: "استيفاء مرن باستخدام فروق مقسومة يمكن توسعتها بسهولة.", formula: "P(x) = f[x₀] + Σ f[x₀…xᵢ] Π(x−xⱼ)", note: "ترتيب النقاط لا يغيّر النتيجة النهائية، لكنه يؤثر في الجدول.", type: "interpolation" },
  { id: "trapezoidal", family: "integration", code: "TR", category: "NUMERICAL INTEGRATION · 01", title: "قاعدة شبه المنحرف", subtitle: "Trapezoidal Rule", description: "تقدير المساحة بتقسيم الفترة إلى شرائح شبه منحرفة.", formula: "I ≈ h [½f(a) + Σf(xᵢ) + ½f(b)]", note: "كلما زاد عدد الشرائح تحسنت دقة التقريب عادةً.", type: "integration" },
  { id: "simpson13", family: "integration", code: "S13", category: "NUMERICAL INTEGRATION · 02", title: "سمبسون 1/3", subtitle: "Simpson’s 1/3 Rule", description: "تقريب تكاملي عالي الدقة باستخدام منحنيات تربيعية.", formula: "I ≈ h/3 [f₀ + 4Σf odd + 2Σf even + fₙ]", note: "يجب أن يكون n عددًا زوجيًا موجبًا.", type: "integration" },
  { id: "simpson38", family: "integration", code: "S38", category: "NUMERICAL INTEGRATION · 03", title: "سمبسون 3/8", subtitle: "Simpson’s 3/8 Rule", description: "قاعدة تكامل تعتمد على مجموعات من ثلاث فترات متساوية.", formula: "I ≈ 3h/8 [f₀ + 3Σf₃ᵢ±₁ + 2Σf₃ᵢ + fₙ]", note: "يجب أن يكون n من مضاعفات العدد 3.", type: "integration" },
];

const EXAMPLES = {
  bisection: { f: "x^3 - x - 2", a: "1", b: "2", tol: "0.0001", maxIter: "40" },
  "false-position": { f: "x^3 - x - 2", a: "1", b: "2", tol: "0.0001", maxIter: "40" },
  "fixed-point": { g: "cos(x)", x0: "0.5", tol: "0.0001", maxIter: "50" },
  newton: { f: "x^3 - 2*x - 5", df: "3*x^2 - 2", x0: "2", tol: "0.000001", maxIter: "30" },
  secant: { f: "x^3 - x - 2", x0: "1", x1: "2", tol: "0.0001", maxIter: "40" },
  gaussian: { matrix: "10 -1 2 6\n-1 11 -1 25\n2 -1 10 -11" },
  jacobi: { matrix: "10 -1 2 6\n-1 11 -1 25\n2 -1 10 -11", x0: "0, 0, 0", tol: "0.0001", maxIter: "50" },
  seidel: { matrix: "10 -1 2 6\n-1 11 -1 25\n2 -1 10 -11", x0: "0, 0, 0", tol: "0.0001", maxIter: "50" },
  lagrange: { points: "0, 1\n1, 4\n2, 9\n3, 16", target: "1.5" },
  "newton-interpolation": { points: "0, 1\n1, 4\n2, 9\n3, 16", target: "1.5" },
  trapezoidal: { f: "sin(x)", a: "0", b: "PI", n: "8" },
  simpson13: { f: "sin(x)", a: "0", b: "PI", n: "8" },
  simpson38: { f: "sin(x)", a: "0", b: "PI", n: "9" },
};

const GUIDE_GROUPS = [
  { family: "roots", color: "#a995ff", title: "جذور المعادلات", subtitle: "Root Finding", text: "عندما تبحث عن قيمة x تجعل f(x) = 0. استخدم التنصيف والوضع الكاذب عندما تملك فترة محاطة، ونيوتن أو القاطع عندما تريد سرعة أعلى.", use: "مناسبة للمعادلات غير الخطية" },
  { family: "linear", color: "#6ce6d3", title: "الأنظمة الخطية", subtitle: "Linear Systems", text: "لحل مجموعة معادلات خطية في آن واحد. ابدأ بحذف جاوس للحل المباشر، أو استخدم جاكوبي وسايدل لمراقبة التقارب تكراريًا.", use: "مناسبة للنمذجة والهندسة" },
  { family: "interpolation", color: "#f5c567", title: "الاستيفاء", subtitle: "Interpolation", text: "لتقدير قيمة بين نقاط معلومة. لاجرانج واضح ومباشر، بينما نيوتن يمنحك جدول فروق مقسومة يمكن توسيعه.", use: "مناسبة للبيانات التجريبية" },
  { family: "integration", color: "#ff99b7", title: "التكامل العددي", subtitle: "Numerical Integration", text: "لتقدير المساحات والتكاملات المحددة عندما يصعب الحل التحليلي. اختر القاعدة بناءً على عدد الشرائح والدقة المطلوبة.", use: "مناسبة للمساحات والتراكم" },
];

let state = { methodId: "bisection", filter: "all", search: "", history: [], lastResult: null, theme: "dark" };

function getMethod(id = state.methodId) { return METHODS.find((method) => method.id === id) || METHODS[0]; }
function formatNumber(value, digits = 7) {
  if (value === null || value === undefined || Number.isNaN(value)) return "—";
  if (!Number.isFinite(value)) return value > 0 ? "∞" : "−∞";
  const abs = Math.abs(value);
  if ((abs > 0 && abs < 0.0001) || abs >= 1e7) return value.toExponential(4);
  return Number(value.toFixed(digits)).toString();
}
function formatPercent(value) { return `${(value * 100).toFixed(1)}%`; }
function escapeHtml(value) { return String(value).replace(/[&<>'"]/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "'": "&#39;", '"': "&quot;" }[char])); }
function showToast(message) { const toast = $("#toast"); toast.textContent = message; toast.classList.add("show"); clearTimeout(showToast.timer); showToast.timer = setTimeout(() => toast.classList.remove("show"), 2800); }
function numberValue(id, label) { const raw = String($(id)?.value ?? "").trim(); if (!raw) throw new Error(`أدخل قيمة في حقل ${label}.`); const numeric = Number(raw); if (Number.isFinite(numeric)) return numeric; if (/[xX]/.test(raw)) throw new Error(`أدخل قيمة ثابتة في حقل ${label}، مثل PI أو 2*PI.`); try { const value = compileFunction(raw)(0); if (Number.isFinite(value)) return value; } catch {} throw new Error(`أدخل قيمة صحيحة في حقل ${label}.`); }
function integerValue(id, label, minimum = 1) { const value = Math.trunc(numberValue(id, label)); if (value < minimum) throw new Error(`${label} يجب أن يكون عددًا صحيحًا أكبر من أو يساوي ${minimum}.`); return value; }

function compileFunction(expression, variable = "x") {
  const raw = String(expression || "").trim();
  if (!raw) throw new Error("اكتب دالة رياضية أولًا.");
  if (!/^[0-9a-zA-Z_+\-*/%^().,\s]+$/.test(raw)) throw new Error("استخدم الرموز الرياضية الأساسية فقط داخل الدالة.");
  let normalized = raw.replace(/\^/g, "**");
  const replacements = [["arcsin", "Math.asin"], ["arccos", "Math.acos"], ["arctan", "Math.atan"], ["sqrt", "Math.sqrt"], ["sin", "Math.sin"], ["cos", "Math.cos"], ["tan", "Math.tan"], ["abs", "Math.abs"], ["exp", "Math.exp"], ["ln", "Math.log"], ["log", "Math.log10"], ["PI", "Math.PI"], ["pi", "Math.PI"], ["E", "Math.E"], ["e", "Math.E"]];
  replacements.forEach(([from, to]) => { normalized = normalized.replace(new RegExp(`\\b${from}\\b`, "g"), to); });
  try {
    const fn = new Function(variable, `"use strict"; return (${normalized});`);
    const test = Number(fn(0.371));
    if (Number.isNaN(test)) throw new Error();
    return (value) => { const result = Number(fn(value)); if (!Number.isFinite(result)) throw new Error("الدالة أعادت قيمة غير منتهية."); return result; };
  } catch { throw new Error("تعذر قراءة الدالة. جرّب مثلًا: x^3 - 2*x - 5 أو sin(x)."); }
}

function renderMethodList() {
  const query = state.search.trim().toLowerCase();
  const visible = METHODS.filter((method) => {
    const matchesFilter = state.filter === "all" || method.family === state.filter;
    const haystack = `${method.title} ${method.subtitle} ${method.category}`.toLowerCase();
    return matchesFilter && (!query || haystack.includes(query));
  });
  $("#methodList").innerHTML = visible.length ? visible.map((method) => `<button class="method-item ${method.id === state.methodId ? "active" : ""}" data-method="${method.id}" data-family="${method.family}" type="button"><span class="method-code">${method.code}</span><span><span class="method-item-title">${method.title}</span><span class="method-item-subtitle">${method.subtitle}</span></span><span class="method-item-arrow">←</span></button>`).join("") : `<div class="history-empty">لا توجد طريقة بهذا الاسم.</div>`;
  $$(".method-item").forEach((button) => button.addEventListener("click", () => selectMethod(button.dataset.method)));
}

function field(label, id, value, options = {}) {
  const { hint = "", full = false, type = "text", min = "", step = "any", placeholder = "" } = options;
  return `<div class="field ${full ? "full" : ""}"><label for="${id}">${label}${hint ? `<small>${hint}</small>` : ""}</label><input id="${id}" type="${type}" value="${escapeHtml(value)}" min="${min}" step="${step}" placeholder="${placeholder}" autocomplete="off" /></div>`;
}
function textareaField(label, id, value, hint = "") { return `<div class="field full"><label for="${id}">${label}${hint ? `<small>${hint}</small>` : ""}</label><textarea id="${id}" spellcheck="false">${escapeHtml(value)}</textarea><div class="field-hint">استخدم سطرًا لكل صف، وافصل العناصر بمسافة أو فاصلة.</div></div>`; }

function formFor(method) {
  const sample = EXAMPLES[method.id];
  if (method.type === "root") return `<div class="form-grid">${field("الدالة f(x)", "functionInput", sample.f, { full: true, placeholder: "x^3 - x - 2" })}${field("الحد الأدنى a", "aInput", sample.a, { type: "number", step: "any" })}${field("الحد الأعلى b", "bInput", sample.b, { type: "number", step: "any" })}${field("الخطأ المسموح", "tolInput", sample.tol, { type: "number", min: "0.000000001", step: "any" })}${field("أقصى تكرار", "maxIterInput", sample.maxIter, { type: "number", min: "1", step: "1" })}</div>`;
  if (method.type === "fixed") return `<div class="form-grid">${field("دالة التثبيت g(x)", "functionInput", sample.g, { full: true, placeholder: "cos(x)" })}${field("التقدير الابتدائي x₀", "x0Input", sample.x0, { type: "number", step: "any" })}${field("الخطأ المسموح", "tolInput", sample.tol, { type: "number", min: "0.000000001", step: "any" })}${field("أقصى تكرار", "maxIterInput", sample.maxIter, { type: "number", min: "1", step: "1" })}<label class="inline-toggle full"><input id="checkDerivative" type="checkbox" checked /> تفعيل فحص |g′(x)| للتقارب</label></div>`;
  if (method.type === "newton") return `<div class="form-grid">${field("الدالة f(x)", "functionInput", sample.f, { full: true, placeholder: "x^3 - 2*x - 5" })}${field("المشتقة f′(x)", "derivativeInput", sample.df, { full: true, placeholder: "3*x^2 - 2" })}${field("التقدير الابتدائي x₀", "x0Input", sample.x0, { type: "number", step: "any" })}${field("الخطأ المسموح", "tolInput", sample.tol, { type: "number", min: "0.000000001", step: "any" })}${field("أقصى تكرار", "maxIterInput", sample.maxIter, { type: "number", min: "1", step: "1" })}</div>`;
  if (method.type === "secant") return `<div class="form-grid">${field("الدالة f(x)", "functionInput", sample.f, { full: true, placeholder: "x^3 - x - 2" })}${field("التقدير الأول x₀", "x0Input", sample.x0, { type: "number", step: "any" })}${field("التقدير الثاني x₁", "x1Input", sample.x1, { type: "number", step: "any" })}${field("الخطأ المسموح", "tolInput", sample.tol, { type: "number", min: "0.000000001", step: "any" })}${field("أقصى تكرار", "maxIterInput", sample.maxIter, { type: "number", min: "1", step: "1" })}</div>`;
  if (method.type === "linear") return `${textareaField("المصفوفة الموسعة [A | b]", "matrixInput", sample.matrix, "AUGMENTED MATRIX")}`;
  if (method.type === "iterative-linear") return `<div class="form-grid">${textareaField("المصفوفة الموسعة [A | b]", "matrixInput", sample.matrix, "AUGMENTED MATRIX")}${field("التقدير الابتدائي x₀", "x0Input", sample.x0, { full: true, placeholder: "0, 0, 0" })}${field("الخطأ المسموح", "tolInput", sample.tol, { type: "number", min: "0.000000001", step: "any" })}${field("أقصى تكرار", "maxIterInput", sample.maxIter, { type: "number", min: "1", step: "1" })}</div>`;
  if (method.type === "interpolation") return `<div class="form-grid">${textareaField("نقاط البيانات (x, y)", "pointsInput", sample.points, "DATA POINTS")}${field("النقطة المطلوبة x", "targetInput", sample.target, { type: "number", step: "any" })}</div>`;
  if (method.type === "integration") return `<div class="form-grid">${field("الدالة f(x)", "functionInput", sample.f, { full: true, placeholder: "sin(x)" })}${field("بداية الفترة a", "aInput", sample.a, { type: "text", step: "any", placeholder: "0 أو PI" })}${field("نهاية الفترة b", "bInput", sample.b, { type: "text", step: "any", placeholder: "PI أو 2*PI" })}${field("عدد الشرائح n", "nInput", sample.n, { type: "number", min: "1", step: "1" })}</div>`;
  return "";
}

function selectMethod(id) {
  state.methodId = id;
  const method = getMethod();
  renderMethodList();
  $("#methodEmblem").textContent = method.code;
  $("#methodCategory").textContent = method.category;
  $("#methodTitle").textContent = method.title;
  $("#methodDescription").textContent = method.description;
  $("#methodFormula").textContent = method.formula;
  $("#formNote").textContent = method.note;
  $("#methodForm").innerHTML = formFor(method);
  $("#currentMethodStat").textContent = method.title;
  state.lastResult = null;
  resetResultArea();
}

function resetResultArea() {
  $("#resultContent").className = "result-content empty-result";
  $("#resultContent").innerHTML = `<div class="empty-orbit"><span>∑</span><i></i><b></b></div><h3>نتيجتك ستظهر هنا</h3><p>شغّل الطريقة لتشاهد الحل، التقارب، وجدول التكرارات.</p>`;
  $("#iterationStat").textContent = "—"; $("#errorStat").textContent = "—"; $("#statusStat").textContent = "بانتظار الحل";
}

function parseAugmentedMatrix(raw) {
  const rows = String(raw).trim().split(/\n+/).filter(Boolean).map((line) => line.trim().split(/[ ,;]+/).map(Number));
  if (!rows.length || rows.some((row) => row.some((value) => !Number.isFinite(value)))) throw new Error("تحقق من تنسيق المصفوفة الموسعة.");
  const n = rows.length;
  if (rows.some((row) => row.length !== n + 1)) throw new Error(`المصفوفة يجب أن تكون ${n}×${n} مع عمود إضافي للثوابت.`);
  return { A: rows.map((row) => row.slice(0, n)), b: rows.map((row) => row[n]) };
}
function parseVector(raw, n) { const values = String(raw).split(/[ ,;]+/).filter(Boolean).map(Number); if (values.length !== n || values.some((v) => !Number.isFinite(v))) throw new Error(`أدخل ${n} قيم ابتدائية مفصولة بفواصل.`); return values; }
function parsePoints(raw) { const points = String(raw).trim().split(/\n+/).filter(Boolean).map((line) => line.trim().split(/[ ,;]+/).map(Number)); if (points.length < 2 || points.some((p) => p.length !== 2 || p.some((v) => !Number.isFinite(v)))) throw new Error("أدخل نقطتين على الأقل بالشكل: x, y"); const xs = points.map((p) => p[0]); if (new Set(xs).size !== xs.length) throw new Error("لا يمكن تكرار قيم x في نقاط الاستيفاء."); return points; }
function derivative(fn, x) { const h = Math.max(1e-5, Math.abs(x) * 1e-5); return (fn(x + h) - fn(x - h)) / (2 * h); }
function row(iteration, values, error, extra = {}) { return { iteration, ...values, error, ...extra }; }

function solveBisection(fn, a, b, tol, maxIter, falsePosition = false) {
  let fa = fn(a), fb = fn(b); if (fa === 0) return { value: a, error: 0, rows: [row(0, { a, b, x: a, fx: fa }, 0)], converged: true, message: "طابق الحد الابتدائي مع الجذر تمامًا." }; if (fb === 0) return { value: b, error: 0, rows: [row(0, { a, b, x: b, fx: fb }, 0)], converged: true, message: "طابق الحد النهائي مع الجذر تمامًا." }; if (fa * fb > 0) throw new Error("لا توجد إحاطة للجذر: يجب أن تختلف إشارة f(a) عن f(b).");
  const rows = []; let c = a; let fc = fa; let error = Math.abs(b - a); let converged = false;
  for (let i = 1; i <= maxIter; i++) { c = falsePosition ? (a * fb - b * fa) / (fb - fa) : (a + b) / 2; fc = fn(c); error = Math.abs(b - a) / (falsePosition ? 1 : 2); rows.push(row(i, { a, b, x: c, fx: fc }, error)); if (Math.abs(fc) <= tol || error <= tol) { converged = true; break; } if (fa * fc < 0) { b = c; fb = fc; } else { a = c; fa = fc; } }
  return { value: c, error, rows, converged, message: converged ? `تم احتواء الجذر داخل فترة صغيرة بعد ${rows.length} تكرار.` : "لم يصل الخطأ إلى الحد المطلوب ضمن عدد التكرارات." };
}
function solveFixedPoint(fn, x, tol, maxIter) { const rows = []; let error = Infinity; let converged = false; for (let i = 1; i <= maxIter; i++) { const next = fn(x); error = Math.abs(next - x); rows.push(row(i, { x, next, fx: fn(next) }, error)); x = next; if (error <= tol) { converged = true; break; } } const slope = Math.abs(derivative(fn, x)); return { value: x, error, rows, converged, condition: slope < 1 ? `فحص التقارب محليًا: |g′(x)| ≈ ${formatNumber(slope)} < 1` : `تنبيه: |g′(x)| ≈ ${formatNumber(slope)}؛ التقارب قد لا يكون مضمونًا.`, message: converged ? "تقاربت المتتابعة إلى نقطة ثابتة." : "توقفت قبل بلوغ الخطأ المطلوب." }; }
function solveNewton(fn, dfn, x, tol, maxIter) { const rows = []; let error = Infinity; let converged = false; for (let i = 1; i <= maxIter; i++) { const fx = fn(x); const dfx = dfn(x); if (Math.abs(dfx) < 1e-12) throw new Error(`المشتقة قريبة جدًا من الصفر عند التكرار ${i}.`); const next = x - fx / dfx; error = Math.abs(next - x); rows.push(row(i, { x, fx, dfx, next }, error)); x = next; if (Math.abs(fn(x)) <= tol || error <= tol) { converged = true; break; } } return { value: x, error, rows, converged, message: converged ? "تقارب سريع باستخدام ميل المماس." : "لم يصل التكرار إلى الدقة المطلوبة." }; }
function solveSecant(fn, x0, x1, tol, maxIter) { const rows = []; let error = Infinity; let converged = false; for (let i = 1; i <= maxIter; i++) { const f0 = fn(x0), f1 = fn(x1); if (Math.abs(f1 - f0) < 1e-14) throw new Error(`الفارق بين قيم الدالة صغير جدًا عند التكرار ${i}.`); const next = x1 - f1 * (x1 - x0) / (f1 - f0); error = Math.abs(next - x1); rows.push(row(i, { x0, x1, fx: f1, next }, error)); x0 = x1; x1 = next; if (Math.abs(fn(x1)) <= tol || error <= tol) { converged = true; break; } } return { value: x1, error, rows, converged, message: converged ? "تقاربت القاطعة إلى الجذر." : "لم يصل التكرار إلى الدقة المطلوبة." }; }

function solveGaussian(A, b) { const n = A.length; const M = A.map((r, i) => [...r, b[i]]); const rows = []; for (let k = 0; k < n - 1; k++) { let pivot = k; for (let i = k + 1; i < n; i++) if (Math.abs(M[i][k]) > Math.abs(M[pivot][k])) pivot = i; if (Math.abs(M[pivot][k]) < 1e-14) throw new Error("المصفوفة مفردة أو لا تملك حلًا وحيدًا."); [M[k], M[pivot]] = [M[pivot], M[k]]; for (let i = k + 1; i < n; i++) { const factor = M[i][k] / M[k][k]; for (let j = k; j <= n; j++) M[i][j] -= factor * M[k][j]; } rows.push(row(k + 1, { pivot: M[k][k], matrix: M.map((r) => r.slice()) }, 0)); } if (Math.abs(M[n - 1][n - 1]) < 1e-14) throw new Error("المصفوفة مفردة أو لا تملك حلًا وحيدًا."); const x = Array(n).fill(0); for (let i = n - 1; i >= 0; i--) { x[i] = (M[i][n] - M[i].slice(i + 1, n).reduce((sum, value, index) => sum + value * x[i + 1 + index], 0)) / M[i][i]; } return { value: x, error: 0, rows, converged: true, message: "اكتمل الحذف الأمامي والتعويض العكسي بنجاح.", extra: { matrix: M } }; }
function isDiagonallyDominant(A) { return A.every((rowValues, i) => Math.abs(rowValues[i]) > rowValues.reduce((sum, value, j) => sum + (j === i ? 0 : Math.abs(value)), 0)); }
function solveIterativeLinear(A, b, initial, tol, maxIter, seidel = false) { const n = A.length; if (A.some((rowValues, i) => Math.abs(rowValues[i]) < 1e-14)) throw new Error("يجب ألا تكون عناصر القطر الرئيسي صفرية."); let x = [...initial]; const rows = []; let error = Infinity; let converged = false; for (let k = 1; k <= maxIter; k++) { const next = [...x]; for (let i = 0; i < n; i++) { let sum = 0; for (let j = 0; j < n; j++) if (j !== i) sum += A[i][j] * (seidel ? next[j] : x[j]); next[i] = (b[i] - sum) / A[i][i]; } error = Math.max(...next.map((value, i) => Math.abs(value - x[i]))); rows.push(row(k, { values: [...next] }, error)); x = next; if (error <= tol) { converged = true; break; } } return { value: x, error, rows, converged, condition: isDiagonallyDominant(A) ? "المصفوفة تحقق السيادة القطرية الصارمة؛ التقارب متوقع." : "المصفوفة لا تحقق السيادة القطرية الصارمة؛ راقب التقارب بعناية.", message: converged ? `تقارب الحل بعد ${rows.length} تكرار.` : "لم يصل الخطأ إلى الحد المطلوب ضمن عدد التكرارات." }; }

function solveLagrange(points, target) { let value = 0; const rows = []; points.forEach(([xi, yi], i) => { let basis = 1; points.forEach(([xj], j) => { if (i !== j) basis *= (target - xj) / (xi - xj); }); const contribution = yi * basis; value += contribution; rows.push(row(i + 1, { xi, yi, basis, contribution }, 0)); }); return { value, error: 0, rows, converged: true, message: `تم بناء كثير الحدود من ${points.length} نقاط وتقييمه عند x = ${target}.` }; }
function solveNewtonInterpolation(points, target) { const n = points.length; const table = points.map((point) => [point[1]]); for (let j = 1; j < n; j++) for (let i = 0; i < n - j; i++) table[i][j] = (table[i + 1][j - 1] - table[i][j - 1]) / (points[i + j][0] - points[i][0]); let value = table[0][0]; let product = 1; const rows = []; for (let i = 0; i < n; i++) { if (i > 0) product *= target - points[i - 1][0]; const contribution = (i === 0 ? table[0][0] : table[0][i] * product); if (i > 0) value += contribution; rows.push(row(i, { coefficient: table[0][i], contribution }, 0)); } return { value, error: 0, rows, converged: true, message: `تم حساب الفروق المقسومة وتقييم كثير الحدود عند x = ${target}.` }; }
function solveIntegration(fn, a, b, n, kind) { if (kind === "simpson13" && n % 2 !== 0) throw new Error("قاعدة سمبسون 1/3 تحتاج عدد شرائح زوجيًا."); if (kind === "simpson38" && n % 3 !== 0) throw new Error("قاعدة سمبسون 3/8 تحتاج n من مضاعفات العدد 3."); const h = (b - a) / n; const rows = []; let total = 0; for (let i = 0; i <= n; i++) { const x = a + i * h; const fx = fn(x); let weight = 1; if (i !== 0 && i !== n) weight = kind === "trapezoidal" ? 1 : kind === "simpson13" ? (i % 2 ? 4 : 2) : (i % 3 === 0 ? 2 : 3); total += weight * fx; rows.push(row(i, { x, fx, weight, contribution: weight * fx }, 0)); } const factor = kind === "trapezoidal" ? h : kind === "simpson13" ? h / 3 : (3 * h) / 8; const value = kind === "trapezoidal" ? h * (total - .5 * fn(a) - .5 * fn(b)) : factor * total; return { value, error: 0, rows, converged: true, message: `تم تقسيم الفترة إلى ${n} شرائح وتطبيق أوزان ${kind === "trapezoidal" ? "شبه المنحرف" : kind === "simpson13" ? "1/3" : "3/8"}.` }; }

function runSolver() {
  const method = getMethod();
  if (["functionInput", "derivativeInput"].some((id) => $(`#${id}`) && !$("#" + id).value.trim())) throw new Error("أدخل الدالة المطلوبة أولًا.");
  if (method.type === "root") { const fn = compileFunction($("#functionInput").value); return solveBisection(fn, numberValue("#aInput", "a"), numberValue("#bInput", "b"), numberValue("#tolInput", "الخطأ المسموح"), integerValue("#maxIterInput", "أقصى تكرار"), method.id === "false-position"); }
  if (method.type === "fixed") return solveFixedPoint(compileFunction($("#functionInput").value), numberValue("#x0Input", "x₀"), numberValue("#tolInput", "الخطأ المسموح"), integerValue("#maxIterInput", "أقصى تكرار"));
  if (method.type === "newton") return solveNewton(compileFunction($("#functionInput").value), compileFunction($("#derivativeInput").value), numberValue("#x0Input", "x₀"), numberValue("#tolInput", "الخطأ المسموح"), integerValue("#maxIterInput", "أقصى تكرار"));
  if (method.type === "secant") return solveSecant(compileFunction($("#functionInput").value), numberValue("#x0Input", "x₀"), numberValue("#x1Input", "x₁"), numberValue("#tolInput", "الخطأ المسموح"), integerValue("#maxIterInput", "أقصى تكرار"));
  if (method.type === "linear") { const { A, b } = parseAugmentedMatrix($("#matrixInput").value); return solveGaussian(A, b); }
  if (method.type === "iterative-linear") { const { A, b } = parseAugmentedMatrix($("#matrixInput").value); return solveIterativeLinear(A, b, parseVector($("#x0Input").value, A.length), numberValue("#tolInput", "الخطأ المسموح"), integerValue("#maxIterInput", "أقصى تكرار"), method.id === "seidel"); }
  if (method.type === "interpolation") { const points = parsePoints($("#pointsInput").value); const target = numberValue("#targetInput", "x"); return method.id === "lagrange" ? solveLagrange(points, target) : solveNewtonInterpolation(points, target); }
  if (method.type === "integration") return solveIntegration(compileFunction($("#functionInput").value), numberValue("#aInput", "a"), numberValue("#bInput", "b"), integerValue("#nInput", "n"), method.id);
  throw new Error("هذه الطريقة غير مدعومة بعد.");
}

function resultColumns(result, method) {
  if (!result.rows?.length) return [];
  const first = result.rows[0];
  const keys = Object.keys(first).filter((key) => key !== "matrix" && key !== "values");
  if (method.type === "iterative-linear") return ["iteration", ...(first.values || []).map((_, i) => `x${i + 1}`), "error"];
  return keys;
}
function labelFor(key) { return ({ iteration: "iter", a: "a", b: "b", x: "x", fx: "f(x)", next: "next", dfx: "f′(x)", x0: "x₀", x1: "x₁", pivot: "pivot", xi: "xᵢ", yi: "yᵢ", basis: "Lᵢ", coefficient: "coef", contribution: "contrib.", weight: "weight", error: "error" }[key] || key); }
function renderRows(result, method) { const columns = resultColumns(result, method); if (!columns.length) return ""; const head = columns.map((key) => `<th>${labelFor(key)}</th>`).join(""); const body = result.rows.slice(-18).map((item) => `<tr>${columns.map((key) => { if (key.startsWith("x") && /^x\d+$/.test(key) && item.values) return `<td>${formatNumber(item.values[Number(key.slice(1)) - 1])}</td>`; const value = item[key]; return `<td>${typeof value === "number" ? formatNumber(value) : escapeHtml(value ?? "—")}</td>`; }).join("")}</tr>`).join(""); return `<div class="result-table-wrap"><table class="result-table"><thead><tr>${head}</tr></thead><tbody>${body}</tbody></table></div>`; }
function renderChart(result) { const errors = (result.rows || []).map((item) => Number(item.error)).filter((value) => Number.isFinite(value)); if (errors.length < 2) return ""; const max = Math.max(...errors, 1e-14); const subset = errors.slice(-24); return `<div class="convergence-chart"><span class="chart-caption">منحنى الخطأ</span><div class="chart-bars">${subset.map((value) => `<span class="chart-bar" style="height:${Math.max(4, (value / max) * 100)}%" title="${formatNumber(value)}"></span>`).join("")}</div></div>`; }
function displayValue(result, method) { if (Array.isArray(result.value)) return result.value.map((value, i) => `<span class="vector-value">x${i + 1} = ${formatNumber(value)}</span>`).join(""); if (method.type === "integration") return `${formatNumber(result.value)} <small>unit²</small>`; return formatNumber(result.value); }
function renderResult(result) {
  const method = getMethod(); state.lastResult = result;
  $("#resultContent").className = "result-content";
  const statusClass = result.converged ? "" : "warning";
  const statusText = result.converged ? "تقارب ناجح" : "يحتاج مراجعة";
  const valueDisplay = displayValue(result, method);
  const detailError = result.error === 0 ? "مباشر" : formatNumber(result.error);
  const insight = `${result.message}${result.condition ? ` ${result.condition}` : ""}`;
  $("#resultContent").innerHTML = `<div class="result-hero"><div><div class="result-label">${method.type === "integration" ? "قيمة التكامل التقريبية" : Array.isArray(result.value) ? "متجه الحل" : "القيمة التقريبية"}</div><div class="result-number ${Array.isArray(result.value) ? "vector-result" : ""}">${valueDisplay}</div></div><div class="result-badge ${statusClass}"><span>${result.converged ? "●" : "◐"}</span>${statusText}</div></div><div class="result-details"><div class="detail-cell"><span>عدد الخطوات</span><strong>${result.rows?.length ?? 0}</strong></div><div class="detail-cell"><span>الخطأ النهائي</span><strong>${detailError}</strong></div></div><div class="insight-card"><span class="insight-mark">✦</span><span><strong>قراءة سريعة</strong><br />${escapeHtml(insight)}</span></div>${renderChart(result)}${renderRows(result, method)}`;
  $("#iterationStat").textContent = result.rows?.length ?? 0; $("#errorStat").textContent = detailError; $("#statusStat").textContent = result.converged ? "تقارب ناجح" : "مراجعة";
  addHistory(method, result); showToast(result.converged ? "تم الحل بنجاح — النتيجة جاهزة للمراجعة." : "انتهى الحساب، راجع رسالة التقارب.");
}
function renderError(error) { $("#resultContent").className = "result-content"; $("#resultContent").innerHTML = `<div class="error-state"><div class="error-icon">!</div><h3>تعذر إكمال الحساب</h3><p>${escapeHtml(error.message || String(error))}</p><button class="secondary-button" id="errorBackButton" type="button">العودة إلى المدخلات</button></div>`; $("#iterationStat").textContent = "—"; $("#errorStat").textContent = "—"; $("#statusStat").textContent = "تحتاج مراجعة"; showToast(error.message || "تحقق من المدخلات."); }
function addHistory(method, result) { state.history.unshift({ method: method.title, code: method.code, value: Array.isArray(result.value) ? result.value.map((v) => formatNumber(v)).join(", ") : formatNumber(result.value), time: new Date().toLocaleTimeString("ar-EG", { hour: "2-digit", minute: "2-digit" }) }); state.history = state.history.slice(0, 5); localStorage.setItem("nova-history", JSON.stringify(state.history)); renderHistory(); }
function renderHistory() { const container = $("#overviewHistory"); $("#historyCountOverview").textContent = state.history.length; if (!state.history.length) { container.innerHTML = `<div class="history-empty">ستظهر حلولك السابقة هنا بعد أول تجربة.</div>`; return; } container.innerHTML = state.history.slice(0, 3).map((item) => `<div class="history-item"><span class="history-icon">${item.code}</span><div><strong>${item.method}</strong><small>${item.time} · حساب محلي</small></div><span class="history-value">${escapeHtml(item.value)}</span></div>`).join(""); }

function showView(view) { $$(".view").forEach((section) => { section.hidden = section.id !== `view-${view}`; section.classList.toggle("active-view", section.id === `view-${view}`); }); $$(".nav-item").forEach((button) => button.classList.toggle("active", button.dataset.view === view)); $("#breadcrumbCurrent").textContent = view === "overview" ? "لوحة البداية" : view === "guide" ? "دليل الطرق" : "مختبر الحل"; window.scrollTo({ top: 0, behavior: "smooth" }); }
function renderGuide() { $("#guideGrid").innerHTML = GUIDE_GROUPS.map((item, index) => `<article class="guide-card" style="--guide-color:${item.color}"><div class="guide-card-top"><div><h2>${item.title}<small>${item.subtitle}</small></h2></div><span class="guide-number">0${index + 1}</span></div><p>${item.text}</p><div class="guide-use">${item.use}</div></article>`).join(""); }
function fillExample() { const example = EXAMPLES[state.methodId]; Object.entries(example).forEach(([key, value]) => { const id = key === "f" || key === "g" ? "functionInput" : key === "df" ? "derivativeInput" : key === "a" ? "aInput" : key === "b" ? "bInput" : key === "tol" ? "tolInput" : key === "maxIter" ? "maxIterInput" : key === "x0" ? "x0Input" : key === "x1" ? "x1Input" : key === "matrix" ? "matrixInput" : key === "points" ? "pointsInput" : key === "target" ? "targetInput" : key === "n" ? "nInput" : key; if ($(`#${id}`)) $(`#${id}`).value = value; }); showToast("تم تحميل مثال نموذجي لهذه الطريقة."); }
function loadTheme() { state.theme = localStorage.getItem("nova-theme") || "dark"; document.body.dataset.theme = state.theme === "light" ? "light" : "dark"; $("#themeToggle").textContent = state.theme === "light" ? "☾" : "☼"; }
function copyResult() { if (!state.lastResult) return showToast("شغّل الحساب أولًا لنسخ النتيجة."); const method = getMethod(); const value = Array.isArray(state.lastResult.value) ? state.lastResult.value.map((v, i) => `x${i + 1}=${formatNumber(v)}`).join(" | ") : formatNumber(state.lastResult.value); navigator.clipboard?.writeText(`${method.title}: ${value}`).then(() => showToast("تم نسخ النتيجة إلى الحافظة."), () => showToast("النتيجة: " + value)); }
function executeCalculation() { $("#runCalculation").classList.add("loading"); setTimeout(() => { try { renderResult(runSolver()); } catch (error) { renderError(error); } finally { $("#runCalculation").classList.remove("loading"); } }, 80); }

function init() {
  try { state.history = JSON.parse(localStorage.getItem("nova-history") || "[]"); } catch { state.history = []; }
  loadTheme(); renderMethodList(); selectMethod(state.methodId); renderHistory(); renderGuide();
  const demoParams = new URLSearchParams(window.location.search); const demoMethod = demoParams.get("demo"); const demoView = demoParams.get("view"); if (demoView === "overview" || demoView === "guide" || demoView === "workspace") showView(demoView); if (demoMethod && METHODS.some((method) => method.id === demoMethod)) { showView("workspace"); selectMethod(demoMethod); setTimeout(executeCalculation, 180); }
  $$(".nav-item").forEach((button) => button.addEventListener("click", () => showView(button.dataset.view)));
  $$('[data-go-workspace]').forEach((button) => button.addEventListener("click", () => showView("workspace")));
  $$(".filter-pill").forEach((button) => button.addEventListener("click", () => { state.filter = button.dataset.filter; $$(".filter-pill").forEach((item) => item.classList.toggle("active", item === button)); renderMethodList(); }));
  $$(".category-link").forEach((button) => button.addEventListener("click", () => { showView("workspace"); state.filter = button.dataset.filter; $$(".filter-pill").forEach((item) => item.classList.toggle("active", item.dataset.filter === state.filter)); renderMethodList(); }));
  $("#methodSearch").addEventListener("input", (event) => { state.search = event.target.value; renderMethodList(); });
  $("#methodForm").addEventListener("submit", (event) => { event.preventDefault(); executeCalculation(); }); $("#runCalculation").addEventListener("click", (event) => { event.preventDefault(); executeCalculation(); });
  $("#loadExample").addEventListener("click", fillExample); $("#resetWorkspace").addEventListener("click", () => { selectMethod(state.methodId); showToast("تمت إعادة تهيئة المسألة."); }); $("#dismissTip").addEventListener("click", (event) => event.currentTarget.closest(".tip-card").remove()); $("#exportResult").addEventListener("click", copyResult); $("#clearHistory").addEventListener("click", () => { state.history = []; localStorage.removeItem("nova-history"); renderHistory(); showToast("تم مسح سجل التجارب المحلي."); });
  $("#themeToggle").addEventListener("click", () => { state.theme = state.theme === "dark" ? "light" : "dark"; document.body.dataset.theme = state.theme; localStorage.setItem("nova-theme", state.theme); $("#themeToggle").textContent = state.theme === "light" ? "☾" : "☼"; });
  document.addEventListener("keydown", (event) => { if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") { event.preventDefault(); $("#methodSearch").focus(); } });
}

init();
