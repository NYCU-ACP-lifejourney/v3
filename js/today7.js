/* ========================================
   P7｜寫寫未來準備

   五大探索主題
   醫療委任代理人
   串連P4重要關係
   關係自主與靈性價值
   即時結果
   LifeStorage暫存
   P9 PDF整合
======================================== */

(function () {

    "use strict";

    const PAGE_KEY = "p7";

    const LEGACY_KEY =
        "futurePreparationFormData";

    /* ========================================
   一、五大未來準備主題
======================================== */

const sections = [

    /* 第一題：醫療委任代理人 */

    {

        key: "proxy",

        icon: "🤝",

        title: "醫療委任代理人",

        question:
            "如果有一天，你無法清楚表達自己的醫療意願……",

        description:
            "回想前面探索過的重要關係，誰能理解你的生命故事，並在你需要時協助表達你的想法？",

        options: [

            "理解我的生命故事與人生價值",

            "尊重我的醫療意願與選擇",

            "懂得我內心真正的期待",

            "理解並尊重我的宗教、信仰與靈性價值",

            "能在困難時刻協助表達我的意願",

            "能與其他重要關係人進行溝通",

            "希望他在協助決策後也能感到安穩",

            "願意延續我重視的生命精神",

            "目前還沒有想法"

        ],

        exclusive: [
            "目前還沒有想法"
        ],

        placeholder:
            "為什麼是這個人？你希望他理解你生命中的哪些經歷、感受或價值？"

    },

    /* 第二題：未來照顧地點 */

    {

        key: "oldPlace",

        icon: "🏡",

        title: "未來照顧地點",

        question:
            "如果未來需要長期照顧，你希望在哪裡生活？",

        description:
            "想想什麼樣的生活環境，能讓你保持熟悉的生活方式，並獲得適合自己的照顧。",

        options: [

            "自己的家",

            "親友家",

            "醫院(如安寧病房)",

            "機構式住宿（如養護之家,長照機構,護理之家等...）",

            "集合住宿（如老人公寓,養生村,樂齡宅等...）",

            "依照當時的照顧需求決定",

            "目前還不確定"

        ],

        exclusive: [
            "目前還不確定"
        ],

        placeholder:
            "你希望未來維持什麼樣的生活方式？這個地方為什麼對你重要？"

    },

    /* 第三題：財務與文件準備 */

    {

        key: "finance",

        icon: "📁",

        title: "財務與文件準備",

        question:
            "關於未來的財務與重要文件，你目前有哪些準備？",

        description:
            "想想未來的生活費用、照顧安排，以及重要文件是否已經整理。",

        options: [

            "已整理房產/保險/重要財物等相關資訊，並告知信任的人文件所在",

            "已整理重要相關財務與文件，但未告知其他人",

            "尚未開始準備，希望有人協助整理",

            "尚未開始準備，不急著整理",

            "不知道從何開始"

        ],

        exclusive: [],

        placeholder:
            "有哪些事情想要準備或交代？請勿填寫帳號、密碼或其他敏感財務資料。"

    },

    /* 第四題：生命最後的所在 */

    {

        key: "lastPlace",

        icon: "🌅",

        title: "生命最後的所在",

        question:
            "如果有一天生命即將走到終點，你希望在哪裡度過最後的時光？",

        description:
            "想想什麼樣的地方，會讓你感到熟悉、自在與安心。",

        options: [

            "自己的家",

            "親友家",

            "醫院(如安寧病房)",

            "機構式住宿（如養護之家,長照機構,護理之家等...）",

            "集合住宿（如老人公寓,養生村,樂齡宅等...）",

            "依照當時的照護需求決定",

            "目前還不確定"

        ],

        exclusive: [
            "目前還不確定"
        ],

        placeholder:
            "想像生命最後的時光，你希望那個地方帶給自己什麼樣的感受？"

    },

    /* 第五題：生命價值與精神傳承 */

    {

        key: "legacy",

        icon: "🌳",

        title: "生命價值與精神傳承",

        question:
            "如果生命的枝葉能夠繼續延伸，你希望哪些生命價值被保留下來？",

        description:
            "生命留下的不只是物品，也可以是一種生活態度、信念，或對世界的關懷。",

        options: [

            "對家人與重要他人的愛與關懷",

            "珍惜生命與生活中的每一刻",

            "尊重每個人的自主與選擇",

            "勇敢面對生命中的困難",

            "我的宗教、信仰與靈性價值",

            "與天地自然和諧共處",

            "對他人與社會的善意及貢獻",

            "延續家庭的故事、文化與傳統",

            "其他對我而言重要的生命價值",

            "目前還沒有想法"

        ],

        exclusive: [
            "目前還沒有想法"
        ],

        placeholder:
            "你希望哪些生命精神被記得？有哪些信念、經驗或生活方式，希望能夠繼續延續？"

    }

];

    /* ========================================
       二、建立空白資料
    ======================================== */

    function createEmptyData() {

        const responses = {};

        sections.forEach(section => {

            responses[section.key] = {

                selected: [],

                note: "",

                legacySelected: []

            };

        });

        responses.proxy.decisionInfluences = "";

        responses.proxy.candidate = "";

        return {

            version: "3.0",

            type: "futurePreparation",

            currentQuestion: 0,

            responses: responses,

            previousVersionData: null

        };

    }

    /* ========================================
       三、資料處理工具
    ======================================== */

    function uniqueStrings(value) {

        if (!Array.isArray(value)) {

            return [];

        }

        return Array.from(

            new Set(

                value
                    .filter(
                        item => typeof item === "string"
                    )
                    .map(
                        item => item.trim()
                    )
                    .filter(Boolean)

            )

        );

    }

    function selectedToArray(value) {

        if (Array.isArray(value)) {

            return uniqueStrings(value);

        }

        if (
            typeof value === "string" &&
            value.trim()
        ) {

            return [value.trim()];

        }

        return [];

    }

    /* ========================================
       四、初始化頁面
    ======================================== */

    function initPage() {

        const $ = id => document.getElementById(id);

        const topicGrid =
            $("topicGrid");

        const optionGrid =
            $("optionGrid");

        const futureNote =
            $("futureNote");

        const questionNumber =
            $("questionNumber");

        const questionTopic =
            $("questionTopic");

        const questionIcon =
            $("questionIcon");

        const questionTitle =
            $("questionTitle");

        const questionDescription =
            $("questionDescription");

        const proxyArea =
            $("proxyArea");

        const proxyReminder =
            $("proxyReminder");

        const decisionInfluences =
            $("decisionInfluences");

        const proxyCandidate =
            $("proxyCandidate");

        const relationshipRecall =
            $("relationshipRecall");

        const relationshipPeople =
            $("relationshipPeople");

        const previousQuestionBtn =
            $("previousQuestionBtn");

        const nextQuestionBtn =
            $("nextQuestionBtn");

        const futureSummary =
            $("futureSummary");

        const progressText =
            $("futureProgressText");

        const progressFill =
            $("futureProgressFill");

        const progressTrack =
            $("futureProgressTrack");

        const saveStatus =
            $("saveStatus");

        const saveBtn =
            $("saveBtn");

        const clearBtn =
            $("clearAllBtn");

        const previousPageBtn =
            $("previousPageBtn");

        const nextPageBtn =
            $("nextPageBtn");

        let data =
            createEmptyData();

        let currentQuestion = 0;

        let pageCompleted = false;

        let dirty = false;

        let saveTimer = null;

        /* ========================================
           五、暫存提示
        ======================================== */

        function showStatus(
            message,
            isError = false
        ) {

            saveStatus.textContent =
                message;

            saveStatus.classList.toggle(
                "is-error",
                isError
            );

        }

        /* ========================================
           六、取得目前題目與答案
        ======================================== */

        function getSection() {

            return sections[currentQuestion];

        }

        function getResponse() {

            return data.responses[
                getSection().key
            ];

        }

        function hasAnswer(section) {

            const response =
                data.responses[section.key];

            return Boolean(

                response.selected.length ||

                response.note.trim() ||

                response.legacySelected.length ||

                response.candidate ||

                response.decisionInfluences

            );

        }

        /* ========================================
           七、讀取P4重要關係

           只作為思考參考，
           不自動指定任何代理人。
        ======================================== */

        function renderRelationshipRecall() {

            relationshipPeople.replaceChildren();

            relationshipRecall.hidden = true;

            if (!window.LifeStorage) {

                return;

            }

            try {

                const relationshipData =
                    LifeStorage.load("p4");

                if (
                    !relationshipData ||
                    !relationshipData.zones
                ) {

                    return;

                }

                const zones =
                    relationshipData.zones;

                /* 優先呈現曾選擇參與醫療討論的人 */

                let people = uniqueStrings([

                    ...(
                        Array.isArray(zones.zone3)

                            ? zones.zone3

                            : []
                    ),

                    ...(
                        Array.isArray(zones.zone1)

                            ? zones.zone1

                            : []
                    )

                ]);

                if (!people.length) {

                    return;

                }

                people.forEach(person => {

                    const chip =
                        document.createElement("span");

                    chip.className =
                        "person-chip";

                    chip.textContent =
                        person;

                    relationshipPeople.appendChild(
                        chip
                    );

                });

                relationshipRecall.hidden = false;

            } catch (error) {

                console.warn(

                    "無法讀取先前的重要關係紀錄。",

                    error

                );

            }

        }

        /* ========================================
           八、上方主題切換
        ======================================== */

        function renderTopicGrid() {

            topicGrid.replaceChildren();

            sections.forEach((section, index) => {

                const button =
                    document.createElement("button");

                button.type = "button";

                button.className = "topic-button";

                button.classList.toggle(
                    "active",
                    index === currentQuestion
                );

                button.classList.toggle(
                    "answered",
                    hasAnswer(section)
                );

                button.setAttribute(

                    "aria-pressed",

                    String(
                        index === currentQuestion
                    )

                );

                const icon =
                    document.createElement("span");

                icon.className =
                    "topic-icon";

                icon.setAttribute(
                    "aria-hidden",
                    "true"
                );

                icon.textContent =
                    section.icon;

                const title =
                    document.createElement("span");

                title.textContent =
                    section.title;

                const check =
                    document.createElement("span");

                check.className =
                    "topic-check";

                check.setAttribute(
                    "aria-hidden",
                    "true"
                );

                check.textContent =
                    "✓";

                button.append(
                    icon,
                    title,
                    check
                );

                button.addEventListener(
                    "click",
                    () => {

                        changeQuestion(index);

                    }
                );

                topicGrid.appendChild(
                    button
                );

            });

        }

        /* ========================================
           九、呈現題目
        ======================================== */

        function renderQuestion() {

            const section =
                getSection();

            const response =
                getResponse();

            questionNumber.textContent =

                "主題 " +

                (currentQuestion + 1) +

                " / " +

                sections.length;

            questionTopic.textContent =
                section.title;

            questionIcon.textContent =
                section.icon;

            questionTitle.textContent =
                section.question;

            questionDescription.textContent =
                section.description;

            futureNote.value =
                response.note;

            futureNote.placeholder =
                section.placeholder;

            /* 醫療委任代理人專屬內容 */

            const isProxy =
                section.key === "proxy";

            proxyArea.hidden =
                !isProxy;

            proxyReminder.hidden =
                !isProxy;

            if (isProxy) {

                decisionInfluences.value =
                    response.decisionInfluences || "";

                proxyCandidate.value =
                    response.candidate || "";

                renderRelationshipRecall();

            }

            renderOptions();

            previousQuestionBtn.disabled =
                currentQuestion === 0;

            nextQuestionBtn.textContent =

                currentQuestion === sections.length - 1

                    ? "整理我的未來準備 ✓"

                    : "下一個主題 →";

        }

        /* ========================================
           十、呈現複選選項
        ======================================== */

        function renderOptions() {

            const section =
                getSection();

            const response =
                getResponse();

            optionGrid.replaceChildren();

            section.options.forEach(option => {

                const label =
                    document.createElement("label");

                label.className =
                    "future-option";

                const checkbox =
                    document.createElement("input");

                checkbox.type =
                    "checkbox";

                checkbox.value =
                    option;

                checkbox.checked =
                    response.selected.includes(
                        option
                    );

                label.classList.toggle(
                    "selected",
                    checkbox.checked
                );

                const text =
                    document.createElement("span");

                text.textContent =
                    option;

                checkbox.addEventListener(
                    "change",
                    () => {

                        toggleOption(
                            option,
                            checkbox.checked
                        );

                    }
                );

                label.append(
                    checkbox,
                    text
                );

                optionGrid.appendChild(
                    label
                );

            });

        }

        /* ========================================
           十一、複選邏輯
        ======================================== */

        function toggleOption(option, checked) {

            const section =
                getSection();

            const response =
                getResponse();

            const isExclusive =
                section.exclusive.includes(
                    option
                );

            if (checked) {

                /* 選擇目前不確定時，
                   清除其他已選選項 */

                if (isExclusive) {

                    response.selected = [
                        option
                    ];

                } else {

                    response.selected =
                        response.selected.filter(
                            value =>

                                !section.exclusive.includes(
                                    value
                                )
                        );

                    if (
                        !response.selected.includes(
                            option
                        )
                    ) {

                        response.selected.push(
                            option
                        );

                    }

                }

            } else {

                response.selected =
                    response.selected.filter(
                        value =>
                            value !== option
                    );

            }

            dirty = true;

            refreshOptionSelection();

            renderSummary();

            renderTopicGrid();

            scheduleSave();

        }

        /* 更新選擇樣式，不重建整組選項 */

        function refreshOptionSelection() {

            const response =
                getResponse();

            optionGrid.querySelectorAll(
                'input[type="checkbox"]'
            ).forEach(input => {

                input.checked =
                    response.selected.includes(
                        input.value
                    );

                input.parentElement.classList.toggle(
                    "selected",
                    input.checked
                );

            });

        }

        /* ========================================
           十二、切換題目
        ======================================== */

        function changeQuestion(index) {

            if (
                index < 0 ||
                index >= sections.length
            ) {

                return;

            }

            syncInputs();

            currentQuestion =
                index;

            data.currentQuestion =
                currentQuestion;

            renderQuestion();

            renderTopicGrid();

            renderSummary();

            dirty = true;

            scheduleSave();

        }

        /* 同步輸入欄位 */

        function syncInputs() {

            const response =
                getResponse();

            response.note =
                futureNote.value;

            if (
                getSection().key === "proxy"
            ) {

                response.decisionInfluences =
                    decisionInfluences.value;

                response.candidate =
                    proxyCandidate.value;

            }

        }

        /* ========================================
           十三、更新完成進度
        ======================================== */

        function updateProgress() {

            const count =
                sections.filter(
                    hasAnswer
                ).length;

            progressText.textContent =

                count +
                " / " +
                sections.length;

            progressFill.style.width =

                (
                    count /
                    sections.length * 100
                ) + "%";

            progressTrack.setAttribute(
                "aria-valuemax",
                String(sections.length)
            );

            progressTrack.setAttribute(
                "aria-valuenow",
                String(count)
            );

        }

        /* ========================================
           十四、即時結果區
        ======================================== */

        function renderSummary() {

            futureSummary.replaceChildren();

            sections.forEach((section, index) => {

                const response =
                    data.responses[section.key];

                const card =
                    document.createElement("article");

                card.className =
                    "summary-card";

                card.classList.toggle(
                    "completed",
                    hasAnswer(section)
                );

                const titleRow =
                    document.createElement("div");

                titleRow.className =
                    "summary-title";

                const title =
                    document.createElement("h3");

                title.textContent =

                    section.icon +
                    " " +
                    section.title;

                const editButton =
                    document.createElement("button");

                editButton.type =
                    "button";

                editButton.className =
                    "summary-edit";

                editButton.textContent =
                    "編輯";

                editButton.setAttribute(

                    "aria-label",

                    "編輯" +
                    section.title

                );

                editButton.addEventListener(
                    "click",
                    () => {

                        changeQuestion(index);

                        questionTitle.scrollIntoView({

                            behavior: "smooth",

                            block: "center"

                        });

                    }
                );

                titleRow.append(
                    title,
                    editButton
                );

                card.appendChild(
                    titleRow
                );

                if (!hasAnswer(section)) {

                    const empty =
                        document.createElement("p");

                    empty.className =
                        "summary-empty";

                    empty.textContent =
                        "尚未留下想法";

                    card.appendChild(empty);

                } else {

                    /* 代理人及影響決策的人 */

                    if (section.key === "proxy") {

                        if (response.decisionInfluences) {

                            const influence =
                                document.createElement("p");

                            influence.className =
                                "summary-person";

                            influence.textContent =

                                "可能影響決策的人：" +

                                response.decisionInfluences;

                            card.appendChild(
                                influence
                            );

                        }

                        if (response.candidate) {

                            const candidate =
                                document.createElement("p");

                            candidate.className =
                                "summary-person";

                            candidate.textContent =

                                "考慮的代理人／意願表達支持者：" +

                                response.candidate;

                            card.appendChild(
                                candidate
                            );

                        }

                    }

                    /* 選項 */

                    if (response.selected.length) {

                        const tagList =
                            document.createElement("div");

                        tagList.className =
                            "summary-tags";

                        response.selected.forEach(value => {

                            const chip =
                                document.createElement("span");

                            chip.className =
                                "summary-chip";

                            chip.textContent =
                                value;

                            tagList.appendChild(
                                chip
                            );

                        });

                        card.appendChild(
                            tagList
                        );

                    }

                    /* 自由書寫 */

                    if (response.note.trim()) {

                        const note =
                            document.createElement("p");

                        note.className =
                            "summary-note";

                        note.textContent =
                            response.note;

                        card.appendChild(
                            note
                        );

                    }

                    /* 保留無法對應的舊選項 */

                    if (
                        response.legacySelected.length
                    ) {

                        const legacy =
                            document.createElement("p");

                        legacy.className =
                            "summary-legacy";

                        legacy.textContent =

                            "先前版本的紀錄：" +

                            response.legacySelected.join("、");

                        card.appendChild(
                            legacy
                        );

                    }

                }

                futureSummary.appendChild(
                    card
                );

            });

            updateProgress();

        }

        /* ========================================
           十五、建立文字結果

           供P9 PDF手冊使用。
        ======================================== */

        function buildResultText() {

            const lines = [

                "【我的未來準備手冊】",

                ""

            ];

            sections.forEach((section, index) => {

                const response =
                    data.responses[section.key];

                lines.push(

                    (index + 1) +

                    "．" +

                    section.title

                );

                lines.push(
                    section.question
                );

                if (section.key === "proxy") {

                    lines.push(

                        "可能影響決策的人：" +

                        (
                            response.decisionInfluences ||
                            "尚未填寫"
                        )

                    );

                    lines.push(

                        "考慮的代理人／意願表達支持者：" +

                        (
                            response.candidate ||
                            "尚未填寫"
                        )

                    );

                }

                lines.push(

                    response.selected.length

                        ? response.selected.join("、")

                        : "尚未選擇"

                );

                if (response.note.trim()) {

                    lines.push(

                        "補充想法：" +

                        response.note

                    );

                }

                if (
                    response.legacySelected.length
                ) {

                    lines.push(

                        "先前版本的紀錄：" +

                        response.legacySelected.join("、")

                    );

                }

                lines.push("");

            });

            return lines.join("\n");

        }

        /* ========================================
           十六、完整儲存資料
        ======================================== */

        function getSaveData() {

            syncInputs();

            return {

                version: "3.0",

                type: "futurePreparation",

                currentQuestion:
                    currentQuestion,

                responses:
                    JSON.parse(

                        JSON.stringify(
                            data.responses
                        )

                    ),

                proxyCandidate:
                    data.responses.proxy.candidate,

                decisionInfluences:
                    data.responses.proxy.decisionInfluences,

                proxyValues:
                    data.responses.proxy.selected.slice(),

                resultText:
                    buildResultText(),

                previousVersionData:
                    data.previousVersionData,

                savedAt:
                    new Date().toISOString()

            };

        }

        /* ========================================
           十七、暫存功能
        ======================================== */

        function saveData(options = {}) {

            clearTimeout(saveTimer);

            const silent =
                options.silent === true;

            try {

                if (!window.LifeStorage) {

                    throw new Error(
                        "暫存系統尚未載入"
                    );

                }

                const storage =
                    window.LifeStorage;

                const savedData =
                    getSaveData();

                const hasPersonalData =

                    sections.some(
                        hasAnswer
                    ) ||

                    Boolean(
                        data.previousVersionData
                    ) ||

                    currentQuestion > 0;

                if (
                    !hasPersonalData &&
                    !pageCompleted
                ) {

                    const allData =
                        storage.getAll();

                    if (
                        allData[PAGE_KEY] &&
                        !storage.clearPage(PAGE_KEY)
                    ) {

                        throw new Error(
                            "清除紀錄失敗"
                        );

                    }

                    dirty = false;

                    if (!silent) {

                        showStatus("");

                    }

                    return true;

                }

                if (

                    !storage.save(
                        PAGE_KEY,
                        savedData
                    )

                ) {

                    throw new Error(
                        "暫存失敗"
                    );

                }

                const progressSaved =

                    pageCompleted

                        ? storage.complete(PAGE_KEY)

                        : storage.uncomplete(PAGE_KEY);

                if (!progressSaved) {

                    throw new Error(
                        "探索進度更新失敗"
                    );

                }

                dirty = false;

                if (!silent) {

                    showStatus(

                        "✓ 已暫存你的未來準備紀錄"

                    );

                }

                return true;

            } catch (error) {

                console.warn(error);

                if (!silent) {

                    showStatus(

                        "暫存未完成，請稍後再試。",

                        true

                    );

                }

                return false;

            }

        }

        function scheduleSave() {

            dirty = true;

            clearTimeout(saveTimer);

            saveTimer = setTimeout(

                () => {

                    saveData();

                },

                500

            );

        }

        /* ========================================
           十八、恢復舊版紀錄

           不刪除原始舊版內容。
        ======================================== */

        function restoreData(saved) {

            const restored =
                createEmptyData();

            if (
                !saved ||
                typeof saved !== "object"
            ) {

                return restored;

            }

            const source =

                saved.data &&
                saved.data.responses

                    ? saved.data

                    : saved;

            const oldResponses =
                source.responses || {};

            sections.forEach(section => {

                const previous =
                    oldResponses[section.key] || {};

                const selected =
                    selectedToArray(
                        previous.selected
                    );

                restored.responses[
                    section.key
                ] = {

                    selected:

                        selected.filter(

                            value =>

                                section.options.includes(
                                    value
                                )

                        ),

                    note:

                        typeof previous.note === "string"

                            ? previous.note

                            : "",

                    legacySelected:

                        uniqueStrings([

                            ...selected.filter(

                                value =>

                                    !section.options.includes(
                                        value
                                    )

                            ),

                            ...uniqueStrings(
                                previous.legacySelected
                            )

                        ])

                };

            });

            const oldProxy =
                oldResponses.proxy || {};

            restored.responses.proxy.candidate =

                typeof oldProxy.candidate === "string"

                    ? oldProxy.candidate

                    : "";

            restored.responses.proxy.decisionInfluences =

                typeof oldProxy.decisionInfluences === "string"

                    ? oldProxy.decisionInfluences

                    : "";

            /* 只有新版才恢復題目位置 */

            if (source.version === "3.0") {

                restored.currentQuestion =

                    Number.isInteger(
                        source.currentQuestion
                    )

                        ? Math.max(

                            0,

                            Math.min(

                                sections.length - 1,

                                source.currentQuestion

                            )

                        )

                        : 0;

                restored.previousVersionData =

                    source.previousVersionData || null;

            } else {

                /* 完整保留舊版資料 */

                restored.previousVersionData =

                    JSON.parse(

                        JSON.stringify(source)

                    );

            }

            return restored;

        }

        /* ========================================
           十九、載入資料
        ======================================== */

        function loadData() {

            clearTimeout(saveTimer);

            try {

                if (!window.LifeStorage) {

                    throw new Error(

                        "暫存系統尚未載入"

                    );

                }

                let saved =
                    LifeStorage.load(PAGE_KEY);

                /* 相容最初的舊版暫存 */

                if (!saved) {

                    const legacy =
                        localStorage.getItem(
                            LEGACY_KEY
                        );

                    if (legacy) {

                        saved =
                            JSON.parse(legacy);

                    }

                }

                data =
                    restoreData(saved);

                currentQuestion =
                    data.currentQuestion;

                const allData =
                    LifeStorage.getAll();

                pageCompleted = Boolean(

                    allData[PAGE_KEY] &&

                    allData[PAGE_KEY].completed === true

                );

                dirty = false;

                showStatus("");

            } catch (error) {

                console.warn(error);

                showStatus(

                    "目前無法載入先前的暫存資料。",

                    true

                );

            }

            renderQuestion();

            renderTopicGrid();

            renderSummary();

        }

        /* ========================================
           二十、自由書寫欄位
        ======================================== */

        futureNote.addEventListener(
            "input",
            () => {

                syncInputs();

                renderSummary();

                renderTopicGrid();

                scheduleSave();

            }
        );

        decisionInfluences.addEventListener(
            "input",
            () => {

                syncInputs();

                renderSummary();

                renderTopicGrid();

                scheduleSave();

            }
        );

        proxyCandidate.addEventListener(
            "input",
            () => {

                syncInputs();

                renderSummary();

                renderTopicGrid();

                scheduleSave();

            }
        );

        /* ========================================
           二十一、上一題／下一題
        ======================================== */

        previousQuestionBtn.addEventListener(
            "click",
            () => {

                changeQuestion(
                    currentQuestion - 1
                );

            }
        );

        nextQuestionBtn.addEventListener(
            "click",
            () => {

                if (
                    currentQuestion <
                    sections.length - 1
                ) {

                    changeQuestion(
                        currentQuestion + 1
                    );

                } else {

                    saveData();

                    $("futureResult").focus({

                        preventScroll: true

                    });

                    $("futureResult").scrollIntoView({

                        behavior: "smooth",

                        block: "nearest"

                    });

                }

            }
        );

        /* 手動暫存 */

        saveBtn.addEventListener(
            "click",
            () => {

                saveData();

            }
        );

        /* ========================================
           二十二、重新填寫
        ======================================== */

        clearBtn.addEventListener(
            "click",
            () => {

                const confirmed = window.confirm(

                    "確定清除本頁所有未來準備紀錄及此頁舊版暫存嗎？其他頁面的探索紀錄不會受到影響。"

                );

                if (!confirmed) {

                    return;

                }

                clearTimeout(saveTimer);

                try {

                    if (!window.LifeStorage) {

                        throw new Error(
                            "暫存系統尚未載入"
                        );

                    }

                    const allData =
                        LifeStorage.getAll();

                    if (

                        allData[PAGE_KEY] &&

                        !LifeStorage.clearPage(
                            PAGE_KEY
                        )

                    ) {

                        throw new Error(
                            "清除失敗"
                        );

                    }

                    localStorage.removeItem(
                        LEGACY_KEY
                    );

                    data =
                        createEmptyData();

                    currentQuestion = 0;

                    pageCompleted = false;

                    dirty = false;

                    decisionInfluences.value = "";

                    proxyCandidate.value = "";

                    renderQuestion();

                    renderTopicGrid();

                    renderSummary();

                    showStatus(

                        "已清除本頁紀錄"

                    );

                } catch (error) {

                    showStatus(

                        "清除未完成，請稍後再試。",

                        true

                    );

                }

            }
        );

        /* ========================================
           二十三、全站旅程切換
        ======================================== */

        function handleNavigation(event) {

            if (
                event.ctrlKey ||
                event.metaKey ||
                event.shiftKey ||
                event.altKey
            ) {

                if (dirty) {

                    saveData({

                        silent: true

                    });

                }

                return;

            }

            event.preventDefault();

            const destination =
                event.currentTarget.href;

            const oldCompleted =
                pageCompleted;

            /* 前往P9時標記完成本頁探索 */

            if (

                event.currentTarget.id ===

                "nextPageBtn"

            ) {

                pageCompleted = true;

                dirty = true;

            }

            const saved =
                saveData({

                    silent: true

                });

            if (!saved) {

                const continueAnyway =
                    window.confirm(

                        "目前無法暫存本頁紀錄，是否仍要離開本頁？"

                    );

                if (!continueAnyway) {

                    pageCompleted =
                        oldCompleted;

                    showStatus(

                        "暫存未完成，請再次嘗試。",

                        true

                    );

                    return;

                }

                dirty = false;

                clearTimeout(saveTimer);

            }

            window.location.href =
                destination;

        }

        previousPageBtn.addEventListener(
            "click",
            handleNavigation
        );

        nextPageBtn.addEventListener(
            "click",
            handleNavigation
        );

        /* ========================================
           二十四、離開前自動暫存
        ======================================== */

        window.addEventListener(
            "pagehide",
            () => {

                if (dirty) {

                    saveData({

                        silent: true

                    });

                }

            }
        );

        document.addEventListener(
            "visibilitychange",
            () => {

                if (

                    document.visibilityState === "hidden" &&

                    dirty

                ) {

                    saveData({

                        silent: true

                    });

                }

            }
        );

        window.addEventListener(
            "pageshow",
            event => {

                if (
                    event.persisted &&
                    !dirty
                ) {

                    loadData();

                }

            }
        );

        /* ========================================
           二十五、初始化
        ======================================== */

        loadData();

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