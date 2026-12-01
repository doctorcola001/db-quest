window.DBQuest = window.DBQuest || {};
window.DBQuest.chapters = window.DBQuest.chapters || [];

window.DBQuest.chapters.push(
  {
    id: 1,
    code: "CH-01",
    title: "第一关：数据创世殿堂",
    subtitle: "数据库基本概念、数据模型、ER转关系模式、三级模式与二级映射",
    color: "#38bdf8",
    icon: "🏛️",
    tags: ["DB/DBMS/DBS", "数据模型三要素", "ER转表规则", "三级模式二级映射"],
    summary: "从零搞懂数据库是怎么从现实世界一步步变成电脑里的二维表的，以及为什么改了硬盘存储或加了字段，App 代码却不用重写。",
    guides: [
      {
        id: "c1-g1",
        title: "数据库四大基本概念：Data、DB、DBMS、DBS",
        examTypes: ["选择", "填空", "判断"],
        analogy: "把「数据库系统」想象成一座现代化图书馆：书本里的文字是 Data（数据），整座书库是 DB（数据库），图书管理员和检索系统软件是 DBMS（数据库管理系统），而「书库 + 管理员软件 + 电脑硬件 + 馆长(DBA) + 读者App」合起来才是 DBS（数据库系统）。",
        cards: [
          {
            h: "1. 数据 (Data)",
            p: "描述事物的符号记录（数字、文字、图像、声音等）。数据与其语义不可分，例如「95」只是符号，加上“数据库成绩=95分”才有完整语义。"
          },
          {
            h: "2. 数据库 (DB, Database)",
            p: "长期存储在计算机内、有组织的、可共享的大量数据的集合。特点：永久存储、有组织、可共享、冗余度低。"
          },
          {
            h: "3. 数据库管理系统 (DBMS)",
            p: "位于用户与操作系统之间的一层【数据管理软件】（如 MySQL、Oracle、PostgreSQL）。负责数据定义(DDL)、数据操纵(DML)、运行管理、安全与并发控制。"
          },
          {
            h: "4. 数据库系统 (DBS)",
            p: "引入数据库后的完整计算机系统。组成 = DB + DBMS + 应用系统 + 硬件平台 + 人员（核心是 DBA 数据库管理员）。"
          }
        ],
        mnemonic: "记忆包含关系：Data 组成 DB；DBMS 管理 DB；DBS 装下一切（DBS > DBMS > DB > Data）。",
        trap: "高频考坑：MySQL 是【DBMS（数据库管理系统）】，不是 DB，也不是 DBS！而且 DBMS 位于「用户」和「操作系统(OS)」之间，属于系统软件。"
      },
      {
        id: "c1-g2",
        title: "数据模型的三要素 & 数据抽象的三个世界",
        examTypes: ["选择", "填空"],
        analogy: "盖房子前先看实地（现实世界）→ 画建筑蓝图（概念模型 / ER图）→ 变成施工结构表（逻辑模型 / 关系表）。而任何一套建模规则都离不开“长什么样、怎么操作、什么不能干”三要素。",
        cards: [
          {
            h: "数据模型三要素（必背填空）",
            p: "① 数据结构（静态特征：描述对象类型与联系，如二维表）；\n② 数据操作（动态特征：查、增、删、改）；\n③ 数据约束 / 完整性约束条件（完整性规则的集合，保证数据正确有效）。"
          },
          {
            h: "第一阶段：现实世界（客观事物）",
            p: "真实存在的实体与业务，例如“学校里的学生、课程和选课行为”。"
          },
          {
            h: "第二阶段：信息世界（概念模型）",
            p: "按用户的观点建模，独立于具体计算机与 DBMS。最经典的表示工具是【E-R 图（实体-联系图）】：矩形=实体，椭圆=属性，菱形=联系。"
          },
          {
            h: "第三阶段：机器世界（逻辑模型）",
            p: "按计算机/DBMS 的观点建模，即 DBMS 直接支持的数据模型（关系模型、层次模型、网状模型等），最常见就是【关系模式（表结构）】。"
          }
        ],
        mnemonic: "三要素口诀：「结构静、操作动、约束保完整」。三世界口诀：「现实事物 → 信息ER图 → 机器关系表」。",
        trap: "概念模型（ER图）是给【人/设计者】看的，与具体用 MySQL 还是 Oracle 无关；逻辑模型（关系模式）才与 DBMS 支持的数据模型对应。"
      },
      {
        id: "c1-g3",
        title: "概念模型(ER图) → 逻辑模型(关系模式) 转换规则（教材241-242页）",
        examTypes: ["应用题", "选择", "填空"],
        analogy: "把画在纸上的 ER 图翻译成 MySQL 里的建表结构，核心只需记住怎么处理实体之间的 1:1、1:N、M:N 三种连线！",
        cards: [
          {
            h: "规则 0：每个实体 → 一个关系模式",
            p: "实体的属性就是表的列，实体的码（标识符）就是表的主键。如：学生(学号, 姓名, 年龄)，下划线标注主键。"
          },
          {
            h: "规则 1：1:1 联系（二选一）",
            p: "方法A（推荐）：将联系合并到【任意一端】实体对应的关系中，并加入另一端的主键作为外键 + 联系自身属性。\n方法B：单独建一个关系模式（主键取任意一端主键）。"
          },
          {
            h: "规则 2：1:N 联系（重点必考！）",
            p: "将【1端的主键】和联系自身的属性合并到【N端（多端）】的关系模式中，作为外键！\n例：班级(1) — 学生(N) ⇒ 学生(学号, 姓名, 班号[FK])。绝不能把学号放进班级表，否则一个格子要塞几十个学号！"
          },
          {
            h: "规则 3：M:N 联系（绝对必考！）",
            p: "【必须】单独转换为一个新的关系模式！新表的属性 = 两端实体的主键 + 联系自身的属性；新表的主键 = 【两端实体主键的组合】。\n例：学生(M) — 选修(成绩) — 课程(N) ⇒ 选修(学号, 课程号, 成绩)，主键=(学号, 课程号)。"
          }
        ],
        code: "-- 示例：ER 图转关系模式标准书写格式（主码用下划线或 PK 标出）\n班级(班号[PK], 班名, 专业)\n学生(学号[PK], 姓名, 性别, 班号[FK])       -- 1:N 合并到 N 端\n课程(课程号[PK], 课程名, 学分)\n选修(学号[PK,FK], 课程号[PK,FK], 成绩)     -- M:N 单独建表，组合主键",
        mnemonic: "转换黄金口诀：「实体一表不变，1对1随便并，1对多并入多端，多对多独立建表双主键」。",
        trap: "应用题最易扣分点：① M:N 联系忘了把「联系本身的属性」（如选课的成绩、借书的借阅日期）写进新表；② 忘记标出每个关系模式的主键（主码）和外键（外码）。"
      },
      {
        id: "c1-g4",
        title: "数据库三级模式结构 & 二级映射（两大数据独立性）",
        examTypes: ["选择", "填空", "判断", "简答"],
        analogy: "把三级模式想象成「餐厅」：内模式=后厨食材怎么摆冰箱（物理存储）；模式=餐厅总菜单（全局唯一逻辑）；外模式=给VIP/素食者/外卖分别印的定制菜单（多个用户视图）。二级映射就是两层“翻译垫片”，把底层变动挡在下面，不让顾客(App)重写代码！",
        cards: [
          {
            h: "外模式（子模式 / 用户模式）",
            p: "用户直接看到的局部数据逻辑结构（如 SQL 中的视图 View）。一个数据库可以有【多个】外模式，同一外模式也可被多个应用共用。"
          },
          {
            h: "模式（概念模式 / 逻辑模式）",
            p: "数据库中【全体数据】的全局逻辑结构和特征的总体描述（所有基本表的定义）。一个数据库【只有一个】模式，处于三级模式的中心。"
          },
          {
            h: "内模式（物理模式 / 存储模式）",
            p: "数据在存储介质上的【物理结构和存储方式】（如 B+树索引、聚簇、压缩、加密等）。一个数据库【只有一个】内模式。"
          },
          {
            h: "二级映射 → 两大独立性",
            p: "① 外模式/模式映射（可有多个）：当【模式】变化（如增加新字段、改属性类型），只需修改此映射，外模式不变 ⇒ 应用程序不用改 ⇒ 保证【逻辑独立性】。\n② 概念模式/内模式映射（唯一）：当【内模式】变化（如改存储路径、加索引、换硬盘组织方式），只需修改此映射，概念模式不变 ⇒ 保证【物理独立性】。"
          }
        ],
        mnemonic: "绝不记混口诀：「内物唯一，外逻多选」—— 内模式对物理独立性（映射唯一）；外模式对逻辑独立性（每个外模式都有一个映射）。",
        trap: "超级易错判断题：①“一个数据库可以有多个内模式” → 错！只有一个模式、一个内模式，只有外模式可以有多个！②“外模式/模式映射保证物理独立性” → 错！外模式/模式对应【逻辑独立性】，模式/内模式才对应【物理独立性】！"
      }
    ],
    questions: [
      {
        id: "c1-q1",
        type: "choice",
        tag: "基本概念",
        stem: "在数据库相关概念中，位于用户与操作系统之间、负责数据库建立、使用和维护的核心系统软件是（ ）。",
        options: ["DB（数据库）", "DBMS（数据库管理系统）", "DBS（数据库系统）", "DBA（数据库管理员）"],
        answer: 1,
        explain: "DBMS（Database Management System，如 MySQL）是位于用户与操作系统之间的一层数据管理软件。DB 是数据集合，DBS 是包含硬件、软件、数据和人员的完整系统，DBA 是人。"
      },
      {
        id: "c1-q2",
        type: "fill",
        tag: "数据模型三要素",
        stem: "数据模型通常由数据结构、数据操作和 __________ 三个要素组成。（填4~6字核心词）",
        answers: ["数据约束", "完整性约束", "完整性约束条件", "数据的完整性约束"],
        placeholder: "例如：数据约束",
        explain: "数据模型三要素是：数据结构、数据操作、数据约束（也称数据的完整性约束条件，即完整性规则的集合）。"
      },
      {
        id: "c1-q3",
        type: "judge",
        tag: "三级模式",
        stem: "判断题：一个数据库中，外模式可以有多个，概念模式（模式）只能有一个，但内模式可以根据硬盘数量有多个。",
        answer: false,
        explain: "错误！在三级模式体系结构中：外模式可以有【多个】，模式（概念模式）只有【一个】，内模式也只有【一个】！"
      },
      {
        id: "c1-q4",
        type: "choice",
        tag: "二级映射与独立性",
        stem: "当数据库的全局逻辑结构（模式）发生改变，例如在某张表中增加了一个新属性或改变了属性的数据类型，只需修改（ ）即可使外模式和应用程序保持不变，这保证了数据的（ ）。",
        options: [
          "模式/内模式映射；物理独立性",
          "外模式/模式映射；逻辑独立性",
          "外模式/模式映射；物理独立性",
          "模式/内模式映射；逻辑独立性"
        ],
        answer: 1,
        explain: "模式（全局逻辑结构）变了，由「外模式/模式映射」吸收变化，从而让面向应用的局部视图（外模式）不变，这就是【逻辑独立性】。如果是存储方式（内模式）变了，才由模式/内模式映射保证【物理独立性】。"
      },
      {
        id: "c1-q5",
        type: "choice",
        tag: "数据抽象过程",
        stem: "数据库设计中，数据抽象的正确演进顺序是（ ）。",
        options: [
          "现实世界 → 逻辑模型(关系模式) → 概念模型(ER图)",
          "现实世界 → 概念模型(ER图) → DBMS支持的逻辑模型(关系模式)",
          "概念模型(ER图) → 现实世界 → 内模式",
          "机器世界 → 信息世界 → 现实世界"
        ],
        answer: 1,
        explain: "数据抽象三阶段：客观事物（现实世界）→ 概念模型（信息世界，用ER图表示）→ DBMS支持的逻辑模型（机器世界，如关系模式）。"
      },
      {
        id: "c1-q6",
        type: "choice",
        tag: "ER转关系模式",
        stem: "将 E-R 图转换为关系模式时，如果实体 A 和实体 B 之间存在 M:N（多对多）联系 R，且联系 R 带有属性 P，则正确的转换方式是（ ）。",
        options: [
          "把 A 的主键和 P 放入 B 表中",
          "把 B 的主键和 P 放入 A 表中",
          "将联系 R 单独转换为一个关系模式，包含 A 的主键、B 的主键及属性 P，主键为两端主键的组合",
          "只需新建一张只有属性 P 的表即可"
        ],
        answer: 2,
        explain: "M:N 联系必须独立建成一张新表，属性包括两端实体的主码以及联系自身的属性，新表的主码为两端主码的组合（若业务允许重复发生，如多次借阅，还需加上时间戳等属性）。"
      },
      {
        id: "c1-q7",
        type: "essay",
        tag: "ER转关系模式应用题",
        stem: "【应用题】某公司有「部门(部门号, 部门名, 电话)」和「员工(工号, 姓名, 职位)」两个实体，一个部门有多名员工，一名员工只属于一个部门（1:N）；员工和「项目(项目号, 项目名)」之间是参与关系（M:N），记录「参与天数」。请写出转换后的 3 个关系模式（说明哪个字段是主键/外键）。",
        tokens: ["部门(部门号[PK], 部门名, 电话)", "员工(工号[PK], 姓名, 职位, 部门号[FK])", "项目(项目号[PK], 项目名)", "参与(工号[PK,FK], 项目号[PK,FK], 参与天数)"],
        keywords: [["部门号"], ["工号", "部门号"], ["项目号"], ["参与天数"]],
        sampleAnswer: "1. 部门(部门号[PK], 部门名, 电话)\n2. 员工(工号[PK], 姓名, 职位, 部门号[FK])  -- 1:N 联系合并到 N 端(员工)\n3. 项目(项目号[PK], 项目名)\n4. 参与(工号[PK,FK], 项目号[PK,FK], 参与天数)  -- M:N 联系独立成表，组合主键为(工号, 项目号)",
        explain: "得分要点：① 部门与员工是 1:N，必须将 1 端主键「部门号」放入 N 端「员工」表作外键；② 员工与项目是 M:N，必须单独建「参与」关系表，包含两端主键「工号、项目号」（合起来作组合主键）以及联系自身属性「参与天数」。"
      }
    ]
  },
  {
    id: 2,
    code: "CH-02",
    title: "第二关：关系代数神庙",
    subtitle: "关系模型基本概念、三大完整性、等值连接 vs 自然连接、关系代数表达式",
    color: "#818cf8",
    icon: "📐",
    tags: ["元组/属性/候选码/外码", "三大完整性", "等值 vs 自然连接", "关系代数表达式"],
    summary: "把二维表的专业术语一次记牢，彻底分清等值连接和自然连接的细微差别，并学会用 σ、π、⋈ 写出满分关系代数表达式！",
    guides: [
      {
        id: "c2-g1",
        title: "关系模型基本术语：关系、元组、属性、候选关键字、外部关键字",
        examTypes: ["选择", "填空", "判断"],
        analogy: "拿一张 Excel 学生成绩表来对号入座：整张表 = 关系，每一行 = 元组，每一列 = 属性，能唯一锁定一个人的最精简列（如学号、身份证号）= 候选关键字！",
        cards: [
          {
            h: "关系 / 元组 / 属性 / 域",
            p: "• 关系 (Relation)：一张规范化的二维表（不可有重复行，列不可再分）。\n• 元组 (Tuple)：表中的【一行】记录。\n• 属性 (Attribute)：表中的【一列】（列数叫“目”或“度”）。\n• 域 (Domain)：属性的取值范围（如性别的域是{男,女}）。"
          },
          {
            h: "候选关键字 (候选码, Candidate Key)",
            p: "能【唯一标识】一个元组，且其任何真子集都不能唯一标识的【最小】属性组。例：学生表中「学号」和「身份证号」都是候选码；但「(学号,姓名)」不是候选码（多余了，叫超码）。"
          },
          {
            h: "主关键字 (主码, Primary Key)",
            p: "从多个候选关键字中【选定一个】作为主键。主码中的属性叫【主属性】，其余叫【非主属性】。"
          },
          {
            h: "外部关键字 (外码, Foreign Key)",
            p: "若属性 F 是表 R 的属性（不一定是 R 的主码），但它对应着另一张表 S 的【主码】，则称 F 是表 R 的外部关键字（外码）。R 叫参照表，S 叫被参照表。"
          }
        ],
        mnemonic: "对应速记：「关系=表，元组=行，属性=列，候选码=极小唯一身份证，外码=指向别家主键的桥梁」。",
        trap: "常见坑：① 一个关系中候选码可以有【多个】，但主码只能选【一个】！② 外码和被参照表的主码【不必同名】，但必须定义在相同的域上。③ 外码也可以参照本表自己的主码（如员工表的“直属经理工号”参照本表“工号”）。"
      },
      {
        id: "c2-g2",
        title: "关系模型的三类完整性约束（必考简答/选择/判断）",
        examTypes: ["选择", "填空", "判断"],
        analogy: "三道安检门：① 实体完整性=进校必须有学号不能填空白；② 参照完整性=报选修课时填的课程号必须真有这门课（或者还没选填NULL）；③ 用户定义完整性=成绩只能 0~100 分。",
        cards: [
          {
            h: "1. 实体完整性 (Entity Integrity)",
            p: "规则：基本关系的【主属性（构成主码的每一个属性）都不能取空值 (NULL)】。\n原因：主码用于唯一区分实体，空值表示“不知道/不存在”，若主码为空就无法区分个体。"
          },
          {
            h: "2. 参照完整性 (Referential Integrity)",
            p: "规则：表 R 中的外码 F，它的取值要么【全部为空值 (NULL)】，要么【等于被参照表 S 中某个元组的主码值】。\n注意：如果外码本身也是本表主码的一部分（如选课表 SC 的学号），则受实体完整性约束，不能取 NULL！"
          },
          {
            h: "3. 用户定义完整性 (User-defined Integrity)",
            p: "规则：针对某一具体应用领域数据的语义约束（如：年龄 BETWEEN 15 AND 60、性别 IN ('男','女')、邮箱唯一 UNIQUE、姓名 NOT NULL）。"
          }
        ],
        mnemonic: "三大完整性口诀：「实体主码绝不空，参照外码空或同，用户定义看业务」。",
        trap: "判断题大坑：“外键的值绝对不允许为空值 (NULL)。” → 【错误】！参照完整性允许外键取空值（比如新入职员工还没分配部门，部门号可先为 NULL），除非该外键同时也是主码或显式加了 NOT NULL！"
      },
      {
        id: "c2-g3",
        title: "关系代数核心运算：选择 σ、投影 π、连接 ⋈（等值连接 vs 自然连接）",
        examTypes: ["选择", "填空", "应用题"],
        analogy: "把操作表想象成切菜：σ（选择）是【横着切】，按条件筛出满足的行；π（投影）是【竖着切】，挑出需要的列并自动去重；⋈（连接）是把两张表按共同信息【拼成一张大表】！",
        cards: [
          {
            h: "选择 σ_F(R) — 水平筛选行",
            p: "从表 R 中挑出满足条件 F 的元组（行）。对应 SQL 的 WHERE。\n例：σ_{Sdept='CS'}(Student) 选出计算机系学生。"
          },
          {
            h: "投影 π_A(R) — 垂直抽取列（自动去重！）",
            p: "从表 R 中选出若干属性列 A 组成新关系，且自动去除重复行！对应 SQL 的 SELECT DISTINCT。\n例：π_{Sname, Sdept}(Student)。"
          },
          {
            h: "等值连接 R ⋈_{R.B = S.B} S",
            p: "从 R×S 笛卡尔积中选取满足 R.B = S.B 的行。关键特点：① 连接列【不必同名】，只要域相同即可；② 结果中【保留两个连接列】（不去掉重复列，列数 = R列数 + S列数）！"
          },
          {
            h: "自然连接 R ⋈ S（教材29页第5题重中之重！）",
            p: "一种特殊的等值连接！关键特点：① 要求两表必须有【同名公共属性】（一个或多个）；② 自动在【所有同名属性】上做相等比较；③ 结果中【自动去掉重复的同名列】！若两表无同名列，自然连接退化为笛卡尔积。"
          }
        ],
        code: "-- 写关系代数表达式万能三步法（应对教材29页第7题）：\n-- 已知：Student(Sno, Sname, Ssex, Sage, Sdept)\n--       Course(Cno, Cname, Cpno, Ccredit)\n--       SC(Sno, Cno, Grade)\n\n① 找涉及哪些表 → 做自然连接 ⋈（把数据拼一起）\n② 找过滤条件   → 套选择 σ_{条件}(...)\n③ 找最终要啥列 → 最外层套投影 π_{目标列}(...)\n\n例1：查询选修了 'C2' 号课程的学生姓名：\n  π_{Sname}( σ_{Cno='C2'}(Student ⋈ SC) )\n\n例2：查询选修了 '数据库' 课程且成绩 >= 90 的学号和姓名：\n  π_{Sno, Sname}( σ_{Cname='数据库' ∧ Grade>=90}(Student ⋈ SC ⋈ Course) )\n\n例3：查询没有选修 'C2' 课程的学生学号（用差运算 −！）：\n  π_{Sno}(Student) − π_{Sno}( σ_{Cno='C2'}(SC) )\n\n例4：查询选修了【全部】课程的学生学号（用除运算 ÷！）：\n  π_{Sno, Cno}(SC) ÷ π_{Cno}(Course)",
        mnemonic: "等值 vs 自然口诀：「等值留双列，名字可不同；自然找同名，相等去重列」。写表达式口诀：「先连表(⋈)，再挑行(σ)，最后取列(π)；“没有”用差(−)，“全部”用除(÷)」。",
        trap: "写“没选某课的学生”千万别写成 σ_{Cno≠'C2'}(SC)！因为一个学生如果同时选了 C1 和 C2，他的 C1 那一行也满足 Cno≠'C2'，会被错误选出来！必须用「全体学生 − 选了C2的学生」（差运算）！"
      }
    ],
    questions: [
      {
        id: "c2-q1",
        type: "choice",
        tag: "基本概念",
        stem: "在一个关系（二维表）中，关于“候选关键字（候选码）”的描述，正确的是（ ）。",
        options: [
          "一个关系中最多只能有一个候选关键字",
          "能唯一标识元组、且其真子集不能唯一标识元组的最小属性组",
          "必须由单个属性组成，不能由多个属性组合",
          "候选关键字可以取空值 NULL"
        ],
        answer: 1,
        explain: "候选码强调两点：① 唯一性（唯一标识元组）；② 极小性（真子集不能唯一标识）。一个关系可以有多个候选码，候选码也可以是组合属性。"
      },
      {
        id: "c2-q2",
        type: "judge",
        tag: "参照完整性",
        stem: "判断题：根据关系模型的参照完整性规则，外部关键字（外码）的取值绝对不允许为空值（NULL）。",
        answer: false,
        explain: "错误！参照完整性规定：外码的值要么为空值（NULL），要么等于被参照关系中某个元组的主码值。只有当该外码同时作为本表的主属性时，才受实体完整性限制不能为 NULL。"
      },
      {
        id: "c2-q3",
        type: "choice",
        tag: "等值连接 vs 自然连接",
        stem: "设有关系 R(A, B, C) 和 S(B, C, D)，分别进行等值连接 R ⋈_{R.B=S.B} S 和自然连接 R ⋈ S，以下说法正确的是（ ）。",
        options: [
          "两者结果的列数完全相同，都是 6 列",
          "等值连接结果有 6 列（保留 R.B 和 S.B 等所有列）；自然连接在同名列 B、C 上同时比较相等并去重，结果有 4 列 (A, B, C, D)",
          "自然连接不需要两表有同名属性",
          "等值连接会自动删除重复的属性列"
        ],
        answer: 1,
        explain: "教材29页第5题核心考点！等值连接只按指定条件 R.B=S.B 连接且保留所有列（3+3=6列）；自然连接要求自动在【所有同名公共属性】（本题是 B 和 C 两个！）上做等值比较，并把重复列去掉，剩下 (A, B, C, D) 共 4 列。"
      },
      {
        id: "c2-q4",
        type: "fill",
        tag: "实体完整性",
        stem: "关系的 __________ 完整性规则规定：基本关系的所有主属性都不能取空值（NULL）。（填2字）",
        answers: ["实体", "实体完整性"],
        placeholder: "例如：实体",
        explain: "实体完整性要求主码中的所有属性（主属性）都不能取空值 NULL。"
      },
      {
        id: "c2-q5",
        type: "choice",
        tag: "关系代数易错陷阱",
        stem: "已知学生表 Student(Sno, Sname) 和选课表 SC(Sno, Cno, Grade)，要查询「没有选修 C2 课程的学生学号」，正确的关系代数表达式是（ ）。",
        options: [
          "π_{Sno}(σ_{Cno≠'C2'}(SC))",
          "π_{Sno}(Student) − π_{Sno}(σ_{Cno='C2'}(SC))",
          "π_{Sno}(Student ⋈ σ_{Cno≠'C2'}(SC))",
          "π_{Sno}(SC) ÷ π_{Cno}(σ_{Cno='C2'}(SC))"
        ],
        answer: 1,
        explain: "经典陷阱题！用 Cno≠'C2' 会把同时选了 C1 和 C2 的学生也算进来，且漏掉一门课都没选的学生。正确做法是用差运算：全部学生学号减去选修了 C2 的学生学号。"
      },
      {
        id: "c2-q6",
        type: "essay",
        tag: "关系代数表达式应用题",
        stem: "【应用题（对应教材29页第7题）】设有关系模式：\nStudent(Sno, Sname, Ssex, Sage, Sdept)\nCourse(Cno, Cname, Ccredit)\nSC(Sno, Cno, Grade)\n请写出查询「选修了课程名为 '数据库' 的学生学号(Sno)和姓名(Sname)」的关系代数表达式（可用 π/σ/⋈ 或汉字 投影/选择/自然连接）。",
        tokens: ["π_{Sno,Sname}(", "σ_{Cname='数据库'}(", "Student", "⋈", "SC", "⋈", "Course", "))"],
        keywords: [["Sno", "Sname"], ["数据库"], ["Student", "SC", "Course"]],
        sampleAnswer: "π_{Sno, Sname}( σ_{Cname='数据库'}( Student ⋈ SC ⋈ Course ) )\n（优化写法也可先投影再连接：π_{Sno, Sname}( Student ⋈ π_{Sno}( SC ⋈ σ_{Cname='数据库'}(Course) ) ) ）",
        explain: "拆解步骤：① 需要姓名(在Student)、选课联系(在SC)、课程名(在Course)，故三表自然连接 Student ⋈ SC ⋈ Course；② 选择条件 σ_{Cname='数据库'}；③ 最终投影出 π_{Sno, Sname}。"
      }
    ]
  },
  {
    id: 3,
    code: "CH-03",
    title: "第三关：SQL 锻造工坊",
    subtitle: "DDL、DML、单表查询(LIMIT/GROUP BY/HAVING)、多表连接与嵌套、视图",
    color: "#34d399",
    icon: "⚒️",
    tags: ["DDL建表改表", "DML增删改", "SELECT全子句", "多表/嵌套查询", "视图VIEW"],
    summary: "考试分值最高的核心关卡！吃透建表改表、单表查询 7 大子句执行顺序、LIMIT 偏移陷阱、内外连接与视图更新规则。",
    guides: [
      {
        id: "c3-g1",
        title: "DDL（数据定义语言）：建表、修改表、完整性管理",
        examTypes: ["填空", "选择", "应用题"],
        analogy: "DDL 操作的是「表的骨架（结构）」，好比盖大楼、加楼层、拆大楼；不直接填里面的住户数据。",
        code: "-- 1. 建表 + 完整性约束（主键、外键、唯一、非空、默认、检查）\nCREATE TABLE Student (\n  Sno   CHAR(8) PRIMARY KEY,            -- 实体完整性：主键\n  Sname VARCHAR(20) NOT NULL UNIQUE,    -- 非空 + 唯一\n  Ssex  CHAR(2) DEFAULT '男' CHECK (Ssex IN ('男','女')),\n  Sage  INT CHECK (Sage BETWEEN 15 AND 60),\n  Dno   CHAR(4),\n  FOREIGN KEY (Dno) REFERENCES Dept(Dno) -- 参照完整性：外键\n);\n\n-- 2. 修改表结构 ALTER TABLE\nALTER TABLE Student ADD Phone VARCHAR(15);              -- 增加列\nALTER TABLE Student MODIFY Sname VARCHAR(30) NOT NULL;  -- 修改列类型/约束\nALTER TABLE Student CHANGE Sage Age SMALLINT;           -- 重命名列并改类型\nALTER TABLE Student DROP COLUMN Phone;                  -- 删除列\nALTER TABLE Student ADD CONSTRAINT fk_d FOREIGN KEY(Dno) REFERENCES Dept(Dno);\n\n-- 3. 删除表\nDROP TABLE Student;",
        cards: [
          { h: "建表三件套", p: "列名 + 数据类型(INT/VARCHAR/CHAR/DECIMAL/DATE) + 约束(PRIMARY KEY, FOREIGN KEY, NOT NULL, UNIQUE, DEFAULT, CHECK)。" },
          { h: "MODIFY vs CHANGE", p: "MySQL 中 MODIFY 只改类型和约束（不改列名）；CHANGE 需要写「旧列名 新列名 新类型」，可以改列名！" }
        ],
        trap: "区分 DROP 与 DELETE：DROP TABLE 是 DDL，连表结构带数据整张表彻底销毁；DELETE FROM 是 DML，只删表里的行数据，表结构还在！"
      },
      {
        id: "c3-g2",
        title: "DML（数据操纵语言）：添加、修改、删除",
        examTypes: ["填空", "应用题"],
        analogy: "DML 管的是「表里面的每一行数据」：搬入新住户(INSERT)、改住户资料(UPDATE)、请走住户(DELETE)。",
        code: "-- 1. 添加数据 INSERT\nINSERT INTO Student(Sno, Sname, Ssex, Sage)\nVALUES ('2025001', '张三', '男', 20);\n\n-- 2. 修改数据 UPDATE（千万别忘 WHERE！）\nUPDATE SC SET Grade = Grade + 5\nWHERE Cno = 'C1' AND Grade < 60;\n\n-- 3. 删除数据 DELETE（千万别忘 WHERE！）\nDELETE FROM Student WHERE Sno = '2025001';",
        trap: "考试写 UPDATE 或 DELETE 时如果漏写 WHERE 子句，会把整张表的所有行全部修改或清空！另外 INSERT 如果省略字段列表，VALUES 的顺序和个数必须与建表时完全一致。"
      },
      {
        id: "c3-g3",
        title: "单表查询全子句：书写顺序、执行顺序、WHERE vs HAVING、LIMIT 陷阱",
        examTypes: ["选择", "填空", "判断", "应用题"],
        analogy: "把 SELECT 想象成工厂流水线：先从仓库搬表(FROM) → 挑掉不合格的原料(WHERE) → 按品类装进不同箱子(GROUP BY) → 扔掉整箱不达标的箱子(HAVING) → 包装贴标签去重(SELECT DISTINCT) → 排队(ORDER BY) → 截取前几名发货(LIMIT)！",
        cards: [
          {
            h: "WHERE 条件五大武器",
            p: "• 关系/逻辑：=, <>, >, <, AND, OR, NOT\n• 范围/集合：BETWEEN a AND b（含两端！）、IN ('CS','MA')\n• 空值判断：必须用 IS NULL / IS NOT NULL（绝不能写 = NULL！）\n• 模糊匹配 LIKE：% 代表任意长度(含0)字符串，_ 代表单个字符。"
          },
          {
            h: "GROUP BY 与 HAVING（超级高频！）",
            p: "• WHERE 在分组【前】筛选单行，【不能】使用聚合函数(COUNT/AVG/SUM/MAX/MIN)。\n• HAVING 在分组【后】筛选分组，【可以】使用聚合函数。\n• SELECT 中除了聚合函数外，出现的普通字段通常应出现在 GROUP BY 中。"
          },
          {
            h: "ORDER BY 与 LIMIT 偏移量（必考填空！）",
            p: "• ORDER BY 列 ASC(升序默认) / DESC(降序)。\n• LIMIT 5：返回结果集前 5 行。\n• LIMIT 3, 5：跳过前 3 行（偏移量从 0 开始！），即【从第 4 行开始返回 5 行记录】（第4、5、6、7、8行）！"
          },
          {
            h: "SELECT 投影花样",
            p: "• ALL（默认全部）| DISTINCT（去除重复行）\n• 支持计算列（如 2026-Sage AS BirthYear）、字符串常量（'学生:'）、函数（COUNT(*)、AVG(Grade)）。"
          }
        ],
        code: "-- 查询选课人数 >= 3 人的课程号及平均分，按平均分降序，取第4~8条\nSELECT Cno, COUNT(*) AS 人数, AVG(Grade) AS 平均分\nFROM SC\nWHERE Grade IS NOT NULL\nGROUP BY Cno\nHAVING COUNT(*) >= 3\nORDER BY 平均分 DESC\nLIMIT 3, 5;",
        mnemonic: "执行顺序口诀：「从(FROM)哪(WHERE)组(GROUP)筛(HAVING)选(SELECT)排(ORDER)限(LIMIT)」。LIMIT m, n 口诀：「跳过 m 条，从第 m+1 行起取 n 条」。",
        trap: "两大高频扣分坑：① 判断空值写成 Grade = NULL（结果永远为未知/假！必须写 Grade IS NULL）；② LIMIT 3, 5 误以为是从第 3 行开始（错！MySQL 偏移从 0 计，3 代表跳过第1/2/3行，从第 4 行开始取 5 行！）。"
      },
      {
        id: "c3-g4",
        title: "多表查询：内连接、左外连接、自连接、嵌套子查询",
        examTypes: ["选择", "填空", "应用题"],
        analogy: "内连接=只留下两边牵手成功的；左外连接=左边每个人必须上场，没牵手成功的右边填 NULL；自连接=把同一张表复印两份起不同别名，自己跟自己比！",
        cards: [
          {
            h: "内连接 (INNER JOIN ... ON)",
            p: "只保留两表中满足 ON 连接条件的匹配行，未匹配的行都会被丢弃。"
          },
          {
            h: "左外连接 (LEFT OUTER JOIN ... ON)",
            p: "以左表为主，【保留左表全部记录】；右表能匹配上就拼上，匹配不上的右表列全部补 NULL！（如：查询所有学生的选课情况，包括没选课的学生）"
          },
          {
            h: "自连接 (Self Join)",
            p: "一张表和它自己做连接，必须给表起两个不同别名。典型题：查每门课的「先修课的先修课」(Course A JOIN Course B ON A.Cpno = B.Cno)，或查「与张三同系的学生」。"
          },
          {
            h: "嵌套子查询 (IN / 比较 / EXISTS)",
            p: "把一个 SELECT 放进另一个查询的 WHERE/FROM 中。单值用 =/>/<，多值用 IN / ANY / ALL，相关子查询常用 EXISTS（只判断子查询是否返回至少一行，不关心具体列）。"
          }
        ],
        code: "-- 1. 左外连接：列出所有学生及其选课成绩（没选课的也显示）\nSELECT S.Sno, S.Sname, SC.Cno, SC.Grade\nFROM Student S LEFT OUTER JOIN SC ON S.Sno = SC.Sno;\n\n-- 2. 自连接：查询每门课的间接先修课（先修课的先修课）\nSELECT FIRST.Cno, SECOND.Cpno AS 间接先修课\nFROM Course FIRST JOIN Course SECOND ON FIRST.Cpno = SECOND.Cno;\n\n-- 3. 嵌套查询：查询与 '刘晨' 在同一个系学习的学生\nSELECT Sno, Sname FROM Student\nWHERE Sdept IN (SELECT Sdept FROM Student WHERE Sname = '刘晨');",
        trap: "如果题目要求「查询所有学生及其选课信息，未选课的也要列出」，必须用【LEFT OUTER JOIN】把 Student 放在左边；用普通 INNER JOIN 会把没选课的学生漏掉！"
      },
      {
        id: "c3-g5",
        title: "视图 (VIEW)：虚拟表、更新条件、基表删除与 WITH CHECK OPTION",
        examTypes: ["选择", "判断", "填空", "应用题"],
        analogy: "视图就像手机里的「快捷方式」或「实时滤镜窗口」：它本身不占空间存一份副本数据，数据字典里只存那条 SELECT 语句！每次查视图都是实时去基表里捞数据。",
        cards: [
          {
            h: "视图的本质",
            p: "视图是从一个或几个基本表（或视图）导出的【虚表】。数据库中只存放视图的【定义（SQL语句）】，不存放视图对应的数据！基表数据一变，查视图立刻看到最新数据。"
          },
          {
            h: "基表被删了，视图还在吗？（必考判断！）",
            p: "【视图还在！】因为视图定义独立存在数据字典里，DROP 基表不会自动删除视图，只是之后去查询该视图时会报错（提示底层表不存在），必须手动 DROP VIEW。"
          },
          {
            h: "视图更新是有条件的",
            p: "并非所有视图都能 INSERT / UPDATE / DELETE！只有基于单表的「行列子集视图」（包含主键、不含 GROUP BY / HAVING / DISTINCT / 聚合函数 / 表达式列 / 多表连接）才一般允许更新。"
          },
          {
            h: "WITH CHECK OPTION 的作用",
            p: "在创建视图末尾加上 WITH CHECK OPTION 后，凡是通过该视图进行 INSERT / UPDATE 操作时，DBMS 会自动检查新数据是否依然满足视图定义中的 WHERE 条件，不满足就拒绝修改！"
          }
        ],
        code: "-- 创建计算机系学生视图，并加上 WITH CHECK OPTION 防止改到别的系\nCREATE VIEW V_CS_Student AS\nSELECT Sno, Sname, Sage, Sdept\nFROM Student\nWHERE Sdept = 'CS'\nWITH CHECK OPTION;\n\n-- 若执行 UPDATE V_CS_Student SET Sdept='MA' WHERE Sno='2025001';\n-- 会因违反 WITH CHECK OPTION 被直接拒绝！",
        mnemonic: "视图四句诀：「虚表只存义，基删视犹存，聚合不可改，CHECK防越界」。"
      }
    ],
    questions: [
      {
        id: "c3-q1",
        type: "choice",
        tag: "LIMIT 偏移量",
        stem: "在 MySQL 查询语句中，子句 LIMIT 3, 5 的含义是（ ）。",
        options: [
          "从第 3 行开始，返回 5 行记录",
          "从第 4 行开始，返回 5 行记录",
          "返回第 3 行到第 5 行，共 3 行记录",
          "从第 5 行开始，返回 3 行记录"
        ],
        answer: 1,
        explain: "MySQL 中 LIMIT offset, count 的偏移量从 0 开始计：offset=3 表示跳过前 3 行，从第 4 行开始取 5 行记录（第4、5、6、7、8行）。而 LIMIT 5 表示返回前 5 行。"
      },
      {
        id: "c3-q2",
        type: "choice",
        tag: "WHERE vs HAVING",
        stem: "以下关于 SQL 中 WHERE 与 HAVING 子句的区别，说法错误的是（ ）。",
        options: [
          "WHERE 在 GROUP BY 分组之前对原始行进行过滤",
          "HAVING 在 GROUP BY 分组之后对分组结果进行过滤",
          "WHERE 子句中可以直接使用 AVG(Grade) > 80 这样的聚合函数条件",
          "HAVING 子句中可以使用 COUNT(*) >= 3 这样的聚合函数条件"
        ],
        answer: 2,
        explain: "WHERE 作用于分组前的单行记录，【绝对不能】在 WHERE 中使用聚合函数（COUNT/SUM/AVG/MAX/MIN）；聚合条件必须写在 HAVING 中。"
      },
      {
        id: "c3-q3",
        type: "judge",
        tag: "视图与基表",
        stem: "判断题：当创建视图所依赖的基本表被 DROP TABLE 删除后，该视图的定义仍然存在于数据库中（并未被自动删除），只是查询该视图时会出错。",
        answer: true,
        explain: "正确！大纲明确强调：“定义视图的表删了，视图还在”。因为视图只是一条存放在数据字典中的 SELECT 定义，删基表不会级联删除视图定义，需手动 DROP VIEW。"
      },
      {
        id: "c3-q4",
        type: "fill",
        tag: "空值判断",
        stem: "在 SQL 的 WHERE 子句中，要查询成绩（Grade）为空的选课记录，条件应写为 Grade __________。（填英文关键字）",
        answers: ["IS NULL", "is null"],
        placeholder: "例如：IS NULL",
        explain: "NULL 表示未知值，不能用 = 或 <> 比较，必须使用 IS NULL 或 IS NOT NULL。"
      },
      {
        id: "c3-q5",
        type: "choice",
        tag: "视图更新条件",
        stem: "创建视图时加上 WITH CHECK OPTION 子句的主要作用是（ ）。",
        options: [
          "加快视图的查询速度",
          "把视图的数据永久保存到磁盘",
          "通过视图进行插入或修改操作时，自动检查数据是否满足视图定义中的 WHERE 条件",
          "防止底层基本表被删除"
        ],
        answer: 2,
        explain: "WITH CHECK OPTION 保证通过该视图进行的 INSERT/UPDATE 必须满足视图本身的 WHERE 过滤条件，避免“插入/改完之后数据从该视图里消失”的越界现象。"
      },
      {
        id: "c3-q6",
        type: "choice",
        tag: "多表连接",
        stem: "要查询所有学生（Student）的学号、姓名及选课成绩（SC），即使某个学生一门课也没选也要在结果中显示（成绩列为 NULL），应该使用（ ）。",
        options: [
          "Student INNER JOIN SC ON Student.Sno = SC.Sno",
          "Student LEFT OUTER JOIN SC ON Student.Sno = SC.Sno",
          "Student RIGHT OUTER JOIN SC ON Student.Sno = SC.Sno",
          "Student CROSS JOIN SC"
        ],
        answer: 1,
        explain: "需要保留左表 Student 中的全部学生（包含未选课学生），因此使用左外连接 LEFT OUTER JOIN（可简写为 LEFT JOIN）。"
      },
      {
        id: "c3-q7",
        type: "essay",
        tag: "SQL综合应用题",
        stem: "【应用题】已知选课表 SC(Sno, Cno, Grade)。请写出一条 SQL 语句：统计平均成绩大于等于 80 分的学生的学号(Sno)和平均成绩，并按平均成绩降序排列，只取前 5 名。",
        tokens: ["SELECT Sno, AVG(Grade) AS avg_g", "FROM SC", "GROUP BY Sno", "HAVING AVG(Grade) >= 80", "ORDER BY avg_g DESC", "LIMIT 5;"],
        keywords: [["SELECT", "AVG"], ["FROM", "SC"], ["GROUP BY", "Sno"], ["HAVING", "80"], ["ORDER BY", "DESC"], ["LIMIT", "5"]],
        sampleAnswer: "SELECT Sno, AVG(Grade) AS avg_grade\nFROM SC\nGROUP BY Sno\nHAVING AVG(Grade) >= 80\nORDER BY avg_grade DESC\nLIMIT 5;",
        explain: "逐项得分点：① SELECT Sno, AVG(Grade)；② FROM SC；③ GROUP BY Sno（按学生分组）；④ HAVING AVG(Grade) >= 80（绝不能放 WHERE 里！）；⑤ ORDER BY 平均分 DESC；⑥ LIMIT 5。"
      }
    ]
  }
);
