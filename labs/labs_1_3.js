window.DBQuest = window.DBQuest || {};
window.DBQuest.labs = window.DBQuest.labs || {};

// ============================================================
// Chapter 1 Interactive Labs
// ============================================================
window.DBQuest.labs[1] = function renderLab1(container) {
  let archMode = "normal"; // normal | physical | logical
  let erMode = "1n";       // 11 | 1n | mn

  function draw() {
    const archExplain = {
      normal: "点击上方按钮模拟底层变更，观察两层「映射垫片」如何挡住冲击，保护上层应用程序不崩溃！",
      physical: "✅ 物理独立性生效！当硬盘存储方式（内模式）改变（如增加 B+ 树索引或改为聚簇存储）时，只需修改【概念模式/内模式映射】（唯一），概念模式、外模式和上层 App 代码全部保持不变！",
      logical: "✅ 逻辑独立性生效！当全局表结构（模式）改变（如增加新字段 Phone 或修改属性类型）时，只需修改对应的【外模式/模式映射】，各应用看到的外模式保持不变，应用程序无需重写！"
    }[archMode];

    const erData = {
      "11": {
        label: "1 : 1 联系（例：校长 — 领导 — 学校）",
        e1: "校长", e1Attr: "工号(PK), 姓名",
        rel: "领导", relAttr: "任期",
        e2: "学校", e2Attr: "校号(PK), 校名",
        c1: "1", c2: "1",
        resultHTML: `
          <div class="detail-grid">
            <div class="detail-card"><h4>表1：校长</h4><div class="mono">校长(<u>工号</u>, 姓名)</div></div>
            <div class="detail-card" style="border-color:#c084fc"><h4>表2：学校（合并了1:1联系）</h4><div class="mono">学校(<u>校号</u>, 校名, <span style="color:#c4b5fd">校长工号[FK]</span>, <span style="color:#fde68a">任期</span>)</div></div>
          </div>`,
        tip: "1:1 规则：可把联系合并到【任意一端】实体表中（加入另一端主键作外键 + 联系属性），也可以单独建表。"
      },
      "1n": {
        label: "1 : N 联系（例：班级 1 — 包含 — N 学生）【最常考】",
        e1: "班级", e1Attr: "班号(PK), 班名",
        rel: "包含", relAttr: "入学年份",
        e2: "学生", e2Attr: "学号(PK), 姓名",
        c1: "1", c2: "N",
        resultHTML: `
          <div class="detail-grid">
            <div class="detail-card"><h4>表1：班级（1端不变）</h4><div class="mono">班级(<u>班号</u>, 班名)</div></div>
            <div class="detail-card" style="border-color:#38bdf8"><h4>表2：学生（N端吸收1端主键！）</h4><div class="mono">学生(<u>学号</u>, 姓名, <span style="color:#c4b5fd">班号[FK]</span>, <span style="color:#fde68a">入学年份</span>)</div></div>
          </div>`,
        tip: "1:N 铁律：永远把【1端的主键】和联系属性放进【N端（多端）】表里作外键！绝不能把学号塞进班级表。"
      },
      "mn": {
        label: "M : N 联系（例：学生 M — 选修 — N 课程）【必考压轴】",
        e1: "学生", e1Attr: "学号(PK), 姓名",
        rel: "选修", relAttr: "成绩",
        e2: "课程", e2Attr: "课号(PK), 课名",
        c1: "M", c2: "N",
        resultHTML: `
          <div class="detail-grid">
            <div class="detail-card"><h4>表1：学生</h4><div class="mono">学生(<u>学号</u>, 姓名)</div></div>
            <div class="detail-card"><h4>表2：课程</h4><div class="mono">课程(<u>课号</u>, 课名)</div></div>
            <div class="detail-card" style="border-color:#fbbf24"><h4>表3：选修（独立新建关系表！）</h4><div class="mono">选修(<u style="color:#fde68a">学号[PK,FK], 课号[PK,FK]</u>, <span style="color:#6ee7b7">成绩</span>)</div></div>
          </div>`,
        tip: "M:N 铁律：必须【单独建立一张新表】！新表包含两端实体的主键（合并作为组合主键）+ 联系自身属性（成绩）。"
      }
    }[erMode];

    container.innerHTML = `
      <!-- Lab 1A: Three-Schema Architecture Simulator -->
      <div class="lab-panel">
        <div class="lab-head">
          <h3>🔬 实验一：三级模式 & 二级映射 动态防震模拟器</h3>
          <span class="pill">核心必考 · 数据独立性</span>
        </div>
        <div class="lab-controls">
          <button class="btn btn-sm ${archMode === 'normal' ? 'btn-primary' : 'btn-ghost'}" data-arch="normal">🟢 恢复平静状态</button>
          <button class="btn btn-sm ${archMode === 'physical' ? 'btn-danger' : 'btn-ghost'}" data-arch="physical">💥 模拟改动【内模式】(改硬盘/加索引)</button>
          <button class="btn btn-sm ${archMode === 'logical' ? 'btn-warning' : 'btn-ghost'}" data-arch="logical">⚡ 模拟改动【模式】(表里加新字段)</button>
        </div>

        <div class="lab-stage">
          <div class="arch-stack">
            <div class="arch-layer ${archMode !== 'normal' ? 'shielded' : ''}">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <strong>📱 应用程序层（用户 / App）</strong>
                <span class="pill pill-green">${archMode === 'normal' ? '正常运行' : '🛡️ 代码 0 修改！'}</span>
              </div>
            </div>

            <div class="arch-layer ${archMode !== 'normal' ? 'shielded' : ''}">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <strong>👁️ 外模式（子模式 / 用户模式）—— 可以有【多个】</strong>
                <span class="pill">${archMode === 'normal' ? '局部逻辑视图' : '🛡️ 视图保持不变'}</span>
              </div>
              <div class="sub-views-row">
                <div class="sub-view-box">外模式 A：教务选课视图</div>
                <div class="sub-view-box">外模式 B：学生查分视图</div>
                <div class="sub-view-box">外模式 C：财务缴费视图</div>
              </div>
            </div>

            <div class="arch-mapping ${archMode === 'logical' ? 'active-absorb' : ''}">
              🔁 外模式 / 模式映射（每个外模式各一个） → 保证【逻辑独立性】
              ${archMode === 'logical' ? ' ← ⚡ 正在修改此映射吸收表结构变化！' : ''}
            </div>

            <div class="arch-layer ${archMode === 'logical' ? 'changed' : (archMode === 'physical' ? 'shielded' : '')}">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <strong>🌐 模式（概念模式 / 全局逻辑结构）—— 只有【唯一 1 个】</strong>
                <span class="pill ${archMode === 'logical' ? 'pill-rose' : 'pill-green'}">
                  ${archMode === 'logical' ? '⚡ 发生变化：Student 表新增 Phone 列' : (archMode === 'physical' ? '🛡️ 逻辑表结构不变' : '全体数据的全局视图')}
                </span>
              </div>
            </div>

            <div class="arch-mapping ${archMode === 'physical' ? 'active-absorb' : ''}">
              🔁 概念模式 / 内模式映射（全局【唯一】） → 保证【物理独立性】
              ${archMode === 'physical' ? ' ← ⚡ 正在修改此映射吸收物理存储变化！' : ''}
            </div>

            <div class="arch-layer ${archMode === 'physical' ? 'changed' : ''}">
              <div style="display:flex;justify-content:space-between;align-items:center;">
                <strong>💾 内模式（物理模式 / 存储模式）—— 只有【唯一 1 个】</strong>
                <span class="pill ${archMode === 'physical' ? 'pill-rose' : 'pill-purple'}">
                  ${archMode === 'physical' ? '💥 发生变化：改为 B+ 树索引与压缩块存储' : '磁盘存储方式与物理结构'}
                </span>
              </div>
            </div>
          </div>
        </div>
        <div class="lab-explain">${archExplain}</div>
      </div>

      <!-- Lab 1B: ER to Relational Schema Converter -->
      <div class="lab-panel">
        <div class="lab-head">
          <h3>🔬 实验二：ER 图 → 关系模式（表结构）交互转换器</h3>
          <span class="pill pill-amber">对应教材 241~242 页</span>
        </div>
        <div class="lab-controls">
          <button class="btn btn-sm ${erMode === '11' ? 'btn-primary' : 'btn-ghost'}" data-er="11">1 : 1 联系</button>
          <button class="btn btn-sm ${erMode === '1n' ? 'btn-primary' : 'btn-ghost'}" data-er="1n">1 : N 联系</button>
          <button class="btn btn-sm ${erMode === 'mn' ? 'btn-primary' : 'btn-ghost'}" data-er="mn">M : N 联系</button>
        </div>

        <div class="lab-stage">
          <div style="text-align:center;font-weight:700;margin-bottom:8px;color:#7dd3fc;">${erData.label}</div>
          <div class="svg-wrap">
            <svg viewBox="0 0 720 190" width="700" height="185">
              <!-- Lines -->
              <line x1="190" y1="110" x2="295" y2="110" stroke="#64748b" stroke-width="2.5"/>
              <line x1="425" y1="110" x2="530" y2="110" stroke="#64748b" stroke-width="2.5"/>
              <!-- Cardinality labels -->
              <text x="235" y="98" fill="#fbbf24" font-size="18" font-weight="800">${erData.c1}</text>
              <text x="472" y="98" fill="#fbbf24" font-size="18" font-weight="800">${erData.c2}</text>
              <!-- Attr lines -->
              <line x1="120" y1="78" x2="120" y2="48" stroke="#475569" stroke-width="1.8" stroke-dasharray="4 3"/>
              <line x1="360" y1="70" x2="360" y2="46" stroke="#475569" stroke-width="1.8" stroke-dasharray="4 3"/>
              <line x1="600" y1="78" x2="600" y2="48" stroke="#475569" stroke-width="1.8" stroke-dasharray="4 3"/>

              <!-- Attribute Ovals -->
              <ellipse cx="120" cy="30" rx="92" ry="20" fill="#1e293b" stroke="#38bdf8" stroke-width="1.6"/>
              <text x="120" y="35" text-anchor="middle" fill="#cbd5e1" font-size="12.5">${erData.e1Attr}</text>

              <ellipse cx="360" cy="28" rx="68" ry="18" fill="#1e293b" stroke="#fbbf24" stroke-width="1.6"/>
              <text x="360" y="33" text-anchor="middle" fill="#fde68a" font-size="12.5">联系属性：${erData.relAttr}</text>

              <ellipse cx="600" cy="30" rx="92" ry="20" fill="#1e293b" stroke="#38bdf8" stroke-width="1.6"/>
              <text x="600" y="35" text-anchor="middle" fill="#cbd5e1" font-size="12.5">${erData.e2Attr}</text>

              <!-- Entity 1 Rect -->
              <rect x="50" y="80" width="140" height="60" rx="8" fill="#0f2942" stroke="#38bdf8" stroke-width="2.5"/>
              <text x="120" y="116" text-anchor="middle" fill="#f8fafc" font-size="17" font-weight="800">${erData.e1}</text>

              <!-- Relationship Diamond -->
              <polygon points="360,70 425,110 360,150 295,110" fill="#2d1f47" stroke="#c084fc" stroke-width="2.5"/>
              <text x="360" y="115" text-anchor="middle" fill="#f3e8ff" font-size="15" font-weight="800">${erData.rel}</text>

              <!-- Entity 2 Rect -->
              <rect x="530" y="80" width="140" height="60" rx="8" fill="#0f2942" stroke="#38bdf8" stroke-width="2.5"/>
              <text x="600" y="116" text-anchor="middle" fill="#f8fafc" font-size="17" font-weight="800">${erData.e2}</text>

              <text x="360" y="178" text-anchor="middle" fill="#94a3b8" font-size="12">图例：矩形 = 实体 | 菱形 = 联系 | 椭圆 = 属性</text>
            </svg>
          </div>
          <div style="margin-top:10px;font-weight:700;color:#6ee7b7;">⬇ 转换后的逻辑模型（关系模式）：</div>
          ${erData.resultHTML}
        </div>
        <div class="lab-explain">💡 ${erData.tip}</div>
      </div>
    `;

    container.querySelectorAll("[data-arch]").forEach(btn => {
      btn.onclick = () => { archMode = btn.dataset.arch; draw(); };
    });
    container.querySelectorAll("[data-er]").forEach(btn => {
      btn.onclick = () => { erMode = btn.dataset.er; draw(); };
    });
  }
  draw();
};

// ============================================================
// Chapter 2 Interactive Labs
// ============================================================
window.DBQuest.labs[2] = function renderLab2(container) {
  let joinMode = "natural"; // cartesian | equi | natural
  let integrityTest = "none"; // none | entity | refFail | refNullOk | userFail

  const R = [
    { A: "a1", B: 1, C: "x" },
    { A: "a2", B: 2, C: "y" },
    { A: "a3", B: 1, C: "z" }
  ];
  const S = [
    { B: 1, C: "x", D: "d1" },
    { B: 1, C: "w", D: "d2" },
    { B: 2, C: "y", D: "d3" }
  ];

  function draw() {
    let joinTitle = "";
    let headers = [];
    let rows = [];
    let explain = "";

    if (joinMode === "cartesian") {
      joinTitle = "笛卡尔积 R × S（3行 × 3行 = 9行，3列 + 3列 = 6列）";
      headers = ["A", "R.B", "R.C", "S.B", "S.C", "D"];
      R.forEach(r => S.forEach(s => rows.push([r.A, r.B, r.C, s.B, s.C, s.D])));
      explain = "笛卡尔积把 R 的每一行与 S 的每一行无条件暴力配对，列数相加（6列），行数相乘（9行）。";
    } else if (joinMode === "equi") {
      joinTitle = "等值连接 R ⋈_(R.B = S.B) S（仅要求 R.B = S.B，保留全部 6 列！）";
      headers = ["A", "R.B (连接列)", "R.C", "S.B (连接列)", "S.C", "D"];
      R.forEach(r => S.forEach(s => {
        if (r.B === s.B) rows.push([r.A, r.B, r.C, s.B, s.C, s.D]);
      }));
      explain = "👀 看仔细！等值连接只比较你指定的条件（R.B = S.B），不会管 C 相不相等，并且【保留了 R.B 和 S.B 两列（共 6 列）】！";
    } else {
      joinTitle = "自然连接 R ⋈ S（自动在所有同名属性 B 和 C 上比较相等，且去掉重复列 → 只剩 4 列！）";
      headers = ["A", "B (合并去重)", "C (合并去重)", "D"];
      R.forEach(r => S.forEach(s => {
        if (r.B === s.B && r.C === s.C) rows.push([r.A, r.B, r.C, s.D]);
      }));
      explain = "🏆 教材29页第5题核心差异：① R 和 S 有两个同名属性 B 和 C，自然连接要求【R.B=S.B 且 R.C=S.C】同时成立（所以 (a3,1,z) 匹配不上）；② 自动去掉重复的 B、C 列，结果只有 4 列 (A, B, C, D)！";
    }

    const intMsg = {
      none: { cls: "", text: "点击上方 4 个测试按钮，亲自试探数据库的三大完整性安检门！" },
      entity: { cls: "warn", text: "❌ 拦截！触发【实体完整性】报错：试图插入 (Sno=NULL, Sname='赵六', Sage=20, Dno='D1')。主码(主属性)绝对不能取空值 NULL！" },
      refFail: { cls: "warn", text: "❌ 拦截！触发【参照完整性】报错：试图插入 (Sno='S04', Sname='赵六', Sage=20, Dno='D99')。被参照表 Dept 中根本不存在部门 D99！" },
      refNullOk: { cls: "", text: "✅ 放行通过！插入 (Sno='S04', Sname='新生', Sage=19, Dno=NULL)。牢记高频判断考点：只要外键不是本表主键，【参照完整性允许外键为 NULL】！" },
      userFail: { cls: "warn", text: "❌ 拦截！触发【用户定义完整性】报错：试图插入 (Sno='S04', Sname='赵六', Sage=-5, Dno='D1')。违反业务规则 CHECK(Sage BETWEEN 15 AND 60)！" }
    }[integrityTest];

    container.innerHTML = `
      <!-- Lab 2A: Equi-Join vs Natural Join -->
      <div class="lab-panel">
        <div class="lab-head">
          <h3>🔬 实验一：等值连接 vs 自然连接 动态对比实验室</h3>
          <span class="pill pill-purple">对应课后 29 页第 5 题</span>
        </div>
        <div class="two-col" style="margin-bottom:14px;">
          <div class="detail-card">
            <h4>关系 R (A, B, C)</h4>
            <table class="data-table">
              <tr><th>A</th><th class="hl-col">B</th><th class="hl-col">C</th></tr>
              ${R.map(r => `<tr><td>${r.A}</td><td class="hl-col">${r.B}</td><td class="hl-col">${r.C}</td></tr>`).join("")}
            </table>
          </div>
          <div class="detail-card">
            <h4>关系 S (B, C, D)</h4>
            <table class="data-table">
              <tr><th class="hl-col">B</th><th class="hl-col">C</th><th>D</th></tr>
              ${S.map(s => `<tr><td class="hl-col">${s.B}</td><td class="hl-col">${s.C}</td><td>${s.D}</td></tr>`).join("")}
            </table>
          </div>
        </div>

        <div class="lab-controls">
          <button class="btn btn-sm ${joinMode === 'cartesian' ? 'btn-primary' : 'btn-ghost'}" data-join="cartesian">1. 笛卡尔积 R × S</button>
          <button class="btn btn-sm ${joinMode === 'equi' ? 'btn-primary' : 'btn-ghost'}" data-join="equi">2. 等值连接 R ⋈_(R.B=S.B) S</button>
          <button class="btn btn-sm ${joinMode === 'natural' ? 'btn-primary' : 'btn-ghost'}" data-join="natural">3. 自然连接 R ⋈ S</button>
        </div>

        <div class="lab-stage">
          <div style="font-weight:700;color:#7dd3fc;margin-bottom:8px;">${joinTitle}</div>
          <table class="data-table">
            <tr>${headers.map((h, i) => `<th class="${(joinMode === 'equi' && (i===1||i===3)) || (joinMode === 'natural' && (i===1||i===2)) ? 'hl-col' : ''}">${h}</th>`).join("")}</tr>
            ${rows.map(r => `<tr>${r.map((cell, i) => `<td class="${(joinMode === 'equi' && (i===1||i===3)) || (joinMode === 'natural' && (i===1||i===2)) ? 'hl-col' : ''}">${cell}</td>`).join("")}</tr>`).join("")}
          </table>
        </div>
        <div class="lab-explain">${explain}</div>
      </div>

      <!-- Lab 2B: Three Integrity Constraints Sandbox -->
      <div class="lab-panel">
        <div class="lab-head">
          <h3>🔬 实验二：三大完整性安检门 实战测试</h3>
          <span class="pill pill-green">实体 · 参照 · 用户定义</span>
        </div>
        <div class="two-col" style="margin-bottom:12px;">
          <div class="detail-card">
            <h4>参照表 Student（外键 Dno → Dept.Dno）</h4>
            <table class="data-table">
              <tr><th class="pk-col">Sno [PK]</th><th>Sname</th><th>Sage (15~60)</th><th class="fk-col">Dno [FK]</th></tr>
              <tr><td>S01</td><td>张三</td><td>20</td><td>D1</td></tr>
              <tr><td>S02</td><td>李四</td><td>21</td><td>D2</td></tr>
              ${integrityTest === 'refNullOk' ? `<tr class="hl-row"><td>S04</td><td>新生</td><td>19</td><td><i>NULL</i></td></tr>` : ''}
            </table>
          </div>
          <div class="detail-card">
            <h4>被参照表 Dept（主表）</h4>
            <table class="data-table">
              <tr><th class="pk-col">Dno [PK]</th><th>Dname</th></tr>
              <tr><td>D1</td><td>计算机系</td></tr>
              <tr><td>D2</td><td>数学系</td></tr>
            </table>
          </div>
        </div>
        <div class="lab-controls">
          <button class="btn btn-sm btn-danger" data-int="entity">试插：Sno = NULL</button>
          <button class="btn btn-sm btn-danger" data-int="refFail">试插：Dno = 'D99' (不存在)</button>
          <button class="btn btn-sm btn-success" data-int="refNullOk">试插：Dno = NULL (未分系)</button>
          <button class="btn btn-sm btn-warning" data-int="userFail">试插：Sage = -5</button>
        </div>
        <div class="lab-explain ${intMsg.cls}">${intMsg.text}</div>
      </div>
    `;

    container.querySelectorAll("[data-join]").forEach(btn => {
      btn.onclick = () => { joinMode = btn.dataset.join; draw(); };
    });
    container.querySelectorAll("[data-int]").forEach(btn => {
      btn.onclick = () => { integrityTest = btn.dataset.int; draw(); };
    });
  }
  draw();
};

// ============================================================
// Chapter 3 Interactive Labs
// ============================================================
window.DBQuest.labs[3] = function renderLab3(container) {
  let step = 1; // 1..6
  let limitOffset = 1;
  let limitCount = 2;
  let joinType = "left"; // inner | left
  let baseDropped = false;
  let checkTestMsg = "";

  const rawSC = [
    { Sno: "S1", Cno: "C1", Grade: 90 },
    { Sno: "S2", Cno: "C1", Grade: 80 },
    { Sno: "S3", Cno: "C1", Grade: null },
    { Sno: "S1", Cno: "C2", Grade: 70 },
    { Sno: "S2", Cno: "C2", Grade: 84 },
    { Sno: "S3", Cno: "C2", Grade: 80 },
    { Sno: "S1", Cno: "C3", Grade: 95 },
    { Sno: "S2", Cno: "C4", Grade: 60 },
    { Sno: "S3", Cno: "C4", Grade: 72 }
  ];

  const students = [
    { Sno: "S1", Sname: "张三" },
    { Sno: "S2", Sname: "李四" },
    { Sno: "S4", Sname: "王五(未选课)" }
  ];
  const scMini = [
    { Sno: "S1", Cno: "C1", Grade: 90 },
    { Sno: "S2", Cno: "C2", Grade: 84 }
  ];

  function draw() {
    // Compute pipeline data
    const stepsMeta = [
      { id: 1, name: "1. FROM SC", desc: "先搬出整张 SC 原始表（9行），注意第 3 行成绩是 NULL。" },
      { id: 2, name: "2. WHERE Grade IS NOT NULL", desc: "分组前逐行过滤：剔除 Grade 为 NULL 的第 3 行（必须用 IS NOT NULL，不能用 <> NULL！），剩余 8 行。" },
      { id: 3, name: "3. GROUP BY Cno", desc: "把相同课程号装进同一个桶：C1(2人,均85)、C2(3人,均78)、C3(1人,均95)、C4(2人,均66)。" },
      { id: 4, name: "4. HAVING COUNT(*) >= 2", desc: "分组后筛桶：C3 只有 1 人不满足 >=2 被淘汰！记住：聚合条件只能放 HAVING，不能放 WHERE！" },
      { id: 5, name: "5. SELECT & ORDER BY 均分 DESC", desc: "选出展示列并按平均分从高到低排序：C1(85) → C2(78) → C4(66)。" },
      { id: 6, name: `6. LIMIT ${limitOffset}, ${limitCount}`, desc: `跳过前 ${limitOffset} 行，从第 ${limitOffset + 1} 行开始返回 ${limitCount} 行！（高亮蓝色的行就是最终输出）` }
    ];

    let stageHTML = "";
    if (step === 1) {
      stageHTML = `<table class="data-table"><tr><th>#</th><th>Sno</th><th>Cno</th><th>Grade</th></tr>
        ${rawSC.map((r, i) => `<tr><td>${i+1}</td><td>${r.Sno}</td><td>${r.Cno}</td><td>${r.Grade === null ? '<i>NULL</i>' : r.Grade}</td></tr>`).join("")}</table>`;
    } else if (step === 2) {
      stageHTML = `<table class="data-table"><tr><th>#</th><th>Sno</th><th>Cno</th><th>Grade</th></tr>
        ${rawSC.map((r, i) => `<tr class="${r.Grade === null ? 'dim-row' : ''}"><td>${i+1}</td><td>${r.Sno}</td><td>${r.Cno}</td><td>${r.Grade === null ? '<i>NULL (被过滤)</i>' : r.Grade}</td></tr>`).join("")}</table>`;
    } else {
      const grouped = [
        { Cno: "C1", cnt: 2, avg: 85.0 },
        { Cno: "C2", cnt: 3, avg: 78.0 },
        { Cno: "C3", cnt: 1, avg: 95.0 },
        { Cno: "C4", cnt: 2, avg: 66.0 }
      ];
      let list = grouped;
      if (step === 3) {
        stageHTML = `<table class="data-table"><tr><th>分组 Cno</th><th>COUNT(*) 人数</th><th>AVG(Grade) 均分</th></tr>
          ${list.map(g => `<tr><td>${g.Cno}</td><td>${g.cnt}</td><td>${g.avg}</td></tr>`).join("")}</table>`;
      } else if (step === 4) {
        stageHTML = `<table class="data-table"><tr><th>分组 Cno</th><th>COUNT(*) 人数</th><th>AVG(Grade) 均分</th><th>HAVING COUNT(*)>=2</th></tr>
          ${list.map(g => `<tr class="${g.cnt < 2 ? 'dim-row' : 'hl-row'}"><td>${g.Cno}</td><td>${g.cnt}</td><td>${g.avg}</td><td>${g.cnt >= 2 ? '✅ 保留' : '❌ 淘汰'}</td></tr>`).join("")}</table>`;
      } else {
        const sorted = list.filter(g => g.cnt >= 2).sort((a, b) => b.avg - a.avg);
        stageHTML = `<table class="data-table"><tr><th>结果行号 (0-based偏移)</th><th>Cno</th><th>人数</th><th>平均分 (DESC)</th></tr>
          ${sorted.map((g, idx) => {
            const inLimit = step === 6 ? (idx >= limitOffset && idx < limitOffset + limitCount) : true;
            return `<tr class="${step === 6 ? (inLimit ? 'hl-row' : 'dim-row') : ''}"><td>第 ${idx + 1} 行 (offset=${idx})</td><td>${g.Cno}</td><td>${g.cnt}</td><td>${g.avg}</td></tr>`;
          }).join("")}</table>`;
      }
    }

    // Join result
    const joinRows = [];
    students.forEach(s => {
      const m = scMini.find(x => x.Sno === s.Sno);
      if (m) joinRows.push({ Sno: s.Sno, Sname: s.Sname, Cno: m.Cno, Grade: m.Grade, missing: false });
      else if (joinType === "left") joinRows.push({ Sno: s.Sno, Sname: s.Sname, Cno: "NULL", Grade: "NULL", missing: true });
    });

    container.innerHTML = `
      <!-- Lab 3A: SQL Pipeline & LIMIT -->
      <div class="lab-panel">
        <div class="lab-head">
          <h3>🔬 实验一：SQL 查询真实执行顺序 & LIMIT 偏移演示器</h3>
          <span class="pill pill-green">从→哪→组→筛→选→排→限</span>
        </div>
        <div class="lab-controls">
          ${stepsMeta.map(s => `<button class="btn btn-sm ${step === s.id ? 'btn-primary' : 'btn-ghost'}" data-step="${s.id}">${s.name}</button>`).join("")}
        </div>
        ${step === 6 ? `
          <div class="lab-controls" style="align-items:center;background:rgba(15,23,42,0.6);padding:10px 14px;border-radius:10px;border:1px solid var(--border);">
            <span class="mono" style="color:#fde68a;">LIMIT</span>
            <label>偏移 offset = <strong>${limitOffset}</strong> <input type="range" id="lim-off" min="0" max="2" value="${limitOffset}"></label>
            <label>条数 count = <strong>${limitCount}</strong> <input type="range" id="lim-cnt" min="1" max="3" value="${limitCount}"></label>
            <span class="pill pill-amber">即：从第 ${limitOffset + 1} 行起取 ${limitCount} 行</span>
          </div>
        ` : ""}
        <div class="lab-stage">${stageHTML}</div>
        <div class="lab-explain">${stepsMeta[step - 1].desc}</div>
      </div>

      <!-- Lab 3B: INNER vs LEFT JOIN & VIEW Sandbox -->
      <div class="two-col">
        <div class="lab-panel">
          <div class="lab-head">
            <h3>🔬 实验二：内连接 vs 左外连接</h3>
          </div>
          <div class="lab-controls">
            <button class="btn btn-sm ${joinType === 'inner' ? 'btn-primary' : 'btn-ghost'}" data-jtype="inner">INNER JOIN (内连接)</button>
            <button class="btn btn-sm ${joinType === 'left' ? 'btn-primary' : 'btn-ghost'}" data-jtype="left">LEFT OUTER JOIN (左外连接)</button>
          </div>
          <div class="lab-stage">
            <table class="data-table">
              <tr><th>Sno</th><th>Sname</th><th>Cno</th><th>Grade</th></tr>
              ${joinRows.map(r => `<tr class="${r.missing ? 'hl-row' : ''}"><td>${r.Sno}</td><td>${r.Sname}</td><td>${r.Cno}</td><td>${r.Grade}</td></tr>`).join("")}
            </table>
          </div>
          <div class="lab-explain">${joinType === 'inner' ? '内连接只保留配对成功的学生，未选课的「王五」直接消失了！' : '左外连接强行保留左表所有学生，未选课的「王五」右表列自动补 NULL！'}</div>
        </div>

        <div class="lab-panel">
          <div class="lab-head">
            <h3>🔬 实验三：视图 (VIEW) 虚拟表实验</h3>
          </div>
          <div class="code-block" style="margin-top:0;font-size:12px;">CREATE VIEW V_CS AS
SELECT Sno, Sname, Sdept FROM Student
WHERE Sdept = 'CS' WITH CHECK OPTION;</div>
          <div class="lab-controls">
            <button class="btn btn-sm ${baseDropped ? 'btn-success' : 'btn-danger'}" id="btn-drop-base">
              ${baseDropped ? '🔄 重建基表 Student' : '💣 DROP TABLE Student (删基表)'}
            </button>
            <button class="btn btn-sm btn-warning" id="btn-check-opt">🧪 测试通过视图改 Sdept='MA'</button>
          </div>
          <div class="lab-stage" style="font-size:13px;">
            <div>📦 数据字典中视图 <span class="mono" style="color:#7dd3fc;">V_CS</span> 状态：<strong style="color:#6ee7b7;">依然存在！(视图定义未被删除)</strong></div>
            <div style="margin-top:6px;">📂 底层基表 <span class="mono">Student</span> 状态：${baseDropped ? '<strong style="color:#fda4af;">已删除！此时 SELECT * FROM V_CS 会报错！</strong>' : '<strong style="color:#6ee7b7;">正常存在，查询视图实时返回基表数据。</strong>'}</div>
          </div>
          ${checkTestMsg ? `<div class="lab-explain warn">${checkTestMsg}</div>` : ''}
        </div>
      </div>
    `;

    container.querySelectorAll("[data-step]").forEach(btn => {
      btn.onclick = () => { step = Number(btn.dataset.step); draw(); };
    });
    const offEl = container.querySelector("#lim-off");
    const cntEl = container.querySelector("#lim-cnt");
    if (offEl) offEl.oninput = (e) => { limitOffset = Number(e.target.value); draw(); };
    if (cntEl) cntEl.oninput = (e) => { limitCount = Number(e.target.value); draw(); };

    container.querySelectorAll("[data-jtype]").forEach(btn => {
      btn.onclick = () => { joinType = btn.dataset.jtype; draw(); };
    });
    container.querySelector("#btn-drop-base").onclick = () => {
      baseDropped = !baseDropped;
      checkTestMsg = "";
      draw();
    };
    container.querySelector("#btn-check-opt").onclick = () => {
      checkTestMsg = baseDropped
        ? "❌ 报错：基表 Student 已被删除，无法通过视图 V_CS 执行更新！"
        : "🛡️ 被 WITH CHECK OPTION 拦截！因为把 Sdept 改成 'MA' 后不再满足视图的 WHERE Sdept='CS' 条件，MySQL 直接拒绝本次修改！";
      draw();
    };
  }
  draw();
};
