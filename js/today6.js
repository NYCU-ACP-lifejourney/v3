/* ========================================
   P6｜聽聽生命故事

   1. 六題生命樹測驗
   2. 雙維度計分
   3. TESO九宮格分類
   4. 三種生命樹結果
   5. ACP生命故事牆
   6. 愛心與個人反思
   7. LifeStorage暫存
   8. P9 PDF資料整合
======================================== */

(function () {

    "use strict";

    const PAGE_KEY = "p6";

    /* ========================================
       一、六題探索測驗
    ======================================== */

    const questions = [

        {
            topic: "我如何看待自己的生命旅程",

            question:
                "當你想到「自己這一生走到現在」，你最常出現的是哪一種狀態？",

            options: [

                "常常回想過去發生的事，特別是一些還沒想通的經驗",

                "比較專注把現在的日子過好，不太去想太遠的事",

                "會不自覺開始想：「如果未來有一天發生什麼，我希望怎麼安排？」"

            ]
        },

        {
            topic: "我如何看待自己的生命旅程",

            question:
                "如果有人問你：「你覺得未來的醫療決定重要嗎？」你內心最接近的反應是？",

            options: [

                "我會先想到自己或家人過去的醫療經驗",

                "覺得活在當下就好，未來的事情以後再說",

                "覺得可以開始思考未來可能面對的醫療選擇"

            ]
        },

        {
            topic: "我如何看待自己的生命旅程",

            question:
                "當你看到與疾病、老化或死亡相關的新聞時，你通常會？",

            options: [

                "想起過去自己或家人的經驗",

                "看過就算了，回到眼前生活",

                "開始想：「如果是我，我會怎麼希望？」"

            ]
        },

        {
            topic: "我如何面對生命中的不確定",

            question:
                "當談到「重大醫療決定」或「生命末期選擇」，你的感受比較接近？",

            options: [

                "覺得壓力很大，會想避開這些話題",

                "雖然不輕鬆，但可以聽、可以想",

                "覺得這是理解生命、照顧自己的重要一部分"

            ]
        },

        {
            topic: "我如何面對生命中的不確定",

            question:
                "面對「無法掌控的事情」（例如疾病、意外），你通常會？",

            options: [

                "希望不要發生，也不太想談",

                "接受有些事無法控制，但順其自然",

                "嘗試從中找意義，思考自己能選擇的部分"

            ]
        },

        {
            topic: "我如何面對生命中的不確定",

            question:
                "對你來說，談論生死比較像是？",

            options: [

                "一個會讓人不舒服的話題",

                "一個必要但不常碰觸的議題",

                "一個幫助整理人生價值的過程"

            ]
        }

    ];

    const letters = ["A", "B", "C"];

    /* ========================================
       二、三種生命樹結果資料
    ======================================== */

    const stageData = {

        seed: {

            name: "萌芽期",

            image: "images/01.png",

            subtitle: "讓生命慢慢扎根",

            message:
                "也許此刻的你，仍在整理過去的經驗，或希望先好好照顧現在的生活。\n\n" +

                "面對未來，不需要急著找到答案。給自己一些時間與空間，讓每一段生命經驗慢慢成為成長的養分。\n\n" +

                "就像一顆剛萌芽的種子，每一個小小的思考，都是生命探索的開始。"

        },

        growing: {

            name: "茁壯期",

            image: "images/02.png",

            subtitle: "讓生命逐漸展開",

            message:
                "此刻的你，可能已經開始思考生命中的重要經驗，也願意接觸未來的醫療與照護議題。\n\n" +

                "即使仍有一些猶豫或不確定，也可以透過聆聽、理解與對話，慢慢找到自己重視的價值。\n\n" +

                "就像一棵正在茁壯的小樹，逐漸伸展枝葉，探索更多生命的可能。"

        },

        mature: {

            name: "成熟期",

            image: "images/03.png",

            subtitle: "讓生命價值延續",

            message:
                "此刻的你，可能已經開始將過去的生命經驗、現在的重要關係，以及對未來的期待串連起來。\n\n" +

                "你願意思考未來，也可以試著與重要的人分享自己的想法，讓生命中的價值與心願被理解。\n\n" +

                "就像一棵枝葉舒展的大樹，將一路走來的生命養分，化為面向未來的力量。"

        }

    };

    /* ========================================
       三、九宮格分類

       只作為系統內部資料使用。
    ======================================== */

    const matrixMap = {

        PR: {
            stageKey: "seed",
            name: "土中種子"
        },

        PA: {
            stageKey: "seed",
            name: "剛發芽的種子"
        },

        PG: {
            stageKey: "growing",
            name: "根深的小苗"
        },

        NR: {
            stageKey: "seed",
            name: "停留的嫩芽"
        },

        NA: {
            stageKey: "growing",
            name: "穩定成長的小樹"
        },

        NG: {
            stageKey: "mature",
            name: "枝葉展開"
        },

        FR: {
            stageKey: "growing",
            name: "向上但猶豫"
        },

        FA: {
            stageKey: "mature",
            name: "準備中的樹"
        },

        FG: {
            stageKey: "mature",
            name: "成熟的大樹"
        }

    };

    /* ========================================
       四、原本的ACP生命故事
    ======================================== */

    const defaultStories = [

        {
            id: "story001",

            reason: "當我意識到自己漸漸變老...",

            nickname: "阿月",

            text: "六十歲開始就開始在準備自己的遺囑、準備很多的事情，我那天傳預立醫療決定書給我家人的時候，我跟他們講說：人生齁！活得好，不要活得很糟糕。我不希望說以後造成任何的困擾。我覺得很好我已經很滿足了，什麼時候生命終結都沒關係。",

            profile: "63歲，母親"
        },

        {
            id: "story002",

            reason: "當我得知這輩子不結婚",

            nickname: "小愛",

            text: "從我知道我不結婚之後，我就覺得說那如果有一天我要走了，我沒有用的東西都可以捐出去，大體和器官我都簽了。",

            profile: "53歲，女性"
        },

        {
            id: "story003",

            reason: "不想把決策交由兒子",

            nickname: "璨璨",

            text: "我不想給我兒子做決定了，因為我爸是癌症去世的，因為我做了一些錯誤的決定，我媽媽有簽不要急救，結果我當初簽一定要急救，害了他臥床3年。我不想要讓我兒子決定，可能會讓他一直在後悔中。",

            profile: "53歲，病友"
        },

        {
            id: "story004",

            reason: "順其自然，讓生命自然流逝",

            nickname: "阿文",

            text: "我是佛教徒，對我而言輪迴、來世等於換個身體、換個車子這樣子而已，所以我能夠更去接受我不用急救，不用硬去維持生命，我只是差一口氣在這樣子",

            profile: "50歲，女兒"
        },

        {
            id: "story005",

            reason: "練習決策",

            nickname: "阿徠",

            text: "我陪著媽媽一起來ACP，我聽完以後很認同也覺得我想要做這件事情！雖然未來不確定會怎麼樣人生還長，但我至少先練習幫自己做決策，未來的事情以後再說。",

            profile: "23歲，大學生"
        }

    ];

    /* ========================================
       五、網頁初始化
    ======================================== */

    function initPage() {

        const $ = id => document.getElementById(id);

        const quizArea = $("quizArea");
        const quizResult = $("quizResult");

        const quizTopic = $("quizTopic");
        const questionNumber = $("questionNumber");
        const questionText = $("questionText");
        const quizOptions = $("quizOptions");

        const progressText = $("quizProgressText");
        const progressFill = $("quizProgressFill");

        const prevQuestionBtn = $("prevQuestionBtn");
        const nextQuestionBtn = $("nextQuestionBtn");

        const restartBtn = $("restartQuizBtn");

        const quizStatus = $("quizSaveStatus");

        const storyGrid = $("storyGrid");

        const form = $("lifeStoryForm");

        const nicknameInput = $("storyNickname");
        const resonanceInput = $("storyResonance");
        const reasonInput = $("storyReason");
        const reflectionInput = $("storyReflection");

        const reasonCount = $("reasonCount");
        const reflectionCount = $("reflectionCount");

        const statusBox = $("storySaveStatus");

        const consentRadios =
            document.querySelectorAll(
                'input[name="shareConsent"]'
            );

        const clearBtn = $("clearStoryBtn");

        const previousBtn = $("previousStoryBtn");
        const nextBtn = $("nextStoryBtn");

        /* 初始狀態 */

        let answers =
            Array(questions.length).fill(null);

        let currentQuestion = 0;

        let quizSubmitted = false;

        let previousMatrix = null;

        let likedStories = new Map();

        let saveTimer = null;

        let dirty = false;

        let pageCompleted = false;

        /* ========================================
           六、暫存提示
        ======================================== */

        function showStatus(message, isError = false) {

            statusBox.textContent = message;

            statusBox.classList.toggle(
                "is-error",
                isError
            );
        }

        function showQuizStatus(message, isError = false) {

            quizStatus.textContent = message;

            quizStatus.classList.toggle(
                "is-error",
                isError
            );
        }

        /* ========================================
           七、維度計分
        ======================================== */

        function calculateDimension(groupAnswers) {

            if (
                !Array.isArray(groupAnswers) ||
                groupAnswers.length !== 3 ||
                !groupAnswers.every(
                    answer => letters.includes(answer)
                )
            ) {

                return null;
            }

            const counts = {
                A: 0,
                B: 0,
                C: 0
            };

            groupAnswers.forEach(answer => {

                counts[answer]++;

            });

            const maxCount = Math.max(
                counts.A,
                counts.B,
                counts.C
            );

            const winners = letters.filter(
                letter => counts[letter] === maxCount
            );

            /* 三者同分時，以該組最後一題決勝 */

            const winner = winners.length === 1

                ? winners[0]

                : groupAnswers[2];

            return {

                winner: winner,

                counts: counts,

                tieBreak: winners.length > 1

            };

        }

        /* ========================================
           八、九宮格計算
        ======================================== */

        function calculateResult() {

            if (
                !answers.every(
                    answer => letters.includes(answer)
                )
            ) {

                return null;
            }

            /* X軸 Q1-Q3 */

            const xResult =
                calculateDimension(
                    answers.slice(0, 3)
                );

            /* Y軸 Q4-Q6 */

            const yResult =
                calculateDimension(
                    answers.slice(3, 6)
                );

            if (!xResult || !yResult) {

                return null;
            }

            const xMap = {
                A: {
                    code: "P",
                    label: "Past"
                },
                B: {
                    code: "N",
                    label: "Present"
                },
                C: {
                    code: "F",
                    label: "Future"
                }
            };

            const yMap = {
                A: {
                    code: "R",
                    label: "Reluctance"
                },
                B: {
                    code: "A",
                    label: "Acceptance"
                },
                C: {
                    code: "G",
                    label: "Growth"
                }
            };

            const x = xMap[xResult.winner];

            const y = yMap[yResult.winner];

            const code = x.code + y.code;

            const matrix = matrixMap[code];

            const stage = stageData[matrix.stageKey];

            return {

                code: code,

                x: x.label,

                y: y.label,

                name: matrix.name,

                stageKey: matrix.stageKey,

                stage: stage.name,

                xScores: {

                    past: xResult.counts.A,

                    present: xResult.counts.B,

                    future: xResult.counts.C

                },

                yScores: {

                    reluctance: yResult.counts.A,

                    acceptance: yResult.counts.B,

                    growth: yResult.counts.C

                },

                xTieBreak: xResult.tieBreak,

                yTieBreak: yResult.tieBreak

            };

        }

        /* ========================================
           九、更新測驗進度
        ======================================== */

        function updateQuizProgress() {

            const completed =
                answers.filter(
                    answer => answer !== null
                ).length;

            progressText.textContent =
                completed + " / " + questions.length;

            progressFill.style.width =

                (completed / questions.length * 100) + "%";

        }

        /* ========================================
           十、呈現目前題目
        ======================================== */

        function renderQuestion() {

            quizArea.hidden = false;

            quizResult.hidden = true;

            const question =
                questions[currentQuestion];

            quizTopic.textContent =
                question.topic;

            questionNumber.textContent =
                "Q" + (currentQuestion + 1);

            questionText.textContent =
                question.question;

            quizOptions.replaceChildren();

            question.options.forEach((option, index) => {

                const letter = letters[index];

                const button =
                    document.createElement("button");

                button.type = "button";

                button.className = "quiz-option";

                const selected =
                    answers[currentQuestion] === letter;

                button.classList.toggle(
                    "selected",
                    selected
                );

                button.setAttribute(
                    "aria-pressed",
                    String(selected)
                );

                const optionLetter =
                    document.createElement("span");

                optionLetter.className =
                    "option-letter";

                optionLetter.textContent =
                    letter;

                const optionText =
                    document.createElement("span");

                optionText.textContent =
                    option;

                button.append(
                    optionLetter,
                    optionText
                );

                button.addEventListener(
                    "click",
                    () => {

                        answers[currentQuestion] =
                            letter;

                        quizSubmitted = false;

                        quizOptions.querySelectorAll(
                            ".quiz-option"
                        ).forEach(item => {

                            const active =
                                item === button;

                            item.classList.toggle(
                                "selected",
                                active
                            );

                            item.setAttribute(
                                "aria-pressed",
                                String(active)
                            );

                        });

                        updateQuizProgress();

                        nextQuestionBtn.disabled = false;

                        scheduleSave(true);

                    }
                );

                quizOptions.appendChild(button);

            });

            prevQuestionBtn.disabled =
                currentQuestion === 0;

            nextQuestionBtn.disabled =
                answers[currentQuestion] === null;

            nextQuestionBtn.textContent =

                currentQuestion === questions.length - 1

                    ? "看看我的生命樹 →"

                    : "下一題 →";

            updateQuizProgress();

        }

        /* ========================================
           十一、呈現測驗結果
        ======================================== */

        function showQuizResult(focusResult = false) {

            const result =
                calculateResult();

            if (!result) {

                showQuizStatus(
                    "請完成六題探索問題。",
                    true
                );

                return;
            }

            const stage =
                stageData[result.stageKey];

            $("resultTreeImage").src =
                stage.image;

            $("resultTreeImage").alt =
                stage.name + "生命樹";

            $("resultStage").textContent =
                stage.name;

            $("resultSubtitle").textContent =
                stage.subtitle;

            $("resultMessage").textContent =
                stage.message;

            quizArea.hidden = true;

            quizResult.hidden = false;

            if (focusResult) {

                quizResult.focus({
                    preventScroll: true
                });

            }

        }

        /* ========================================
           十二、上一題／下一題
        ======================================== */

        prevQuestionBtn.addEventListener(
            "click",
            () => {

                if (currentQuestion > 0) {

                    currentQuestion--;

                    renderQuestion();

                    scheduleSave(true);

                }

            }
        );

        nextQuestionBtn.addEventListener(
            "click",
            () => {

                if (answers[currentQuestion] === null) {

                    return;
                }

                if (
                    currentQuestion <
                    questions.length - 1
                ) {

                    currentQuestion++;

                    renderQuestion();

                    scheduleSave(true);

                } else {

                    if (!calculateResult()) {

                        currentQuestion =
                            answers.findIndex(
                                answer => answer === null
                            );

                        currentQuestion =
                            Math.max(0, currentQuestion);

                        renderQuestion();

                        return;
                    }

                    quizSubmitted = true;

                    showQuizResult(true);

                    dirty = true;

                    if (!saveStory({ silent: true })) {

                        showQuizStatus(
                            "測驗結果暫存未完成，請稍後再試。",
                            true
                        );

                    } else {

                        showQuizStatus(
                            "✓ 已暫存你的生命樹探索結果"
                        );

                    }

                }

            }
        );

        /* ========================================
           十三、重新探索

           只清除六題測驗，
           不影響故事與個人反思。
        ======================================== */

        restartBtn.addEventListener(
            "click",
            () => {

                const confirmed = window.confirm(

                    "重新探索將取代原本的生命樹測驗結果，是否繼續？"

                );

                if (!confirmed) {

                    return;
                }

                answers =
                    Array(questions.length).fill(null);

                currentQuestion = 0;

                quizSubmitted = false;

                showQuizStatus("");

                renderQuestion();

                dirty = true;

                if (!saveStory({ silent: true })) {

                    showQuizStatus(
                        "暫存未完成，請稍後再試。",
                        true
                    );

                }

            }
        );

        /* ========================================
           十四、呈現ACP故事牆
        ======================================== */

        function renderStories() {

            storyGrid.replaceChildren();

            defaultStories.forEach(story => {

                const card =
                    document.createElement("article");

                card.className = "story-card";

                const reason =
                    document.createElement("div");

                reason.className = "story-reason";

                reason.textContent =
                    story.reason;

                const text =
                    document.createElement("div");

                text.className = "story-text";

                text.textContent =
                    story.text;

                const author =
                    document.createElement("div");

                author.className = "story-footer";

                author.textContent =

                    story.nickname +
                    "｜" +
                    story.profile;

                /* 愛心 */

                const likeButton =
                    document.createElement("button");

                likeButton.type = "button";

                likeButton.className = "like-btn";

                const heart =
                    document.createElement("span");

                heart.className = "heart";

                heart.setAttribute(
                    "aria-hidden",
                    "true"
                );

                const label =
                    document.createElement("span");

                likeButton.append(
                    heart,
                    label
                );

                function updateLikeButton() {

                    const liked =
                        likedStories.has(story.id);

                    heart.textContent =
                        liked ? "♥" : "♡";

                    label.textContent = liked

                        ? "已收藏這份觸動"

                        : "這個故事觸動我";

                    likeButton.setAttribute(
                        "aria-pressed",
                        String(liked)
                    );

                    likeButton.setAttribute(
                        "aria-label",

                        story.reason +
                        "：" +
                        (liked
                            ? "取消觸動標記"
                            : "這個故事觸動我")
                    );

                    card.classList.toggle(
                        "liked",
                        liked
                    );

                }

                likeButton.addEventListener(
                    "click",
                    () => {

                        if (likedStories.has(story.id)) {

                            likedStories.delete(story.id);

                        } else {

                            likedStories.set(
                                story.id,

                                {
                                    id: story.id,
                                    reason: story.reason,
                                    nickname: story.nickname
                                }
                            );

                        }

                        updateLikeButton();

                        scheduleSave();

                    }
                );

                updateLikeButton();

                card.append(

                    reason,
                    text,
                    author,
                    likeButton

                );

                storyGrid.appendChild(card);

            });

        }

        /* ========================================
           十五、字數計算
        ======================================== */

        function updateCharacterCount() {

            reasonCount.textContent =
                reasonInput.value.length;

            reflectionCount.textContent =
                reflectionInput.value.length;

        }

        /* ========================================
           十六、公開分享意願
        ======================================== */

        function getShareConsent() {

            const checked =
                document.querySelector(
                    'input[name="shareConsent"]:checked'
                );

            return checked ?
                checked.value :
                null;

        }

        /* ========================================
           十七、整理P6完整資料

           供最後P9 PDF手冊使用。
        ======================================== */

        function collectData() {

            const matrix =
                quizSubmitted
                    ? calculateResult()
                    : null;

            const quizDetails =
                questions.map((question, index) => {

                    const answer =
                        answers[index];

                    return {

                        question: "Q" + (index + 1),

                        questionText:
                            question.question,

                        answer: answer,

                        answerText:

                            answer !== null

                                ? question.options[
                                    letters.indexOf(answer)
                                ]

                                : ""

                    };

                });

            return {

                version: "3.0",

                /* 原始六題答案 */

                quizAnswers: answers.slice(),

                /* 題目及完整回答 */

                quizDetails: quizDetails,

                quizCompleted:
                    quizSubmitted && matrix !== null,

                currentQuestion:
                    currentQuestion,

                /* 九宮格完整結果 */

                matrix: matrix,

                /* 保留舊版手動九宮格紀錄 */

                previousMatrix:
                    previousMatrix,

                result_X:
                    matrix ? matrix.x : null,

                result_Y:
                    matrix ? matrix.y : null,

                result_code:
                    matrix ? matrix.code : null,

                result_stage:
                    matrix ? matrix.stage : null,

                /* 個人生命故事 */

                nickname:
                    nicknameInput.value.trim(),

                resonance:
                    resonanceInput.value.trim(),

                reason:
                    reasonInput.value.trim(),

                reflection:
                    reflectionInput.value.trim(),

                likedStories:
                    Array.from(
                        likedStories.values()
                    ),

                shareConsent:
                    getShareConsent(),

                savedAt:
                    new Date().toISOString()

            };

        }

        function hasData(data) {

            return Boolean(

                data.quizAnswers.some(
                    answer => answer !== null
                ) ||

                data.previousMatrix ||

                data.nickname ||

                data.resonance ||

                data.reason ||

                data.reflection ||

                data.likedStories.length > 0 ||

                data.shareConsent !== null

            );

        }

        /* ========================================
           十八、資料暫存
        ======================================== */

        function saveStory(options = {}) {

            const silent =
                options.silent === true;

            clearTimeout(saveTimer);

            try {

                if (!window.LifeStorage) {

                    throw new Error(
                        "暫存系統尚未載入"
                    );

                }

                const storage =
                    window.LifeStorage;

                const data =
                    collectData();

                /* 尚未有內容 */

                if (
                    !hasData(data) &&
                    !pageCompleted
                ) {

                    const allData =
                        storage.getAll();

                    if (
                        Object.prototype.hasOwnProperty.call(
                            allData,
                            PAGE_KEY
                        )
                    ) {

                        if (
                            !storage.clearPage(
                                PAGE_KEY
                            )
                        ) {

                            throw new Error(
                                "清除紀錄失敗"
                            );

                        }

                    }

                    dirty = false;

                    if (!silent) {

                        showStatus("");

                    }

                    return true;

                }

                /* 暫存個人紀錄 */

                if (
                    !storage.save(
                        PAGE_KEY,
                        data
                    )
                ) {

                    throw new Error(
                        "暫存失敗"
                    );

                }

                /* 同步全站探索進度 */

                const updated = pageCompleted

                    ? storage.complete(PAGE_KEY)

                    : storage.uncomplete(PAGE_KEY);

                if (!updated) {

                    throw new Error(
                        "探索進度更新失敗"
                    );

                }

                dirty = false;

                if (!silent) {

                    showStatus(
                        "✓ 已暫存你的生命探索紀錄"
                    );

                }

                return true;

            } catch (error) {

                console.warn(error);

                if (!silent) {

                    showStatus(
                        "暫存未完成，請檢查瀏覽器設定。",
                        true
                    );

                }

                return false;

            }

        }

        /* 自動暫存 */

        function scheduleSave(fromQuiz = false) {

            dirty = true;

            clearTimeout(saveTimer);

            saveTimer = setTimeout(
                () => {

                    const saved = saveStory({
                        silent: fromQuiz
                    });

                    if (fromQuiz) {

                        showQuizStatus(

                            saved
                                ? ""
                                : "暫存未完成，請稍後再試。",

                            !saved

                        );

                    }

                },
                500
            );

        }

        /* ========================================
           十九、恢復暫存內容
        ======================================== */

        function loadData() {

            clearTimeout(saveTimer);

            try {

                if (!window.LifeStorage) {

                    throw new Error(
                        "暫存系統尚未載入"
                    );

                }

                const storage =
                    window.LifeStorage;

                const savedData =
                    storage.load(PAGE_KEY);

                const allData =
                    storage.getAll();

                form.reset();

                answers =
                    Array(questions.length).fill(null);

                currentQuestion = 0;

                quizSubmitted = false;

                previousMatrix = null;

                likedStories.clear();

                if (
                    savedData &&
                    typeof savedData === "object"
                ) {

                    /* 恢復六題答案 */

                    if (
                        Array.isArray(
                            savedData.quizAnswers
                        )
                    ) {

                        answers = questions.map(

                            (question, index) => {

                                const answer =
                                    savedData.quizAnswers[index];

                                return letters.includes(answer)

                                    ? answer

                                    : null;

                            }

                        );

                        const savedQuestion =
                            Number(
                                savedData.currentQuestion
                            );

                        currentQuestion =
                            Number.isInteger(savedQuestion)

                                ? Math.max(
                                    0,
                                    Math.min(
                                        questions.length - 1,
                                        savedQuestion
                                    )
                                )

                                : 0;

                        quizSubmitted =

                            savedData.quizCompleted === true &&

                            calculateResult() !== null;

                    }

                    /* 保留舊版手動定位資料 */

                    previousMatrix =

                        savedData.previousMatrix ||

                        (
                            !Array.isArray(savedData.quizAnswers)

                                ? savedData.matrix || null

                                : null
                        );

                    /* 個人填寫資料 */

                    nicknameInput.value =
                        String(
                            savedData.nickname || ""
                        ).slice(0, 30);

                    resonanceInput.value =
                        String(
                            savedData.resonance || ""
                        ).slice(0, 1000);

                    reasonInput.value =
                        String(
                            savedData.reason || ""
                        ).slice(0, 1000);

                    reflectionInput.value =
                        String(
                            savedData.reflection || ""
                        ).slice(0, 1500);

                    /* 恢復故事愛心 */

                    if (
                        Array.isArray(
                            savedData.likedStories
                        )
                    ) {

                        savedData.likedStories.forEach(story => {

                            if (
                                story &&
                                typeof story.id === "string"
                            ) {

                                likedStories.set(
                                    story.id,
                                    {
                                        id: story.id,

                                        reason: String(
                                            story.reason || ""
                                        ),

                                        nickname: String(
                                            story.nickname || ""
                                        )
                                    }
                                );

                            }

                        });

                    }

                    /* 恢復公開分享選擇 */

                    consentRadios.forEach(radio => {

                        radio.checked =

                            radio.value ===
                            savedData.shareConsent;

                    });

                }

                pageCompleted = Boolean(

                    allData[PAGE_KEY] &&

                    allData[PAGE_KEY].completed === true

                );

                dirty = false;

                showStatus("");

                showQuizStatus("");

            } catch (error) {

                console.warn(error);

                showStatus(
                    "目前無法載入原有暫存紀錄。",
                    true
                );

            }

            if (quizSubmitted && calculateResult()) {

                showQuizResult();

            } else {

                renderQuestion();

            }

            renderStories();

            updateCharacterCount();

        }

        /* ========================================
           二十、個人反思事件
        ======================================== */

        form.addEventListener(
            "input",
            () => {

                updateCharacterCount();

                scheduleSave();

            }
        );

        consentRadios.forEach(radio => {

            radio.addEventListener(
                "change",
                () => {

                    scheduleSave();

                }
            );

        });

        form.addEventListener(
            "submit",
            event => {

                event.preventDefault();

                saveStory();

            }
        );

        /* ========================================
           二十一、清除個人反思

           不清除六題測驗及故事愛心。
        ======================================== */

        clearBtn.addEventListener(
            "click",
            () => {

                const confirmed = window.confirm(

                    "確定清除暱稱、個人反思及公開分享意願嗎？生命樹測驗與故事愛心將保留。"

                );

                if (!confirmed) {

                    return;
                }

                clearTimeout(saveTimer);

                form.reset();

                nicknameInput.value = "";

                resonanceInput.value = "";

                reasonInput.value = "";

                reflectionInput.value = "";

                updateCharacterCount();

                dirty = true;

                if (
                    saveStory({
                        silent: true
                    })
                ) {

                    showStatus(
                        "已清除個人反思紀錄"
                    );

                } else {

                    showStatus(
                        "清除後暫存失敗，請再次嘗試。",
                        true
                    );

                }

            }
        );

        /* ========================================
           二十二、上一站／下一站

           不強迫民眾完成全部問題。
        ======================================== */

        function handleNavigation(event) {

            if (
                event.ctrlKey ||
                event.metaKey ||
                event.shiftKey ||
                event.altKey
            ) {

                if (dirty) {

                    saveStory({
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

            if (
                event.currentTarget.id ===
                "nextStoryBtn"
            ) {

                pageCompleted = true;

                dirty = true;

            }

            const saved =
                saveStory({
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

        previousBtn.addEventListener(
            "click",
            handleNavigation
        );

        nextBtn.addEventListener(
            "click",
            handleNavigation
        );

        /* ========================================
           二十三、離開頁面前自動暫存
        ======================================== */

        window.addEventListener(
            "pagehide",
            () => {

                if (dirty) {

                    saveStory({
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

                    saveStory({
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
           二十四、初始化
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