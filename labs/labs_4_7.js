window.DBQuest = window.DBQuest || {};
window.DBQuest.labs = window.DBQuest.labs || {};

// ============================================================
// Chapter 4 Interactive Labs
// ============================================================
window.DBQuest.labs[4] = function renderLab4(container) {
  let trigEvent = "INSERT"; // INSERT | UPDATE | DELETE
  let curState = "init";    // init | declared | open | closed
  let curIdx = -1;          // -1..3

  const curRows = [
    { Sno: "2025001", Cno: "C1", Grade: 92 },
    { Sno: "2025002", Cno: "C1", Grade: 78 },
    { Sno: "2025003", Cno: "C2", Grade: 85 }
  ];

  function draw() {
    const trigInfo = {
      INSERT: {
        sql: "INSERT INTO Student(Sno, Sname) VALUES ('S09', '周九');",
        oldVal: "❌ 无 (不存在)",
        newVal: "✅ NEW.Sno='S09', NEW.Sname='周九'",
        desc: "INSERT 触发器只有 NEW（刚插入的新行），访问 OLD 会报错！"
      },
      UPDATE: {
        sql: "UPDATE Student SET Sname = '周小九' WHERE Sno = 'S09';",
        oldVal: "✅ OLD.Sno='S09', OLD.Sname='周九'",
        newVal: "✅ NEW.Sno='S09', NEW.Sname='周小九'",
        desc: "UPDATE 触发器同时拥有 OLD（修改前旧值）和 NEW（修改后新值）！"
      },
      DELETE: {
        sql: "DELETE FROM Student WHERE Sno = 'S09';",
        oldVal: "✅ OLD.Sno='S09', OLD.Sname='周小九'",
        newVal: "❌ 无 (不存在)",
        desc: "DELETE 触发器只有 OLD（被删掉的旧行），常用于级联清理关联表或记删除日志！"
      }
    }[trigEvent];

    const curVarSno = curIdx >= 0 && curIdx < curRows.length ? curRows[curIdx].Sno : "—";
    const curVarGrade = curIdx >= 0 && curIdx < curRows.length ? curRows[curIdx].Grade : "—";
    const isEOF = curIdx >= curRows.length;

    container.innerHTML = `
      <!-- Lab 4A: Function vs Procedure vs Trigger + NEW/OLD simulator -->
      <div class="lab-panel">
        <div class="lab-head">
          <h3>🔬 实验一：函数 · 存储过程 · 触发器 三剑客对照 & NEW/OLD 模拟器</h3>
          <span class="pill pill-amber">对应教材 111 / 117 页</span>
        </div>
        <div class="lab-stage" style="margin-bottom:14px;">
          <table class="data-table">
            <tr><th>特性对比</th><th>自定义函数 (FUNCTION)</th><th>存储过程 (PROCEDURE)</th><th>触发器 (TRIGGER)</th></tr>
            <tr><td><strong>参数类型</strong></td><td>全是输入参数（无 IN/OUT）</td><td>支持 IN / OUT / INOUT</td><td>无参数（靠 NEW / OLD 拿行数据）</td></tr>
            <tr><td><strong>返回值</strong></td><td>必须 RETURNS 类型 + RETURN 值</td><td>无 RETURN，用 OUT + @变量带出</td><td>无返回值</td></tr>
            <tr><td><strong>调用方式</strong></td><td class="mono" style="color:#7dd3fc;">SELECT f(实参);</td><td class="mono" style="color:#6ee7b7;">CALL p(实参, @out);</td><td style="color:#fde68a;">事件自动触发（不可手动 CALL！）</td></tr>
          </table>
        </div>

        <div class="lab-controls">
          <span style="font-size:13px;color:var(--text-muted);align-self:center;">触发器模拟事件：</span>
          <button class="btn btn-sm ${trigEvent === 'INSERT' ? 'btn-primary' : 'btn-ghost'}" data-te="INSERT">➕ 模拟 INSERT</button>
          <button class="btn btn-sm ${trigEvent === 'UPDATE' ? 'btn-primary' : 'btn-ghost'}" data-te="UPDATE">✏️ 模拟 UPDATE</button>
          <button class="btn btn-sm ${trigEvent === 'DELETE' ? 'btn-primary' : 'btn-ghost'}" data-te="DELETE">🗑️ 模拟 DELETE</button>
        </div>
        <div class="lab-stage">
          <div class="mono" style="color:#7dd3fc;margin-bottom:10px;">触发 SQL：${trigInfo.sql}</div>
          <div class="two-col">
            <div class="detail-card"><h4>OLD 伪记录（旧行）</h4><div class="mono">${trigInfo.oldVal}</div></div>
            <div class="detail-card"><h4>NEW 伪记录（新行）</h4><div class="mono">${trigInfo.newVal}</div></div>
          </div>
        </div>
        <div class="lab-explain">💡 ${trigInfo.desc}</div>
      </div>

      <!-- Lab 4B: Cursor 4-step State Machine -->
      <div class="lab-panel">
        <div class="lab-head">
          <h3>🔬 实验二：游标 (CURSOR) 四步状态机交互演示</h3>
          <span class="pill pill-purple">DECLARE → OPEN → FETCH INTO → CLOSE</span>
        </div>
        <div class="lab-controls">
          <button class="btn btn-sm ${curState === 'declared' ? 'btn-primary' : 'btn-ghost'}" id="c-dec">① DECLARE 定义游标</button>
          <button class="btn btn-sm ${curState === 'open' && curIdx === -1 ? 'btn-primary' : 'btn-ghost'}" id="c-open" ${curState === 'init' || curState === 'closed' ? 'disabled' : ''}>② OPEN 打开游标</button>
          <button class="btn btn-sm btn-warning" id="c-fetch" ${curState !== 'open' || isEOF ? 'disabled' : ''}>③ FETCH INTO 推进下一行</button>
          <button class="btn btn-sm btn-danger" id="c-close" ${curState !== 'open' ? 'disabled' : ''}>④ CLOSE 关闭游标</button>
          <button class="btn btn-sm btn-ghost" id="c-reset">↺ 重置</button>
        </div>

        <div class="lab-stage">
          <div class="two-col" style="align-items:start;">
            <div>
              <div style="font-size:13px;color:var(--text-muted);margin-bottom:6px;">
                游标状态：<strong style="color:#7dd3fc;">${
                  curState === 'init' ? '未定义 (请先点 ① DECLARE)' :
                  curState === 'declared' ? '已定义未打开 (请点 ② OPEN)' :
                  curState === 'closed' ? '已关闭并释放资源 (CLOSE 完成！)' :
                  (isEOF ? '到达末尾触发 NOT FOUND (请点 ④ CLOSE)' : (curIdx === -1 ? '已打开，指针停在首行之前 (请点 ③ FETCH INTO)' : `正在读取第 ${curIdx + 1} 行`))
                }</strong>
              </div>
              <table class="data-table">
                <tr><th>指针</th><th>Sno</th><th>Cno</th><th>Grade</th></tr>
                ${curRows.map((r, i) => `
                  <tr class="${curState === 'open' && curIdx === i ? 'hl-row' : ''}">
                    <td>${curState === 'open' && curIdx === i ? '👉 当前行' : (curState === 'open' && i < curIdx ? '✓ 已读' : '')}</td>
                    <td>${r.Sno}</td><td>${r.Cno}</td><td>${r.Grade}</td>
                  </tr>
                `).join("")}
              </table>
            </div>
            <div class="detail-card">
              <h4>📥 接收变量箱（FETCH cur INTO v_sno, v_grade）</h4>
              <div class="mono" style="margin-top:8px;">v_sno   = <strong style="color:#fde68a;">${curVarSno}</strong></div>
              <div class="mono" style="margin-top:4px;">v_grade = <strong style="color:#6ee7b7;">${curVarGrade}</strong></div>
              <div style="margin-top:10px;font-size:12px;color:var(--text-muted);">
                ${isEOF ? '🔔 触发 CONTINUE HANDLER FOR NOT FOUND → SET done = 1 → 跳出循环！' : '每点一次 FETCH INTO，指针下移一行，并把该行值装进对应变量。'}
              </div>
            </div>
          </div>
        </div>
      </div>
    `;

    container.querySelectorAll("[data-te]").forEach(btn => {
      btn.onclick = () => { trigEvent = btn.dataset.te; draw(); };
    });
    container.querySelector("#c-dec").onclick = () => { curState = "declared"; curIdx = -1; draw(); };
    container.querySelector("#c-open").onclick = () => { curState = "open"; curIdx = -1; draw(); };
    container.querySelector("#c-fetch").onclick = () => { curIdx++; draw(); };
    container.querySelector("#c-close").onclick = () => { curState = "closed"; draw(); };
    container.querySelector("#c-reset").onclick = () => { curState = "init"; curIdx = -1; draw(); };
  }
  draw();
};

// ============================================================
// Chapter 5 Interactive Labs
// ============================================================
window.DBQuest.labs[5] = function renderLab5(container) {
  let nfStage = "1nf";    // 1nf | 2nf | 3nf
  let anomaly = "none";   // none | insert | delete | update
  let decompCase = "d1";  // d1 | d2 | d3

  function draw() {
    const anomalyMsg = {
      none: "点击上方按钮，亲手感受“不规范化大宽表”的三大惨案，再点右侧按钮一键炼金拆表到 3NF！",
      insert: "💥 插入异常：新成立「AI系（系主任：刘教授）」但暂无学生，想插一行 (NULL, NULL, 'AI系', '刘教授', NULL) ⇒ 违反实体完整性（主键学号+课号为空）被拒绝！",
      delete: "💥 删除异常：数学系只有李四一名学生，李四退选 C2 被删掉这行后，整个「数学系 + 孙教授」的系部资料也人间蒸发了！",
      update: "💥 修改异常：计算机系系主任从“王教授”换成“赵教授”，必须把表里所有 CS 系学生的每一行全找出来修改，漏改一行就出现“同系两个系主任”的数据矛盾！"
    }[anomaly];

    const decompMap = {
      d1: {
        title: "分解 A：R1(A, B) 与 R2(A, C)",
        inter: "{ A }",
        diff1: "R1 − R2 = { B }",
        diff2: "R2 − R1 = { C }",
        check: "因为 F 中有 A → B，即 (R1 ∩ R2) → (R1 − R2) 成立！",
        lossless: true,
        joinRows: [
          ["a1", "b1", "c1", false],
          ["a2", "b1", "c2", false]
        ]
      },
      d2: {
        title: "分解 B：R1(A, B) 与 R2(B, C)",
        inter: "{ B }",
        diff1: "R1 − R2 = { A }",
        diff2: "R2 − R1 = { C }",
        check: "因为 F 中有 B → C，即 (R1 ∩ R2) → (R2 − R1) 成立！",
        lossless: true,
        joinRows: [
          ["a1", "b1", "c1", false],
          ["a2", "b1", "c2", false]
        ]
      },
      d3: {
        title: "分解 C：R1(A, C) 与 R2(B, C)  ⚠️ 危险陷阱！",
        inter: "{ C }",
        diff1: "R1 − R2 = { A }",
        diff2: "R2 − R1 = { B }",
        check: "求 C 的闭包 C+ = { C }，既推不出 A 也推不出 B！(R1∩R2) 不能决定任何一方剩余属性！",
        lossless: false,
        joinRows: [
          ["a1", "b1", "c1", false],
          ["a2", "b2", "c1", false],
          ["a1", "b2", "c1", true],
          ["a2", "b1", "c1", true]
        ]
      }
    }[decompCase];

    container.innerHTML = `
      <!-- Lab 5A: Normalization Alchemy 1NF -> 2NF -> 3NF -->
      <div class="lab-panel">
        <div class="lab-head">
          <h3>🔬 实验一：坏表异常实验室 & 范式演进拆表（1NF → 2NF → 3NF）</h3>
          <span class="pill pill-purple">主键 = (学号, 课程号)</span>
        </div>

        <div class="lab-controls">
          <button class="btn btn-sm ${nfStage === '1nf' ? 'btn-primary' : 'btn-ghost'}" data-nf="1nf">① 1NF（原始大宽表）</button>
          <button class="btn btn-sm ${nfStage === '2nf' ? 'btn-primary' : 'btn-ghost'}" data-nf="2nf">② 炼成 2NF（消部分依赖）</button>
          <button class="btn btn-sm ${nfStage === '3nf' ? 'btn-success' : 'btn-ghost'}" data-nf="3nf">③ 炼成 3NF（消传递依赖）</button>
        </div>

        ${nfStage === '1nf' ? `
          <div class="lab-controls">
            <button class="btn btn-sm btn-danger" data-anom="insert">💣 触发插入异常</button>
            <button class="btn btn-sm btn-danger" data-anom="delete">💣 触发删除异常</button>
            <button class="btn btn-sm btn-warning" data-anom="update">💣 触发修改异常</button>
          </div>
          <div class="lab-stage">
            <div class="svg-wrap" style="margin-bottom:10px;">
              <svg viewBox="0 0 700 105" width="680" height="100">
                <rect x="18" y="34" width="150" height="36" rx="8" fill="#1e293b" stroke="#fbbf24" stroke-width="2"/>
                <text x="93" y="57" text-anchor="middle" fill="#fde68a" font-size="13" font-weight="700">(学号, 课程号) PK</text>

                <rect x="245" y="10" width="90" height="32" rx="7" fill="#0f2942" stroke="#34d399" stroke-width="1.8"/>
                <text x="290" y="31" text-anchor="middle" fill="#6ee7b7" font-size="13">成绩</text>

                <rect x="245" y="60" width="90" height="32" rx="7" fill="#3b1d2e" stroke="#fb7185" stroke-width="1.8"/>
                <text x="290" y="81" text-anchor="middle" fill="#fda4af" font-size="13">系名</text>

                <rect x="440" y="60" width="100" height="32" rx="7" fill="#2d1f47" stroke="#c084fc" stroke-width="1.8"/>
                <text x="490" y="81" text-anchor="middle" fill="#e9d5ff" font-size="13">系主任</text>

                <line x1="168" y1="45" x2="242" y2="27" stroke="#34d399" stroke-width="2"/>
                <text x="206" y="25" fill="#6ee7b7" font-size="11">完全依赖 F</text>

                <line x1="168" y1="58" x2="242" y2="75" stroke="#fb7185" stroke-width="2" stroke-dasharray="4 3"/>
                <text x="202" y="88" fill="#fda4af" font-size="11">部分依赖 P (只靠学号!)</text>

                <line x1="335" y1="76" x2="438" y2="76" stroke="#c084fc" stroke-width="2" stroke-dasharray="4 3"/>
                <text x="386" y="68" text-anchor="middle" fill="#e9d5ff" font-size="11">传递依赖 T</text>
              </svg>
            </div>
            <table class="data-table">
              <tr><th class="pk-col">学号[PK]</th><th class="pk-col">课程号[PK]</th><th>系名</th><th>系主任</th><th>成绩</th></tr>
              <tr class="${anomaly === 'update' ? 'err-row' : ''}"><td>S1</td><td>C1</td><td>计算机系</td><td>王教授</td><td>90</td></tr>
              <tr class="${anomaly === 'update' ? 'err-row' : ''}"><td>S1</td><td>C2</td><td>计算机系</td><td>王教授</td><td>85</td></tr>
              <tr class="${anomaly === 'delete' ? 'err-row' : ''}"><td>S2</td><td>C2</td><td>数学系</td><td>孙教授</td><td>78</td></tr>
              ${anomaly === 'insert' ? `<tr class="err-row"><td><i>NULL ❌</i></td><td><i>NULL ❌</i></td><td>AI系</td><td>刘教授</td><td><i>NULL</i></td></tr>` : ''}
            </table>
          </div>
          <div class="lab-explain ${anomaly !== 'none' ? 'warn' : ''}">${anomalyMsg}</div>
        ` : nfStage === '2nf' ? `
          <div class="lab-stage">
            <div class="two-col">
              <div class="detail-card" style="border-color:#34d399">
                <h4>表1：选课 SC (已达 3NF)</h4>
                <div class="mono">SC(<u>学号, 课程号</u>, 成绩)</div>
                <p style="font-size:12.5px;color:var(--text-muted);margin:6px 0 0;">非主属性「成绩」完全依赖于 (学号, 课程号)。</p>
              </div>
              <div class="detail-card" style="border-color:#fbbf24">
                <h4>表2：学生系别表 (达到 2NF，但未到 3NF！)</h4>
                <div class="mono">Stu_Dept(<u>学号</u>, 系名, 系主任)</div>
                <p style="font-size:12.5px;color:#fde68a;margin:6px 0 0;">⚠️ 虽消除了部分依赖，但仍存在传递依赖：<br>学号 → 系名 → 系主任！</p>
              </div>
            </div>
          </div>
          <div class="lab-explain">✅ 第一步完成：把只依赖「学号」的属性抽走，消除了【部分函数依赖】→ 晋升 2NF！但「学号→系名→系主任」仍是传递依赖，请继续点「炼成 3NF」！</div>
        ` : `
          <div class="lab-stage">
            <div class="detail-grid">
              <div class="detail-card" style="border-color:#34d399">
                <h4>表1：选课 SC</h4>
                <div class="mono">SC(<u>学号, 课程号</u>, 成绩)</div>
              </div>
              <div class="detail-card" style="border-color:#34d399">
                <h4>表2：学生归属 Student</h4>
                <div class="mono">Student(<u>学号</u>, 系名[FK])</div>
              </div>
              <div class="detail-card" style="border-color:#34d399">
                <h4>表3：院系 Dept</h4>
                <div class="mono">Dept(<u>系名</u>, 系主任)</div>
              </div>
            </div>
          </div>
          <div class="lab-explain">🏆 完美达成 3NF（且也是 BCNF）！现在新成立 AI 系可以直接插进 Dept 表，换系主任只需改 Dept 表里的 1 行，冗余与三大异常全部清零！</div>
        `}
      </div>

      <!-- Lab 5B: Lossless Join Decomposition Checker -->
      <div class="lab-panel">
        <div class="lab-head">
          <h3>🔬 实验二：无损连接分解判定器（二元判定公式可视化）</h3>
          <span class="pill">已知 R(A, B, C)，F = { A → B, B → C }</span>
        </div>
        <div class="lab-controls">
          <button class="btn btn-sm ${decompCase === 'd1' ? 'btn-primary' : 'btn-ghost'}" data-dc="d1">测试 A：R1(A,B) + R2(A,C)</button>
          <button class="btn btn-sm ${decompCase === 'd2' ? 'btn-primary' : 'btn-ghost'}" data-dc="d2">测试 B：R1(A,B) + R2(B,C)</button>
          <button class="btn btn-sm ${decompCase === 'd3' ? 'btn-danger' : 'btn-ghost'}" data-dc="d3">测试 C：R1(A,C) + R2(B,C)</button>
        </div>
        <div class="lab-stage">
          <div style="font-weight:700;color:#7dd3fc;margin-bottom:10px;">${decompMap.title}</div>
          <div class="detail-grid" style="margin-top:0;">
            <div class="detail-card"><h4>① 求交集（公共列）</h4><div class="mono" style="color:#fde68a;">R1 ∩ R2 = ${decompMap.inter}</div></div>
            <div class="detail-card"><h4>② 求两边差集</h4><div class="mono">${decompMap.diff1}<br>${decompMap.diff2}</div></div>
            <div class="detail-card"><h4>③ 公式判定结果</h4><div style="font-weight:800;color:${decompMap.lossless ? '#6ee7b7' : '#fda4af'};">${decompMap.lossless ? '✅ 无损连接分解！' : '❌ 有损分解！(连接会产生虚假行)'}</div></div>
          </div>
          <div style="margin-top:12px;font-size:13px;">
            <strong>自然连接还原 R1 ⋈ R2 实测结果：</strong>
            <table class="data-table">
              <tr><th>A</th><th>B</th><th>C</th><th>状态</th></tr>
              ${decompMap.joinRows.map(r => `<tr class="${r[3] ? 'err-row' : ''}"><td>${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td><td>${r[3] ? '👻 凭空多出的虚假幽灵行！（有损）' : '✅ 原表真实行'}</td></tr>`).join("")}
            </table>
          </div>
        </div>
        <div class="lab-explain ${decompMap.lossless ? '' : 'warn'}">${decompMap.check}</div>
      </div>
    `;

    container.querySelectorAll("[data-nf]").forEach(btn => {
      btn.onclick = () => { nfStage = btn.dataset.nf; anomaly = "none"; draw(); };
    });
    container.querySelectorAll("[data-anom]").forEach(btn => {
      btn.onclick = () => { anomaly = btn.dataset.anom; draw(); };
    });
    container.querySelectorAll("[data-dc]").forEach(btn => {
      btn.onclick = () => { decompCase = btn.dataset.dc; draw(); };
    });
  }
  draw();
};

// ============================================================
// Chapter 6 Interactive Labs
// ============================================================
window.DBQuest.labs[6] = function renderLab6(container) {
  let permAction = "GRANT"; // GRANT | REVOKE
  let permPriv = "SELECT";  // SELECT | INSERT, UPDATE | ALL PRIVILEGES
  let permTarget = "school.*";
  let dumpMode = "all";     // all | -d | -t

  function draw() {
    const prep = permAction === "GRANT" ? "TO" : "FROM";
    const sqlStr = `${permAction} ${permPriv} ON ${permTarget} ${prep} user@localhost;`;

    const dumpPreview = {
      all: {
        cmd: "mysqldump -u root -p school > school_all.sql",
        body: "-- 包含 ① 建表结构 + ② 表内数据\nCREATE TABLE Student (\n  Sno CHAR(8) PRIMARY KEY,\n  Sname VARCHAR(20)\n);\nINSERT INTO Student VALUES ('S1', '张三'), ('S2', '李四');",
        note: "默认不加参数：把“房子骨架（建表结构）”和“室内家具（数据）”全部打包备份！"
      },
      "-d": {
        cmd: "mysqldump -u root -p -d school > school_struct.sql",
        body: "-- 加上 -d (--no-data)：只要骨架，不要数据！\nCREATE TABLE Student (\n  Sno CHAR(8) PRIMARY KEY,\n  Sname VARCHAR(20)\n);\n-- (没有 INSERT 语句！)",
        note: "🎯 必背考点：-d = --no-data（不要数据）⇒ 只备份【表结构】！"
      },
      "-t": {
        cmd: "mysqldump -u root -p -t school > school_data.sql",
        body: "-- 加上 -t (--no-create-info)：不要建表骨架，只要数据！\n-- (没有 CREATE TABLE 语句！)\nINSERT INTO Student VALUES ('S1', '张三'), ('S2', '李四');",
        note: "🎯 必背考点：-t = --no-create-info（不要建表语句）⇒ 只备份【数据】！"
      }
    }[dumpMode];

    container.innerHTML = `
      <!-- Lab 6A: GRANT / REVOKE Builder -->
      <div class="lab-panel">
        <div class="lab-head">
          <h3>🔬 实验一：GRANT / REVOKE 存取权限沙盒</h3>
          <span class="pill pill-rose">牢记 TO vs FROM</span>
        </div>
        <div class="lab-controls">
          <button class="btn btn-sm ${permAction === 'GRANT' ? 'btn-success' : 'btn-ghost'}" data-pa="GRANT">✅ GRANT (授权 → TO)</button>
          <button class="btn btn-sm ${permAction === 'REVOKE' ? 'btn-danger' : 'btn-ghost'}" data-pa="REVOKE">🚫 REVOKE (回收 → FROM)</button>
          <button class="btn btn-sm ${permPriv === 'SELECT' ? 'btn-primary' : 'btn-ghost'}" data-pp="SELECT">SELECT</button>
          <button class="btn btn-sm ${permPriv === 'INSERT, UPDATE' ? 'btn-primary' : 'btn-ghost'}" data-pp="INSERT, UPDATE">INSERT, UPDATE</button>
          <button class="btn btn-sm ${permPriv === 'ALL PRIVILEGES' ? 'btn-primary' : 'btn-ghost'}" data-pp="ALL PRIVILEGES">ALL PRIVILEGES</button>
        </div>
        <div class="lab-stage">
          <div style="font-size:12px;color:var(--text-muted);margin-bottom:6px;">实时生成的标准 MySQL 权限控制语句：</div>
          <div class="code-block" style="margin:0;font-size:15px;color:#7dd3fc;">${sqlStr.replace(` ${prep} `, ` <span style="color:#fde68a;font-weight:900;text-decoration:underline;">${prep}</span> `)}</div>
        </div>
        <div class="lab-explain">💡 授权用 <strong>GRANT ... ON 对象 TO 用户</strong>；收权用 <strong>REVOKE ... ON 对象 FROM 用户</strong>！</div>
      </div>

      <!-- Lab 6B: mysqldump -d vs -t Visual Comparator -->
      <div class="lab-panel">
        <div class="lab-head">
          <h3>🔬 实验二：mysqldump 备份参数（-d 结构 vs -t 数据）剖面图</h3>
          <span class="pill pill-amber">反直觉高频考坑</span>
        </div>
        <div class="lab-controls">
          <button class="btn btn-sm ${dumpMode === 'all' ? 'btn-primary' : 'btn-ghost'}" data-dm="all">完整备份（无参数）</button>
          <button class="btn btn-sm ${dumpMode === '-d' ? 'btn-warning' : 'btn-ghost'}" data-dm="-d">加 -d（只备份结构）</button>
          <button class="btn btn-sm ${dumpMode === '-t' ? 'btn-success' : 'btn-ghost'}" data-dm="-t">加 -t（只备份数据）</button>
        </div>
        <div class="lab-stage">
          <div class="mono" style="color:#fde68a;margin-bottom:8px;">$ ${dumpPreview.cmd}</div>
          <div class="code-block" style="margin:0;">${dumpPreview.body}</div>
        </div>
        <div class="lab-explain">${dumpPreview.note}</div>
      </div>
    `;

    container.querySelectorAll("[data-pa]").forEach(btn => {
      btn.onclick = () => { permAction = btn.dataset.pa; draw(); };
    });
    container.querySelectorAll("[data-pp]").forEach(btn => {
      btn.onclick = () => { permPriv = btn.dataset.pp; draw(); };
    });
    container.querySelectorAll("[data-dm]").forEach(btn => {
      btn.onclick = () => { dumpMode = btn.dataset.dm; draw(); };
    });
  }
  draw();
};

// ============================================================
// Chapter 7 Interactive Labs
// ============================================================
window.DBQuest.labs[7] = function renderLab7(container) {
  let scenario = "dirty"; // lost | dirty | unrepeat
  let lockLvl = 0;        // 0 | 1 | 2 | 3
  let deadlockFixed = false;

  const timelines = {
    lost: {
      name: "场景1：丢失修改 (Lost Update) — 初始值 A = 16",
      0: {
        prevented: false,
        verdict: "❌ 惨案发生【丢失修改】！T1 和 T2 各减了 1，结果数据库最终 A = 15（少了 1 次扣减），T1 的修改被 T2 覆盖丢失！",
        rows: [
          ["t1", "读 A = 16", ""],
          ["t2", "", "读 A = 16"],
          ["t3", "A ← A - 1 = 15，写回 A = 15", ""],
          ["t4", "", "A ← A - 1 = 15，写回 A = 15 💥(覆盖T1!)"]
        ]
      },
      1: {
        prevented: true,
        verdict: "✅ 【一级封锁协议】成功防止丢失修改！T1 更新前加 X 锁直到事务结束，T2 申请 X 锁被迫等待，等 T1 提交(A=15)后 T2 再读 15 改成 14！",
        rows: [
          ["t1", "<span class='lock-badge lock-x'>加 X 锁</span> 读 A = 16", ""],
          ["t2", "A ← 15，写回 A = 15", "<span class='lock-badge lock-wait'>申请 X 锁 → 阻塞等待</span>"],
          ["t3", "COMMIT <span class='lock-badge lock-ok'>释放 X 锁</span>", "继续等待..."],
          ["t4", "", "<span class='lock-badge lock-x'>获得 X 锁</span> 读 A = 15 → 写回 A = 14 ✅"]
        ]
      }
    },
    dirty: {
      name: "场景2：脏读 (Dirty Read) — 初始值 A = 100",
      0: {
        prevented: false,
        verdict: "❌ 惨案发生【脏读】！T2 读到了 T1 未提交的 200，随后 T1 回滚成 100，T2 拿着假数据 200 去算账了！",
        rows: [
          ["t1", "将 A 改为 200（未提交）", ""],
          ["t2", "", "读取 A = 200 💥(未提交的脏数据!)"],
          ["t3", "出错！执行 ROLLBACK，A 恢复为 100", "拿着错误的 A = 200 继续业务..."]
        ]
      },
      1: {
        prevented: false,
        verdict: "❌ 【一级协议防不住脏读！】因为一级协议只要求“写前加 X 锁”，对“读”不加任何锁！T2 直接裸读绕过了 T1 的 X 锁，依然发生脏读！",
        rows: [
          ["t1", "<span class='lock-badge lock-x'>加 X 锁</span> 将 A 改为 200（未提交）", ""],
          ["t2", "", "（一级协议读不加锁）直接读出 A = 200 💥"],
          ["t3", "ROLLBACK 恢复 A = 100 <span class='lock-badge lock-ok'>放 X 锁</span>", "已经读走脏数据！"]
        ]
      },
      2: {
        prevented: true,
        verdict: "✅ 【二级封锁协议】成功防止脏读！T2 读前必须申请 S 锁，因 T1 持有 X 锁而被迫等待，直到 T1 回滚释放 X 锁后，T2 才读到正确的 A = 100！",
        rows: [
          ["t1", "<span class='lock-badge lock-x'>加 X 锁</span> 将 A 改为 200（未提交）", ""],
          ["t2", "", "<span class='lock-badge lock-wait'>读前申 S 锁 → 被 X 锁阻塞!</span>"],
          ["t3", "ROLLBACK 恢复 A = 100 <span class='lock-badge lock-ok'>放 X 锁</span>", "等待结束..."],
          ["t4", "", "<span class='lock-badge lock-s'>获 S 锁</span> 读到正确 A = 100 <span class='lock-badge lock-ok'>读完放 S 锁</span> ✅"]
        ]
      }
    },
    unrepeat: {
      name: "场景3：不可重复读 (Non-repeatable Read) — 初始值 A = 100",
      0: {
        prevented: false,
        verdict: "❌ 惨案发生【不可重复读】！T1 在同一个事务里前后两次读 A，一次是 100，一次变成 200！",
        rows: [
          ["t1", "第 1 次读 A = 100", ""],
          ["t2", "", "将 A 改为 200 并 COMMIT"],
          ["t3", "第 2 次读 A = 200 💥(与第一次不一致!)", ""]
        ]
      },
      1: {
        prevented: false,
        verdict: "❌ 【一级协议防不住不可重复读！】读不加锁，T2 随时可以修改提交。",
        rows: [
          ["t1", "第 1 次读 A = 100（无锁）", ""],
          ["t2", "", "<span class='lock-badge lock-x'>加 X 锁</span> 改 A=200 → COMMIT <span class='lock-badge lock-ok'>放 X 锁</span>"],
          ["t3", "第 2 次读 A = 200 💥", ""]
        ]
      },
      2: {
        prevented: false,
        verdict: "❌ 【二级协议仍防不住不可重复读！】因为二级协议规定“读完就立即释放 S 锁”，空档期 T2 趁机加上 X 锁改掉了数据！",
        rows: [
          ["t1", "<span class='lock-badge lock-s'>加 S 锁</span> 读 A=100 → <span class='lock-badge lock-ok'>读完立刻放 S 锁!</span>", ""],
          ["t2", "", "趁空档 <span class='lock-badge lock-x'>加 X 锁</span> 改 A=200 → COMMIT 放锁"],
          ["t3", "<span class='lock-badge lock-s'>再加 S 锁</span> 读到 A = 200 💥(两次不同!)", ""]
        ]
      },
      3: {
        prevented: true,
        verdict: "✅ 【三级封锁协议】完美终结三大并发错误！T1 读前加 S 锁并【一直持有到事务结束】，T2 想改数据时申请 X 锁被堵在门外，保证 T1 两次读取结果完全一致！",
        rows: [
          ["t1", "<span class='lock-badge lock-s'>加 S 锁(持至结束!)</span> 第 1 次读 A = 100", ""],
          ["t2", "", "<span class='lock-badge lock-wait'>申 X 锁改 A → 被 S 锁阻塞等待!</span>"],
          ["t3", "第 2 次读 A = 100 ✅ → COMMIT <span class='lock-badge lock-ok'>放 S 锁</span>", "继续等待..."],
          ["t4", "", "<span class='lock-badge lock-x'>获得 X 锁</span> 改 A = 200 → COMMIT ✅"]
        ]
      }
    }
  };

  function getSceneData() {
    const s = timelines[scenario];
    if (s[lockLvl]) return s[lockLvl];
    // For higher lock levels that already prevented earlier bugs, fallback to the highest defined level
    const keys = Object.keys(s).filter(k => !isNaN(k)).map(Number).sort((a,b) => b - a);
    for (const k of keys) {
      if (k <= lockLvl) return s[k];
    }
    return s[0];
  }

  function draw() {
    const data = getSceneData();
    container.innerHTML = `
      <!-- Lab 7A: Concurrency & 3-Level Lock Protocol Timeline Simulator -->
      <div class="lab-panel">
        <div class="lab-head">
          <h3>🔬 实验一：并发冲突 & 三级封锁协议 互动时间轴模拟器</h3>
          <span class="pill pill-amber">几级协议防几个错误！</span>
        </div>

        <div class="lab-controls">
          <span style="font-size:13px;color:var(--text-muted);align-self:center;">选择事故场景：</span>
          <button class="btn btn-sm ${scenario === 'lost' ? 'btn-primary' : 'btn-ghost'}" data-sc="lost">1. 丢失修改</button>
          <button class="btn btn-sm ${scenario === 'dirty' ? 'btn-primary' : 'btn-ghost'}" data-sc="dirty">2. 脏读</button>
          <button class="btn btn-sm ${scenario === 'unrepeat' ? 'btn-primary' : 'btn-ghost'}" data-sc="unrepeat">3. 不可重复读</button>
        </div>

        <div class="lab-controls">
          <span style="font-size:13px;color:var(--text-muted);align-self:center;">开启封锁协议：</span>
          <button class="btn btn-sm ${lockLvl === 0 ? 'btn-danger' : 'btn-ghost'}" data-ll="0">🔓 无锁 (裸奔)</button>
          <button class="btn btn-sm ${lockLvl === 1 ? 'btn-warning' : 'btn-ghost'}" data-ll="1">🔒 一级封锁</button>
          <button class="btn btn-sm ${lockLvl === 2 ? 'btn-primary' : 'btn-ghost'}" data-ll="2">🔒🔒 二级封锁</button>
          <button class="btn btn-sm ${lockLvl === 3 ? 'btn-success' : 'btn-ghost'}" data-ll="3">🔒🔒🔒 三级封锁</button>
        </div>

        <div class="lab-stage">
          <div style="font-weight:700;color:#7dd3fc;margin-bottom:8px;">${timelines[scenario].name}</div>
          <table class="timeline-table">
            <tr><th style="width:60px;">时刻</th><th>事务 T1</th><th>事务 T2</th></tr>
            ${data.rows.map(r => `<tr><td class="mono">${r[0]}</td><td>${r[1]}</td><td>${r[2]}</td></tr>`).join("")}
          </table>
        </div>
        <div class="lab-explain ${data.prevented ? '' : 'warn'}">${data.verdict}</div>
      </div>

      <!-- Lab 7B: Lock Compatibility Matrix + Deadlock Cycle Breaker -->
      <div class="two-col">
        <div class="lab-panel">
          <div class="lab-head">
            <h3>🔬 实验二：X 锁 / S 锁 相容矩阵</h3>
          </div>
          <table class="data-table">
            <tr><th>T1 已加锁 \ T2 请求锁</th><th>请求 S 锁 (读)</th><th>请求 X 锁 (写)</th></tr>
            <tr><td><strong>已有 S 锁 (共享锁)</strong></td><td style="color:#6ee7b7;font-weight:700;">✅ Y (相容，可同读)</td><td style="color:#fda4af;font-weight:700;">❌ N (互斥，需等待)</td></tr>
            <tr><td><strong>已有 X 锁 (排他锁)</strong></td><td style="color:#fda4af;font-weight:700;">❌ N (互斥，需等待)</td><td style="color:#fda4af;font-weight:700;">❌ N (互斥，需等待)</td></tr>
          </table>
          <div class="lab-explain">口诀：只有【S 遇 S】才能一起玩，只要沾上【X 锁】就绝对排他独占！</div>
        </div>

        <div class="lab-panel">
          <div class="lab-head">
            <h3>🔬 实验三：死锁等待环图 & 解除演示</h3>
          </div>
          <div class="lab-stage" style="text-align:center;">
            <svg viewBox="0 0 360 135" width="340" height="128">
              <defs>
                <marker id="arrRed" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
                  <path d="M0,0 L0,6 L7,3 z" fill="#fb7185"/>
                </marker>
                <marker id="arrGreen" markerWidth="8" markerHeight="8" refX="6" refY="3" orient="auto">
                  <path d="M0,0 L0,6 L7,3 z" fill="#34d399"/>
                </marker>
              </defs>
              <circle cx="75" cy="68" r="28" fill="#1e293b" stroke="${deadlockFixed ? '#34d399' : '#38bdf8'}" stroke-width="2.5"/>
              <text x="75" y="73" text-anchor="middle" fill="#f8fafc" font-size="16" font-weight="800">T1</text>

              <circle cx="285" cy="68" r="28" fill="#1e293b" stroke="${deadlockFixed ? '#64748b' : '#fb7185'}" stroke-width="2.5" stroke-dasharray="${deadlockFixed ? '5 4' : ''}"/>
              <text x="285" y="73" text-anchor="middle" fill="${deadlockFixed ? '#64748b' : '#f8fafc'}" font-size="16" font-weight="800">${deadlockFixed ? 'T2(已撤销)' : 'T2'}</text>

              ${deadlockFixed ? `
                <text x="180" y="65" text-anchor="middle" fill="#6ee7b7" font-size="13" font-weight="700">🔓 T2 释放 R2，等待环打破！</text>
                <text x="180" y="88" text-anchor="middle" fill="#94a3b8" font-size="12">T1 拿到 R2 顺利运行至 COMMIT</text>
              ` : `
                <path d="M105,52 Q180,10 255,52" fill="none" stroke="#fb7185" stroke-width="2.4" marker-end="url(#arrRed)"/>
                <text x="180" y="24" text-anchor="middle" fill="#fda4af" font-size="12">T1 占着 R1，等 T2 放 R2</text>
                <path d="M255,84 Q180,126 105,84" fill="none" stroke="#fb7185" stroke-width="2.4" marker-end="url(#arrRed)"/>
                <text x="180" y="124" text-anchor="middle" fill="#fda4af" font-size="12">T2 占着 R2，等 T1 放 R1</text>
              `}
            </svg>
          </div>
          <div class="lab-controls" style="margin-top:10px;margin-bottom:0;">
            <button class="btn btn-sm ${deadlockFixed ? 'btn-ghost' : 'btn-danger'}" id="btn-fix-dl">
              ${deadlockFixed ? '↺ 重新制造死锁环' : '⚡ 撤销代价最小事务 T2 解除死锁'}
            </button>
          </div>
        </div>
      </div>
    `;

    container.querySelectorAll("[data-sc]").forEach(btn => {
      btn.onclick = () => { scenario = btn.dataset.sc; draw(); };
    });
    container.querySelectorAll("[data-ll]").forEach(btn => {
      btn.onclick = () => { lockLvl = Number(btn.dataset.ll); draw(); };
    });
    container.querySelector("#btn-fix-dl").onclick = () => {
      deadlockFixed = !deadlockFixed;
      draw();
    };
  }
  draw();
};
