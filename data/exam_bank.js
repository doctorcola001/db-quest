window.DBQuest = window.DBQuest || {};

window.DBQuest.bossExam = {
  title: "👑 期末全真模拟 Boss 殿堂",
  subtitle: "覆盖全部 7 章考纲 · 四大题型（选择 + 判断 + 填空 + 综合应用大题）· 自动判分与薄弱章诊断",
  timeLimitMinutes: 25,
  questions: [
    {
      id: "boss-1", ch: 1, type: "choice", tag: "第1章 · 三级模式与独立性",
      stem: "当数据库在磁盘上的物理存储结构（如建立新索引或更换文件组织方式）发生改变时，只需调整（ ），就能使概念模式和应用程序不受影响，这称为数据的（ ）。",
      options: [
        "外模式/模式映射；逻辑独立性",
        "概念模式/内模式映射；物理独立性",
        "外模式/内模式映射；物理独立性",
        "概念模式/内模式映射；逻辑独立性"
      ],
      answer: 1,
      explain: "存储结构改变属于内模式变化，由唯一的「概念模式/内模式映射」吸收变化，保持概念模式不变，保证了数据的【物理独立性】。"
    },
    {
      id: "boss-2", ch: 1, type: "judge", tag: "第1章 · 三级模式数量",
      stem: "判断题：一个数据库可以有多个外模式和多个概念模式，但只能有一个内模式。",
      answer: false,
      explain: "错误！概念模式（全局逻辑视图）只能有【一个】，内模式也只能有【一个】，只有外模式（用户视图）可以有多个。"
    },
    {
      id: "boss-3", ch: 2, type: "choice", tag: "第2章 · 等值与自然连接",
      stem: "设关系 R 有 4 列 (A, B, C, D)，关系 S 有 3 列 (C, D, E)，则自然连接 R ⋈ S 的结果关系有（ ）列，等值连接 R ⋈_{R.C=S.C} S 的结果关系有（ ）列。",
      options: ["5 列；7 列", "7 列；5 列", "5 列；5 列", "6 列；7 列"],
      answer: 0,
      explain: "R 和 S 有两个同名属性 C 和 D：自然连接自动在 C、D 上做等值并去掉重复列，剩下 (A,B,C,D,E) 共 5 列；等值连接保留两表所有列，4+3=7 列。"
    },
    {
      id: "boss-4", ch: 2, type: "fill", tag: "第2章 · 关系完整性",
      stem: "关系的三大完整性约束分别是：实体完整性、__________ 完整性和用户定义完整性。（填2字）",
      answers: ["参照", "参照完整性"],
      placeholder: "填2字",
      explain: "关系模型的三类完整性：实体完整性、参照完整性、用户定义完整性。"
    },
    {
      id: "boss-5", ch: 3, type: "choice", tag: "第3章 · SQL 单表查询",
      stem: "执行 SELECT * FROM Student ORDER BY Sage DESC LIMIT 3, 5; 将返回按年龄降序排列后的（ ）。",
      options: [
        "第 3 行到第 5 行（共3行）",
        "第 3 行开始的 5 行（第3~7行）",
        "第 4 行开始的 5 行（第4~8行）",
        "前 3 行记录"
      ],
      answer: 2,
      explain: "LIMIT 3, 5 表示跳过前 3 行，从第 4 行开始返回 5 行记录。"
    },
    {
      id: "boss-6", ch: 3, type: "judge", tag: "第3章 · 视图特性",
      stem: "判断题：视图是从基本表导出的虚拟表；一旦创建视图所依赖的基本表被删除，视图的定义仍会留在数据库中不会自动消失。",
      answer: true,
      explain: "正确！大纲明确强调：“定义视图的表删了，视图还在”，只是查询该视图时会报错。"
    },
    {
      id: "boss-7", ch: 4, type: "choice", tag: "第4章 · MySQL 编程",
      stem: "关于 MySQL 的自定义函数、存储过程、触发器和游标，下列说法错误的是（ ）。",
      options: [
        "自定义函数通过 SELECT 函数名(实参) 调用，且必须有 RETURN 语句",
        "存储过程的 OUT 参数在 CALL 调用时必须传入以 @ 开头的用户变量",
        "游标的四个使用步骤依次为：DECLARE → OPEN → FETCH INTO → CLOSE",
        "触发器在创建后必须使用 CALL 触发器名() 才能生效"
      ],
      answer: 3,
      explain: "触发器是事件驱动的，由绑定的表上发生 BEFORE/AFTER 的 INSERT/UPDATE/DELETE 事件自动触发，不能用 CALL 调用。"
    },
    {
      id: "boss-8", ch: 5, type: "choice", tag: "第5章 · 规范化与无损分解",
      stem: "关系模式 R(A, B, C, D)，函数依赖 F = { (A, B) → C, B → D }，则 R 最高属于（ ）；若将 R 分解为 R1(A, B, C) 和 R2(B, D)，该分解是（ ）分解。",
      options: [
        "1NF；无损连接",
        "2NF；无损连接",
        "1NF；有损连接",
        "3NF；有损连接"
      ],
      answer: 0,
      explain: "候选码是 (A, B)，非主属性 D 仅依赖真子集 B（部分函数依赖），故最高为 1NF。分解 R1(A,B,C) 与 R2(B,D) 的公共属性是 {B}，而 B → D (= R2 − R1)，满足二元无损连接判定定理 ⇒ 无损连接！"
    },
    {
      id: "boss-9", ch: 6, type: "fill", tag: "第6章 · 备份参数",
      stem: "在 mysqldump 备份命令中，只备份表结构而不备份数据应使用参数 __________ ；只备份数据而不备份表结构应使用参数 __________ 。（两空用空格隔开，带短横线）",
      answers: ["-d -t", "-d,-t", "-d、-t"],
      placeholder: "例如：-d -t",
      explain: "-d (--no-data) 只留结构；-t (--no-create-info) 只留数据！"
    },
    {
      id: "boss-10", ch: 7, type: "choice", tag: "第7章 · 并发与封锁协议",
      stem: "若事务在更新数据前加 X 锁至事务结束释放，在读取数据前加 S 锁且读完立即释放，这属于（ ）封锁协议，它能防止（ ）。",
      options: [
        "一级；丢失修改",
        "二级；丢失修改和脏读",
        "三级；丢失修改、脏读和不可重复读",
        "二级；丢失修改和不可重复读"
      ],
      answer: 1,
      explain: "读前加 S 锁且【读完立即释放】是二级封锁协议的特征，可防止丢失修改和脏读，但不能防止不可重复读（需三级协议把 S 锁持到事务结束）。"
    },
    {
      id: "boss-11", ch: 3, type: "essay", tag: "综合应用大题 · SQL + 视图",
      stem: "【综合应用题】已知 Student(Sno, Sname, Ssex, Sage, Sdept) 和 SC(Sno, Cno, Grade)：\n① 用 SQL 创建视图 V_HighScore：包含成绩 >= 85 分的选课记录（Sno, Cno, Grade），并加上检查选项确保通过视图修改时成绩仍 >= 85；\n② 用 SQL 写出左外连接查询：列出所有学生的学号、姓名及其选修课程号和成绩（未选课学生也要保留）。",
      tokens: ["CREATE VIEW V_HighScore AS", "SELECT Sno, Cno, Grade FROM SC WHERE Grade >= 85", "WITH CHECK OPTION;", "SELECT S.Sno, S.Sname, SC.Cno, SC.Grade", "FROM Student S LEFT OUTER JOIN SC ON S.Sno = SC.Sno;"],
      keywords: [["CREATE VIEW", "V_HighScore", "AS"], ["85", "CHECK OPTION"], ["LEFT", "JOIN", "Student", "SC"]],
      sampleAnswer: "① CREATE VIEW V_HighScore AS\n   SELECT Sno, Cno, Grade FROM SC\n   WHERE Grade >= 85\n   WITH CHECK OPTION;\n\n② SELECT S.Sno, S.Sname, SC.Cno, SC.Grade\n   FROM Student S LEFT OUTER JOIN SC ON S.Sno = SC.Sno;",
      explain: "这道题综合考察了第3章两大高频应用题：① CREATE VIEW ... AS SELECT ... WITH CHECK OPTION；② LEFT OUTER JOIN 保留左表未选课记录。"
    },
    {
      id: "boss-12", ch: 4, type: "essay", tag: "综合应用大题 · 触发器 + 授权",
      stem: "【综合应用题】\n① 创建一个名为 t_check_grade 的触发器：在向 SC 表插入数据之前（BEFORE INSERT），如果新插入的成绩小于 0，则自动将其修正为 0；\n② 写出一条 SQL：把 school 库所有表的 SELECT 权限授予本地用户 stu@localhost。",
      tokens: ["DELIMITER @@", "CREATE TRIGGER t_check_grade BEFORE INSERT ON SC FOR EACH ROW", "BEGIN", "IF NEW.Grade < 0 THEN SET NEW.Grade = 0; END IF;", "END @@", "DELIMITER ;", "GRANT SELECT ON school.* TO stu@localhost;"],
      keywords: [["CREATE TRIGGER", "BEFORE INSERT", "ON SC", "FOR EACH ROW"], ["NEW.Grade"], ["GRANT SELECT", "ON school.*", "TO"]],
      sampleAnswer: "① DELIMITER @@\n   CREATE TRIGGER t_check_grade\n   BEFORE INSERT ON SC\n   FOR EACH ROW\n   BEGIN\n     IF NEW.Grade < 0 THEN\n       SET NEW.Grade = 0;\n     END IF;\n   END @@\n   DELIMITER ;\n\n② GRANT SELECT ON school.* TO stu@localhost;",
      explain: "修改即将入库的值必须用 BEFORE INSERT + NEW.字段；权限授予标准语法为 GRANT 权限 ON 库.表 TO 用户。"
    }
  ]
};
