/* ========================================
   P2｜想想醫療選擇・第三版

   醫療器材介紹
   AD 臨床情境
   個人醫療選擇
   自動暫存與 PDF 串接
======================================== */

(function () {

    "use strict";

    const PAGE_KEY = "p2";

    const $ = id => document.getElementById(id);

    /* ========================================
       醫療器材詳細資料
    ======================================== */

    const devices = {

        aed: {

            category: "心臟功能支持",

            title: "心肺復甦術（CPR）與 AED",

            image: "images/CPRR.png",

            alt: "心肺復甦術與心臟電擊處置示意圖",

            benefit:
                "當心跳停止時，心肺復甦術可以暫時協助維持血液循環。AED 能辨識適合電擊的異常心律並提供電擊，增加恢復自主循環與存活的機會。",

            challenge:
                "急救可能造成肋骨骨折或其他身體傷害。即使恢復心跳，也不一定能恢復原本的意識與身體功能。"

        },

        respirator: {

            category: "肺臟功能支持",

            title: "呼吸器",

            image: "images/FIO.png",

            alt: "呼吸器使用方式與氧氣濃度示意圖",

            benefit:
                "當自主呼吸不足時，呼吸器可以協助空氣進出肺部及氣體交換，支持呼吸功能，讓部分病人有機會等待身體恢復。",

            challenge:
                "部分病人可能需要氣管插管或氣切，影響說話及進食，也可能需要長期依靠呼吸器維持生命。"

        },

        hd: {

            category: "腎臟功能支持",

            title: "血液透析",

            image: "images/HDD.png",

            alt: "血液透析治療及管路操作示意圖",

            benefit:
                "當腎臟功能不足時，血液透析可以協助移除多餘的水分與代謝廢物，並調節部分電解質，維持身體內部平衡。",

            challenge:
                "可能需要長期規律接受治療，改變日常生活安排，也可能出現血壓下降、疲倦或其他身體不適。"

        },

        nutrition: {

            category: "營養與水分支持",

            title: "人工營養及流體餵養",

            image: "images/NGG.png",

            alt: "鼻胃管及管灌餵養示意圖",

            benefit:
                "當無法由口攝取足夠營養或水分時，可以透過鼻胃管、其他腸道管路或適當的靜脈途徑，提供營養或水分支持。",

            challenge:
                "不同餵養方式可能伴隨管路不適、吸入、感染或體液過多等風險。在生命末期的效益仍需依個別病況評估。"

        }

    };

    /* ========================================
       臨床情境
    ======================================== */

    const scenarios = [

        {
            id: "terminal",
            title: "末期病人"
        },

        {
            id: "coma",
            title: "不可逆轉之昏迷狀況"
        },

        {
            id: "vegetative",
            title: "永久植物人狀態"
        },

        {
            id: "dementia",
            title: "極重度失智"
        },

        {
            id: "other",
            title: "其他經中央主管機關公告之疾病狀況"
        },

        {
            id: "minimal",
            title: "最低意識狀態（修法新增）"
        }

    ];

    /* ========================================
       醫療選項
    ======================================== */

    const options = [

        "希望接受",

        "不希望接受",

        "先試一段時間，再重新評估",

        "由醫療委任代理人依我的意願協助決定",

        "我還不確定"

    ];

    /* ========================================
       兩種醫療方式
    ======================================== */

    const medicalTypes = [

        {

            key: "lifeTreatment",

            title: "維持生命治療",

            description:
                "例如心肺復甦術、呼吸器、血液透析及其他可能延續生命的必要醫療措施。"

        },

        {

            key: "nutrition",

            title: "人工營養及流體餵養",

            description:
                "例如透過鼻胃管、其他腸道管路或適當的靜脈途徑提供營養或水分。"

        }

    ];

    /* ========================================
       個人醫療選擇資料
    ======================================== */

    function emptyChoices() {

        return {

            lifeTreatment: "",

            nutrition: ""

        };

    }

    let general = emptyChoices();

    let scenarioAnswers = {};

    let dirty = false;

    let saveTimer = null;

    let currentDeviceButton = null;

    /* ========================================
       初始化醫療器材視窗
    ======================================== */

    function initDevices() {

        const dialog = $("deviceDialog");

        const imageScroll = $("dialogImageScroll");

        const zoomBtn = $("imageZoomBtn");

        function resetImageZoom() {

            imageScroll.classList.remove("zoomed");

            imageScroll.scrollLeft = 0;

            imageScroll.scrollTop = 0;

            zoomBtn.textContent = "放大圖片 ＋";

            zoomBtn.setAttribute("aria-pressed", "false");

        }

        function openDevice(key, button) {

            const device = devices[key];

            if (!device) return;

            currentDeviceButton = button;

            $("dialogCategory").textContent =
                device.category;

            $("dialogTitle").textContent =
                device.title;

            $("dialogImage").src =
                device.image;

            $("dialogImage").alt =
                device.alt;

            $("dialogBenefit").textContent =
                device.benefit;

            $("dialogChallenge").textContent =
                device.challenge;

            resetImageZoom();

            if (typeof dialog.showModal === "function") {

                if (!dialog.open) {

                    dialog.showModal();

                }

                dialog.scrollTop = 0;

            } else {

                window.open(

                    device.image,

                    "_blank",

                    "noopener,noreferrer"

                );

            }

        }

        function closeDevice() {

            if (dialog.open) {

                dialog.close();

            }

        }

        document.querySelectorAll(".device-card")
            .forEach(function (card) {

                card.addEventListener("click", function () {

                    openDevice(

                        card.dataset.device,

                        card

                    );

                });

            });

        zoomBtn.addEventListener("click", function () {

            const zoomed =
                imageScroll.classList.toggle("zoomed");

            zoomBtn.textContent = zoomed

                ? "還原圖片 −"

                : "放大圖片 ＋";

            zoomBtn.setAttribute(

                "aria-pressed",

                String(zoomed)

            );

            if (!zoomed) {

                imageScroll.scrollLeft = 0;

                imageScroll.scrollTop = 0;

            }

        });

        $("closeDialogBtn").addEventListener(

            "click",

            closeDevice

        );

        $("finishReadingBtn").addEventListener(

            "click",

            closeDevice

        );

        dialog.addEventListener("click", function (event) {

            if (event.target !== dialog) return;

            const rect = dialog.getBoundingClientRect();

            const outside =

                event.clientX < rect.left ||

                event.clientX > rect.right ||

                event.clientY < rect.top ||

                event.clientY > rect.bottom;

            if (outside) {

                closeDevice();

            }

        });

        dialog.addEventListener("close", function () {

            resetImageZoom();

            if (currentDeviceButton) {

                currentDeviceButton.focus({

                    preventScroll: true

                });

            }

        });

    }

    /* ========================================
       產生醫療選擇卡片
    ======================================== */

    function renderChoiceGroup(container, scope, answers) {

        container.innerHTML = "";

        medicalTypes.forEach(function (type) {

            const card = document.createElement("fieldset");

            card.className = "choice-card";

            const legend = document.createElement("legend");

            legend.textContent = type.title;

            card.appendChild(legend);

            const description = document.createElement("p");

            description.className = "choice-description";

            description.textContent = type.description;

            card.appendChild(description);

            const optionList = document.createElement("div");

            optionList.className = "choice-options";

            options.forEach(function (option, index) {

                const label = document.createElement("label");

                label.className = "choice-option";

                const radio = document.createElement("input");

                radio.type = "radio";

                radio.name = scope + "-" + type.key;

                radio.id =
                    scope + "-" +
                    type.key + "-" + index;

                radio.value = option;

                radio.checked =
                    answers[type.key] === option;

                label.classList.toggle(

                    "selected",

                    radio.checked

                );

                const text = document.createElement("span");

                text.textContent = option;

                radio.addEventListener("change", function () {

                    answers[type.key] = option;

                    optionList
                        .querySelectorAll(".choice-option")
                        .forEach(function (item) {

                            const input =
                                item.querySelector("input");

                            item.classList.toggle(

                                "selected",

                                input.checked

                            );

                        });

                    updateScenarioRecap();

                    scheduleSave();

                });

                label.appendChild(radio);

                label.appendChild(text);

                optionList.appendChild(label);

            });

            card.appendChild(optionList);

            /* 讓民眾可以取消已選擇的答案 */

            const clearBtn = document.createElement("button");

            clearBtn.type = "button";

            clearBtn.className = "clear-choice-btn";

            clearBtn.textContent = "清除這題選擇";

            clearBtn.addEventListener("click", function () {

                answers[type.key] = "";

                optionList
                    .querySelectorAll("input")
                    .forEach(function (input) {

                        input.checked = false;

                    });

                optionList
                    .querySelectorAll(".choice-option")
                    .forEach(function (label) {

                        label.classList.remove("selected");

                    });

                updateScenarioRecap();

                scheduleSave();

            });

            card.appendChild(clearBtn);

            container.appendChild(card);

        });

    }

    /* ========================================
       顯示目前已填答的特定情境
    ======================================== */

    function updateScenarioRecap() {

        const recap = $("scenarioRecap");

        recap.innerHTML = "";

        const answered = scenarios.filter(function (scenario) {

            const data = scenarioAnswers[scenario.id];

            return data && (

                data.lifeTreatment ||

                data.nutrition

            );

        });

        if (answered.length === 0) {

            return;

        }

        const heading = document.createElement("strong");

        heading.textContent = "已記錄的個別情境：";

        recap.appendChild(heading);

        const list = document.createElement("ul");

        answered.forEach(function (scenario) {

            const data = scenarioAnswers[scenario.id];

            const item = document.createElement("li");

            item.textContent =
                scenario.title +
                "｜維持生命治療：" +
                (data.lifeTreatment || "尚未選擇") +
                "；人工營養及流體餵養：" +
                (data.nutrition || "尚未選擇");

            list.appendChild(item);

        });

        recap.appendChild(list);

    }

    /* ========================================
       切換特定臨床情境
    ======================================== */

    function renderScenario() {

        const key = $("scenarioSelect").value;

        const container = $("scenarioChoices");

        container.innerHTML = "";

        const valid = scenarios.some(function (scenario) {

            return scenario.id === key;

        });

        if (!valid) return;

        if (!scenarioAnswers[key]) {

            scenarioAnswers[key] = emptyChoices();

        }

        renderChoiceGroup(

            container,

            "scenario-" + key,

            scenarioAnswers[key]

        );

    }

    /* ========================================
       整理醫療選擇資料

       P9 可使用 LifeStorage.load("p2")
    ======================================== */

    function collectData() {

        const individual = scenarios

            .filter(function (scenario) {

                const answer =
                    scenarioAnswers[scenario.id];

                return answer && (

                    answer.lifeTreatment ||

                    answer.nutrition

                );

            })

            .map(function (scenario) {

                const answer =
                    scenarioAnswers[scenario.id];

                return {

                    id: scenario.id,

                    title: scenario.title,

                    lifeTreatment:
                        answer.lifeTreatment || "",

                    nutrition:
                        answer.nutrition || ""

                };

            });

        return {

            version: "3.0",

            type: "medicalChoiceRecord",

            general: {

                lifeTreatment: general.lifeTreatment,

                nutrition: general.nutrition

            },

            scenarios: individual,

            savedAt: new Date().toISOString()

        };

    }

    /* ========================================
       判斷探索完成狀態

       整體選擇或至少一個臨床情境，
       兩類醫療方式皆有作答。
    ======================================== */

    function isComplete() {

        if (
            general.lifeTreatment &&
            general.nutrition
        ) {

            return true;

        }

        return Object.values(scenarioAnswers)

            .some(function (answer) {

                return Boolean(

                    answer.lifeTreatment &&

                    answer.nutrition

                );

            });

    }

    /* ========================================
       自動暫存
    ======================================== */

    function saveData(markComplete) {

        clearTimeout(saveTimer);

        try {

            if (!window.LifeStorage) {

                throw new Error("storage missing");

            }

            const data = collectData();

            if (!LifeStorage.save(PAGE_KEY, data)) {

                throw new Error("save failed");

            }

            if (!isComplete()) {

                if (!LifeStorage.uncomplete(PAGE_KEY)) {

                    throw new Error("progress failed");

                }

            } else if (markComplete) {

                if (!LifeStorage.complete(PAGE_KEY)) {

                    throw new Error("progress failed");

                }

            }

            dirty = false;

            $("medicalSaveStatus").textContent =

                "✓ 醫療選擇已暫存於此瀏覽器";

            return true;

        } catch (error) {

            dirty = true;

            $("medicalSaveStatus").textContent =

                "暫存未成功，請確認瀏覽器設定。";

            return false;

        }

    }

    function scheduleSave() {

        dirty = true;

        clearTimeout(saveTimer);

        $("medicalSaveStatus").textContent =

            "正在更新紀錄……";

        saveTimer = setTimeout(function () {

            saveData(false);

        }, 400);

    }

    /* ========================================
       整理匯入的答案
    ======================================== */

    function validAnswer(value) {

        return options.includes(value)

            ? value

            : "";

    }

    /* ========================================
       載入之前紀錄
    ======================================== */

    function loadData() {

        try {

            const data = window.LifeStorage

                ? LifeStorage.load(PAGE_KEY)

                : null;

            if (!data) return;

            if (data.general) {

                general = {

                    lifeTreatment: validAnswer(

                        data.general.lifeTreatment

                    ),

                    nutrition: validAnswer(

                        data.general.nutrition

                    )

                };

            }

            if (Array.isArray(data.scenarios)) {

                data.scenarios.forEach(function (item) {

                    if (!item) return;

                    const valid = scenarios.some(

                        scenario => scenario.id === item.id

                    );

                    if (!valid) return;

                    scenarioAnswers[item.id] = {

                        lifeTreatment: validAnswer(

                            item.lifeTreatment

                        ),

                        nutrition: validAnswer(

                            item.nutrition

                        )

                    };

                });

            }

            if (
                general.lifeTreatment ||
                general.nutrition ||
                data.scenarios?.length
            ) {

                $("medicalSaveStatus").textContent =

                    "✓ 已恢復先前的醫療選擇紀錄";

            }

        } catch (error) {

            $("medicalSaveStatus").textContent =

                "無法讀取先前的暫存紀錄。";

        }

    }

    /* ========================================
       前往下一站
    ======================================== */

    function initNavigation() {

        const nextBtn = $("nextPageBtn");

        nextBtn.addEventListener("click", function (event) {

            event.preventDefault();

            if (!saveData(true)) {

                const continueAnyway = confirm(

                    "目前無法暫存您的醫療選擇，" +
                    "是否仍要前往下一站？"

                );

                if (!continueAnyway) return;

                dirty = false;

            }

            window.location.href = nextBtn.href;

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

                if (
                    dirty &&
                    !saveData(false)
                ) {

                    event.preventDefault();

                    event.returnValue = "";

                }

            }

        );

    }

    /* ========================================
       頁面初始化
    ======================================== */

    function initPage() {

        initDevices();

        loadData();

        renderChoiceGroup(

            $("generalChoices"),

            "general",

            general

        );

        $("scenarioSelect").addEventListener(

            "change",

            renderScenario

        );

        updateScenarioRecap();

        initNavigation();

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