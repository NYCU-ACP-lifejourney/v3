/* ========================================
   P9｜望望生命大樹
   生命探索手冊・精簡視覺版
======================================== */

(function () {

    "use strict";

    const $ = id => document.getElementById(id);

    const clean = value =>
        typeof value === "string"
            ? value.trim()
            : typeof value === "number" && Number.isFinite(value)
                ? String(value)
                : "";

    const list = value => [...new Set(
        (Array.isArray(value) ? value : [value])
            .map(v => v && typeof v === "object"
                ? clean(v.label || v.name || v.text || v.title)
                : clean(v))
            .filter(Boolean)
    )];

    const date = () => new Date().toLocaleDateString("zh-TW");

    const number = (v, max) => {

        if (!clean(v)) return null;

        const n = Number(v);

        return Number.isFinite(n) && n >= 0 && n <= max
            ? Math.round(n)
            : null;
    };

    /* ========================================
       醫療選擇資料
    ======================================== */

    const MEDICAL_OPTIONS = [

        "希望接受",
        "不希望接受",
        "先試一段時間，再重新評估",
        "由醫療委任代理人依我的意願協助決定",
        "我還不確定"

    ];

    const SCENARIOS = {

        terminal: "末期病人",
        coma: "不可逆轉之昏迷狀況",
        vegetative: "永久植物人狀態",
        dementia: "極重度失智",
        other: "其他經中央主管機關公告之疾病狀況",
        minimal: "最低意識狀態"

    };

    /* ========================================
       重要關係敘述
    ======================================== */

    const RELATIONS = [

        [
            "zone1",
            "生命中的重要關係",
            "在您的生命中，",
            "對您而言是重要的。"
        ],

        [
            "zone2",
            "陪伴與支持",
            "當您生病、遇到困難或需要支持時，您希望",
            "陪伴在身旁。"
        ],

        [
            "zone3",
            "醫療討論與託付",
            "面對生命末期的醫療選擇時，您希望",
            "參與討論或協助表達您的意願。"
        ],

        [
            "farewell",
            "生命最後的告別",
            "關於生命最後的告別，您的想法是：",
            "。"
        ]

    ];

    /* ========================================
       五大未來準備主題
    ======================================== */

    const FUTURE_TOPICS = [

        ["proxy", "醫療委任代理人"],
        ["oldPlace", "未來照顧地點"],
        ["finance", "財務與文件準備"],
        ["lastPlace", "生命最後的所在"],
        ["legacy", "生命價值與精神傳承"]

    ];

    /* ========================================
       生命樹狀態
       與 P6 圖片對應一致
    ======================================== */

    const STAGES = {

        "萌芽期": [

            "images/01.png",
            "讓生命慢慢扎根",
            "面對未來，不需要急著找到答案。給自己一些時間，每一個小小的思考，都是生命探索的開始。"

        ],

        "茁壯期": [

            "images/02.png",
            "讓生命逐漸展開",
            "透過聆聽、理解與對話，慢慢找到自己重視的價值，探索更多生命的可能。"

        ],

        "成熟期": [

            "images/03.png",
            "讓生命價值延續",
            "將一路走來的生命經驗、重要關係及對未來的期待串連起來，讓生命價值與心願被理解。"

        ]

    };

    /* ========================================
       六題生命樹探索
       與 P6 原始題目一致
    ======================================== */

    const QUESTIONS = [

        {
            question:
                "當你想到「自己這一生走到現在」，你最常出現的是哪一種狀態？",

            options: [
                "常常回想過去發生的事，特別是一些還沒想通的經驗",
                "比較專注把現在的日子過好，不太去想太遠的事",
                "會不自覺開始想：「如果未來有一天發生什麼，我希望怎麼安排？」"
            ]
        },

        {
            question:
                "如果有人問你：「你覺得未來的醫療決定重要嗎？」你內心最接近的反應是？",

            options: [
                "我會先想到自己或家人過去的醫療經驗",
                "覺得活在當下就好，未來的事情以後再說",
                "覺得可以開始思考未來可能面對的醫療選擇"
            ]
        },

        {
            question:
                "當你看到與疾病、老化或死亡相關的新聞時，你通常會？",

            options: [
                "想起過去自己或家人的經驗",
                "看過就算了，回到眼前生活",
                "開始想：「如果是我，我會怎麼希望？」"
            ]
        },

        {
            question:
                "當談到「重大醫療決定」或「生命末期選擇」，你的感受比較接近？",

            options: [
                "覺得壓力很大，會想避開這些話題",
                "雖然不輕鬆，但可以聽、可以想",
                "覺得這是理解生命、照顧自己的重要一部分"
            ]
        },

        {
            question:
                "面對「無法掌控的事情」（例如疾病、意外），你通常會？",

            options: [
                "希望不要發生，也不太想談",
                "接受有些事無法控制，但順其自然",
                "嘗試從中找意義，思考自己能選擇的部分"
            ]
        },

        {
            question:
                "對你來說，談論生死比較像是？",

            options: [
                "一個會讓人不舒服的話題",
                "一個必要但不常碰觸的議題",
                "一個幫助整理人生價值的過程"
            ]
        }

    ];

    /* ========================================
       PDF 狀態
    ======================================== */

    let pdfBlob = null;
    let pdfUrl = null;
    let pdfFilename = "";
    let pdfTitle = "";

    let busy = false;
    let generation = 0;
    let warnings = [];

    function getData(page) {

        if (!window.LifeStorage) return null;

        return typeof LifeStorage.load === "function"

            ? LifeStorage.load(page)

            : (LifeStorage.getAll() || {})[page]?.content || null;
    }

    function showStatus(message, error = false) {

        $("pdfStatus").textContent = message;

        $("pdfStatus").classList.toggle(
            "is-error",
            error
        );
    }

    function releasePdf() {

        if (pdfUrl) {
            URL.revokeObjectURL(pdfUrl);
        }

        pdfBlob = null;
        pdfUrl = null;
        pdfFilename = "";
        pdfTitle = "";
    }

    function updateButtons() {

        $("generatePdfBtn").disabled = busy;

        $("downloadPdfBtn").disabled =
            busy || !pdfBlob;

        $("sharePdfBtn").disabled =
            busy || !pdfBlob;

        $("clearAllBtn").disabled = busy;
    }

    /* ========================================
       圖片載入
    ======================================== */

    function loadImage(source) {

        return new Promise((resolve, reject) => {

            if (
                typeof source !== "string" ||
                !source.trim()
            ) {

                reject(new Error("圖片不存在"));
                return;
            }

            let url = null;

            if (source.trim().startsWith("<svg")) {

                url = URL.createObjectURL(

                    new Blob(
                        [source],
                        { type: "image/svg+xml;charset=utf-8" }
                    )

                );
            }

            const image = new Image();

            let done = false;

            const timer = setTimeout(
                () => finish(new Error("圖片載入逾時")),
                12000
            );

            function finish(error) {

                if (done) return;

                done = true;

                clearTimeout(timer);

                if (url) {
                    URL.revokeObjectURL(url);
                }

                if (error) {
                    reject(error);
                } else {
                    resolve(image);
                }
            }

            image.onload = () => finish(null);

            image.onerror = () =>
                finish(new Error("圖片載入失敗"));

            image.src = url || source;

        });
    }

    /* ========================================
       整理生命軌跡資料
       不再重複匯出 eventRows 原始欄位
    ======================================== */

    function trajectoryRows(data) {

        const source =
            Array.isArray(data?.eventRows) &&
            data.eventRows.length

                ? data.eventRows

                : Array.isArray(data?.points)
                    ? data.points
                    : [];

        return source

            .filter(Boolean)

            .map((r, i) => ({

                index: i + 1,

                age: number(
                    clean(r.age) ||
                    clean(r.eventAge) ||
                    clean(r.xAge),
                    120
                ),

                score: number(
                    r.score ?? r.feeling,
                    100
                ),

                event: clean(
                    r.text ??
                    r.eventText ??
                    r.event
                )

            }))

            .filter(r =>
                r.age !== null ||
                r.score !== null ||
                r.event
            );
    }

    /* ========================================
       整理醫療選擇資料
    ======================================== */

    function medicalAnswers(data) {

        const g = data?.general || {};

        return {

            general: [
                clean(g.lifeTreatment),
                clean(g.nutrition)
            ],

            scenarios:

                (
                    Array.isArray(data?.scenarios)
                        ? data.scenarios
                        : []
                )

                .filter(s => s && (
                    clean(s.lifeTreatment) ||
                    clean(s.nutrition)
                ))

        };
    }

    /* ========================================
       整理未來準備摘要
    ======================================== */

    function futureItems(data, key) {

        const r = data?.responses?.[key] || {};

        const items = [];

        const add = (text, chip = false) => {

            const value = clean(text);

            if (value) {
                items.push({ text: value, chip });
            }
        };

        if (key === "proxy") {

            const candidate =

                list(r.candidate).join("、") ||

                list(data?.proxyCandidate).join("、");

            const influence =

                list(r.decisionInfluences).join("、") ||

                list(data?.decisionInfluences).join("、");

            if (candidate) {

                add(
                    "考慮的代理人／意願表達支持者：" +
                    candidate
                );

            }

            if (influence) {

                add(
                    "可能影響決策的人：" +
                    influence
                );

            }
        }

        list(r.selected).forEach(v => {

            add(v, true);

        });

        const legacy = list(r.legacySelected)

            .filter(v => !list(r.selected).includes(v));

        if (legacy.length) {

            add(
                "先前留下的選擇：" +
                legacy.join("、")
            );

        }

        if (
            key === "proxy" &&
            !list(r.selected).length
        ) {

            list(data?.proxyValues).forEach(v => {

                add(v, true);

            });
        }

        if (clean(r.note)) {

            add("補充想法：" + clean(r.note));

        }

        return items;
    }

    /* ========================================
       整理六題生命樹問答
    ======================================== */

    function quizRecords(data) {

        return QUESTIONS.map((q, i) => {

            const item = data?.quizDetails?.[i] || {};

            const answer = clean(
                item.answer ??
                data?.quizAnswers?.[i]
            );

            const full =

                clean(item.answerText) ||

                (
                    ["A", "B", "C"].includes(answer)

                        ? q.options[
                            ["A", "B", "C"].indexOf(answer)
                        ]

                        : ""
                );

            return {

                question:
                    clean(item.questionText) ||
                    q.question,

                answer:

                    answer

                        ? [answer, full]
                            .filter(Boolean)
                            .join("．")

                        : ""

            };

        });
    }

    function storyHasData(data) {

        return Boolean(data && (

            quizRecords(data).some(q => q.answer) ||

            clean(data.matrix?.stage || data.result_stage) ||

            data.nickname ||

            data.resonance ||

            data.reason ||

            data.reflection ||

            data.likedStories?.length ||

            ["yes", "no"].includes(data.shareConsent)

        ));
    }

    /* ========================================
       A4 PDF 繪製工具
       中文、粗體、視覺化卡片及自動分頁
    ======================================== */

    function writer(doc) {

        const W = 1240;
        const H = 1754;
        const M = 90;
        const CW = W - 2 * M;
        const B = 1615;

        const canvas = document.createElement("canvas");

        canvas.width = W;
        canvas.height = H;

        const ctx = canvas.getContext("2d");

        const brown = "#6c584c";
        const green = "#65764c";
        const muted = "#887768";

        let y = M;
        let pages = 0;
        let active = false;
        let chapter = "";

        /* 字型 */

        function font(size, bold = false) {

            ctx.font =

                `${bold ? "bold" : "normal"} ${size}px ` +

                '"Chiron GoRound TC", "Noto Sans TC", "Microsoft JhengHei", sans-serif';

        }

        /* 圓角背景 */

        function rounded(x, top, w, h, color, r = 20) {

            ctx.fillStyle = color;

            ctx.beginPath();

            if (typeof ctx.roundRect === "function") {

                ctx.roundRect(x, top, w, h, r);

            } else {

                ctx.rect(x, top, w, h);

            }

            ctx.fill();
        }

        /* ====================================
           混合一般文字與粗體文字
        ==================================== */

        function wrap(value, width, size, bold = false) {

            const runs = Array.isArray(value)

                ? value

                : [{
                    text: String(value ?? ""),
                    bold
                }];

            const lines = [[]];

            let used = 0;

            for (const run of runs) {

                font(size, !!run.bold);

                for (const char of String(run.text ?? "")) {

                    if (char === "\n") {

                        lines.push([]);

                        used = 0;

                        continue;
                    }

                    const w = ctx.measureText(char).width;

                    if (
                        used + w > width &&
                        lines.at(-1).length
                    ) {

                        lines.push([]);

                        used = 0;
                    }

                    const line = lines.at(-1);
                    const last = line.at(-1);

                    if (
                        last &&
                        last.bold === !!run.bold
                    ) {

                        last.text += char;
                        last.width += w;

                    } else {

                        line.push({

                            text: char,

                            bold: !!run.bold,

                            width: w

                        });
                    }

                    used += w;
                }
            }

            return lines;
        }

        function lineDraw(
            line,
            x,
            baseline,
            size,
            color = brown
        ) {

            ctx.textAlign = "left";
            ctx.fillStyle = color;

            for (const run of line) {

                font(size, run.bold);

                ctx.fillText(
                    run.text,
                    x,
                    baseline
                );

                x += run.width;
            }
        }

        /* ====================================
           完成目前頁面
        ==================================== */

        function finish() {

            if (!active) return;

            font(20);

            ctx.fillStyle = muted;
            ctx.textAlign = "center";

            ctx.fillText(

                "生命旅程中的決策輔助網  ｜  " +
                (pages + 1),

                W / 2,

                H - 55

            );

            if (pages) {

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

        /* ====================================
           開始新頁面
        ==================================== */

        function page(title = "") {

            finish();

            chapter = title;

            ctx.fillStyle = "#fffdf4";

            ctx.fillRect(
                0, 0, W, H
            );

            ctx.textBaseline = "alphabetic";

            y = M;

            active = true;

            if (title) {

                font(38, true);

                ctx.fillStyle = green;
                ctx.textAlign = "left";

                ctx.fillText(
                    title,
                    M,
                    y + 38,
                    CW
                );

                y += 66;

                ctx.fillStyle = "#d4c7aa";

                ctx.fillRect(
                    M,
                    y,
                    CW,
                    2
                );

                y += 32;
            }
        }

        /* 判斷剩餘空間 */

        function ensure(height) {

            if (y + height > B) {

                page(chapter);

            }
        }

        /* ====================================
           文字輸出
        ==================================== */

        function text(value, opts = {}) {

            const size = opts.size || 28;

            const lh =
                opts.lh || Math.ceil(size * 1.55);

            const lines =
                wrap(value, CW, size, !!opts.bold);

            for (const line of lines) {

                ensure(lh);

                lineDraw(

                    line,

                    M,

                    y + size,

                    size,

                    opts.color || brown

                );

                y += lh;
            }

            y += opts.gap ?? 14;
        }

        /* 小標題 */

        function heading(title) {

            const lines =
                wrap(title, CW, 32, true);

            ensure(lines.length * 47 + 65);

            text(title, {

                size: 32,
                bold: true,
                color: green,
                lh: 47,
                gap: 8

            });
        }

        function field(title, value) {

            if (!clean(value)) return;

            heading(title);

            text(value, { gap: 20 });
        }

        /* ====================================
           圖片等比例呈現
        ==================================== */

        async function picture(
            source,
            label,
            maxHeight = 1000
        ) {

            try {

                const image =
                    await loadImage(source);

                const iw =
                    image.naturalWidth || image.width;

                const ih =
                    image.naturalHeight || image.height;

                if (!iw || !ih) {

                    throw new Error("圖片尺寸錯誤");

                }

                const ratio = Math.min(

                    CW / iw,

                    maxHeight / ih

                );

                const w = iw * ratio;
                const h = ih * ratio;

                ensure(h + 24);

                ctx.drawImage(

                    image,

                    (W - w) / 2,

                    y,

                    w,

                    h

                );

                y += h + 24;

                return true;

            } catch (error) {

                warnings.push(label);

                return false;
            }
        }

        /* ====================================
           視覺化摘要卡片
           支援長文字自動跨頁
        ==================================== */

        function card(title, items) {

            const rows = [];

            for (const item of items.length
                ? items
                : [{ text: "尚未留下想法" }]) {

                const lines = wrap(

                    item.text,

                    CW - 80,

                    27,

                    !!item.chip

                );

                lines.forEach(line => {

                    rows.push({

                        line,

                        chip: !!item.chip

                    });

                });
            }

            const h = 48;
            const top = 82;
            const bottom = 18;

            let i = 0;

            while (i < rows.length) {

                const label = i
                    ? title + "（續）"
                    : title;

                const titleLines =
                    wrap(label, CW - 66, 29, true);

                const headH = Math.max(

                    top,

                    titleLines.length * 40 + 35

                );

                ensure(headH + h + bottom);

                const n = Math.max(

                    1,

                    Math.min(

                        rows.length - i,

                        Math.floor(
                            (B - y - headH - bottom) / h
                        )

                    )

                );

                const height =
                    headH + n * h + bottom;

                /* 卡片底色 */

                rounded(

                    M,

                    y,

                    CW,

                    height,

                    "#faf8ed"

                );

                /* 左側綠色識別線 */

                ctx.fillStyle = items.length

                    ? "#87986a"

                    : "#cfc5b4";

                ctx.fillRect(

                    M,

                    y + 15,

                    7,

                    height - 30

                );

                /* 卡片標題 */

                titleLines.forEach((line, index) => {

                    lineDraw(

                        line,

                        M + 30,

                        y + 42 + index * 40,

                        29,

                        green

                    );

                });

                /* 選擇與補充文字 */

                for (let j = 0; j < n; j++) {

                    const row = rows[i + j];

                    const yy =
                        y + headH + j * h;

                    if (row.chip) {

                        rounded(

                            M + 27,

                            yy,

                            CW - 54,

                            43,

                            "#e6ebd9",

                            13

                        );

                    }

                    lineDraw(

                        row.line,

                        M + 38,

                        yy + 31,

                        27

                    );
                }

                y += height + 20;

                i += n;

                if (i < rows.length) {

                    page(chapter);

                }
            }
        }

        /* ====================================
           醫療選擇雙欄圖
           呈現原網站勾選樣式
        ==================================== */

        function medicalPair(values) {

            const titles = [

                "維持生命治療",

                "人工營養及流體餵養"

            ];

            const gap = 20;

            const width =
                (CW - gap) / 2;

            const options = MEDICAL_OPTIONS.concat(

                values.filter(v =>
                    v && !MEDICAL_OPTIONS.includes(v)
                )

            );

            const heights = options.map(v => Math.max(

                68,

                wrap(v, width - 82, 25, true).length * 37 + 20

            ));

            const total =

                94 +

                heights.reduce((a, b) => a + b, 0) +

                48;

            ensure(total + 20);

            for (let c = 0; c < 2; c++) {

                const x =
                    M + c * (width + gap);

                rounded(

                    x,

                    y,

                    width,

                    total,

                    "#f5f5e8"

                );

                font(29, true);

                ctx.textAlign = "left";

                ctx.fillStyle = green;

                ctx.fillText(

                    titles[c],

                    x + 23,

                    y + 47,

                    width - 46

                );

                let yy = y + 72;

                options.forEach((option, i) => {

                    const chosen =
                        values[c] === option;

                    /* 選項背景 */

                    rounded(

                        x + 14,

                        yy,

                        width - 28,

                        heights[i] - 7,

                        chosen ? "#dce7cb" : "#eee8da",

                        13

                    );

                    /* 單選圓圈 */

                    ctx.strokeStyle = chosen

                        ? green

                        : "#a89b8c";

                    ctx.lineWidth = 2;

                    ctx.beginPath();

                    ctx.arc(

                        x + 42,

                        yy + 27,

                        12,

                        0,

                        Math.PI * 2

                    );

                    ctx.stroke();

                    /* 已選取圓點 */

                    if (chosen) {

                        ctx.fillStyle = green;

                        ctx.beginPath();

                        ctx.arc(

                            x + 42,

                            yy + 27,

                            7,

                            0,

                            Math.PI * 2

                        );

                        ctx.fill();
                    }

                    wrap(

                        option,

                        width - 82,

                        25,

                        chosen

                    ).forEach((line, j) => {

                        lineDraw(

                            line,

                            x + 66,

                            yy + 32 + j * 37,

                            25

                        );

                    });

                    yy += heights[i];

                });

                if (!values[c]) {

                    font(23);

                    ctx.fillStyle = muted;

                    ctx.textAlign = "left";

                    ctx.fillText(

                        "尚未選擇",

                        x + 24,

                        yy + 30

                    );

                }
            }

            y += total + 22;
        }

        /* ====================================
           個人專屬手冊封面
        ==================================== */

        async function cover(title) {

            page();

            y = 180;

            text(title, {

                size: 55,

                bold: true,

                color: green,

                lh: 79,

                gap: 20

            });

            text("生命旅程中的決策輔助網", {

                size: 30,

                gap: 48

            });

            await picture(

                "images/final.png",

                "封面圖片",

                590

            );

            y += 35;

            text(

                "回望生命，珍惜關係，為未來留下準備。",

                {

                    size: 31,

                    gap: 25

                }

            );

            text(

                "手冊產生日期：" + date(),

                {

                    size: 25,

                    gap: 40

                }

            );

            text(

                "本手冊為個人生命探索紀錄，僅供個人回顧與醫療溝通參考，並非正式預立醫療決定或具法律效力的醫療文件。",

                {

                    size: 23,

                    color: muted,

                    gap: 0

                }

            );

            finish();
        }

        /* ====================================
           手冊結語
        ==================================== */

        async function closing() {

            page("生命持續生長，故事仍在延續");

            text(

                "每一段走過的經歷、每一份珍惜的關係，以及每一次用心的選擇，都像生命樹上的年輪，記錄著我們走到今天的樣子。",

                { gap: 24 }

            );

            text(

                "這本手冊收藏的是此刻的自己，以及對未來的一份期待。生命中的想法與心願，可能隨著時間、經驗與關係而改變。你不需要一次找到所有答案，也可以在不同時刻重新回望、慢慢整理。",

                { gap: 24 }

            );

            text(

                "願你在未來的日子裡，能夠珍惜所愛，照顧自己，並在重要時刻，讓心中的想法被理解、被尊重。",

                { gap: 35 }

            );

            await picture(

                "images/final.png",

                "結語圖片",

                540

            );

            text(

                "謝謝你，願意為自己的生命留下一份溫柔的準備。",

                {

                    bold: true,

                    color: green,

                    size: 29

                }

            );

            finish();
        }

        return {

            page,

            finish,

            text,

            heading,

            field,

            picture,

            card,

            medicalPair,

            cover,

            closing

        };
    }

    /* ========================================
       生命軌跡備用繪圖
       缺少原始圖像時才使用
    ======================================== */

    function redrawTrajectory(rows, currentAge) {

        const pts = rows

            .filter(r =>
                r.age !== null &&
                r.score !== null
            )

            .sort((a, b) => a.age - b.age);

        if (!pts.length) return "";

        const c = document.createElement("canvas");

        c.width = 1100;
        c.height = 600;

        const g = c.getContext("2d");

        const l = 78;
        const r = 1060;
        const t = 65;
        const b = 520;

        const X = age =>
            l + age / 120 * (r - l);

        const Y = score =>
            b - score / 100 * (b - t);

        g.fillStyle = "#fffdf0";

        g.fillRect(0, 0, 1100, 600);

        /* 50～100 分 */

        g.fillStyle = "#f0f4e9";

        g.fillRect(
            l, t, r - l, Y(50) - t
        );

        /* 0～50 分 */

        g.fillStyle = "#f8eee6";

        g.fillRect(
            l, Y(50), r - l, b - Y(50)
        );

        g.font = "22px sans-serif";

        g.fillStyle = "#6c584c";

        g.textAlign = "left";

        g.fillText(
            "整體幸福感受分數",
            l,
            32
        );

        /* 幸福感分數格線 */

        for (let s = 0; s <= 100; s += 25) {

            g.strokeStyle = s === 50

                ? "#87986a"

                : "#d8d4c7";

            g.setLineDash(

                s === 50 ? [7, 5] : [3, 4]

            );

            g.beginPath();

            g.moveTo(l, Y(s));

            g.lineTo(r, Y(s));

            g.stroke();

            g.textAlign = "right";

            g.fillText(

                String(s),

                l - 8,

                Y(s) + 7

            );
        }

        g.setLineDash([]);

        /* 年齡刻度 */

        for (let a = 0; a <= 120; a += 10) {

            g.textAlign = "center";

            g.fillText(

                String(a),

                X(a),

                b + 31

            );
        }

        g.textAlign = "right";

        g.fillText(
            "未來／年齡",
            r,
            b + 65
        );

        /* 現在年齡 */

        const now =
            number(currentAge, 120);

        if (now !== null) {

            g.strokeStyle = "#87986a";

            g.setLineDash([6, 5]);

            g.beginPath();

            g.moveTo(X(now), t);

            g.lineTo(X(now), b);

            g.stroke();

            g.setLineDash([]);

            g.textAlign = "center";

            g.fillText(

                "現在 " + now + "歲",

                Math.min(
                    r - 60,
                    Math.max(l + 60, X(now))
                ),

                t - 9

            );
        }

        /* 生命軌跡連線 */

        function segment(a, b, dash) {

            g.strokeStyle = "#a98467";

            g.lineWidth = 3;

            g.setLineDash(

                dash ? [8, 6] : []

            );

            g.beginPath();

            g.moveTo(X(a.age), Y(a.score));

            g.lineTo(X(b.age), Y(b.score));

            g.stroke();

            g.setLineDash([]);
        }

        for (let i = 1; i < pts.length; i++) {

            const a = pts[i - 1];

            const z = pts[i];

            if (
                now !== null &&
                a.age < now &&
                z.age > now
            ) {

                const m = {

                    age: now,

                    score:

                        a.score +

                        (z.score - a.score) *

                        (now - a.age) /

                        (z.age - a.age)

                };

                segment(a, m, false);

                segment(m, z, true);

            } else {

                segment(

                    a,

                    z,

                    now !== null &&
                    a.age >= now &&
                    z.age > now

                );
            }
        }

        /* 生命事件節點 */

        pts.forEach(p => {

            g.fillStyle = "#a98467";

            g.beginPath();

            g.arc(

                X(p.age),

                Y(p.score),

                12,

                0,

                Math.PI * 2

            );

            g.fill();

            g.fillStyle = "#ffffff";

            g.font = "bold 13px sans-serif";

            g.textAlign = "center";

            g.fillText(

                String(p.index),

                X(p.age),

                Y(p.score) + 4

            );

        });

        return c.toDataURL("image/png");
    }

    /* ========================================
       第一章：我的生命軌跡
    ======================================== */

    async function trajectory(w, data) {

        const rows = trajectoryRows(data);

        if (

            !data ||

            (

                !rows.length &&

                !clean(data.futureGoal) &&

                !clean(data.userName || data.nickname) &&

                number(data.currentAge, 120) === null

            )

        ) return;

        w.page("我的生命軌跡");

        const age =
            number(data.currentAge, 120);

        if (age !== null) {

            w.text(

                "目前年齡：" + age + "歲",

                { size: 25 }

            );
        }

        /* 優先使用原本的生命軌跡圖片 */

        if (rows.some(r =>
            r.age !== null &&
            r.score !== null
        )) {

            let ok = false;

            if (clean(data.imageData)) {

                ok = await w.picture(

                    data.imageData,

                    "生命軌跡圖",

                    800

                );
            }

            if (!ok) {

                const image = redrawTrajectory(

                    rows,

                    data.currentAge

                );

                if (image) {

                    ok = await w.picture(

                        image,

                        "生命軌跡備用圖",

                        800

                    );

                }
            }

            if (!ok) {

                w.text(

                    "圖像未能匯出，原有紀錄如下。",

                    { color: "#887768" }

                );
            }
        }

        /* 
           重要生命時刻只保留一次。
           用簡潔方式呈現完整事件，
           不再重複列出 eventRows 等系統資料。
        */

        if (rows.length) {

            w.heading("重要生命時刻");

            rows.forEach(r => {

                const ageText =

                    r.age === null

                        ? "未填年齡"

                        : r.age + "歲";

                const scoreText =

                    r.score === null

                        ? "未填分數"

                        : r.score + "分";

                w.text(

                    [

                        {

                            text:

                                r.index + ". " +

                                ageText + "｜" +

                                scoreText + "｜",

                            bold: true

                        },

                        {

                            text:

                                r.event ||

                                "未填寫事件"

                        }

                    ],

                    {

                        size: 27,

                        gap: 9

                    }

                );

            });
        }

        w.field(

            "我希望未來……",

            data.futureGoal

        );

        w.finish();
    }

    /* ========================================
       第二章：我的醫療選擇
    ======================================== */

    async function medical(w, data) {

        const a = medicalAnswers(data);

        if (
            !a.general.some(Boolean) &&
            !a.scenarios.length
        ) return;

        w.page("我的醫療選擇");

        w.heading("整體醫療選擇");

        /* 左右雙欄視覺化選擇 */

        w.medicalPair(a.general);

        /* 不同臨床情境的額外選擇 */

        if (a.scenarios.length) {

            w.heading("不同臨床情境的個別選擇");

            w.text(

                "以下僅呈現您另外留下的選擇，未單獨選擇的項目不代入整體答案。",

                {

                    size: 24,

                    color: "#887768"

                }

            );

            a.scenarios.forEach(s => {

                w.card(

                    SCENARIOS[s.id] ||

                    clean(s.title) ||

                    "其他情境",

                    [

                        {

                            text:

                                "維持生命治療：" +

                                (

                                    clean(s.lifeTreatment) ||

                                    "未單獨選擇"

                                ),

                            chip: !!clean(s.lifeTreatment)

                        },

                        {

                            text:

                                "人工營養及流體餵養：" +

                                (

                                    clean(s.nutrition) ||

                                    "未單獨選擇"

                                ),

                            chip: !!clean(s.nutrition)

                        }

                    ]

                );

            });
        }

        w.finish();
    }

    /* ========================================
       第三章：我的重要關係
    ======================================== */

    async function relationships(w, data) {

        if (!data) return;

        const zones =
            data.zones || {};

        const selected = RELATIONS.flatMap(

            ([key]) => list(zones[key])

        );

        const note =
            clean(data.farewellNote);

        const unused = list(data.customCards)

            .filter(v => !selected.includes(v));

        if (
            !selected.length &&
            !note &&
            !unused.length
        ) return;

        /* 第一頁：重要關係同心圓 */

        const image =

            clean(data.diagramSvg) ||

            clean(data.imageData);

        if (image && selected.length) {

            w.page("我的重要關係同心圓");

            const ok = await w.picture(

                image,

                "重要關係同心圓",

                1340

            );

            if (!ok) {

                w.text(

                    "同心圓圖像未能匯出，下一頁保留完整關係探索紀錄。"

                );
            }

            w.finish();
        }

        /* 第二頁開始：完整敘述句 */

        w.page("我的重要關係");

        RELATIONS.forEach(

            ([key, title, prefix, suffix]) => {

                const values =
                    list(zones[key]);

                w.heading(title);

                if (values.length) {

                    w.text(

                        [

                            { text: prefix },

                            {

                                text: values.join("、"),

                                bold: true

                            },

                            { text: suffix }

                        ],

                        { gap: 30 }

                    );

                } else {

                    w.text(

                        "尚未留下想法。",

                        {

                            color: "#887768",

                            gap: 22

                        }

                    );
                }

            }

        );

        w.field(

            "關於最後告別的補充想法",

            note

        );

        /* 保留使用者自行新增但未選入的關係 */

        if (unused.length) {

            w.field(

                "自行新增的其他關係（尚未選入同心圓）",

                unused.join("、")

            );

        }

        w.finish();
    }

    /* ========================================
       第四章：生命樹狀態與生命故事

       不匯出九宮格分析代碼、
       分數次數或同分決勝資料
    ======================================== */

    async function story(w, data) {

        if (!storyHasData(data)) return;

        const stage = clean(

            data.matrix?.stage ||

            data.result_stage

        );

        const stageInfo = STAGES[stage];

        const answers =
            quizRecords(data);

        w.page("我的生命樹狀態與生命故事");

        /* 生命樹狀態與圖片 */

        if (
            stageInfo &&
            data.quizCompleted !== false
        ) {

            w.heading(

                stage + "｜" + stageInfo[1]

            );

            await w.picture(

                stageInfo[0],

                "生命樹狀態圖片",

                430

            );

            w.text(

                stageInfo[2],

                {

                    size: 26,

                    gap: 20

                }

            );

        } else if (

            answers.some(q => q.answer)

        ) {

            w.text(

                "尚未完成生命樹探索測驗，以下保留目前的回答。",

                { color: "#887768" }

            );
        }

        /* 六題測驗與個人答案 */

        if (answers.some(q => q.answer)) {

            w.heading("六題生命樹探索");

            answers.forEach((q, i) => {

                w.card(

                    "Q" + (i + 1) + "｜" + q.question,

                    [

                        {

                            text: q.answer || "未作答",

                            chip: !!q.answer

                        }

                    ]

                );

            });
        }

        /* 個人生命故事 */

        w.field(

            "我的故事暱稱",

            data.nickname

        );

        if (

            Array.isArray(data.likedStories) &&

            data.likedStories.length

        ) {

            const liked = data.likedStories

                .map(s =>

                    [

                        clean(s?.reason),

                        clean(s?.nickname)

                    ]

                    .filter(Boolean)

                    .join("｜")

                )

                .filter(Boolean);

            if (liked.length) {

                w.card(

                    "觸動我的 ACP 生命故事",

                    liked.map(v => ({

                        text: v,

                        chip: true

                    }))

                );

            }
        }

        w.field(

            "故事中最觸動我的部分",

            data.resonance

        );

        w.field(

            "我願意思索預立醫療的原因",

            data.reason

        );

        w.field(

            "我為自己留下的一句話",

            data.reflection

        );

        /* 公開分享意願 */

        if (

            ["yes", "no"].includes(data.shareConsent) ||

            data.nickname ||

            data.reason ||

            data.reflection

        ) {

            w.field(

                "生命故事公開分享意願",

                data.shareConsent === "yes"

                    ? "願意在提供研究紀錄後，經研究團隊去識別化處理，公開分享預立醫療思索原因及留給自己的一句話。"

                    : data.shareConsent === "no"

                        ? "不願意公開分享上述生命故事。"

                        : "尚未選擇，不視為同意公開。"

            );

        }

        w.finish();
    }

    /* ========================================
       第五章：我的未來準備
       五大主題視覺化摘要卡片
    ======================================== */

    async function future(w, data) {

        if (!data) return;

        const sections = FUTURE_TOPICS.map(

            ([key, title]) => [

                title,

                futureItems(data, key)

            ]

        );

        if (

            !sections.some(([, items]) => items.length)

        ) return;

        w.page("我的未來準備");

        sections.forEach(([title, items]) => {

            w.card(title, items);

        });

        w.finish();
    }

    /* ========================================
       產生完整 PDF 手冊
    ======================================== */

    async function generatePdf() {

        if (busy) return;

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

        busy = true;

        warnings = [];

        const token = ++generation;

        updateButtons();

        $("generatePdfBtn").textContent =

            "正在整理生命探索手冊……";

        try {

            if (document.fonts) {

                await Promise.race([

                    document.fonts.ready,

                    new Promise(r => setTimeout(r, 5000))

                ]);
            }

            /* 讀取所有個人探索紀錄 */

            const d = {};

            [

                "p5",

                "p2",

                "p4",

                "p6",

                "p7"

            ].forEach(k => {

                d[k] = getData(k);

            });

            /* 判斷各章節是否有內容 */

            const has5 = !!(

                d.p5 &&

                (

                    trajectoryRows(d.p5).length ||

                    clean(d.p5.futureGoal) ||

                    clean(d.p5.userName || d.p5.nickname) ||

                    number(d.p5.currentAge, 120) !== null

                )

            );

            const a = medicalAnswers(d.p2);

            const has2 =

                a.general.some(Boolean) ||

                a.scenarios.length;

            const has4 = !!(

                d.p4 &&

                (

                    RELATIONS.some(

                        ([k]) => list(d.p4.zones?.[k]).length

                    ) ||

                    clean(d.p4.farewellNote) ||

                    list(d.p4.customCards).length

                )

            );

            const has6 =
                storyHasData(d.p6);

            const has7 = FUTURE_TOPICS.some(

                ([k]) => futureItems(d.p7, k).length

            );

            if (

                !has5 &&

                !has2 &&

                !has4 &&

                !has6 &&

                !has7

            ) {

                showStatus(

                    "目前沒有已儲存的個人探索紀錄。",

                    true

                );

                return;
            }

            /* ====================================
               從 P5 自動擷取使用者暱稱
            ==================================== */

            const name =

                clean(d.p5?.userName) ||

                clean(d.p5?.nickname);

            const displayName =

                Array.from(name).length > 60

                    ? Array.from(name).slice(0, 60).join("") + "…"

                    : name;

            const title = displayName

                ? displayName + "的生命探索手冊"

                : "我的生命探索手冊";

            /* 建立 PDF */

            const doc = new window.jspdf.jsPDF({

                orientation: "portrait",

                unit: "mm",

                format: "a4",

                compress: true

            });

            doc.setProperties({

                title: title,

                subject: "Personal Life Exploration"

            });

            const w = writer(doc);

            /* 封面 */

            await w.cover(title);

            /* 依照生命旅程順序匯出 */

            const sections = [

                [
                    has5,
                    "生命軌跡",
                    trajectory,
                    d.p5
                ],

                [
                    has2,
                    "醫療選擇",
                    medical,
                    d.p2
                ],

                [
                    has4,
                    "重要關係",
                    relationships,
                    d.p4
                ],

                [
                    has6,
                    "生命樹狀態與故事",
                    story,
                    d.p6
                ],

                [
                    has7,
                    "未來準備",
                    future,
                    d.p7
                ]

            ];

            for (const [has, title, fn, data] of sections) {

                if (!has) continue;

                if (token !== generation) {

                    throw new Error("RECORD_CHANGED");

                }

                showStatus(

                    "正在整理：" + title

                );

                await new Promise(

                    r => setTimeout(r, 0)

                );

                await fn(w, data);
            }

            /* 結語 */

            await w.closing();

            if (token !== generation) {

                throw new Error("RECORD_CHANGED");

            }

            /* 產出 PDF */

            pdfBlob =
                doc.output("blob");

            pdfUrl =
                URL.createObjectURL(pdfBlob);

            pdfTitle = title;

            /* 個人專屬 PDF 檔名 */

            pdfFilename =

                title.replace(
                    /[\\/:*?"<>|\x00-\x1f]/g,
                    "_"
                ) +

                "_" +

                date().replace(/\//g, "-") +

                ".pdf";

            showStatus(

                "✓ 你的生命探索手冊已完成！\n" +

                "共 " +

                doc.getNumberOfPages() +

                " 頁，現在可以下載或分享。" +

                (

                    warnings.length

                        ? "\n部分圖片載入未成功：" +

                            [...new Set(warnings)].join("、")

                        : ""

                )

            );

            /* 更新探索進度 */

            try {

                LifeStorage.complete("p9");

            } catch (error) {

                console.warn(error);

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

            busy = false;

            $("generatePdfBtn").textContent =

                "產生我的 PDF 手冊";

            updateButtons();
        }
    }

    /* ========================================
       下載 PDF
    ======================================== */

    function downloadPdf() {

        if (!pdfBlob || !pdfUrl) return;

        const link =
            document.createElement("a");

        link.href = pdfUrl;

        link.download = pdfFilename;

        document.body.appendChild(link);

        link.click();

        link.remove();

        showStatus(

            "已啟動PDF下載，請確認手冊已儲存至你的裝置。"

        );
    }

    /* ========================================
       分享 PDF 至 LINE／Email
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

            const file = new File(

                [pdfBlob],

                pdfFilename,

                { type: "application/pdf" }

            );

            if (!navigator.canShare({

                files: [file]

            })) {

                showStatus(

                    "此瀏覽器不支援檔案分享，請先下載PDF。"

                );

                return;
            }

            await navigator.share({

                files: [file],

                title: pdfTitle

            });

            showStatus(

                "已完成系統分享操作，請確認檔案是否成功送達。"

            );

        } catch (error) {

            if (error.name !== "AbortError") {

                showStatus(

                    "目前無法直接分享，請下載PDF後自行傳送。",

                    true

                );

            }
        }
    }

    /* ========================================
       清除個人探索紀錄
    ======================================== */

    function clearAllRecords() {

        if (busy) return;

        if (!window.confirm(

            "確定清除所有個人探索紀錄嗎？\n\n" +

            "清除後無法復原，請先確認你的PDF手冊已成功保存。"

        )) return;

        try {

            if (

                !window.LifeStorage ||

                LifeStorage.clearAll() === false

            ) {

                throw new Error("清除失敗");

            }

            if (

                Object.keys(
                    LifeStorage.getAll() || {}
                ).length

            ) {

                throw new Error("紀錄尚未完全清除");

            }

            [

                "lifeTrajectoryData",

                "lifeTreeRelationshipCircleData",

                "futurePreparationFormData"

            ].forEach(k => {

                localStorage.removeItem(k);

            });

            generation++;

            releasePdf();

            updateButtons();

            showStatus("");

            $("privacyStatus").textContent =

                "已清除本機個人探索紀錄。";

            setTimeout(

                () => window.location.reload(),

                700

            );

        } catch (error) {

            console.error(error);

            $("privacyStatus").textContent =

                "清除未完成，請檢查瀏覽器設定。";

        }
    }

    /* ========================================
       初始化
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

        /* 從其他頁面返回時重新產出手冊 */

        window.addEventListener("pageshow", event => {

            if (event.persisted) {

                generation++;

                releasePdf();

                updateButtons();

                showStatus("");

            }

        });

        /* 其他瀏覽器分頁更新資料 */

        window.addEventListener("storage", event => {

            if (

                event.storageArea === localStorage &&

                (

                    event.key === "lifeTreeJourney_v1" ||

                    event.key === null

                )

            ) {

                generation++;

                releasePdf();

                updateButtons();

                showStatus(

                    "探索紀錄已更新，請重新產生手冊。"

                );

            }

        });
    }

    if (document.readyState === "loading") {

        document.addEventListener(

            "DOMContentLoaded",

            initPage

        );

    } else {

        initPage();

    }

})();