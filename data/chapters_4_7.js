window.DBQuest = window.DBQuest || {};
window.DBQuest.chapters = window.DBQuest.chapters || [];

window.DBQuest.chapters.push(
  {
    id: 4,
    code: "CH-04",
    title: "第四关：自动化机关城",
    subtitle: "自定义函数、存储过程(IN/OUT)、触发器(BEFORE/AFTER)、游标四步法",
    color: "#fbbf24",
    icon: "⚙️",
    tags: ["DELIMITER @@", "FUNCTION", "PROCEDURE IN/OUT", "TRIGGER", "游标4步"],
    summary: "攻克 MySQL 编程四大机关：为什么必须改结束符？函数和存储过程有什么区别？触发器怎么自动联动？游标四步怎么背不丢分？",
    guides: [
      {
        id: "c4-g1",
        title: "前置核心：为什么必须写 DELIMITER @@ ？",
        examTypes: ["填空", "判断", "应用题"],
        analogy: "平时按分号 `;` 就像聊天按「回车发送」。写函数/存储过程/触发器里面有很多行带 `;` 的语句，如果不先把“发送键”临时改成 `@@`，MySQL 看到第一个 `;` 就会提前提交报错！写完再改回 `;`。",
        code: "DELIMITER @@            -- ① 临时把语句结束符改成 @@（也常用 // 或 $$）\nCREATE ... \nBEGIN\n  ... ;                 -- 内部的分号不会提前结束整个定义\nEND @@                  -- ② 用 @@ 告诉 MySQL：整段定义写完了！\nDELIMITER ;             -- ③ 恢复默认分号结束符",
        trap: "在应用题手写函数、存储过程或触发器时，开头 `DELIMITER @@`、结尾 `END @@` 与恢复 `DELIMITER ;` 往往是独立得分点，千万别漏！"
      },
      {
        id: "c4-g2",
        title: "自定义函数 (FUNCTION) — 必须有且仅有一个返回值",
        examTypes: ["填空", "选择", "应用题"],
        analogy: "像数学里的 f(x)：丢进去原料（参数），必须吐出一个结果值（RETURN），且可以直接嵌在 SELECT 语句里当计算器用！",
        code: "DELIMITER @@\nCREATE FUNCTION f_get_grade(p_sno CHAR(8), p_cno CHAR(4))\nRETURNS INT             -- 声明返回值类型（注意是 RETURNS 带 S！）\nDETERMINISTIC           -- 声明确定性（同样输入给同样输出，开启binlog时常需写）\nBEGIN\n  DECLARE v_grade INT;\n  SELECT Grade INTO v_grade FROM SC\n  WHERE Sno = p_sno AND Cno = p_cno;\n  RETURN v_grade;       -- 真正返回值（注意是 RETURN 不带 S！）\nEND @@\nDELIMITER ;\n\n-- 执行调用方式：用 SELECT 调用！\nSELECT f_get_grade('2025001', 'C1');",
        cards: [
          { h: "RETURNS vs RETURN", p: "头部声明类型用 RETURNS（有 S）；函数体内返回具体值用 RETURN（无 S）！" },
          { h: "调用方式", p: "函数用【SELECT 函数名(实参);】执行，不能用 CALL！" },
          { h: "参数特点", p: "函数参数默认全是输入参数（不能写 IN/OUT 修饰符），且必须有 RETURN 语句。" }
        ],
        trap: "超级易错细节：把函数调用写成 `CALL f(...)`（错！CALL 是存储过程专用的），或者漏写 `RETURNS` 后面的 `S`。"
      },
      {
        id: "c4-g3",
        title: "存储过程 (PROCEDURE) — IN / OUT 参数与 @用户变量（教材111页第3题）",
        examTypes: ["选择", "填空", "应用题"],
        analogy: "存储过程就像一个「全自动业务脚本机器人」：可以不返回值，也可以通过 OUT 参数往外递多个结果，调用时必须拿个带 `@` 的小盒子（用户变量）在外面接着！",
        code: "-- 示例（紧扣教材111页第3题风格）：输入学号，通过 OUT 参数带出该生选课门数\nDELIMITER @@\nCREATE PROCEDURE p_count_course(IN p_sno CHAR(8), OUT p_cnt INT)\nBEGIN\n  SELECT COUNT(*) INTO p_cnt\n  FROM SC\n  WHERE Sno = p_sno;\nEND @@\nDELIMITER ;\n\n-- 调用方式：CALL 过程名(实参, @用户变量)\nCALL p_count_course('2025001', @cnt);\n-- 查看 OUT 参数带出来的结果：\nSELECT @cnt;",
        cards: [
          { h: "三种参数模式", p: "• IN（默认）：输入参数，把值传进去。\n• OUT：输出参数，过程内部赋值，把结果带出来。\n• INOUT：既能传进去也能改完带出来。" },
          { h: "调用与取值", p: "必须用 【CALL 过程名(实参, @变量);】 调用！OUT 参数位置必须传【用户变量（以 @ 开头，如 @res）】，不能传常量！" },
          { h: "函数 vs 存储过程核心对比", p: "函数：RETURNS + RETURN + SELECT调用；\n存储过程：IN/OUT参数 + 无RETURN + CALL调用。" }
        ],
        mnemonic: "区分口诀：「函数有S(RETURNS)用SELECT，过程有IN/OUT用CALL加@接」。"
      },
      {
        id: "c4-g4",
        title: "触发器 (TRIGGER) — 事件驱动的隐形哨兵（教材117页第1题）",
        examTypes: ["选择", "填空", "判断", "应用题"],
        analogy: "触发器就像商场自动门感应器：你不用手动叫它（不能 CALL 也不能 SELECT），只要有人对某张表执行了 INSERT / UPDATE / DELETE，感应器就会在动作「之前(BEFORE)」或「之后(AFTER)」自动对每一行(FOR EACH ROW)执行预设代码！",
        code: "-- 示例（紧扣教材117页第1题风格）：删除学生时，自动把他的选课记录也删掉（或记日志）\nDELIMITER @@\nCREATE TRIGGER t_del_student\nAFTER DELETE              -- 触发时间(BEFORE/AFTER) + 触发事件(INSERT/DELETE/UPDATE)\nON Student                -- 绑定在哪张表上\nFOR EACH ROW              -- 行级触发器（每影响一行触发一次）\nBEGIN\n  DELETE FROM SC WHERE Sno = OLD.Sno;\nEND @@\nDELIMITER ;\n\n-- 执行方式：不需要手动调用！当你执行下面语句时自动触发：\nDELETE FROM Student WHERE Sno = '2025001';",
        cards: [
          { h: "触发 6 种组合", p: "触发时间（BEFORE / AFTER）× 触发事件（INSERT / DELETE / UPDATE）= 6 种触发时机。" },
          { h: "NEW 与 OLD 伪记录（超级重要！）", p: "• INSERT 触发器：只有 NEW（代表新插入的那一行）。\n• DELETE 触发器：只有 OLD（代表刚被删掉的那一行）。\n• UPDATE 触发器：既有 OLD（修改前），又有 NEW（修改后）！" }
        ],
        trap: "判断题常考：① 触发器可以通过 `CALL 触发器名()` 调用 → 【错！只能由对应的 INSERT/UPDATE/DELETE 事件自动激活】！② INSERT 触发器中可以使用 `OLD.字段` → 【错！插入前没有旧行，只有 NEW】。"
      },
      {
        id: "c4-g5",
        title: "游标 (CURSOR) — 逐行扫描结果集的四步标准流程",
        examTypes: ["选择", "填空", "判断"],
        analogy: "SQL 查询一次吐出一整张表，但变量一次只能装一行。游标就像「书签指针」：先定义书签指哪份查询(DECLARE) → 翻开书(OPEN) → 一行一行往下挪并抄到变量里(FETCH INTO) → 看完合上书(CLOSE)！",
        code: "-- 游标标准四步法（在存储过程/函数内部使用）：\nDECLARE done INT DEFAULT 0;\nDECLARE v_sno CHAR(8);\nDECLARE v_grade INT;\n\n-- 第1步：定义游标 (DECLARE)\nDECLARE cur_sc CURSOR FOR SELECT Sno, Grade FROM SC;\nDECLARE CONTINUE HANDLER FOR NOT FOUND SET done = 1;\n\n-- 第2步：打开游标 (OPEN)\nOPEN cur_sc;\n\nread_loop: LOOP\n  -- 第3步：推进游标，读取当前行存入变量 (FETCH ... INTO)\n  FETCH cur_sc INTO v_sno, v_grade;\n  IF done = 1 THEN LEAVE read_loop; END IF;\n  -- 这里处理 v_sno, v_grade ...\nEND LOOP;\n\n-- 第4步：关闭游标释放内存 (CLOSE)\nCLOSE cur_sc;",
        mnemonic: "游标四步顺序死背口诀：「定(DECLARE) → 开(OPEN) → 取(FETCH INTO) → 关(CLOSE)」！"
      }
    ],
    questions: [
      {
        id: "c4-q1",
        type: "choice",
        tag: "函数与存储过程调用",
        stem: "在 MySQL 中，调用自定义函数 f_sum(10) 和调用带输出参数的存储过程 p_stat('CS', @total) 的正确方式分别是（ ）。",
        options: [
          "CALL f_sum(10); 和 SELECT p_stat('CS', @total);",
          "SELECT f_sum(10); 和 CALL p_stat('CS', @total);",
          "EXEC f_sum(10); 和 RUN p_stat('CS', @total);",
          "两者都必须使用 CALL 调用"
        ],
        answer: 1,
        explain: "自定义函数使用 SELECT 函数名(实参) 调用；存储过程使用 CALL 过程名(实参, @用户变量) 调用。"
      },
      {
        id: "c4-q2",
        type: "fill",
        tag: "游标四步法",
        stem: "使用游标的四个标准步骤依次是：定义游标（DECLARE）、打开游标（OPEN）、推进游标读取数据（__________）、关闭游标（CLOSE）。（填英文关键字，两个词空格隔开）",
        answers: ["FETCH INTO", "fetch into", "FETCH ... INTO", "FETCH"],
        placeholder: "例如：FETCH INTO",
        explain: "游标四步严格顺序：DECLARE（定义）→ OPEN（打开）→ FETCH ... INTO（推进并读取到变量）→ CLOSE（关闭）。"
      },
      {
        id: "c4-q3",
        type: "judge",
        tag: "触发器执行机制",
        stem: "判断题：触发器创建完成后，既可以由表上的 INSERT/UPDATE/DELETE 事件自动触发，也可以通过 CALL 触发器名() 手动执行。",
        answer: false,
        explain: "错误！触发器【不能】被用户用 CALL 或 SELECT 直接调用，只能由绑定的表上发生对应的触发事件（INSERT/UPDATE/DELETE）时由 DBMS 自动激活执行。"
      },
      {
        id: "c4-q4",
        type: "choice",
        tag: "触发器 NEW / OLD",
        stem: "在 MySQL 的触发器中，关于伪记录 NEW 和 OLD 的使用，下列说法正确的是（ ）。",
        options: [
          "INSERT 触发器中同时有 NEW 和 OLD",
          "DELETE 触发器中只有 OLD，没有 NEW",
          "UPDATE 触发器中只有 NEW，没有 OLD",
          "触发器中必须把 FOR EACH ROW 写成 FOR EACH TABLE"
        ],
        answer: 1,
        explain: "INSERT 只有 NEW（新行）；DELETE 只有 OLD（被删的旧行）；UPDATE 既有 OLD（改前）又有 NEW（改后）。MySQL 触发器仅支持行级触发 FOR EACH ROW。"
      },
      {
        id: "c4-q5",
        type: "choice",
        tag: "OUT 参数",
        stem: "执行带有 OUT 参数的存储过程 CREATE PROCEDURE p_avg(IN c CHAR(4), OUT a DECIMAL(5,2)) 时，下列调用语法正确的是（ ）。",
        options: [
          "CALL p_avg('C1', 85.0);",
          "CALL p_avg('C1', @avg_val);",
          "SELECT p_avg('C1', @avg_val);",
          "CALL p_avg(@c, 85.0);"
        ],
        answer: 1,
        explain: "OUT 参数用于把过程内部的运算结果传出来，因此在 CALL 时必须传入一个以 @ 开头的用户变量（如 @avg_val），不能传入常量 85.0。"
      },
      {
        id: "c4-q6",
        type: "essay",
        tag: "存储过程应用题（教材111页第3题风格）",
        stem: "【应用题】请编写一个 MySQL 存储过程 p_stu_avg：接收一个输入参数 IN p_sno CHAR(8)（学号），并通过输出参数 OUT p_avg DECIMAL(5,2) 返回该学生在 SC 表中的平均成绩，并写出调用语句和查看结果语句。",
        tokens: ["DELIMITER @@", "CREATE PROCEDURE p_stu_avg(IN p_sno CHAR(8), OUT p_avg DECIMAL(5,2))", "BEGIN", "SELECT AVG(Grade) INTO p_avg FROM SC WHERE Sno = p_sno;", "END @@", "DELIMITER ;", "CALL p_stu_avg('2025001', @res);", "SELECT @res;"],
        keywords: [["DELIMITER"], ["CREATE PROCEDURE"], ["IN", "OUT"], ["AVG", "INTO"], ["CALL", "@"]],
        sampleAnswer: "DELIMITER @@\nCREATE PROCEDURE p_stu_avg(IN p_sno CHAR(8), OUT p_avg DECIMAL(5,2))\nBEGIN\n  SELECT AVG(Grade) INTO p_avg\n  FROM SC\n  WHERE Sno = p_sno;\nEND @@\nDELIMITER ;\n\nCALL p_stu_avg('2025001', @res);\nSELECT @res;",
        explain: "得分点拆解：① DELIMITER @@ 与 DELIMITER ;；② CREATE PROCEDURE 名称(IN ..., OUT ...)；③ BEGIN ... SELECT AVG(Grade) INTO p_avg FROM SC WHERE Sno = p_sno; ... END @@；④ CALL 传入 @用户变量 + SELECT @用户变量。"
      }
    ]
  },
  {
    id: 5,
    code: "CH-05",
    title: "第五关：范式炼金塔",
    subtitle: "数据冗余与三大异常、完全/部分/传递函数依赖、1NF~BCNF、无损连接分解判定",
    color: "#c084fc",
    icon: "🧪",
    tags: ["三大操作异常", "完全/部分/传递依赖", "1NF/2NF/3NF/BCNF", "无损连接分解"],
    summary: "把抽象的关系规范化彻底讲透！亲眼见识坏表有多坑、一步步把大宽表炼成 3NF/BCNF，并用一条黄金公式秒杀无损分解题。",
    guides: [
      {
        id: "c5-g1",
        title: "为什么需要规范化？—— 数据冗余与三大操作异常",
        examTypes: ["选择", "填空", "简答"],
        analogy: "如果把「学生、所在系、系主任、选修课程、成绩」全硬塞进同一张 Excel 大表里，一个学生选 10 门课，他的系名和系主任就得重复抄 10 遍！不仅浪费空间，增删改全都会出离谱的事故。",
        cards: [
          { h: "根源：数据冗余过大", p: "同一个事实（如“CS系的系主任是王教授”）被反复存储几十甚至几千次。" },
          { h: "1. 插入异常 (Insertion Anomaly)", p: "该插的数据插不进去！例：学校新成立了「人工智能系」，但还没招到学生（学号为空，违反实体完整性），导致新系信息根本存不进这张表！" },
          { h: "2. 删除异常 (Deletion Anomaly)", p: "不该删的数据被连带删光了！例：某系最后一名学生毕业被删除，结果连带把这个系和系主任的信息也彻底抹掉了！" },
          { h: "3. 修改异常 (Update Anomaly)", p: "改一处要改一万处，漏改就矛盾！例：CS系换了新系主任，必须把所有 CS 系学生选课的几千行全改一遍，少改一行数据就不一致！" }
        ],
        mnemonic: "坏表四宗罪：「一冗余（空间浪费），三异常（插不进、删带走、改不全）」。"
      },
      {
        id: "c5-g2",
        title: "函数依赖三兄弟：完全、部分、传递函数依赖",
        examTypes: ["选择", "填空", "应用题"],
        analogy: "X → Y 意思是「知道了 X，就能唯一确定 Y」（好比知道学号就能唯一确定姓名）。接下来看 Y 到底依赖 X 的全部、还是只依赖 X 的一小块、还是绕了个弯！",
        cards: [
          {
            h: "1. 完全函数依赖 (X —F→ Y)",
            p: "X → Y，并且对于 X 的【任何真子集 X'】，都不能决定 Y（缺一不可！）。\n例：(学号, 课程号) —F→ 成绩。只知道学号不知道课号查不到成绩，只知道课号不知道学号也查不到，缺一不可！"
          },
          {
            h: "2. 部分函数依赖 (X —P→ Y)",
            p: "X → Y，但存在 X 的某个【真子集 X'】也能决定 Y（说明 X 里有“蹭车”的多余字段，前提是 X 必须是组合属性！）。\n例：(学号, 课程号) —P→ 姓名。因为光靠真子集「学号」就能决定姓名，根本不需要课程号！"
          },
          {
            h: "3. 传递函数依赖 (X —T→ Z)",
            p: "如果 X → Y，且 Y ⊄ X，Y ↛ X（不能互推！），同时 Y → Z（Z ⊄ Y），则称 Z 传递函数依赖于 X。\n例：学号 → 系名，系名 ↛ 学号，系名 → 系主任 ⇒ 学号 —T→ 系主任！"
          }
        ],
        trap: "特别注意！如果 Y → X 也成立（例如学号 ↔ 身份证号是一一对应互推的），那么「学号 → 身份证号 → 姓名」是【直接依赖】，不是传递依赖！传递依赖要求 Y ↛ X！"
      },
      {
        id: "c5-g3",
        title: "四大范式演进阶梯：1NF → 2NF → 3NF → BCNF（核心必考！）",
        examTypes: ["选择", "填空", "判断", "应用题"],
        analogy: "规范化就像提纯炼金：每一级范式都在消灭一种讨厌的依赖！记住「每一级都严格包含上一级」：BCNF ⊂ 3NF ⊂ 2NF ⊂ 1NF。",
        cards: [
          {
            h: "第一范式 (1NF) — 原子性门槛",
            p: "定义：关系中每一个分量（单元格）都是【不可再分的数据项】（不能表里套小表，不能一格填多个值）。关系数据库最基本的底线。"
          },
          {
            h: "第二范式 (2NF) — 消灭【非主属性】的【部分依赖】",
            p: "定义：满足 1NF，且每一个【非主属性】都【完全函数依赖】于任何一个候选码。\n⚡ 秒杀技巧：如果一张表的候选码全都是【单个属性】（不是组合主键），那么不可能有“真子集”，满足 1NF 就【必然满足 2NF】！"
          },
          {
            h: "第三范式 (3NF) — 消灭【非主属性】的【传递依赖】",
            p: "定义：满足 2NF，且每一个【非主属性】既不部分依赖、也不【传递依赖】于任何候选码。（换句话说：非主属性不能依赖另一个非主属性！）"
          },
          {
            h: "BCNF (巴斯-科德范式) — 消灭【一切（含主属性）】的坏依赖",
            p: "定义：满足 1NF，且对于每一个非平凡函数依赖 X → Y（Y ⊄ X），决定因素【X 都必须包含一个候选码】（即每个箭头左边都是超码）！\n与 3NF 的区别：3NF 只管“非主属性”，可能还残留“主属性对码的部分/传递依赖”；BCNF 连主属性一起彻底肃清！"
          }
        ],
        mnemonic: "四范式通关咒语：\n1NF：列不可分；\n2NF：消非主部分；\n3NF：消非主传递；\nBCNF：箭头左边全是码（超码）！"
      },
      {
        id: "c5-g4",
        title: "如何判断分解是否「无损连接」？（二元公式 + Chase法）",
        examTypes: ["选择", "判断", "应用题"],
        analogy: "把一张大表拆成两张小表 R1 和 R2 后，再把它们自然连接 R1 ⋈ R2 拼回去：如果拼回去跟原表【一模一样】（没有多出虚假组合行），就叫无损连接；如果多出了本来不存在的“幽灵行”，就是有损分解！",
        cards: [
          {
            h: "🏆 二元分解万能判定定理（考试 90% 考这个！）",
            p: "把关系 R 分解为两个子模式 ρ = {R1, R2}，该分解具有无损连接性的【充要条件】是：\n  (R1 ∩ R2) → (R1 − R2)  ∈ F+\n  或者\n  (R1 ∩ R2) → (R2 − R1)  ∈ F+\n白话翻译：先找 R1 和 R2 的【公共属性集】，求它在 F 下的闭包！只要这个公共属性集能推导出【R1剩下的全部属性】或者【R2剩下的全部属性】（即公共属性是其中至少一张表的超码），就一定是无损分解！"
          },
          {
            h: "⚡ 实战秒算例子",
            p: "已知 R(A, B, C)，F = {A → B}。\n• 分解①：R1(A, B) 和 R2(A, C)\n  公共属性 R1∩R2 = {A}。因为 A → B，而 R1−R2 = {B}，满足 (R1∩R2)→(R1−R2) ⇒ 【无损连接】！\n• 分解②：R1(A, B) 和 R2(B, C)\n  公共属性 R1∩R2 = {B}。查 F 发现 B 既推不出 A 也推不出 C ⇒ 【有损分解】！"
          },
          {
            h: "多元分解（3个及以上子表）：表格法 (Chase 算法)",
            p: "① 画表：行=子模式 R_i，列=属性 A_j。若 A_j ∈ R_i 填 a_j，否则填 b_{ij}。\n② 反复扫描 F 中每条依赖 X → Y：若某两行在 X 列的值完全相同，则把它们在 Y 列的值改一致（优先改为 a_j）。\n③ 只要出现【一整行全都是 a_1, a_2, ..., a_n】，立刻停止 ⇒ 【无损连接】；否则有损。"
          }
        ],
        mnemonic: "二元无损判定口诀：「先找交集(公共列)，看它能不能决定左边剩下的，或右边剩下的；能定其一就无损！」"
      }
    ],
    questions: [
      {
        id: "c5-q1",
        type: "choice",
        tag: "操作异常",
        stem: "在未规范化的表 S_Dept(学号, 姓名, 系号, 系名, 系主任) 中，新成立了一个系但暂时还没有招收学生，由于“学号”作为主键不能为空而无法将该系存入表中。这属于（ ）。",
        options: ["数据冗余", "插入异常", "删除异常", "修改异常"],
        answer: 1,
        explain: "应当插入的数据（新系信息）因为主键（学号）缺失而插不进去，这正是典型的【插入异常】。"
      },
      {
        id: "c5-q2",
        type: "choice",
        tag: "范式判定",
        stem: "设有关系模式 SC_Info(学号, 课程号, 姓名, 成绩)，其主键为 (学号, 课程号)，且存在函数依赖 学号 → 姓名。则该关系模式最高属于（ ）。",
        options: ["1NF", "2NF", "3NF", "BCNF"],
        answer: 0,
        explain: "非主属性「姓名」只依赖于组合主键 (学号, 课程号) 的一部分（学号），存在【非主属性对码的部分函数依赖】！因此不满足 2NF，最高只属于 1NF。"
      },
      {
        id: "c5-q3",
        type: "choice",
        tag: "传递函数依赖与3NF",
        stem: "设有关系模式 Student(学号, 姓名, 系号, 系主任)，主键为「学号」，函数依赖为：学号 → 姓名，学号 → 系号，系号 → 系主任（系号 ↛ 学号）。该关系模式最高属于（ ）。",
        options: ["1NF", "2NF", "3NF", "BCNF"],
        answer: 1,
        explain: "主键是单属性「学号」，不可能有部分依赖，所以满足 2NF；但存在传递依赖「学号 → 系号 → 系主任」（非主属性依赖非主属性），因此不满足 3NF，最高属于 2NF！"
      },
      {
        id: "c5-q4",
        type: "judge",
        tag: "2NF 秒杀规律",
        stem: "判断题：如果一个满足 1NF 的关系模式，其所有候选码都是由单个属性组成的，那么它一定满足 2NF。",
        answer: true,
        explain: "正确！部分函数依赖的前提是码包含 2 个及以上属性（才能存在非空真子集）。单属性候选码不存在非空真子集，因此一定没有部分依赖，满足 1NF 就必然满足 2NF！"
      },
      {
        id: "c5-q5",
        type: "choice",
        tag: "无损连接分解判定",
        stem: "设有关系模式 R(A, B, C)，函数依赖集 F = {A → B, B → C}。下列哪种分解【不是】无损连接分解？（ ）",
        options: [
          "ρ1 = { R1(A, B), R2(A, C) }",
          "ρ2 = { R1(A, B), R2(B, C) }",
          "ρ3 = { R1(A, C), R2(B, C) }",
          "以上都是无损连接分解"
        ],
        answer: 2,
        explain: "逐一用二元公式验证：\n• ρ1 交集={A}，A→B(=R1−R2) ⇒ 无损；\n• ρ2 交集={B}，B→C(=R2−R1) ⇒ 无损；\n• ρ3 交集={C}，由 F 知 C 既推不出 A 也推不出 B ⇒ 【有损分解】！"
      },
      {
        id: "c5-q6",
        type: "essay",
        tag: "范式判定与分解应用题",
        stem: "【应用题】设有关系模式 R(Sno, Cno, Sdept, Head, Grade)，含义为(学号, 课程号, 所在系, 系主任, 成绩)。已知函数依赖集：\nF = { Sno → Sdept, Sdept → Head, (Sno, Cno) → Grade }。\n① 指出 R 的候选码和最高范式；\n② 将 R 无损分解到 3NF。",
        tokens: ["候选码为 (Sno, Cno)", "最高属于 1NF", "R1(Sno, Cno, Grade)", "R2(Sno, Sdept)", "R3(Sdept, Head)"],
        keywords: [["Sno", "Cno"], ["1NF"], ["Sno", "Sdept"], ["Sdept", "Head"], ["Grade"]],
        sampleAnswer: "① 候选码：(Sno, Cno)。由于非主属性 Sdept、Head 部分依赖于码 (Sno, Cno)（仅靠 Sno 即可决定），故不满足 2NF，最高属于 1NF。\n② 分解为 3NF（同时满足无损连接与保持函数依赖）：\n   • R1(Sno, Cno, Grade)   主键：(Sno, Cno)\n   • R2(Sno, Sdept)        主键：Sno\n   • R3(Sdept, Head)       主键：Sdept",
        explain: "拆解过程：先消部分依赖，把只依赖 Sno 的拆出去得 R1(Sno, Cno, Grade) 和 R2'(Sno, Sdept, Head)（此时到 2NF）；再消 R2' 中的传递依赖 Sno→Sdept→Head，拆成 R2(Sno, Sdept) 和 R3(Sdept, Head)，全部达到 3NF（且也是 BCNF）！"
      }
    ]
  },
  {
    id: 6,
    code: "CH-06",
    title: "第六关：金库安防堡垒",
    subtitle: "数据库安全性定义与机制、GRANT/REVOKE 权限控制、mysqldump 备份(-d / -t)",
    color: "#fb7185",
    icon: "🛡️",
    tags: ["安全机制5大件", "GRANT 授权", "REVOKE 回收", "备份 -d 与 -t"],
    summary: "短小精悍、拿分效率极高的一关！牢记安全性五大机制、GRANT TO 与 REVOKE FROM 语法，以及 -d / -t 备份参数绝不混淆！",
    guides: [
      {
        id: "c6-g1",
        title: "数据库安全性的定义与 5 大安全机制",
        examTypes: ["选择", "填空", "判断"],
        analogy: "保护数据库就像保护银行金库：先刷身份证验证你是谁（用户认证）→ 看你的工牌能进哪几间房（存取权限）→ 只给你看涂黑敏感信息的复印件（视图隔离）→ 全程高清监控录像留底（跟踪与审查/审计）→ 就算被偷走也全是密文看不懂（数据加密）！",
        cards: [
          {
            h: "安全性的定义",
            p: "指在信息系统的不同层次保护数据库，防止【未授权】的数据访问，避免数据的【泄露】、【不合法的修改】或【对数据的破坏】。"
          },
          {
            h: "数据库本身的 5 大安全机制（填空/简答常考）",
            p: "① 用户认证（身份鉴别，如用户名+密码验证）\n② 存取权限控制（DAC/MAC，GRANT 与 REVOKE）\n③ 视图隔离（把敏感列如工资藏起来，只授权访问视图）\n④ 跟踪与审查 / 审计（Audit，记录谁在何时动了什么数据）\n⑤ 数据加密（存储加密与传输加密）"
          }
        ],
        trap: "分清「安全性」和「完整性」的区别：安全性防的是【坏人/未授权用户】的恶意窃取与破坏；完整性防的是【合法用户】不小心输入了不符合语义的脏数据（如年龄 -5 岁、主键重复）！"
      },
      {
        id: "c6-g2",
        title: "存取权限管理：GRANT 授权 & REVOKE 回收",
        examTypes: ["填空", "选择", "应用题"],
        analogy: "GRANT 是发门禁卡（发给谁用 TO），REVOKE 是收回门禁卡（从谁手里收用 FROM）！",
        code: "-- 1. 授权：授予本地用户 user 对 school 数据库下所有表的查询(SELECT)权限\nGRANT SELECT ON school.* TO 'user'@'localhost';\n\n-- 授予多项权限，并允许他转授给别人（WITH GRANT OPTION）\nGRANT SELECT, UPDATE ON school.student TO 'u1'@'localhost' WITH GRANT OPTION;\n\n-- 2. 回收权限：从本地用户 user 回收对 school 数据库的所有权限\nREVOKE ALL PRIVILEGES ON school.* FROM 'user'@'localhost';",
        cards: [
          { h: "GRANT ... ON 对象 TO 用户", p: "对象写法：*.*（全局）、school.*（某库所有表）、school.student（某张具体表）。权限可以是 SELECT / INSERT / UPDATE / DELETE / ALL PRIVILEGES。" },
          { h: "REVOKE ... ON 对象 FROM 用户", p: "注意介词变化！授权用 【TO】，回收用 【FROM】！" }
        ],
        mnemonic: "权限介词铁律：「发卡 GRANT ... TO，收卡 REVOKE ... FROM」。"
      },
      {
        id: "c6-g3",
        title: "MySQL 逻辑备份 (mysqldump)：-d 与 -t 参数辨析（必考！）",
        examTypes: ["选择", "填空", "判断"],
        analogy: "把数据库表想象成「房子框架（结构 CREATE TABLE）」+「家具（数据 INSERT INTO）」：\n• 默认 mysqldump：连房子带家具全搬走；\n• 加 -d（no-Data，不要数据）：只搬【表结构】，不要数据！\n• 加 -t（no-create-info，不要建表）：只搬【表数据】，不要结构！",
        code: "# 1. 完整备份（结构 + 数据）\nmysqldump -u root -p school > school_all.sql\n\n# 2. 只备份表结构（不导数据）—— -d (等价于 --no-data)\nmysqldump -u root -p -d school > school_struct.sql\n\n# 3. 只备份数据（不含 CREATE TABLE 建表结构）—— -t (等价于 --no-create-info)\nmysqldump -u root -p -t school > school_data.sql",
        mnemonic: "一秒永不搞反记忆法：\n• -d = no-Data（没数据）⇒ 只备份【结构】！\n• -t = no-Table-create（没建表语句）⇒ 只备份【数据】！\n（考纲原话：-d（结构） -t（数据），刚好跟直觉反着，所以超级爱考！）",
        trap: "90% 零基础同学第一眼会以为 -d 是 data（数据），错啦！-d 是 --no-Data 的缩写，意思是“排除数据”，所以留下来的是【结构】！-t 才是只导出【数据】！"
      }
    ],
    questions: [
      {
        id: "c6-q1",
        type: "choice",
        tag: "备份参数 -d / -t",
        stem: "使用 mysqldump 命令对 MySQL 数据库进行备份时，参数 -d 和 -t 的作用分别是（ ）。",
        options: [
          "-d 只备份数据；-t 只备份表结构",
          "-d 只备份表结构（不含数据）；-t 只备份数据（不含建表结构）",
          "-d 删除原库；-t 测试连接",
          "-d 增量备份；-t 全量备份"
        ],
        answer: 1,
        explain: "超级高频易错题！-d 是 --no-data 的缩写，表示【不要数据 → 只导出表结构】；-t 是 --no-create-info 的缩写，表示【不要建表语句 → 只导出数据】！"
      },
      {
        id: "c6-q2",
        type: "fill",
        tag: "REVOKE 语法",
        stem: "收回本地用户 user 对 school 数据库全部权限的 SQL 语句为：REVOKE ALL PRIVILEGES ON school.* __________ 'user'@'localhost'; （填1个英文介词）",
        answers: ["FROM", "from"],
        placeholder: "例如：FROM",
        explain: "GRANT ... ON ... TO 用户；REVOKE ... ON ... FROM 用户。回收权限必须用 FROM。"
      },
      {
        id: "c6-q3",
        type: "choice",
        tag: "安全性 vs 完整性",
        stem: "下列关于数据库「安全性」与「完整性」的区别，描述正确的是（ ）。",
        options: [
          "安全性防止未授权用户的非法访问与破坏；完整性防止合法用户存入不合语义的错误数据",
          "安全性就是实体完整性和参照完整性",
          "完整性只靠密码登录和加密实现",
          "两者完全等价，没有区别"
        ],
        answer: 0,
        explain: "安全性防范恶意/未授权存取（防泄密、防篡改、防破坏）；完整性防范数据本身不符合现实语义与约束（防脏数据）。"
      },
      {
        id: "c6-q4",
        type: "judge",
        tag: "视图安全机制",
        stem: "判断题：视图隔离属于数据库的安全机制之一，可以通过只向用户开放不包含敏感字段的视图来限制数据访问范围。",
        answer: true,
        explain: "正确！数据库安全机制包含：用户认证、存取权限、视图隔离、跟踪与审查、数据加密。"
      },
      {
        id: "c6-q5",
        type: "essay",
        tag: "权限控制应用题",
        stem: "【应用题】写出两条 MySQL 权限管理 SQL 语句：\n① 授予本地用户 user（user@localhost）对 school 数据库所有表的查询（SELECT）权限；\n② 随后收回该用户对 school 数据库的所有权限（ALL PRIVILEGES）。",
        tokens: ["GRANT SELECT ON school.* TO user@localhost;", "REVOKE ALL PRIVILEGES ON school.* FROM user@localhost;"],
        keywords: [["GRANT", "SELECT", "school.*", "TO", "user@localhost"], ["REVOKE", "ALL PRIVILEGES", "school.*", "FROM", "user@localhost"]],
        sampleAnswer: "1. GRANT SELECT ON school.* TO user@localhost;\n2. REVOKE ALL PRIVILEGES ON school.* FROM user@localhost;",
        explain: "严格对照考纲原句：授权用 GRANT ... ON school.* TO ...，回收用 REVOKE ALL PRIVILEGES ON school.* FROM ...（用户名带不带单引号如 'user'@'localhost' 均规范）。"
      }
    ]
  },
  {
    id: 7,
    code: "CH-07",
    title: "第七关：并发时空裂隙",
    subtitle: "事务与ACID、三类并发错误、X/S锁与三级封锁协议、活锁/死锁、可串行化调度",
    color: "#38bdf8",
    icon: "⏳",
    tags: ["事务ACID", "丢失/脏读/不可重复读", "一级/二级/三级封锁", "活锁与死锁", "可串行化"],
    summary: "期末大题重镇！通过可视化时间轴亲眼看懂三大并发事故是怎么发生的，以及 X 锁、S 锁和三级封锁协议如何一层层把漏洞全部堵死！",
    guides: [
      {
        id: "c7-g1",
        title: "事务的定义、ACID 四大特性 & 事务控制语句",
        examTypes: ["选择", "填空", "判断", "简答"],
        analogy: "支付宝转账 500 元 = 「A账户 -500」+「B账户 +500」。这两步必须捆绑成一个不可拆散的「事务包裹」：要么两步都成功(COMMIT)，要么万一中途断电就退回原点(ROLLBACK)，绝不能钱扣了对方没收到！",
        cards: [
          {
            h: "事务的定义",
            p: "事务（Transaction）是数据库的【逻辑工作单位】，是用户定义的一组操作序列，这些操作【要么全做，要么全不做】。若用户未显式定义事务，DBMS 按默认规定自动划分（如 MySQL 默认每条独立 SQL 自动提交）。"
          },
          {
            h: "ACID 四大特性（100% 必考！）",
            p: "• A 原子性 (Atomicity)：事务是不可分割的最小单位，要么全做，要么全不做。\n• C 一致性 (Consistency)：事务执行前后，数据库必须从一个一致性状态变到另一个一致性状态（如转账前后两人总余额不变）。\n• I 隔离性 (Isolation)：多个并发事务互不干扰，一个事务内部的操作在提交前对其他事务不可见。\n• D 持久性 (Durability)：事务一旦提交(COMMIT)，它对数据库的改变就是永久性的，即使随后系统宕机也不能丢失。"
          },
          {
            h: "MySQL 事务操作语句",
            p: "• 启动事务：START TRANSACTION;（或 BEGIN;）\n• 正常结束提交：COMMIT;\n• 异常撤销回滚：ROLLBACK;"
          }
        ],
        code: "START TRANSACTION;                              -- 启动事务\nUPDATE Account SET Balance = Balance - 500 WHERE Id = 'A';\nUPDATE Account SET Balance = Balance + 500 WHERE Id = 'B';\n-- 若一切正常：\nCOMMIT;                                         -- 提交，永久生效\n-- 若中途出错：\nROLLBACK;                                       -- 回滚，撤销本事务所有修改",
        mnemonic: "ACID 速记：「原(全做/不做) 一(守恒) 隔(互不干扰) 持(提交永久)」。"
      },
      {
        id: "c7-g2",
        title: "三类并发错误（数据不一致性）：丢失修改、脏读、不可重复读",
        examTypes: ["选择", "填空", "判断", "应用题"],
        analogy: "多个人同时编辑同一张共享文档却不加锁，就会撞出三种经典惨案：",
        cards: [
          {
            h: "1. 丢失修改 (Lost Update)",
            p: "场景：T1 和 T2 同时读入同一数据 A=16；T1 把它减 1 写回 15；T2 也把它减 1 写回 15！\n后果：T2 覆盖了 T1 的修改，明明卖了两张票，库存却只少了 1 张（T1 的修改凭空丢了）！"
          },
          {
            h: "2. 读“脏”数据 / 脏读 (Dirty Read)",
            p: "场景：T1 把数据 A 从 100 改成 200（尚未 COMMIT）；T2 趁机把 200 读走了；接着 T1 出错执行了 ROLLBACK 把 A 恢复成 100！\n后果：T2 读到了一个【根本没提交、后来被回滚作废的假数据】！"
          },
          {
            h: "3. 不可重复读 (Non-repeatable Read)",
            p: "场景：T1 第一次读 A=100；在 T1 还没结束时，T2 把 A 改成 200 并 COMMIT 了；随后 T1 在同一事务里第二次读 A，发现变成 200 了！\n后果：同一个事务内连续两次读同一数据，结果不一样！（注：广义还包含幻读，即中间被 T2 插入/删除了符合条件的新行）"
          }
        ],
        mnemonic: "三类错误关键词抓取：\n• 改覆盖了 → 丢失修改；\n• 读了回滚的未提交数据 → 脏读；\n• 同事务两次读不一样 → 不可重复读。"
      },
      {
        id: "c7-g3",
        title: "并发控制核心：X锁 / S锁 & 三级封锁协议（压轴必考！）",
        examTypes: ["选择", "填空", "判断", "应用题"],
        analogy: "把数据想象成试衣间/白板：\n• X锁（排他锁/写锁）：进试衣间反锁门，别人既不能看(S)也不能改(X)！\n• S锁（共享锁/读锁）：大家一起隔着玻璃看白板，可以同时很多个 S 锁，但只要有人在看，谁也不能拿黑板擦来改(X)！",
        cards: [
          {
            h: "两类基本封锁与相容性",
            p: "• 排他锁 (X锁 / 写锁)：加 X 锁后，只允许本事务读和写，【其他任何事务既不能加 X 锁也不能加 S 锁】。\n• 共享锁 (S锁 / 读锁)：加 S 锁后，本事务和【其他事务都可以继续加 S 锁（大家一起读）】，但在释放前【不能加 X 锁（没人能改）】。"
          },
          {
            h: "一级封锁协议（防：丢失修改）",
            p: "规则：事务 T 修改(更新)数据 R 之前必须加【X 锁】，直到【事务结束(COMMIT/ROLLBACK)】才释放。\n注意：一级协议对“读数据”不加锁！所以仍可能脏读、不可重复读。"
          },
          {
            h: "二级封锁协议（防：丢失修改 + 脏读）",
            p: "规则：在一级基础上，增加「事务 T 读取数据 R 之前必须加【S 锁】，【读完即可释放】」。\n原理：T1 改数据时持有 X 锁到结束，T2 想读就必须申请 S 锁被堵住，等 T1 提交或回滚释放 X 锁后才能读，彻底消灭脏读！但因为读完就放 S 锁，两次读之间别人还是能改，故仍可能不可重复读。"
          },
          {
            h: "三级封锁协议（防：丢失修改 + 脏读 + 不可重复读）",
            p: "规则：在一级基础上，增加「事务 T 读取数据 R 之前必须加【S 锁】，直到【事务结束】才释放」！\n原理：T1 一直攥着 S 锁到事务结束，期间 T2 根本加不上 X 锁，也就改不了数据，三大错误全部终结！"
          }
        ],
        mnemonic: "三级封锁神口诀：\n• 一级：写加X到终（防1个：丢失修改）\n• 二级：+ 读加S读完放（防2个：+脏读）\n• 三级：+ 读加S到终放（防3个：+不可重复读）\n（几级协议就防几个并发错误！）"
      },
      {
        id: "c7-g4",
        title: "活锁、死锁 & 可串行化调度",
        examTypes: ["选择", "填空", "判断"],
        analogy: "活锁=一直排队却总被后来的人插队，永远轮不到（饿死）；死锁=你抓着我的筷子、我抓着你的碗，俩人互相干瞪眼直到天荒地老！",
        cards: [
          {
            h: "活锁 (Livelock)",
            p: "现象：事务 T1 封锁了 R，T2 请求封锁 R 等待，T3 也请求 R；T1 释放后系统先给了 T3，T4 又来……导致 T2 可能永远等待。\n解决办法：采用【先来先服务 (FCFS)】策略！"
          },
          {
            h: "死锁 (Deadlock)",
            p: "现象：T1 锁住 R1 等 R2，同时 T2 锁住 R2 等 R1，形成循环等待，谁都动不了。\n• 预防：一次封锁法、顺序封锁法。\n• 诊断：超时法、事务等待图法（图中有环=死锁）。\n• 解除方法：选择一个【处理死锁代价最小的事务】，将其【撤销 (回滚)】，释放它持有的所有锁，让其他事务继续跑！"
          },
          {
            h: "可串行化调度 (Serializable Schedule)",
            p: "定义：多个事务并发执行是正确的，【当且仅当】其结果与按【某一种顺序串行执行】这些事务的结果相同！这种并发调度称为可串行化调度。\n（注意：不一定非要等于 T1→T2，只要等于 T1→T2 或 T2→T1 其中【任意一种】串行结果，就是正确的可串行化调度！）"
          }
        ],
        trap: "填空/选择必分清：避免【活锁】的方法是「先来先服务」；解除【死锁】的方法是「撤销某个代价最小的事务」！千万别把俩解法张冠李戴！"
      }
    ],
    questions: [
      {
        id: "c7-q1",
        type: "choice",
        tag: "事务 ACID",
        stem: "银行转账事务中，事务一旦执行 COMMIT 成功提交，即使随后数据库服务器突然断电，转账结果也必须永久保存不丢失。这体现了事务的（ ）。",
        options: ["原子性 (A)", "一致性 (C)", "隔离性 (I)", "持久性 (D)"],
        answer: 3,
        explain: "持久性（Durability）指事务一旦提交，它对数据库中数据的改变就应该是永久性的，后续的系统故障不应该对其有任何影响。"
      },
      {
        id: "c7-q2",
        type: "choice",
        tag: "三类并发错误",
        stem: "事务 T1 修改了数据 A（尚未提交），事务 T2 读取了修改后的 A，随后 T1 因故障执行了 ROLLBACK 回滚操作。T2 遇到的问题称为（ ）。",
        options: ["丢失修改", "读“脏”数据（脏读）", "不可重复读", "活锁"],
        answer: 1,
        explain: "读取了其他事务尚未提交、之后又被回滚撤销的“假数据”，就是典型的【脏读】。"
      },
      {
        id: "c7-q3",
        type: "choice",
        tag: "三级封锁协议",
        stem: "如果要求并发控制能够同时防止「丢失修改」和「脏读」，但允许出现「不可重复读」，那么最低需要采用（ ）。",
        options: [
          "一级封锁协议（写前加 X 锁至结束）",
          "二级封锁协议（一级 + 读前加 S 锁，读完立即释放）",
          "三级封锁协议（一级 + 读前加 S 锁至事务结束释放）",
          "不加任何锁"
        ],
        answer: 1,
        explain: "记忆口诀“几级防几个”：一级防丢失修改；二级加防脏读（读前加S锁读完即放）；三级加防不可重复读（读前加S锁至事务结束放）。"
      },
      {
        id: "c7-q4",
        type: "fill",
        tag: "活锁与死锁",
        stem: "在数据库并发控制中，避免「活锁」的简单有效方法是采用 __________ 策略；而解除已发生「死锁」的方法是 __________ 某个代价最小的事务。（两空之间用顿号、或空格隔开）",
        answers: ["先来先服务 撤销", "先来先服务、撤销", "先来先服务,撤销", "FCFS 撤销", "先来先服务 撤销事务"],
        placeholder: "例如：先来先服务 撤销",
        explain: "活锁靠【先来先服务(FCFS)】排队避免饿死；死锁靠【撤销】一个处理代价最小的事务并释放其锁来打破循环等待。"
      },
      {
        id: "c7-q5",
        type: "judge",
        tag: "可串行化调度",
        stem: "判断题：两个事务 T1 和 T2 的某个并发调度，只要其执行结果与串行顺序「T2 先执行、T1 后执行」的结果相同，即便与「T1 先、T2 后」的结果不同，该并发调度依然是正确的可串行化调度。",
        answer: true,
        explain: "正确！可串行化定义是“与按【某一种】顺序串行执行的结果相同”，对 2 个事务来说只要等价于 (T1→T2) 或 (T2→T1) 中的任意一种，就是正确的可串行化调度！"
      },
      {
        id: "c7-q6",
        type: "choice",
        tag: "锁相容性",
        stem: "若事务 T1 已经对数据对象 R 加了共享锁（S 锁），在 T1 释放该锁之前，事务 T2 对 R 的封锁请求结果是（ ）。",
        options: [
          "可以加 S 锁，也可以加 X 锁",
          "可以加 S 锁，但不能加 X 锁（需等待）",
          "不能加 S 锁，但可以加 X 锁",
          "既不能加 S 锁，也不能加 X 锁"
        ],
        answer: 1,
        explain: "共享锁（读锁）之间互相兼容（S-S相容），可以多人同时读；但 S 锁与排他锁（X锁）互斥，有人读时不能写，所以 T2 申请 X 锁必须等待。"
      },
      {
        id: "c7-q7",
        type: "essay",
        tag: "封锁协议分析应用题",
        stem: "【应用题】请简述一级、二级、三级封锁协议各自的加锁/解锁规则，以及它们分别能防止哪些并发操作引起的错误？",
        tokens: ["一级：更新前加X锁，事务结束释放，防丢失修改", "二级：一级+读前加S锁，读完释放，防丢失修改和脏读", "三级：一级+读前加S锁，事务结束释放，防丢失修改、脏读、不可重复读"],
        keywords: [["X锁", "事务结束", "丢失修改"], ["S锁", "读完", "脏读"], ["事务结束", "不可重复读"]],
        sampleAnswer: "1. 一级封锁协议：事务 T 在修改数据前必须先加 X 锁，直到事务结束（COMMIT/ROLLBACK）才释放。可防止【丢失修改】。\n2. 二级封锁协议：在一级基础上，事务 T 在读取数据前必须先加 S 锁，【读完即可释放】。可防止【丢失修改、脏读】。\n3. 三级封锁协议：在一级基础上，事务 T 在读取数据前必须先加 S 锁，直到【事务结束】才释放。可防止【丢失修改、脏读、不可重复读】。",
        explain: "这道题是期末简答/应用高频满分送分题，回答时务必写出三要素：① 什么操作前加什么锁（X/S）；② 什么时候释放（读完 vs 事务结束）；③ 防止哪几种错误。"
      }
    ]
  }
);
