/* ========================================
   P9｜望望生命大樹

   完整個人生命探索手冊
   跨頁資料整合
   原始圖像與問答匯出
   PDF下載與分享
======================================== */

(function () {

    "use strict";

    const $ = id => document.getElementById(id);

    const PAGE_ORDER = [

        ["p3", "我的生命樹"],
        ["p5", "我的生命軌跡"],
        ["p2", "我的醫療選擇"],
        ["p4", "我的重要關係"],
        ["p6", "我的生命樹狀態與生命故事"],
        ["p7", "我的未來準備"]

    ];

    const FUTURE_TOPICS = [

        ["proxy", "醫療委任代理人"],
        ["oldPlace", "未來照顧地點"],
        ["finance", "財務與文件準備"],
        ["lastPlace", "生命最後的所在"],
        ["legacy", "生命價值與精神傳承"],
        ["medical", "生活與醫療價值（既有紀錄）"],
        ["funeral", "告別與身後安排（既有紀錄）"],
        ["words", "想留下的話（既有紀錄）"]

    ];

    const RELATIONSHIP_TOPICS = [

        ["zone1", "生命中重要的人、事、物"],
        ["zone2", "生病或遇到困難時的陪伴"],
        ["zone3", "醫療討論與意願表達"],
        ["farewell", "告別式與身後事宜"]

    ];

    const FIELD_LABELS = {

        general: "整體醫療選擇",
        scenarios: "不同臨床情境",
        scenario: "臨床情境",
        condition: "臨床條件",
        title: "主題",
        label: "項目",
        question: "問題",
        questionText: "題目",
        answer: "回答",
        answerText: "回答內容",
        selected: "選擇",
        value: "內容",
        note: "補充想法",
        reason: "原因",
        name: "名稱",
        nickname: "暱稱",
        userName: "使用者名稱",
        age: "年齡",
        currentAge: "目前年齡",
        eventAge: "當時年齡",
        eventText: "生命事件",
        feeling: "生命感受分數",
        score: "分數",
        futureGoal: "未來目標",
        futureHope: "未來期望",
        lifeSupport: "維持生命治療",
        treatment: "維持生命治療",
        lifeSustainingTreatment: "維持生命治療",
        nutrition: "人工營養及流體餵養",
        artificialNutrition: "人工營養及流體餵養",
        artificialFeeding: "人工營養及流體餵養",
        terminal: "末期病人",
        coma: "不可逆轉之昏迷狀況",
        vegetative: "永久植物人狀態",
        dementia: "極重度失智",
        other: "其他情境或補充內容",
        minimalConsciousness: "最低意識狀態",
        candidate: "考慮的醫療委任代理人",
        decisionInfluences: "可能影響醫療決策的人",
        legacySelected: "先前留下的選擇",
        responses: "個人回答",
        reflection: "個人反思",
        shareConsent: "公開分享意願"

    };

    const TECHNICAL_KEYS = new Set([

        "version",
        "type",
        "savedAt",
        "updatedAt",
        "createdAt",
        "currentQuestion",
        "quizCompleted",
        "completed",
        "id",
        "imageData",
        "diagramSvg",
        "resultText"

    ]);

    let pdfBlob = null;

    let pdfUrl = null;

    let pdfFilename = "";

    let isGenerating = false;

    let generationNumber = 0;

    let warnings = [];

    /* ========================================
       一、通用文字與資料工具
    ======================================== */

    function cleanText(value) {

        if (typeof value === "string") {

            return value.trim();

        }

        if (
            typeof value === "number" &&
            Number.isFinite(value)
        ) {

            return String(value);

        }

        return "";

    }

    function numberValue(value) {

        if (
            value === "" ||
            value === null ||
            value === undefined
        ) {

            return null;

        }

        const number = Number(value);

        return Number.isFinite(number)

            ? number

            : null;

    }

    /* 年齡以整數呈現 */

    function formatAge(value) {

        const number =
            numberValue(value);

        return number === null

            ? ""

            : String(Math.round(number));

    }

    /* 分數避免浮點數尾差 */

    function formatScore(value) {

        const number =
            numberValue(value);

        return number === null

            ? cleanText(value)

            : String(

                Math.round(number * 100) / 100

            );

    }

    function textList(value) {

        const items = Array.isArray(value)

            ? value

            : [value];

        return Array.from(

            new Set(

                items.map(item => {

                    if (
                        item &&
                        typeof item === "object"
                    ) {

                        return (

                            cleanText(item.label) ||

                            cleanText(item.name) ||

                            cleanText(item.text) ||

                            cleanText(item.title)

                        );

                    }

                    return cleanText(item);

                }).filter(Boolean)

            )

        );

    }

    function getData(page) {

        if (!window.LifeStorage) {

            return null;

        }

        if (
            typeof LifeStorage.load === "function"
        ) {

            return LifeStorage.load(page);

        }

        const all =
            LifeStorage.getAll() || {};

        return all[page]?.content || null;

    }

    function getDate() {

        return new Date().toLocaleDateString(
            "zh-TW"
        );

    }

    function textBlock(title, text) {

        return {

            type: "text",

            title: title,

            text: cleanText(text)

        };

    }

    function imageBlock(title, source) {

        return {

            type: "image",

            title: title,

            source: source

        };

    }

    function addText(blocks, title, value) {

        const text =
            cleanText(value);

        if (text) {

            blocks.push(

                textBlock(title, text)

            );

        }

    }

    /* ========================================
       二、補充資料遞迴整理

       將未預先定義的個人回答一併保留，
       避免新版加入欄位後漏匯出。
    ======================================== */

    function flattenAnswers(value, path = "") {

        const lines = [];

        if (
            value === null ||
            value === undefined ||
            value === ""
        ) {

            return lines;

        }

        if (Array.isArray(value)) {

            value.forEach((item, index) => {

                lines.push(

                    ...flattenAnswers(

                        item,

                        path + " " + (index + 1)

                    )

                );

            });

            return lines;

        }

        if (typeof value === "object") {

            Object.entries(value).forEach(
                ([key, item]) => {

                    if (TECHNICAL_KEYS.has(key)) {

                        return;

                    }

                    const label =
                        FIELD_LABELS[key] || key;

                    const nextPath = path

                        ? path + "／" + label

                        : label;

                    lines.push(

                        ...flattenAnswers(
                            item,
                            nextPath
                        )

                    );

                }
            );

            return lines;

        }

        let text;

        if (typeof value === "boolean") {

            text = value ? "是" : "否";

        } else {

            text = cleanText(value);

        }

        /* 避免將圖像原始碼當作文字列印 */

        if (

            !text ||

            text.startsWith("data:image/") ||

            text.trim().startsWith("<svg")

        ) {

            return lines;

        }

        if (/年齡/.test(path)) {

            text = formatAge(value) || text;

        }

        if (/分數/.test(path)) {

            text = formatScore(value);

        }

        lines.push(

            path

                ? path + "：" + text

                : text

        );

        return lines;

    }

    function addRemainingFields(
        blocks,
        data,
        excluded
    ) {

        const remaining = {};

        Object.entries(data || {}).forEach(
            ([key, value]) => {

                if (
                    !excluded.includes(key) &&
                    !TECHNICAL_KEYS.has(key)
                ) {

                    remaining[key] = value;

                }

            }
        );

        const lines =
            flattenAnswers(remaining);

        if (lines.length) {

            blocks.push(

                textBlock(

                    "其他個人填寫紀錄",

                    lines.join("\n")

                )

            );

        }

    }

    /* ========================================
       三、P3本機生命樹紀錄

       SurveyCake外部問卷不在此資料來源。
    ======================================== */

    function buildP3(data) {

        const blocks = [];

        if (!data) return blocks;

        const lines =
            flattenAnswers(data);

        if (lines.length) {

            blocks.push(

                textBlock(

                    "探索紀錄",

                    lines.join("\n")

                )

            );

        }

        return blocks;

    }

    /* ========================================
       四、P5生命軌跡
    ======================================== */

    function buildTrajectory(data) {

        const blocks = [];

        if (!data) return blocks;

        addText(

            blocks,

            "我的名稱",

            data.userName || data.nickname

        );

        const currentAge =
            formatAge(data.currentAge);

        if (currentAge) {

            addText(

                blocks,

                "目前年齡",

                currentAge + " 歲"

            );

        }

        const points =
            Array.isArray(data.points)

                ? data.points

                : [];

        /* 優先保留原本繪製的圖像 */

        if (
            typeof data.imageData === "string" &&
            data.imageData.startsWith("data:image/")
        ) {

            blocks.push(

                imageBlock(

                    "我的生命軌跡圖",

                    data.imageData

                )

            );

        } else if (points.length) {

            const graph =
                rebuildTrajectory(points, data.currentAge);

            if (graph) {

                blocks.push(

                    imageBlock(

                        "我的生命軌跡圖（依暫存節點重繪）",

                        graph

                    )

                );

            }

        }

        /* 生命事件與感受 */

        points.forEach((point, index) => {

            if (!point) return;

            const age =

                formatAge(point.eventAge) ||

                formatAge(point.xAge) ||

                formatAge(point.age);

            const event =

                cleanText(point.eventText) ||

                cleanText(point.event) ||

                cleanText(point.text);

            const feeling =

                formatScore(

                    point.feeling ?? point.score

                );

            const lines = [];

            if (age) {

                lines.push(

                    "當時年齡：" + age + " 歲"

                );

            }

            if (event) {

                lines.push(

                    "生命事件：" + event

                );

            }

            if (feeling) {

                lines.push(

                    "生命感受分數：" + feeling

                );

            }

            Object.entries(point).forEach(
                ([key, value]) => {

                    if ([

                        "eventAge",

                        "xAge",

                        "age",

                        "eventText",

                        "event",

                        "text",

                        "feeling",

                        "score"

                    ].includes(key)) {

                        return;

                    }

                    if (!TECHNICAL_KEYS.has(key)) {

                        lines.push(

                            ...flattenAnswers(

                                value,

                                FIELD_LABELS[key] || key

                            )

                        );

                    }

                }
            );

            if (lines.length) {

                addText(

                    blocks,

                    "重要生命事件 " + (index + 1),

                    lines.join("\n")

                );

            }

        });

        addText(

            blocks,

            "我對未來的目標與期待",

            data.futureGoal

        );

        addRemainingFields(

            blocks,

            data,

            [

                "userName",
                "nickname",
                "currentAge",
                "points",
                "imageData",
                "futureGoal"

            ]

        );

        return blocks;

    }

    /* ========================================
       五、生命軌跡圖片備用重繪
    ======================================== */

    function rebuildTrajectory(points, currentAge) {

        const validPoints = points.map(point => {

            if (!point) return null;

            const age = numberValue(

                point.eventAge !== "" &&
                point.eventAge != null

                    ? point.eventAge

                    : point.xAge ?? point.age

            );

            const score = numberValue(

                point.feeling ?? point.score

            );

            if (age === null || score === null) {

                return null;

            }

            return {

                age: age,

                score: score

            };

        }).filter(Boolean);

        if (!validPoints.length) {

            return null;

        }

        validPoints.sort(

            (a, b) => a.age - b.age

        );

        const canvas =
            document.createElement("canvas");

        canvas.width = 1100;

        canvas.height = 650;

        const ctx =
            canvas.getContext("2d");

        ctx.fillStyle = "#fffdf2";

        ctx.fillRect(
            0,
            0,
            canvas.width,
            canvas.height
        );

        const left = 100;
        const right = 1040;
        const top = 85;
        const bottom = 540;

        const maxAge = Math.max(

            120,

            ...validPoints.map(p => p.age)

        );

        const hasFeeling =
            points.some(
                p => p && p.feeling != null
            );

        const minScore = Math.min(

            0,

            ...validPoints.map(p => p.score)

        );

        const maxScore = Math.max(

            hasFeeling ? 100 : 10,

            ...validPoints.map(p => p.score)

        );

        const getX = age =>

            left +
            age / maxAge *
            (right - left);

        const getY = score =>

            bottom -
            (score - minScore) /
            (maxScore - minScore) *
            (bottom - top);

        ctx.font =
            "24px sans-serif";

        ctx.fillStyle =
            "#6c584c";

        ctx.fillText(
            "生命感受分數",
            left,
            45
        );

        /* 格線 */

        ctx.strokeStyle =
            "#dedbcd";

        ctx.lineWidth = 1;

        for (let i = 0; i <= 6; i++) {

            const age =
                maxAge / 6 * i;

            const x =
                getX(age);

            ctx.beginPath();

            ctx.moveTo(x, top);

            ctx.lineTo(x, bottom);

            ctx.stroke();

            ctx.textAlign = "center";

            ctx.fillText(

                formatAge(age),

                x,

                bottom + 35

            );

        }

        for (let i = 0; i <= 5; i++) {

            const score =

                minScore +

                (maxScore - minScore) / 5 * i;

            const y =
                getY(score);

            ctx.beginPath();

            ctx.moveTo(left, y);

            ctx.lineTo(right, y);

            ctx.stroke();

            ctx.textAlign = "right";

            ctx.fillText(

                formatScore(score),

                left - 12,

                y + 7

            );

        }

        /* 現在年齡 */

        const now =
            numberValue(currentAge);

        if (
            now !== null &&
            now >= 0 &&
            now <= maxAge
        ) {

            ctx.strokeStyle =
                "#a98467";

            ctx.setLineDash([8, 8]);

            ctx.beginPath();

            ctx.moveTo(getX(now), top);

            ctx.lineTo(getX(now), bottom);

            ctx.stroke();

            ctx.setLineDash([]);

        }

        /* 生命軌跡連線 */

        ctx.strokeStyle =
            "#79895e";

        ctx.lineWidth = 4;

        ctx.beginPath();

        validPoints.forEach((point, index) => {

            const x =
                getX(point.age);

            const y =
                getY(point.score);

            if (index === 0) {

                ctx.moveTo(x, y);

            } else {

                ctx.lineTo(x, y);

            }

        });

        ctx.stroke();

        validPoints.forEach((point, index) => {

            const x =
                getX(point.age);

            const y =
                getY(point.score);

            ctx.beginPath();

            ctx.arc(
                x,
                y,
                8,
                0,
                Math.PI * 2
            );

            ctx.fillStyle =
                "#79895e";

            ctx.fill();

            ctx.font =
                "18px sans-serif";

            ctx.textAlign =
                "center";

            ctx.fillStyle =
                "#6c584c";

            ctx.fillText(

                String(index + 1),

                x,

                y - 15

            );

        });

        ctx.textAlign = "center";

        ctx.font =
            "22px sans-serif";

        ctx.fillText(

            "年齡（歲）",

            (left + right) / 2,

            625

        );

        return canvas.toDataURL("image/png");

    }

    /* ========================================
       六、P2醫療選擇
    ======================================== */

    function buildMedical(data) {

        const blocks = [];

        if (!data) return blocks;

        /* 保留實際填寫的所有醫療回答 */

        const lines =
            flattenAnswers(data);

        if (lines.length) {

            addText(

                blocks,

                "我的醫療選擇與想法",

                lines.join("\n")

            );

        }

        return blocks;

    }

    /* ========================================
       七、P4重要關係
    ======================================== */

    function buildRelationships(data) {

        const blocks = [];

        if (!data) return blocks;

        /* 同心圓圖像 */

        if (
            typeof data.diagramSvg === "string" &&
            data.diagramSvg.trim().startsWith("<svg")
        ) {

            blocks.push(

                imageBlock(

                    "我的重要關係同心圓",

                    data.diagramSvg

                )

            );

        } else if (
            typeof data.imageData === "string" &&
            data.imageData.startsWith("data:image/")
        ) {

            blocks.push(

                imageBlock(

                    "我的重要關係圖",

                    data.imageData

                )

            );

        }

        /* 逐題輸出 */

        const zones =
            data.zones || {};

        RELATIONSHIP_TOPICS.forEach(
            ([key, title]) => {

                const people =
                    textList(zones[key]);

                if (people.length) {

                    addText(

                        blocks,

                        title,

                        people.join("、")

                    );

                }

            }
        );

        addText(

            blocks,

            "告別安排及補充想法",

            data.farewellNote

        );

        /* 保留P4原有完整整理結果 */

        if (data.resultText) {

            addText(

                blocks,

                "完整關係探索紀錄",

                data.resultText

            );

        }

        /* 保留自訂及其他填寫內容 */

        addRemainingFields(

            blocks,

            data,

            [

                "diagramSvg",
                "imageData",
                "farewellNote",
                "resultText"

            ]

        );

        return blocks;

    }

    /* ========================================
       八、P6生命樹測驗與故事
    ======================================== */

    function buildStory(data) {

        const blocks = [];

        if (!data) return blocks;

        const matrix =
            data.matrix;

        /* 測驗生命樹結果 */

        if (matrix) {

            addText(

                blocks,

                "我的生命樹狀態",

                matrix.stage ||

                data.result_stage

            );

            const stageImages = {

                "萌芽期": "images/02.png",

                "茁壯期": "images/01.png",

                "成熟期": "images/03.png"

            };

            const stage =
                matrix.stage ||
                data.result_stage;

            if (stageImages[stage]) {

                blocks.push(

                    imageBlock(

                        "此刻的生命樹",

                        stageImages[stage]

                    )

                );

            }

            const xMap = {

                Past: "過去",

                Present: "現在",

                Future: "未來"

            };

            const yMap = {

                Reluctance: "不情願",

                Acceptance: "接受",

                Growth: "成長"

            };

            const lines = [

                "時間取向：" +

                (xMap[matrix.x] || matrix.x || ""),

                "情緒／靈性調節：" +

                (yMap[matrix.y] || matrix.y || ""),

                "九宮格代碼：" +

                (matrix.code || ""),

                "生命樹狀態：" +

                (matrix.name || ""),

                "三組分類：" +

                (matrix.stage || "")

            ];

            if (matrix.xScores) {

                lines.push(

                    "時間取向選項次數：過去 " +

                    matrix.xScores.past +

                    "、現在 " +

                    matrix.xScores.present +

                    "、未來 " +

                    matrix.xScores.future

                );

            }

            if (matrix.yScores) {

                lines.push(

                    "情緒／靈性選項次數：不情願 " +

                    matrix.yScores.reluctance +

                    "、接受 " +

                    matrix.yScores.acceptance +

                    "、成長 " +

                    matrix.yScores.growth

                );

            }

            lines.push(

                "X軸同分決勝：" +

                (matrix.xTieBreak ? "是" : "否"),

                "Y軸同分決勝：" +

                (matrix.yTieBreak ? "是" : "否")

            );

            addText(

                blocks,

                "多維度測驗分類結果",

                lines.join("\n")

            );

        }

        /* 六題原始作答 */

        if (
            Array.isArray(data.quizDetails)
        ) {

            data.quizDetails.forEach(item => {

                if (
                    item &&
                    item.answer != null
                ) {

                    addText(

                        blocks,

                        (item.question || "") +

                        "｜" +

                        (item.questionText || ""),

                        item.answer +

                        "．" +

                        (item.answerText || "")

                    );

                }

            });

        } else if (
            Array.isArray(data.quizAnswers)
        ) {

            const answers =
                data.quizAnswers.map(

                    (answer, index) =>

                        "Q" +

                        (index + 1) +

                        "：" +

                        (
                            answer == null

                                ? "未作答"

                                : answer
                        )

                );

            addText(

                blocks,

                "六題探索測驗答案",

                answers.join("\n")

            );

        }

        if (
            Array.isArray(data.quizAnswers) &&
            data.quizAnswers.some(a => a !== null) &&
            !data.quizCompleted
        ) {

            addText(

                blocks,

                "測驗完成狀態",

                "測驗尚未完成，僅保留目前作答紀錄。"

            );

        }

        /* 個人故事 */

        addText(
            blocks,
            "我的暱稱",
            data.nickname
        );

        if (
            Array.isArray(data.likedStories) &&
            data.likedStories.length
        ) {

            const stories =
                data.likedStories.map(story => {

                    return (

                        cleanText(story.reason) +

                        "（" +

                        cleanText(story.nickname) +

                        "）"

                    );

                });

            addText(

                blocks,

                "觸動我的ACP生命故事",

                stories.join("\n")

            );

        }

        addText(
            blocks,
            "故事中最觸動我的部分",
            data.resonance
        );

        addText(
            blocks,
            "我願意思索預立醫療的原因",
            data.reason
        );

        addText(
            blocks,
            "我為自己留下的一句話",
            data.reflection
        );

        /* 公開分享意願 */

        if (

            data.shareConsent === "yes" ||

            data.shareConsent === "no" ||

            data.nickname ||

            data.reason ||

            data.reflection

        ) {

            const consent =

                data.shareConsent === "yes"

                    ? "願意在提供研究紀錄後，經研究團隊去識別化處理，公開分享預立醫療思索原因及留給自己的一句話。"

                    : data.shareConsent === "no"

                        ? "不願意公開分享上述生命故事。"

                        : "尚未選擇，不視為同意公開。";

            addText(

                blocks,

                "生命故事公開分享意願",

                consent

            );

        }

        addRemainingFields(

            blocks,

            data,

            [

                "matrix",
                "quizAnswers",
                "quizDetails",
                "result_X",
                "result_Y",
                "result_code",
                "result_stage",
                "nickname",
                "likedStories",
                "resonance",
                "reason",
                "reflection",
                "shareConsent"

            ]

        );

        return blocks;

    }

    /* ========================================
       九、P7未來準備
    ======================================== */

    function buildFuture(data) {

        const blocks = [];

        if (!data) return blocks;

        const responses =
            data.responses || {};

        FUTURE_TOPICS.forEach(
            ([key, title]) => {

                const response =
                    responses[key];

                if (!response) return;

                const lines = [];

                if (key === "proxy") {

                    if (response.candidate) {

                        lines.push(

                            "考慮的代理人／意願表達支持者：" +

                            response.candidate

                        );

                    }

                    if (
                        response.decisionInfluences
                    ) {

                        lines.push(

                            "可能影響決策的人：" +

                            response.decisionInfluences

                        );

                    }

                }

                textList(
                    response.selected
                ).forEach(value => {

                    lines.push("・" + value);

                });

                if (
                    textList(
                        response.legacySelected
                    ).length
                ) {

                    lines.push(

                        "先前的選擇：" +

                        textList(

                            response.legacySelected

                        ).join("、")

                    );

                }

                if (response.note) {

                    lines.push(

                        "補充想法：" +

                        response.note

                    );

                }

                /* 其他新版補充欄位 */

                Object.entries(response).forEach(
                    ([field, value]) => {

                        if (
                            [

                                "selected",

                                "legacySelected",

                                "candidate",

                                "decisionInfluences",

                                "note"

                            ].includes(field)
                        ) {

                            return;

                        }

                        lines.push(

                            ...flattenAnswers(

                                value,

                                FIELD_LABELS[field] || field

                            )

                        );

                    }
                );

                if (lines.length) {

                    addText(

                        blocks,

                        title,

                        lines.join("\n")

                    );

                }

            }
        );

        /* 保留其他未知主題 */

        const known =
            FUTURE_TOPICS.map(item => item[0]);

        Object.entries(responses).forEach(
            ([key, response]) => {

                if (known.includes(key)) {

                    return;

                }

                const lines =
                    flattenAnswers(response);

                if (lines.length) {

                    addText(

                        blocks,

                        FIELD_LABELS[key] || key,

                        lines.join("\n")

                    );

                }

            }
        );

        addRemainingFields(

            blocks,

            data,

            [

                "responses",

                "proxyCandidate",

                "decisionInfluences",

                "proxyValues",

                "resultText"

            ]

        );

        return blocks;

    }

    /* ========================================
       十、整合全部頁面
    ======================================== */

    function buildChapters() {

        const builders = {

            p3: buildP3,

            p5: buildTrajectory,

            p2: buildMedical,

            p4: buildRelationships,

            p6: buildStory,

            p7: buildFuture

        };

        return PAGE_ORDER.map(
            ([page, title]) => {

                const data =
                    getData(page);

                const blocks =
                    builders[page](data);

                return {

                    page: page,

                    title: title,

                    blocks: blocks.filter(

                        block =>

                            block.type === "image" ||

                            Boolean(block.text)

                    )

                };

            }
        ).filter(

            chapter =>
                chapter.blocks.length > 0

        );

    }

    /* ========================================
       十一、PDF操作狀態
    ======================================== */

    function showStatus(
        message,
        isError = false
    ) {

        $("pdfStatus").textContent =
            message;

        $("pdfStatus").classList.toggle(

            "is-error",

            isError

        );

    }

    function releasePdf() {

        if (pdfUrl) {

            URL.revokeObjectURL(pdfUrl);

        }

        pdfBlob = null;

        pdfUrl = null;

        pdfFilename = "";

    }

    function updateButtons() {

        $("generatePdfBtn").disabled =
            isGenerating;

        $("downloadPdfBtn").disabled =

            isGenerating || !pdfBlob;

        $("sharePdfBtn").disabled =

            isGenerating || !pdfBlob;

        $("clearAllBtn").disabled =
            isGenerating;

    }

    /* ========================================
       十二、圖片載入
    ======================================== */

    function loadImage(source) {

        return new Promise(
            (resolve, reject) => {

                let temporaryUrl = null;

                if (
                    typeof source === "string" &&
                    source.trim().startsWith("<svg")
                ) {

                    const blob =
                        new Blob(

                            [source],

                            {
                                type: "image/svg+xml;charset=utf-8"
                            }

                        );

                    temporaryUrl =
                        URL.createObjectURL(blob);

                }

                const image =
                    new Image();

                let finished = false;

                function finish(error) {

                    if (finished) return;

                    finished = true;

                    clearTimeout(timer);

                    if (temporaryUrl) {

                        URL.revokeObjectURL(
                            temporaryUrl
                        );

                    }

                    if (error) {

                        reject(error);

                    } else {

                        resolve(image);

                    }

                }

                const timer = setTimeout(
                    () => {

                        finish(
                            new Error("圖片載入逾時")
                        );

                    },

                    15000

                );

                image.onload = () => {

                    finish(null);

                };

                image.onerror = () => {

                    finish(
                        new Error("圖片載入失敗")
                    );

                };

                image.src =
                    temporaryUrl || source;

            }
        );

    }

    /* ========================================
       十三、A4 PDF繪製工具

       使用Canvas繪製繁體中文，
       避免中文字型亂碼。
    ======================================== */

    function createPdfWriter(doc) {

        const WIDTH = 1240;

        const HEIGHT = 1754;

        const MARGIN = 90;

        const CONTENT_WIDTH =
            WIDTH - MARGIN * 2;

        const BOTTOM = 1615;

        const canvas =
            document.createElement("canvas");

        canvas.width = WIDTH;

        canvas.height = HEIGHT;

        const ctx =
            canvas.getContext("2d");

        let y = MARGIN;

        let pages = 0;

        let active = false;

        let currentTitle = "";

        function setFont(
            size,
            weight = "normal"
        ) {

            ctx.font =

                weight +

                " " +

                size +

                'px "Chiron GoRound TC", "Noto Sans TC", "Microsoft JhengHei", sans-serif';

        }

        /* 自動換行 */

        function wrap(text, maxWidth) {

            const lines = [];

            String(text).split("\n").forEach(
                paragraph => {

                    if (!paragraph) {

                        lines.push("");

                        return;

                    }

                    let line = "";

                    for (const char of paragraph) {

                        const test =
                            line + char;

                        if (

                            ctx.measureText(test).width >

                            maxWidth &&

                            line

                        ) {

                            lines.push(line);

                            line = char;

                        } else {

                            line = test;

                        }

                    }

                    lines.push(line);

                }
            );

            return lines;

        }

        /* 開始新頁 */

        function startPage(title = "") {

            ctx.fillStyle = "#fffdf4";

            ctx.fillRect(
                0,
                0,
                WIDTH,
                HEIGHT
            );

            ctx.fillStyle = "#6c584c";

            ctx.textAlign = "left";

            ctx.textBaseline = "alphabetic";

            y = MARGIN;

            active = true;

            currentTitle = title;

            if (title) {

                setFont(29, "bold");

                ctx.fillText(
                    title,
                    MARGIN,
                    y
                );

                y += 42;

                ctx.strokeStyle =
                    "#d4c7aa";

                ctx.lineWidth = 2;

                ctx.beginPath();

                ctx.moveTo(
                    MARGIN,
                    y
                );

                ctx.lineTo(
                    WIDTH - MARGIN,
                    y
                );

                ctx.stroke();

                y += 44;

            }

        }

        /* 完成頁面 */

        function finishPage() {

            if (!active) return;

            ctx.fillStyle = "#887768";

            setFont(20);

            ctx.textAlign = "center";

            ctx.fillText(

                "生命旅程中的決策輔助網  ｜  " +

                (pages + 1),

                WIDTH / 2,

                HEIGHT - 55

            );

            ctx.textAlign = "left";

            if (pages > 0) {

                doc.addPage(
                    "a4",
                    "portrait"
                );

            }

            doc.addImage(

                canvas.toDataURL(
                    "image/jpeg",
                    0.94
                ),

                "JPEG",

                0,

                0,

                210,

                297

            );

            pages++;

            active = false;

        }

        /* 頁面是否仍有空間 */

        function ensureSpace(height) {

            if (y + height > BOTTOM) {

                finishPage();

                startPage(
                    currentTitle
                );

            }

        }

        /* 長文字逐行跨頁 */

        function writeText(text, options = {}) {

            const size =
                options.size || 28;

            const weight =
                options.weight || "normal";

            const color =
                options.color || "#6c584c";

            const lineHeight =
                options.lineHeight || 45;

            setFont(size, weight);

            const lines =
                wrap(text, CONTENT_WIDTH);

            lines.forEach(line => {

                ensureSpace(lineHeight);

                ctx.fillStyle =
                    color;

                setFont(
                    size,
                    weight
                );

                ctx.textAlign = "left";

                ctx.fillText(

                    line,

                    MARGIN,

                    y + size

                );

                y += lineHeight;

            });

        }

        function heading(title) {

            const size = 32;

            setFont(size, "bold");

            const lines =
                wrap(title, CONTENT_WIDTH);

            ensureSpace(

                lines.length * 49 + 100

            );

            writeText(title, {

                size: size,

                weight: "bold",

                color: "#65764c",

                lineHeight: 49

            });

            y += 12;

        }

        /* 等比例放入圖像 */

        function drawImage(
            image,
            maxHeight = 1050
        ) {

            const w =
                image.naturalWidth || image.width;

            const h =
                image.naturalHeight || image.height;

            if (!w || !h) {

                throw new Error(
                    "圖片尺寸錯誤"
                );

            }

            const ratio = Math.min(

                CONTENT_WIDTH / w,

                maxHeight / h

            );

            const width =
                w * ratio;

            const height =
                h * ratio;

            ensureSpace(
                height + 30
            );

            ctx.drawImage(

                image,

                (WIDTH - width) / 2,

                y,

                width,

                height

            );

            y += height + 35;

        }

        /* 封面 */

        async function cover() {

            startPage("");

            y = 180;

            writeText(

                "我的生命探索手冊",

                {

                    size: 57,

                    weight: "bold",

                    color: "#65764c",

                    lineHeight: 88

                }

            );

            y += 20;

            writeText(

                "生命旅程中的決策輔助網",

                {

                    size: 30,

                    lineHeight: 50

                }

            );

            y += 45;

            try {

                const hero =
                    await loadImage(
                        "images/final.png"
                    );

                drawImage(hero, 650);

            } catch (error) {

                warnings.push("封面圖片");

            }

            y += 60;

            writeText(

                "回望生命，珍惜關係，為未來留下準備。",

                {

                    size: 31,

                    lineHeight: 52

                }

            );

            y += 40;

            writeText(

                "手冊產生日期：" + getDate(),

                {

                    size: 26,

                    lineHeight: 44

                }

            );

            y += 70;

            writeText(

                "本手冊為個人生命探索紀錄，僅供個人回顧與醫療溝通參考，並非正式預立醫療決定或具法律效力的醫療文件。",

                {

                    size: 23,

                    color: "#887768",

                    lineHeight: 38

                }

            );

            finishPage();

        }

        /* 各章節 */

        async function chapter(chapterData) {

            startPage(
                chapterData.title
            );

            for (const block of chapterData.blocks) {

                if (block.type === "text") {

                    heading(block.title);

                    writeText(

                        block.text,

                        {

                            size: 27,

                            lineHeight: 44

                        }

                    );

                    y += 25;

                }

                if (block.type === "image") {

                    try {

                        const image =
                            await loadImage(
                                block.source
                            );

                        /* 避免圖片標題與圖片分頁 */

                        const ratio = Math.min(

                            CONTENT_WIDTH /
                            image.naturalWidth,

                            1050 /
                            image.naturalHeight

                        );

                        ensureSpace(

                            image.naturalHeight *
                            ratio + 100

                        );

                        heading(block.title);

                        drawImage(image);

                    } catch (error) {

                        warnings.push(
                            block.title
                        );

                        heading(block.title);

                        writeText(

                            "此圖像未能匯出，相關文字紀錄仍保留。",

                            {

                                size: 25,

                                color: "#887768"

                            }

                        );

                    }

                }

            }

            finishPage();

        }

        return {

            cover,

            chapter,

            finishPage

        };

    }

    /* ========================================
       十四、產生完整PDF
    ======================================== */

    async function generatePdf() {

        if (isGenerating) return;

        if (!window.jspdf?.jsPDF) {

            showStatus(

                "PDF套件尚未載入，請確認網路連線。",

                true

            );

            return;

        }

        if (!window.LifeStorage) {

            showStatus(

                "目前無法讀取個人探索紀錄。",

                true

            );

            return;

        }

        releasePdf();

        isGenerating = true;

        warnings = [];

        const currentGeneration =
            ++generationNumber;

        updateButtons();

        $("generatePdfBtn").textContent =

            "正在整理生命探索手冊……";

        try {

            if (document.fonts) {

                await Promise.race([

                    document.fonts.ready,

                    new Promise(resolve => {

                        setTimeout(resolve, 5000);

                    })

                ]);

            }

            const chapters =
                buildChapters();

            if (!chapters.length) {

                showStatus(

                    "目前沒有已儲存的個人探索紀錄。",

                    true

                );

                return;

            }

            const { jsPDF } =
                window.jspdf;

            const doc =
                new jsPDF({

                    orientation: "portrait",

                    unit: "mm",

                    format: "a4",

                    compress: true

                });

            doc.setProperties({

                title: "My Life Exploration Handbook",

                subject: "Personal Life Exploration"

            });

            const writer =
                createPdfWriter(doc);

            await writer.cover();

            /* 全部章節依序匯出 */

            for (const chapter of chapters) {

                if (

                    currentGeneration !==

                    generationNumber

                ) {

                    throw new Error(
                        "RECORD_CHANGED"
                    );

                }

                showStatus(

                    "正在整理：" +

                    chapter.title

                );

                await new Promise(resolve => {

                    setTimeout(resolve, 0);

                });

                await writer.chapter(
                    chapter
                );

            }

            if (

                currentGeneration !==

                generationNumber

            ) {

                throw new Error(
                    "RECORD_CHANGED"
                );

            }

            pdfBlob =
                doc.output("blob");

            pdfUrl =
                URL.createObjectURL(pdfBlob);

            pdfFilename =

                "我的生命探索手冊_" +

                getDate().replace(/[\/]/g, "-") +

                ".pdf";

            let message =

                "✓ 你的生命探索手冊已完成！\n" +

                "共 " +

                doc.getNumberOfPages() +

                " 頁，現在可以下載或分享。";

            if (warnings.length) {

                message +=

                    "\n未能匯出的圖片：" +

                    warnings.join("、");

            }

            showStatus(message);

            /* 完成P9探索紀錄 */

            try {

                LifeStorage.complete("p9");

            } catch (error) {

                console.warn(

                    "探索進度未更新。",

                    error

                );

            }

        } catch (error) {

            console.error(error);

            releasePdf();

            showStatus(

                error.message === "RECORD_CHANGED"

                    ? "探索資料已更新，請重新產生手冊。"

                    : "PDF產生失敗，請重新嘗試。",

                true

            );

        } finally {

            isGenerating = false;

            $("generatePdfBtn").textContent =

                "產生我的 PDF 手冊";

            updateButtons();

        }

    }

    /* ========================================
       十五、下載PDF
    ======================================== */

    function downloadPdf() {

        if (!pdfBlob || !pdfUrl) {

            return;

        }

        const link =
            document.createElement("a");

        link.href =
            pdfUrl;

        link.download =
            pdfFilename;

        document.body.appendChild(link);

        link.click();

        link.remove();

        showStatus(

            "已啟動PDF下載，請確認手冊已儲存至你的裝置。"

        );

    }

    /* ========================================
       十六、分享PDF
    ======================================== */

    async function sharePdf() {

        if (!pdfBlob) return;

        if (

            typeof navigator.share !== "function" ||

            typeof navigator.canShare !== "function" ||

            typeof File !== "function"

        ) {

            showStatus(

                "目前裝置不支援直接分享PDF，請下載後再傳送至LINE或電子郵件。"

            );

            return;

        }

        try {

            const file =
                new File(

                    [pdfBlob],

                    pdfFilename,

                    {
                        type: "application/pdf"
                    }

                );

            if (
                !navigator.canShare({
                    files: [file]
                })
            ) {

                showStatus(

                    "此瀏覽器不支援檔案分享，請先下載PDF。"

                );

                return;

            }

            await navigator.share({

                files: [file],

                title: "我的生命探索手冊"

            });

            showStatus(

                "已完成系統分享操作，請確認檔案是否成功送達。"

            );

        } catch (error) {

            if (
                error.name === "AbortError"
            ) {

                return;

            }

            showStatus(

                "目前無法直接分享，請下載PDF後自行傳送。",

                true

            );

        }

    }

    /* ========================================
       十七、清除個人紀錄
    ======================================== */

    function clearAllRecords() {

        if (isGenerating) return;

        const confirmed = window.confirm(

            "確定清除所有個人探索紀錄嗎？\n\n" +

            "清除後無法復原，請先確認你的PDF手冊已成功保存。"

        );

        if (!confirmed) return;

        try {

            if (!window.LifeStorage) {

                throw new Error(
                    "儲存系統尚未載入"
                );

            }

            const success =
                LifeStorage.clearAll();

            if (success === false) {

                throw new Error(
                    "清除失敗"
                );

            }

            if (

                Object.keys(

                    LifeStorage.getAll() || {}

                ).length > 0

            ) {

                throw new Error(
                    "紀錄尚未完全清除"
                );

            }

            /* 已知舊版暫存紀錄 */

            [

                "lifeTrajectoryData",

                "lifeTreeRelationshipCircleData",

                "futurePreparationFormData"

            ].forEach(key => {

                localStorage.removeItem(key);

            });

            generationNumber++;

            releasePdf();

            updateButtons();

            showStatus("");

            $("privacyStatus").textContent =

                "已清除本機個人探索紀錄。";

            /* 重新載入以更新全站進度 */

            setTimeout(() => {

                window.location.reload();

            }, 700);

        } catch (error) {

            console.error(error);

            $("privacyStatus").textContent =

                "清除未完成，請檢查瀏覽器設定。";

        }

    }

    /* ========================================
       十八、初始化
    ======================================== */

    function initPage() {

        $("generatePdfBtn").addEventListener(

            "click",

            generatePdf

        );

        $("downloadPdfBtn").addEventListener(

            "click",

            downloadPdf

        );

        $("sharePdfBtn").addEventListener(

            "click",

            sharePdf

        );

        $("clearAllBtn").addEventListener(

            "click",

            clearAllRecords

        );

        updateButtons();

        /* 從其他頁面返回時，
           避免繼續使用舊版PDF */

        window.addEventListener(
            "pageshow",
            event => {

                if (event.persisted) {

                    generationNumber++;

                    releasePdf();

                    updateButtons();

                    showStatus("");

                }

            }
        );

        /* 其他分頁更新資料時 */

        window.addEventListener(
            "storage",
            event => {

                if (
                    event.storageArea === localStorage &&
                    (
                        event.key === "lifeTreeJourney_v1" ||
                        event.key === null
                    )
                ) {

                    generationNumber++;

                    releasePdf();

                    updateButtons();

                    showStatus(

                        "探索紀錄已更新，請重新產生手冊。"

                    );

                }

            }
        );

    }

    if (

        document.readyState === "loading"

    ) {

        document.addEventListener(

            "DOMContentLoaded",

            initPage

        );

    } else {

        initPage();

    }

})();