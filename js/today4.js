/* ========================================
   P4｜聊聊重要關係・第三版
======================================== */

(function () {

    "use strict";

    const PAGE_KEY = "p4";

    const LEGACY_KEY =
        "lifeTreeRelationshipCircleData";

    const SVG_NS =
        "http://www.w3.org/2000/svg";

    const $ = id => document.getElementById(id);

    /* ========================================
       一、探索問題
    ======================================== */

    const questions = [

        {

            key: "zone1",
            short: "重要關係",
            topic: "生命中的重要關係",

            title:
                "在您的生命中，哪些人、事、物對您而言是重要的？",

            description:
                "想想那些陪伴您成長、帶給您力量，或在生命中留下特別意義的人、事、物。",

            color: "#f0ead2"

        },

        {

            key: "zone2",
            short: "陪伴支持",
            topic: "陪伴與支持",

            title:
                "當您生病、遇到困難或需要支持時，您會希望誰陪伴在身旁？",

            description:
                "想想那些您願意傾訴、尋求幫助，或能夠讓您感到安心的人。",

            color: "#dce3c4"

        },

        {

            key: "zone3",
            short: "醫療託付",
            topic: "醫療討論與託付",

            title:
                "當您面對生命末期的醫療選擇時，您希望有哪些人參與討論或協助表達您的意願？",

            description:
                "想想那些了解您的價值觀、生活期待與醫療心願的人。此選擇不等同正式指定醫療委任代理人。",

            color: "#acbe91"

        },

        {

            key: "farewell",
            short: "最後告別",
            topic: "生命最後的告別",

            title:
                "當生命走到最後一段旅程，您希望由誰協助籌備告別式或身後事宜？",

            description:
                "您可以選擇希望參與安排的人或團體，也可以寫下自己的想法。",

            color: "#e8d9c1"

        }

    ];

    /* ========================================
       二、關係類別
    ======================================== */

    const relationGroups = [

        {

            id: "family",

            title: "家庭與親人",

            items: [
                "父母",
                "子女",
                "手足",
                "祖父母",
                "孫子女",
                "其他親屬"
            ]

        },

        {

            id: "partner",

            title: "伴侶與親密關係",

            items: [
                "配偶／伴侶",
                "其他親密關係"
            ]

        },

        {

            id: "friend",

            title: "朋友與生活圈",

            items: [
                "朋友",
                "鄰居",
                "師長",
                "同學",
                "同事",
                "社群夥伴"
            ]

        },

        {

            id: "care",

            title: "專業與照顧支持",

            items: [
                "醫護人員",
                "社工師",
                "心理師",
                "照顧者",
                "病友"
            ]

        },

        {

            id: "faith",

            title: "宗教與信仰",

            items: [
                "宗教師",
                "宗教夥伴",
                "宗教信仰",
                "靈性寄託"
            ],

            humanItems: [
                "宗教師",
                "宗教夥伴",
                "宗教團體"
            ]

        },

        {

            id: "nature",

            title: "天地萬物",

            onlyFirst: true,

            items: [
                "寵物",
                "大自然",
                "山林",
                "海洋",
                "土地",
                "家鄉"
            ]

        },

        {

            id: "self",

            title: "自我與生命價值",

            onlyFirst: true,

            items: [
                "自己",
                "自由",
                "尊嚴",
                "回憶",
                "興趣",
                "生命信念"
            ]

        }

    ];

    const farewellChoices = [

        "殯葬專業人員",

        "希望生前自行規劃",

        "交由重要他人自行決定",

        "不希望舉辦告別式",

        "目前還沒有想法"

    ];

    const UNCERTAIN = "目前還沒有想法";

    /* ========================================
       三、資料狀態
    ======================================== */

    function emptyState() {

        return {

            version: "3.0",

            type: "relationshipMap",

            customCards: [],

            zones: {

                zone1: [],

                zone2: [],

                zone3: [],

                farewell: []

            },

            farewellNote: "",

            currentQuestion: 0

        };

    }

    let state = emptyState();

    let currentQuestion = 0;

    let activeCategory = "family";

    let currentDiagram = null;

    let zoomLevel = 1;

    let saveTimer = null;

    let dirty = false;

    let pageCompleted = false;

    /* ========================================
       四、取得目前題目及答案
    ======================================== */

    function currentKey() {

        return questions[currentQuestion].key;

    }

    function currentAnswers() {

        return state.zones[currentKey()];

    }

    function uniqueStrings(items) {

        if (!Array.isArray(items)) return [];

        return [...new Set(

            items

                .filter(item => typeof item === "string")

                .map(item => item.trim())

                .filter(Boolean)

        )];

    }

    function status(message) {

        $("saveStatus").textContent = message;

    }

    /* ========================================
       五、顯示題目導覽
    ======================================== */

    function renderSteps() {

        const container = $("questionSteps");

        container.innerHTML = "";

        questions.forEach(function (question, index) {

            const button = document.createElement("button");

            button.type = "button";

            button.className = "question-step";

            button.textContent = question.short;

            button.classList.toggle(

                "active",

                index === currentQuestion

            );

            const answered =

                state.zones[question.key].length > 0 ||

                (
                    question.key === "farewell" &&
                    Boolean(state.farewellNote.trim())
                );

            button.classList.toggle(

                "answered",

                answered

            );

            if (index === currentQuestion) {

                button.setAttribute(

                    "aria-current",

                    "step"

                );

            }

            button.addEventListener("click", function () {

                changeQuestion(index);

            });

            container.appendChild(button);

        });

    }

    /* ========================================
       六、切換題目
    ======================================== */

    function changeQuestion(index) {

        if (index < 0 || index > 3) return;

        currentQuestion = index;

        state.currentQuestion = index;

        activeCategory = "family";

        $("customInput").value = "";

        renderQuestion();

        scheduleSave();

    }

    function renderQuestion() {

        const question = questions[currentQuestion];

        $("questionNumber").textContent =

            "關係探索 " +
            (currentQuestion + 1) +
            " / 4";

        $("questionTitle").textContent =

            question.title;

        $("questionDescription").textContent =

            question.description;

        $("customInput").placeholder =

            currentQuestion === 0

                ? "例如：家人、寵物、家鄉的老屋"

                : "例如：大女兒、兒時好友";

        const farewell = question.key === "farewell";

        $("farewellOptions").hidden = !farewell;

        $("farewellNoteArea").hidden = !farewell;

        $("farewellNote").value = state.farewellNote;

        $("previousQuestionBtn").disabled =

            currentQuestion === 0;

        $("nextQuestionBtn").textContent =

            farewell

                ? "查看我的關係圖 →"

                : "下一題 →";

        renderSteps();

        renderCategories();

        renderCategoryItems();

        renderFarewellOptions();

        renderSelected();

    }

    /* ========================================
       七、取得目前適用的大類別
    ======================================== */

    function availableGroups() {

        return relationGroups.filter(function (group) {

            return currentQuestion === 0 ||

                !group.onlyFirst;

        });

    }

    /* ========================================
       八、固定呈現大類別
    ======================================== */

    function renderCategories() {

        const container = $("cardGroups");

        container.innerHTML = "";

        const groups = availableGroups();

        if (!groups.some(g => g.id === activeCategory)) {

            activeCategory = groups[0].id;

        }

        groups.forEach(function (group) {

            const button = document.createElement("button");

            button.type = "button";

            button.className = "category-button";

            button.dataset.category = group.id;

            button.textContent = group.title;

            button.classList.toggle(

                "active",

                group.id === activeCategory

            );

            button.setAttribute(

                "aria-pressed",

                String(group.id === activeCategory)

            );

            button.addEventListener("click", function () {

                activeCategory = group.id;

                container

                    .querySelectorAll(".category-button")

                    .forEach(function (item) {

                        const selected =

                            item.dataset.category ===
                            activeCategory;

                        item.classList.toggle(
                            "active", selected
                        );

                        item.setAttribute(
                            "aria-pressed",
                            String(selected)
                        );

                    });

                /*
                   只更新下方細項，
                   不重新排列全部大類別。
                */

                renderCategoryItems();

            });

            container.appendChild(button);

        });

    }

    /* ========================================
       九、建立關係選項
    ======================================== */

    function createRelationCard(name) {

        const button = document.createElement("button");

        button.type = "button";

        button.className = "relation-card";

        button.dataset.name = name;

        button.textContent = name;

        const selected = currentAnswers().includes(name);

        button.classList.toggle("selected", selected);

        button.setAttribute(

            "aria-pressed",

            String(selected)

        );

        button.addEventListener("click", function () {

            toggleRelation(name);

        });

        return button;

    }

    function renderCategoryItems() {

        const container = $("categoryItems");

        container.innerHTML = "";

        const group = availableGroups().find(

            item => item.id === activeCategory

        );

        if (!group) return;

        $("categoryTitle").textContent = group.title;

        const items =

            currentQuestion > 0 && group.humanItems

                ? group.humanItems

                : group.items;

        items.forEach(function (name) {

            container.appendChild(

                createRelationCard(name)

            );

        });

    }

    function renderFarewellOptions() {

        const container = $("farewellOptionCards");

        container.innerHTML = "";

        farewellChoices.forEach(function (name) {

            container.appendChild(

                createRelationCard(name)

            );

        });

    }

    /* ========================================
       十、選擇與取消關係
    ======================================== */

    function addRelation(name) {

        const key = currentKey();

        let answers = state.zones[key];

        if (key === "farewell") {

            if (name === UNCERTAIN) {

                state.zones[key] = [UNCERTAIN];

                return;

            }

            answers = answers.filter(

                value => value !== UNCERTAIN

            );

        }

        if (!answers.includes(name)) {

            answers.push(name);

        }

        state.zones[key] = answers;

    }

    function toggleRelation(name) {

        const key = currentKey();

        if (currentAnswers().includes(name)) {

            state.zones[key] =

                currentAnswers().filter(

                    item => item !== name

                );

        } else {

            addRelation(name);

        }

        updateSelection();

    }

    /* ========================================
       十一、直接填寫
    ======================================== */

    function addCustomRelation() {

        const input = $("customInput");

        const name = input.value.trim();

        if (!name) {

            input.focus();

            return;

        }

        if (!state.customCards.includes(name)) {

            state.customCards.push(name);

        }

        addRelation(name);

        input.value = "";

        updateSelection();

        input.focus();

    }

    /* ========================================
       十二、已選擇關係
    ======================================== */

    function renderSelected() {

        const container = $("selectedPeople");

        container.innerHTML = "";

        const answers = currentAnswers();

        $("selectedCount").textContent =

            "已選擇 " + answers.length + " 項";

        $("emptySelection").hidden =

            answers.length > 0;

        answers.forEach(function (name) {

            const chip = document.createElement("div");

            chip.className = "selected-chip";

            const text = document.createElement("span");

            text.textContent = name;

            const remove = document.createElement("button");

            remove.type = "button";

            remove.className = "remove-chip";

            remove.textContent = "×";

            remove.setAttribute(

                "aria-label",

                "移除" + name

            );

            remove.addEventListener("click", function () {

                toggleRelation(name);

            });

            chip.append(text, remove);

            container.appendChild(chip);

        });

    }

    function updateSelection() {

        document

            .querySelectorAll(".relation-card")

            .forEach(function (card) {

                const selected = currentAnswers().includes(

                    card.dataset.name

                );

                card.classList.toggle(

                    "selected",

                    selected

                );

                card.setAttribute(

                    "aria-pressed",

                    String(selected)

                );

            });

        renderSelected();

        renderSteps();

        updateResults();

        scheduleSave();

    }

    /* ========================================
       十三、SVG 同心圓工具
    ======================================== */

    function svgElement(tag, attributes, text) {

        const element = document.createElementNS(

            SVG_NS,

            tag

        );

        Object.entries(attributes || {}).forEach(

            function ([key, value]) {

                element.setAttribute(key, String(value));

            }

        );

        if (text !== undefined) {

            element.textContent = text;

        }

        return element;

    }

    function wrapText(text, limit) {

        const lines = [];

        String(text).split("\n").forEach(function (line) {

            const chars = Array.from(line);

            if (!chars.length) {

                lines.push("");

                return;

            }

            for (let i = 0; i < chars.length; i += limit) {

                lines.push(

                    chars.slice(i, i + limit).join("")

                );

            }

        });

        return lines.length ? lines : [""];

    }

    /* ========================================
       十四、動態計算圓環尺寸

       關係越多，圓環越大
       不限制選擇數量
    ======================================== */

    function calculateRings() {

        let innerRadius = 38;

        const rings = [];

        for (let i = 2; i >= 0; i--) {

            const question = questions[i];

            const people = state.zones[question.key];

            const labels = people.map(function (name) {

                const lines = wrapText(name, 7);

                const width = Math.max(

                    66,

                    ...lines.map(

                        line => Array.from(line).length * 20 + 16

                    )

                );

                const height = lines.length * 25 + 12;

                return {

                    name,

                    lines,

                    width,

                    height,

                    diagonal: Math.hypot(width, height)

                };

            });

            const maxDiagonal = Math.max(

                72,

                ...labels.map(label => label.diagonal)

            );

            const padding = maxDiagonal / 2 + 12;

            const count = labels.length;

            const requiredRadius =

                count > 1

                    ? (maxDiagonal + 8) /

                      (2 * Math.sin(Math.PI / count))

                    : 0;

            const labelRadius = Math.max(

                innerRadius + padding,

                requiredRadius

            );

            const outerRadius =

                labelRadius + padding;

            rings.push({

                question,

                labels,

                labelRadius,

                outerRadius

            });

            innerRadius = outerRadius;

        }

        return {

            rings,

            outerRadius: innerRadius

        };

    }

    /* ========================================
       十五、繪製三層同心圓
    ======================================== */

    function renderCircle() {

        const layout = calculateRings();

        const size = Math.ceil(

            layout.outerRadius * 2 + 24

        );

        const center = size / 2;

        const svg = svgElement("svg", {

            xmlns: SVG_NS,

            width: size,

            height: size,

            viewBox: "0 0 " + size + " " + size,

            role: "img",

            "aria-label": "我的三層生命關係圖",

            "font-family":

                "Chiron GoRound TC, Microsoft JhengHei, sans-serif"

        });

        svg.appendChild(

            svgElement("rect", {

                width: size,

                height: size,

                fill: "#fffdf5"

            })

        );

        /* 外圈到內圈 */

        [...layout.rings]

            .reverse()

            .forEach(function (ring) {

                svg.appendChild(

                    svgElement("circle", {

                        cx: center,

                        cy: center,

                        r: ring.outerRadius,

                        fill: ring.question.color,

                        stroke: "#a1ae88",

                        "stroke-width": 1.5

                    })

                );

            });

        /* 每一層的關係文字 */

        layout.rings.forEach(function (ring, ringIndex) {

            const count = ring.labels.length;

            if (!count) {

                svg.appendChild(

                    svgElement("text", {

                        x: center,

                        y: center - ring.labelRadius,

                        "text-anchor": "middle",

                        "font-size": 16,

                        fill: "#817363"

                    }, ring.question.short)

                );

            }

            ring.labels.forEach(function (label, index) {

                const angle =

                    -Math.PI / 2 +

                    ringIndex * 0.2 +

                    index * Math.PI * 2 / count;

                const x =

                    center +

                    ring.labelRadius * Math.cos(angle);

                const y =

                    center +

                    ring.labelRadius * Math.sin(angle);

                const group = svgElement("g");

                group.appendChild(

                    svgElement("title", {}, label.name)

                );

                group.appendChild(

                    svgElement("rect", {

                        x: x - label.width / 2,

                        y: y - label.height / 2,

                        width: label.width,

                        height: label.height,

                        rx: 15,

                        fill: "#fffdf0",

                        stroke: "#a9ab92"

                    })

                );

                label.lines.forEach(function (line, j) {

                    group.appendChild(

                        svgElement("text", {

                            x,

                            y:

                                y -

                                (label.lines.length - 1) *

                                25 / 2 +

                                j * 25 + 7,

                            "text-anchor": "middle",

                            "font-size": 20,

                            fill: "#6c584c"

                        }, line)

                    );

                });

                svg.appendChild(group);

            });

        });

        /* 中心的自己 */

        svg.appendChild(

            svgElement("circle", {

                cx: center,

                cy: center,

                r: 38,

                fill: "#79895e"

            })

        );

        svg.appendChild(

            svgElement("text", {

                x: center,

                y: center + 7,

                "text-anchor": "middle",

                "font-size": 22,

                "font-weight": 700,

                fill: "#ffffff"

            }, "自己")

        );

        currentDiagram = svg;

        $("circleContainer").replaceChildren(svg);

        applyZoom(false);

    }

    /* ========================================
       十六、縮放關係圖
    ======================================== */

    function applyZoom(centerView) {

        if (!currentDiagram) return;

        const scroll = $("circleScroll");

        const container = $("circleContainer");

        const original = Number(

            currentDiagram.getAttribute("width")

        );

        /*
           避免為了塞進視窗，
           將大量關係文字縮得太小。
        */

        const available = Math.max(

            240,

            Math.min(

                scroll.clientWidth - 12,

                scroll.clientHeight - 12

            )

        );

        const base = Math.max(

            available,

            original * 0.75

        );

        const displaySize = Math.round(

            base * zoomLevel

        );

        currentDiagram.style.width =

            displaySize + "px";

        currentDiagram.style.height =

            displaySize + "px";

        container.style.width =

            Math.max(scroll.clientWidth, displaySize) + "px";

        container.style.height =

            Math.max(scroll.clientHeight, displaySize) + "px";

        $("zoomLabel").textContent =

            Math.round(zoomLevel * 100) + "%";

        if (centerView) {

            scroll.scrollLeft = Math.max(

                0,

                (scroll.scrollWidth - scroll.clientWidth) / 2

            );

            scroll.scrollTop = Math.max(

                0,

                (scroll.scrollHeight - scroll.clientHeight) / 2

            );

        }

    }

    /* ========================================
       十七、完整文字整理
    ======================================== */

    function renderSummary() {

        const container = $("relationshipSummary");

        container.innerHTML = "";

        questions.slice(0, 3).forEach(function (question) {

            const item = document.createElement("div");

            item.className = "summary-item";

            item.style.borderLeftColor = question.color;

            const title = document.createElement("h4");

            title.textContent = question.topic;

            const text = document.createElement("p");

            text.textContent =

                state.zones[question.key].length

                    ? state.zones[question.key].join("、")

                    : "尚未選擇";

            item.append(title, text);

            container.appendChild(item);

        });

    }

    function renderFarewell() {

        const container = $("farewellPeople");

        container.innerHTML = "";

        const people = state.zones.farewell;

        if (!people.length) {

            const text = document.createElement("p");

            text.className = "empty-selection";

            text.textContent = "尚未選擇";

            container.appendChild(text);

        } else {

            people.forEach(function (name) {

                const tag = document.createElement("span");

                tag.className = "farewell-tag";

                tag.textContent = name;

                container.appendChild(tag);

            });

        }

        const note = $("farewellResultNote");

        note.textContent =

            "補充想法：" + state.farewellNote;

        note.hidden =

            !state.farewellNote.trim();

    }

    function updateResults() {

        renderCircle();

        renderSummary();

        renderFarewell();

    }

    /* ========================================
       十八、PDF 文字資料
    ======================================== */

    function buildResultText() {

        const lines = [

            "【我的生命關係探索】",

            ""

        ];

        questions.forEach(function (question) {

            lines.push(question.topic);

            lines.push(question.title);

            lines.push(

                state.zones[question.key].length

                    ? state.zones[question.key].join("、")

                    : "尚未選擇"

            );

            lines.push("");

        });

        lines.push("關於告別安排的補充想法");

        lines.push(

            state.farewellNote || "尚未填寫"

        );

        return lines.join("\n");

    }

    /* ========================================
       十九、整理全站暫存資料

       保留原本 P9 所使用的欄位
    ======================================== */

    function getSaveData() {

        let diagramSvg = "";

        if (currentDiagram) {

            const copy = currentDiagram.cloneNode(true);

            copy.removeAttribute("style");

            diagramSvg =

                new XMLSerializer()

                    .serializeToString(copy);

        }

        const data = {

            version: "3.0",

            type: "relationshipMap",

            customCards: [...state.customCards],

            zones: JSON.parse(

                JSON.stringify(state.zones)

            ),

            farewellNote: state.farewellNote,

            currentQuestion,

            resultText: buildResultText(),

            diagramSvg,

            savedAt: new Date().toISOString()

        };

        if (state.previousVersionData) {

            data.previousVersionData =

                state.previousVersionData;

        }

        return data;

    }

    /* ========================================
       二十、探索完成狀態
    ======================================== */

    function isComplete() {

        return (

            state.zones.zone1.length > 0 &&

            state.zones.zone2.length > 0 &&

            state.zones.zone3.length > 0 &&

            (

                state.zones.farewell.length > 0 ||

                Boolean(state.farewellNote.trim())

            )

        );

    }

    /* ========================================
       二十一、自動暫存
    ======================================== */

    function saveData(markComplete) {

        clearTimeout(saveTimer);

        try {

            if (!window.LifeStorage) {

                throw new Error("storage unavailable");

            }

            if (markComplete) {

                pageCompleted = isComplete();

            }

            if (!isComplete()) {

                pageCompleted = false;

            }

            if (!LifeStorage.save(PAGE_KEY, getSaveData())) {

                throw new Error("save failed");

            }

            const progressSaved = pageCompleted

                ? LifeStorage.complete(PAGE_KEY)

                : LifeStorage.uncomplete(PAGE_KEY);

            if (!progressSaved) {

                throw new Error("progress failed");

            }

            try {

                localStorage.removeItem(LEGACY_KEY);

            } catch (error) {}

            dirty = false;

            status("✓ 已暫存您的重要關係紀錄");

            return true;

        } catch (error) {

            dirty = true;

            status("暫存未成功，請確認瀏覽器的儲存設定。");

            return false;

        }

    }

    function scheduleSave() {

        dirty = true;

        clearTimeout(saveTimer);

        status("正在更新紀錄……");

        saveTimer = setTimeout(function () {

            saveData(false);

        }, 400);

    }

    /* ========================================
       二十二、舊版紀錄相容
    ======================================== */

    function restoreState(data) {

        if (!data || typeof data !== "object") {

            return emptyState();

        }

        const restored = emptyState();

        restored.customCards =

            uniqueStrings(data.customCards);

        restored.farewellNote =

            typeof data.farewellNote === "string"

                ? data.farewellNote

                : "";

        const zones = data.zones || data.layers || {};

        if (data.version === "3.0") {

            questions.forEach(function (question) {

                restored.zones[question.key] =

                    uniqueStrings(zones[question.key]);

            });

            restored.currentQuestion =

                Number.isInteger(data.currentQuestion)

                    ? Math.max(

                        0,

                        Math.min(3, data.currentQuestion)

                    )

                    : 0;

        } else {

            const oldZone = number => uniqueStrings(

                zones["zone" + number] ||

                zones["layer" + number] ||

                []

            );

            restored.zones.zone1 = uniqueStrings([

                ...oldZone(1),

                ...oldZone(2)

            ]);

            restored.zones.zone2 = oldZone(3);

            restored.zones.zone3 = uniqueStrings([

                ...oldZone(4),

                ...oldZone(5)

            ]);

            restored.zones.farewell = uniqueStrings(

                zones.farewell

            );

            const mapping = [0, 0, 1, 2, 2, 3];

            restored.currentQuestion =

                mapping[data.currentQuestion] ?? 0;

            restored.previousVersionData = {

                version: data.version || "legacy",

                zones: JSON.parse(JSON.stringify(zones))

            };

        }

        if (data.previousVersionData) {

            restored.previousVersionData =

                data.previousVersionData;

        }

        return restored;

    }

    function loadData() {

        try {

            let data = window.LifeStorage

                ? LifeStorage.load(PAGE_KEY)

                : null;

            if (!data) {

                const legacy = localStorage.getItem(

                    LEGACY_KEY

                );

                if (legacy) {

                    data = JSON.parse(legacy);

                }

            }

            state = restoreState(data);

            currentQuestion = state.currentQuestion;

            if (window.LifeStorage) {

                const all = LifeStorage.getAll();

                pageCompleted =

                    Boolean(all[PAGE_KEY]?.completed);

            }

            if (data) {

                status("✓ 已恢復先前的探索紀錄");

            }

        } catch (error) {

            status("無法讀取先前的探索紀錄。");

        }

    }

    /* ========================================
       二十三、建立可下載關係圖

       包含三層同心圓及完整文字
    ======================================== */

    function createExportSVG() {

        const diagram = currentDiagram.cloneNode(true);

        diagram.removeAttribute("style");

        const size = Number(

            diagram.getAttribute("width")

        );

        const width = Math.max(900, size + 80);

        const lines = [];

        questions.forEach(function (question) {

            lines.push({

                text: question.topic,

                bold: true

            });

            const answer =

                state.zones[question.key].length

                    ? state.zones[question.key].join("、")

                    : "尚未選擇";

            wrapText(

                answer,

                Math.floor((width - 80) / 22)

            ).forEach(function (line) {

                lines.push({

                    text: line,

                    bold: false

                });

            });

            lines.push({

                text: "",

                bold: false

            });

        });

        lines.push({

            text: "關於告別安排的補充想法",

            bold: true

        });

        wrapText(

            state.farewellNote || "尚未填寫",

            Math.floor((width - 80) / 22)

        ).forEach(function (line) {

            lines.push({

                text: line,

                bold: false

            });

        });

        const height =

            size + 170 + lines.length * 34;

        const svg = svgElement("svg", {

            xmlns: SVG_NS,

            width,

            height,

            viewBox: "0 0 " + width + " " + height,

            "font-family":

                "Microsoft JhengHei, sans-serif"

        });

        svg.appendChild(

            svgElement("rect", {

                width,

                height,

                fill: "#fffdf0"

            })

        );

        svg.appendChild(

            svgElement("text", {

                x: width / 2,

                y: 46,

                "text-anchor": "middle",

                "font-size": 30,

                "font-weight": 700,

                fill: "#6c584c"

            }, "我的生命關係圖")

        );

        diagram.setAttribute(

            "x",

            String((width - size) / 2)

        );

        diagram.setAttribute("y", "75");

        svg.appendChild(diagram);

        let y = size + 120;

        lines.forEach(function (line) {

            svg.appendChild(

                svgElement("text", {

                    x: 40,

                    y,

                    "font-size": line.bold ? 24 : 21,

                    "font-weight": line.bold ? 700 : 400,

                    fill: line.bold

                        ? "#65764c"

                        : "#6c584c"

                }, line.text)

            );

            y += 34;

        });

        return {

            svg,

            width,

            height

        };

    }

    /* ========================================
       二十四、下載圖片
    ======================================== */

    function downloadBlob(blob, filename) {

        const url = URL.createObjectURL(blob);

        const link = document.createElement("a");

        link.href = url;

        link.download = filename;

        document.body.appendChild(link);

        link.click();

        link.remove();

        setTimeout(function () {

            URL.revokeObjectURL(url);

        }, 1000);

    }

    async function downloadImage() {

        const button = $("downloadImageBtn");

        button.disabled = true;

        let url = null;

        let svgBlob = null;

        const filename = "我的生命關係圖_" +

            new Date().toISOString().slice(0, 10);

        try {

            if (document.fonts?.ready) {

                await document.fonts.ready;

            }

            const output = createExportSVG();

            const text = new XMLSerializer()

                .serializeToString(output.svg);

            svgBlob = new Blob(

                [text],

                { type: "image/svg+xml;charset=utf-8" }

            );

            /*
               關係數量過多時使用 SVG，
               避免 PNG 畫布超出瀏覽器限制。
            */

            if (

                output.width > 4096 ||

                output.height > 4096

            ) {

                downloadBlob(

                    svgBlob,

                    filename + ".svg"

                );

                status("已下載可放大的 SVG 關係圖");

                return;

            }

            url = URL.createObjectURL(svgBlob);

            const image = new Image();

            await new Promise(function (resolve, reject) {

                image.onload = resolve;

                image.onerror = reject;

                image.src = url;

            });

            const canvas = document.createElement("canvas");

            const scale = Math.min(

                2,

                4096 / output.width,

                4096 / output.height

            );

            canvas.width = Math.round(

                output.width * scale

            );

            canvas.height = Math.round(

                output.height * scale

            );

            const ctx = canvas.getContext("2d");

            ctx.drawImage(

                image,

                0,

                0,

                canvas.width,

                canvas.height

            );

            const png = await new Promise(function (resolve) {

                canvas.toBlob(resolve, "image/png");

            });

            if (png) {

                downloadBlob(png, filename + ".png");

                status("已下載生命關係圖");

            } else {

                downloadBlob(svgBlob, filename + ".svg");

                status("已下載 SVG 關係圖");

            }

        } catch (error) {

            if (svgBlob) {

                downloadBlob(svgBlob, filename + ".svg");

                status("已改用 SVG 格式下載關係圖");

            } else {

                status("圖片下載失敗，請稍後再試。");

            }

        } finally {

            if (url) {

                URL.revokeObjectURL(url);

            }

            button.disabled = false;

        }

    }

    /* ========================================
       二十五、清除本頁資料
    ======================================== */

    function clearAll() {

        if (!confirm("確定清除本頁所有關係與暫存紀錄？")) {

            return;

        }

        clearTimeout(saveTimer);

        try {

            if (

                !window.LifeStorage ||

                !LifeStorage.clearPage(PAGE_KEY)

            ) {

                throw new Error("clear failed");

            }

            localStorage.removeItem(LEGACY_KEY);

            state = emptyState();

            currentQuestion = 0;

            activeCategory = "family";

            zoomLevel = 1;

            pageCompleted = false;

            dirty = false;

            $("customInput").value = "";

            $("farewellNote").value = "";

            renderQuestion();

            updateResults();

            applyZoom(true);

            status("已清除本頁紀錄");

        } catch (error) {

            status("清除暫存失敗。");

        }

    }

    /* ========================================
       二十六、頁面操作
    ======================================== */

    function bindEvents() {

        $("addCustomBtn").addEventListener(

            "click",

            addCustomRelation

        );

        $("customInput").addEventListener(

            "keydown",

            function (event) {

                if (

                    event.key === "Enter" &&

                    !event.isComposing

                ) {

                    event.preventDefault();

                    addCustomRelation();

                }

            }

        );

        $("previousQuestionBtn").addEventListener(

            "click",

            function () {

                changeQuestion(currentQuestion - 1);

            }

        );

        $("nextQuestionBtn").addEventListener(

            "click",

            function () {

                if (currentQuestion < 3) {

                    changeQuestion(currentQuestion + 1);

                } else {

                    saveData(false);

                    $("relationshipResult").scrollIntoView({

                        behavior: "smooth",

                        block: "start"

                    });

                }

            }

        );

        $("farewellNote").addEventListener(

            "input",

            function () {

                state.farewellNote = this.value;

                renderFarewell();

                renderSteps();

                scheduleSave();

            }

        );

        $("zoomInBtn").addEventListener(

            "click",

            function () {

                zoomLevel = Math.min(3, zoomLevel + 0.25);

                applyZoom(true);

            }

        );

        $("zoomOutBtn").addEventListener(

            "click",

            function () {

                zoomLevel = Math.max(0.25, zoomLevel - 0.25);

                applyZoom(true);

            }

        );

        $("zoomResetBtn").addEventListener(

            "click",

            function () {

                zoomLevel = 1;

                applyZoom(true);

            }

        );

        $("saveResultBtn").addEventListener(

            "click",

            function () {

                saveData(false);

            }

        );

        $("downloadImageBtn").addEventListener(

            "click",

            downloadImage

        );

        $("clearBtn").addEventListener(

            "click",

            clearAll

        );

        /* 上一站與下一站 */

        ["previousPageBtn", "nextPageBtn"]

            .forEach(function (id) {

                $(id).addEventListener("click", function (event) {

                    event.preventDefault();

                    const markComplete = id === "nextPageBtn";

                    if (!saveData(markComplete)) {

                        const leave = confirm(

                            "目前無法暫存個人紀錄，是否仍要離開本頁？"

                        );

                        if (!leave) return;

                        dirty = false;

                    }

                    window.location.href = this.href;

                });

            });

        window.addEventListener("resize", function () {

            applyZoom(true);

        });

        window.addEventListener("pagehide", function () {

            if (dirty) {

                saveData(false);

            }

        });

        document.addEventListener(

            "visibilitychange",

            function () {

                if (

                    document.visibilityState === "hidden" &&

                    dirty

                ) {

                    saveData(false);

                }

            }

        );

        window.addEventListener(

            "beforeunload",

            function (event) {

                if (dirty && !saveData(false)) {

                    event.preventDefault();

                    event.returnValue = "";

                }

            }

        );

    }

    /* ========================================
       二十七、初始化
    ======================================== */

    function initPage() {

        loadData();

        renderQuestion();

        updateResults();

        applyZoom(true);

        bindEvents();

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