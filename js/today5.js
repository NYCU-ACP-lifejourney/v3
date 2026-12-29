/* ========================================
   P5｜畫畫生命軌跡
   第三版測試修正版

   整體幸福感受分數 0～100
   50 分中間基準線
   幸福感區間背景
   保留原有暫存與 PDF 資料格式
======================================== */

const canvas = document.getElementById("lifeCanvas");
const ctx = canvas.getContext("2d");

const userNameInput = document.getElementById("userName");
const currentAgeInput = document.getElementById("currentAge");
const futureGoalInput = document.getElementById("futureGoal");

const eventList = document.getElementById("eventList");
const addEventBtn = document.getElementById("addEventBtn");

const displayTitle = document.getElementById("displayTitle");
const todayText = document.getElementById("todayText");
const statusBox = document.getElementById("trajectorySaveStatus");

const saveBtn = document.getElementById("saveBtn");
const clearBtn = document.getElementById("clearBtn");
const downloadBtn = document.getElementById("downloadBtn");

const exportJsonBtn = document.getElementById("exportJsonBtn");
const importJsonBtn = document.getElementById("importJsonBtn");
const importJsonInput = document.getElementById("importJsonInput");

const nextBtn = document.getElementById("nextJourneyBtn");

let rows = [];
let selectedRow = null;
let draggingRow = null;
let activePointer = null;

let dirty = false;
let saveTimer = null;

/* ========================================
   日期
======================================== */

const today = new Date();

todayText.textContent =
    "日期：" +
    today.getFullYear() + " / " +
    (today.getMonth() + 1) + " / " +
    today.getDate();

function status(message) {
    statusBox.textContent = message;
}

/* ========================================
   數值整理
======================================== */

function integerValue(value, max) {

    if (
        value === null ||
        value === undefined ||
        String(value).trim() === ""
    ) {
        return null;
    }

    const number = Number(value);

    if (
        !Number.isFinite(number) ||
        number < 0 ||
        number > max
    ) {
        return null;
    }

    return Math.round(number);
}

function normalizedValue(value, max) {

    const number = integerValue(value, max);

    return number === null ? "" : String(number);
}

function getCurrentAge() {

    return integerValue(currentAgeInput.value, 120);
}

function getChartTitle() {

    const name = userNameInput.value.trim();

    return name
        ? name + "的生命軌跡圖"
        : "我的生命軌跡圖";
}

/* ========================================
   建立生命事件
======================================== */

function emptyRow() {

    return {
        age: "",
        text: "",
        score: ""
    };
}

function createInitialRows() {

    rows = [
        emptyRow(),
        emptyRow(),
        emptyRow()
    ];
}

/* ========================================
   取得有效生命事件
   保留 PDF 使用的原有資料格式
======================================== */

function getPoints() {

    return rows

        .map(function(row, index) {

            const age = integerValue(row.age, 120);
            const score = integerValue(row.score, 100);

            if (age === null || score === null) {
                return null;
            }

            return {
                xAge: age,
                eventAge: String(age),
                feeling: score,
                eventText: row.text.trim(),
                rowIndex: index,
                source: row
            };

        })

        .filter(function(point) {
            return point !== null;
        })

        .sort(function(a, b) {
            return a.xAge - b.xAge;
        });
}

/* ========================================
   選取生命事件
======================================== */

function selectRow(row) {

    selectedRow = row;

    Array.from(eventList.children).forEach(function(card, index) {

        card.classList.toggle(
            "selected",
            rows[index] === selectedRow
        );

    });
}

/* ========================================
   產生填寫欄位
======================================== */

function createInput(row, index, config) {

    const group = document.createElement("div");

    group.className =
        "input-group " + config.className;

    const label = document.createElement("label");
    const input = document.createElement("input");

    input.id =
        "event-" + index + "-" + config.key;

    label.htmlFor = input.id;
    label.textContent = config.label;

    input.type = config.type;
    input.placeholder = config.placeholder;
    input.value = row[config.key];

    input.dataset.field = config.key;

    if (config.type === "number") {

        input.min = "0";
        input.max = String(config.max);
        input.step = "1";

    }

    input.addEventListener("focus", function() {

        selectRow(row);
        drawChart();

    });

    input.addEventListener("input", function() {

        row[config.key] = input.value;

        selectRow(row);
        drawChart();
        scheduleSave();

    });

    input.addEventListener("change", function() {

        if (config.type === "number") {

            row[config.key] =
                normalizedValue(input.value, config.max);

            input.value = row[config.key];

        }

        drawChart();
        scheduleSave();

    });

    group.appendChild(label);
    group.appendChild(input);

    return group;
}

/* ========================================
   顯示全部生命事件
======================================== */

function renderRows() {

    eventList.innerHTML = "";

    rows.forEach(function(row, index) {

        const card = document.createElement("div");

        card.className = "event-row";

        const number = document.createElement("div");

        number.className = "event-number";
        number.textContent = index + 1;

        card.appendChild(number);

        /* 當時年齡 */

        const ageGroup = createInput(row, index, {

            key: "age",
            className: "event-age",
            label: "當時年齡",
            type: "number",
            max: 120,
            placeholder: "例如：30"

        });

        /* 重要生命事件 */

        const textGroup = createInput(row, index, {

            key: "text",
            className: "event-text",
            label: "重要生命事件",
            type: "text",
            placeholder: "例如：求學、成家、疾病或人生轉折"

        });

        /* 幸福感分數 */

        const scoreGroup = createInput(row, index, {

            key: "score",
            className: "event-score",
            label: "幸福感分數",
            type: "number",
            max: 100,
            placeholder: "0～100"

        });

        scoreGroup.querySelector("input").setAttribute(
            "aria-describedby",
            "happinessScoreGuide"
        );

        /* 移除事件 */

        const removeBtn = document.createElement("button");

        removeBtn.type = "button";
        removeBtn.className = "remove-event-btn";
        removeBtn.textContent = "×";

        removeBtn.setAttribute(
            "aria-label",
            "移除第" + (index + 1) + "個事件"
        );

        removeBtn.addEventListener("click", function() {

            rows.splice(index, 1);

            if (selectedRow === row) {
                selectedRow = null;
            }

            if (rows.length === 0) {
                rows.push(emptyRow());
            }

            draggingRow = null;

            renderRows();
            drawChart();
            scheduleSave();

        });

        card.appendChild(ageGroup);
        card.appendChild(textGroup);
        card.appendChild(scoreGroup);
        card.appendChild(removeBtn);

        eventList.appendChild(card);

    });

    selectRow(selectedRow);
}

/* ========================================
   新增生命事件
======================================== */

addEventBtn.addEventListener("click", function() {

    const row = emptyRow();

    rows.push(row);

    selectedRow = row;

    renderRows();
    drawChart();
    scheduleSave();

    const newCard = eventList.lastElementChild;

    const ageInput =
        newCard.querySelector('[data-field="age"]');

    if (ageInput) {
        ageInput.focus();
    }

});

/* ========================================
   更新拖曳後的欄位
======================================== */

function syncRowInputs(row) {

    const index = rows.indexOf(row);

    if (index < 0) return;

    const card = eventList.children[index];

    if (!card) return;

    const ageInput =
        card.querySelector('[data-field="age"]');

    const scoreInput =
        card.querySelector('[data-field="score"]');

    if (ageInput) {
        ageInput.value = row.age;
    }

    if (scoreInput) {
        scoreInput.value = row.score;
    }
}

/* ========================================
   畫布尺寸
======================================== */

function resizeCanvas() {

    const rect = canvas.getBoundingClientRect();
    const scale = window.devicePixelRatio || 1;

    canvas.width = Math.max(
        1,
        Math.round(rect.width * scale)
    );

    canvas.height = Math.max(
        1,
        Math.round(rect.height * scale)
    );

    ctx.setTransform(
        scale, 0, 0, scale, 0, 0
    );

    drawChart();
}

function getSize() {

    const rect = canvas.getBoundingClientRect();

    return {
        w: rect.width,
        h: rect.height
    };
}

function chartArea() {

    const size = getSize();
    const small = size.w < 500;

    return {
        left: small ? 48 : 72,
        right: size.w - (small ? 22 : 42),
        top: 64,
        bottom: size.h - 56
    };
}

/* ========================================
   年齡與幸福感分數座標
======================================== */

function ageToX(age) {

    const area = chartArea();

    return area.left +
        age / 120 *
        (area.right - area.left);
}

function feelingToY(score) {

    const area = chartArea();

    return area.bottom -
        score / 100 *
        (area.bottom - area.top);
}

function xToAge(x) {

    const area = chartArea();

    const age =
        (x - area.left) /
        (area.right - area.left) * 120;

    return Math.round(
        Math.max(0, Math.min(120, age))
    );
}

function yToFeeling(y) {

    const area = chartArea();

    const score =
        (area.bottom - y) /
        (area.bottom - area.top) * 100;

    return Math.round(
        Math.max(0, Math.min(100, score))
    );
}

/* ========================================
   繪製生命軌跡圖
======================================== */

function drawChart() {

    const size = getSize();

    if (size.w < 100 || size.h < 100) {
        return;
    }

    const area = chartArea();
    const points = getPoints();
    const currentAge = getCurrentAge();
    const small = size.w < 500;

    displayTitle.textContent = getChartTitle();

    ctx.clearRect(0, 0, size.w, size.h);

    ctx.fillStyle = "#fffdf0";

    ctx.fillRect(0, 0, size.w, size.h);

    /* ====================================
       圖表標題
    ==================================== */

    ctx.fillStyle = "#6c584c";

    ctx.font = small
        ? "bold 17px sans-serif"
        : "bold 22px sans-serif";

    ctx.textAlign = "center";

    ctx.fillText(
        getChartTitle(),
        size.w / 2,
        30,
        size.w - 24
    );

    /* ====================================
       幸福感區間背景
       以 50 分為中間基準
    ==================================== */

    const midpoint = feelingToY(50);

    /* 50～100 分：淡綠色 */

    ctx.fillStyle = "#f0f4e9";

    ctx.fillRect(
        area.left,
        area.top,
        area.right - area.left,
        midpoint - area.top
    );

    /* 0～50 分：淡暖棕色 */

    ctx.fillStyle = "#f8eee6";

    ctx.fillRect(
        area.left,
        midpoint,
        area.right - area.left,
        area.bottom - midpoint
    );

    /* ====================================
       水平格線
    ==================================== */

    ctx.font = small
        ? "11px sans-serif"
        : "13px sans-serif";

    ctx.lineWidth = 1;

    for (let score = 0; score <= 100; score += 25) {

        const y = feelingToY(score);

        ctx.strokeStyle =
            score === 50 ? "#87986a" : "#e0ded2";

        ctx.lineWidth =
            score === 50 ? 1.8 : 1;

        ctx.setLineDash(
            score === 50 ? [7, 5] : [4, 4]
        );

        ctx.beginPath();
        ctx.moveTo(area.left, y);
        ctx.lineTo(area.right, y);
        ctx.stroke();

        ctx.setLineDash([]);

        ctx.fillStyle = "#6c584c";
        ctx.textAlign = "right";

        ctx.fillText(
            String(score),
            area.left - 8,
            y + 4
        );
    }

    /* ====================================
       年齡格線
    ==================================== */

    ctx.lineWidth = 1;

    const interval = small ? 20 : 10;

    for (let age = 0; age <= 120; age += interval) {

        const x = ageToX(age);

        ctx.strokeStyle = "#ebe8df";
        ctx.setLineDash([3, 4]);

        ctx.beginPath();
        ctx.moveTo(x, area.top);
        ctx.lineTo(x, area.bottom);
        ctx.stroke();

        ctx.setLineDash([]);

        ctx.fillStyle = "#6c584c";
        ctx.textAlign = "center";

        ctx.fillText(
            String(age),
            x,
            area.bottom + 18
        );
    }

    /* ====================================
       XY 軸
    ==================================== */

    ctx.strokeStyle = "#6c584c";
    ctx.lineWidth = 1.5;

    ctx.beginPath();

    ctx.moveTo(area.left, area.top);
    ctx.lineTo(area.left, area.bottom);
    ctx.lineTo(area.right, area.bottom);

    ctx.stroke();

    /* X 軸文字 */

    ctx.textAlign = "left";

    ctx.fillText(
        "過去",
        area.left,
        area.bottom + 40
    );

    ctx.textAlign = "right";

    ctx.fillText(
        "未來／年齡",
        area.right,
        area.bottom + 40
    );

    /* Y 軸文字 */

    ctx.save();

    ctx.translate(
        13,
        (area.top + area.bottom) / 2
    );

    ctx.rotate(-Math.PI / 2);

    ctx.textAlign = "center";

    ctx.fillText(
        "整體幸福感受分數",
        0,
        0
    );

    ctx.restore();

    /* ====================================
       現在年齡虛線
    ==================================== */

    if (currentAge !== null) {

        const nowX = ageToX(currentAge);

        ctx.strokeStyle = "#87986a";
        ctx.setLineDash([6, 5]);
        ctx.lineWidth = 2;

        ctx.beginPath();
        ctx.moveTo(nowX, area.top);
        ctx.lineTo(nowX, area.bottom);
        ctx.stroke();

        ctx.setLineDash([]);

        ctx.fillStyle = "#65764c";
        ctx.font = "bold 12px sans-serif";
        ctx.textAlign = "center";

        ctx.fillText(
            "現在 " + currentAge + "歲",
            Math.max(
                area.left + 30,
                Math.min(area.right - 30, nowX)
            ),
            area.top - 10
        );
    }

    /* ====================================
       生命軌跡連線
    ==================================== */

    function line(x1, y1, x2, y2, dashed) {

        ctx.strokeStyle = "#a98467";
        ctx.lineWidth = 3;
        ctx.lineCap = "round";

        ctx.setLineDash(
            dashed ? [8, 6] : []
        );

        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.stroke();

        ctx.setLineDash([]);
    }

    for (let i = 0; i < points.length - 1; i++) {

        const a = points[i];
        const b = points[i + 1];

        const x1 = ageToX(a.xAge);
        const y1 = feelingToY(a.feeling);

        const x2 = ageToX(b.xAge);
        const y2 = feelingToY(b.feeling);

        if (
            currentAge !== null &&
            a.xAge < currentAge &&
            b.xAge > currentAge
        ) {

            const ratio =
                (currentAge - a.xAge) /
                (b.xAge - a.xAge);

            const midX = ageToX(currentAge);

            const midY =
                y1 + (y2 - y1) * ratio;

            line(x1, y1, midX, midY, false);
            line(midX, midY, x2, y2, true);

        } else {

            const dashed =
                currentAge !== null &&
                a.xAge >= currentAge &&
                b.xAge > currentAge;

            line(x1, y1, x2, y2, dashed);
        }
    }

    /* ====================================
       生命事件圓點與文字
    ==================================== */

    const labelBoxes = [];

    points.forEach(function(point) {

        const x = ageToX(point.xAge);
        const y = feelingToY(point.feeling);

        const selected =
            point.source === selectedRow;

        ctx.fillStyle = selected
            ? "#79895e"
            : "#a98467";

        ctx.beginPath();

        ctx.arc(
            x, y, 10, 0, Math.PI * 2
        );

        ctx.fill();

        ctx.strokeStyle = "#ffffff";
        ctx.lineWidth = 2;
        ctx.stroke();

        /* 事件編號 */

        ctx.fillStyle = "#ffffff";
        ctx.font = "bold 10px sans-serif";
        ctx.textAlign = "center";

        ctx.fillText(
            String(point.rowIndex + 1),
            x,
            y + 3
        );

        /* 事件文字 */

        const shortText =
            point.eventText.length > 12
                ? point.eventText.slice(0, 12) + "…"
                : point.eventText;

        const label =
            point.eventAge + "歲" +
            (shortText ? "：" + shortText : "");

        ctx.font =
            small ? "11px sans-serif" : "13px sans-serif";

        const maxWidth =
            small ? 120 : 165;

        const labelWidth = Math.min(
            ctx.measureText(label).width,
            maxWidth
        );

        const labelX = Math.max(
            labelWidth / 2 + 4,
            Math.min(
                size.w - labelWidth / 2 - 4,
                x
            )
        );

        let labelY =
            y < area.top + 24
                ? y + 25
                : y - 16;

        const candidates = [
            labelY,
            y + 26,
            y - 30
        ];

        let placed = false;

        for (let j = 0; j < candidates.length; j++) {

            labelY = candidates[j];

            if (
                labelY < area.top - 12 ||
                labelY > area.bottom + 5
            ) {
                continue;
            }

            const box = {
                left: labelX - labelWidth / 2,
                right: labelX + labelWidth / 2,
                top: labelY - 13,
                bottom: labelY + 4
            };

            const overlaps =
                labelBoxes.some(function(old) {

                    return !(
                        box.right < old.left ||
                        box.left > old.right ||
                        box.bottom < old.top ||
                        box.top > old.bottom
                    );

                });

            if (!overlaps) {

                labelBoxes.push(box);
                placed = true;

                break;
            }
        }

        if (placed) {

            ctx.fillStyle = "#6c584c";
            ctx.textAlign = "center";

            ctx.fillText(
                label,
                labelX,
                labelY,
                maxWidth
            );
        }

    });

}

/* ========================================
   點擊圖表及拖曳事件
======================================== */

function pointerPosition(event) {

    const rect = canvas.getBoundingClientRect();

    return {
        x: event.clientX - rect.left,
        y: event.clientY - rect.top
    };
}

function findPoint(position) {

    const points = getPoints();

    for (let i = points.length - 1; i >= 0; i--) {

        const point = points[i];

        const distance = Math.hypot(
            position.x - ageToX(point.xAge),
            position.y - feelingToY(point.feeling)
        );

        if (distance < 18) {
            return point.source;
        }
    }

    return null;
}

canvas.addEventListener("pointerdown", function(event) {

    if (activePointer !== null) return;

    if (
        event.pointerType === "mouse" &&
        event.button !== 0
    ) {
        return;
    }

    const position = pointerPosition(event);
    const area = chartArea();

    let row = findPoint(position);

    if (!row) {

        if (
            position.x < area.left ||
            position.x > area.right ||
            position.y < area.top ||
            position.y > area.bottom
        ) {
            return;
        }

        row = rows.find(function(item) {

            return item.age === "" &&
                   item.text === "" &&
                   item.score === "";

        });

        if (!row) {

            row = emptyRow();
            rows.push(row);

        }

        row.age = String(
            xToAge(position.x)
        );

        row.score = String(
            yToFeeling(position.y)
        );

        renderRows();
        scheduleSave();
    }

    activePointer = event.pointerId;
    draggingRow = row;

    selectRow(row);

    canvas.setPointerCapture(event.pointerId);

    drawChart();

});

canvas.addEventListener("pointermove", function(event) {

    if (
        draggingRow === null ||
        event.pointerId !== activePointer
    ) {
        return;
    }

    const position = pointerPosition(event);

    draggingRow.age =
        String(xToAge(position.x));

    draggingRow.score =
        String(yToFeeling(position.y));

    syncRowInputs(draggingRow);

    dirty = true;

    drawChart();

});

function finishDragging(event) {

    if (event.pointerId !== activePointer) {
        return;
    }

    draggingRow = null;
    activePointer = null;

    if (canvas.hasPointerCapture(event.pointerId)) {

        canvas.releasePointerCapture(event.pointerId);

    }

    scheduleSave();
}

canvas.addEventListener("pointerup", finishDragging);
canvas.addEventListener("pointercancel", finishDragging);

/* ========================================
   基本資料及未來目標
======================================== */

userNameInput.addEventListener("input", function() {

    drawChart();
    scheduleSave();

});

currentAgeInput.addEventListener("input", function() {

    drawChart();
    scheduleSave();

});

currentAgeInput.addEventListener("change", function() {

    currentAgeInput.value =
        normalizedValue(currentAgeInput.value, 120);

    drawChart();
    scheduleSave();

});

futureGoalInput.addEventListener("input", function() {

    scheduleSave();

});

/* ========================================
   建立可編輯資料

   保留 PDF 使用的原有資料欄位
======================================== */

function makeEditableData() {

    const points = getPoints().map(function(point) {

        return {
            xAge: point.xAge,
            eventAge: point.eventAge,
            feeling: point.feeling,
            eventText: point.eventText
        };

    });

    return {

        version: "3.0",

        type: "lifeTrajectoryEditableFile",

        userName: userNameInput.value.trim(),

        currentAge: normalizedValue(
            currentAgeInput.value, 120
        ),

        points: points,

        eventRows: rows.map(function(row) {

            return {
                age: normalizedValue(row.age, 120),
                text: row.text,
                score: normalizedValue(row.score, 100)
            };

        }),

        futureGoal: futureGoalInput.value.trim(),

        savedAt: new Date().toISOString()

    };
}

/* ========================================
   產生生命軌跡圖片
======================================== */

function getChartImage(type) {

    const previousSelection = selectedRow;

    try {

        selectedRow = null;

        drawChart();

        if (type === "image/png") {

            return canvas.toDataURL("image/png");

        }

        const output =
            document.createElement("canvas");

        const ratio = Math.min(
            1,
            1600 / canvas.width,
            900 / canvas.height
        );

        output.width = Math.max(
            1,
            Math.round(canvas.width * ratio)
        );

        output.height = Math.max(
            1,
            Math.round(canvas.height * ratio)
        );

        output.getContext("2d").drawImage(
            canvas,
            0,
            0,
            output.width,
            output.height
        );

        return output.toDataURL(
            "image/jpeg",
            0.85
        );

    } finally {

        selectedRow = previousSelection;

        drawChart();
    }
}

/* ========================================
   判斷是否完成兩個重要生命事件
======================================== */

function completedEventCount() {

    const age = getCurrentAge();

    return getPoints().filter(function(point) {

        const hasEvent =
            point.eventText !== "";

        const isPastOrPresent =
            age === null || point.xAge <= age;

        return hasEvent && isPastOrPresent;

    }).length;
}

/* ========================================
   全站共用暫存
======================================== */

function saveJourney(markComplete) {

    clearTimeout(saveTimer);

    try {

        if (!window.LifeStorage) {

            throw new Error("storage missing");

        }

        const data = makeEditableData();

        data.imageData =
            getChartImage("image/jpeg");

        if (!LifeStorage.save("p5", data)) {

            throw new Error("save failed");

        }

        const completed =
            completedEventCount() >= 2;

        if (!completed) {

            if (!LifeStorage.uncomplete("p5")) {

                throw new Error("progress failed");

            }

        } else if (markComplete) {

            if (!LifeStorage.complete("p5")) {

                throw new Error("progress failed");

            }
        }

        dirty = false;

        try {

            localStorage.removeItem(
                "lifeTrajectoryData"
            );

        } catch (error) {}

        status("✓ 已暫存於此瀏覽器");

        return true;

    } catch (error) {

        dirty = true;

        status(
            "暫存未成功，建議下載可編輯檔備份。"
        );

        return false;
    }
}

/* ========================================
   自動暫存
======================================== */

function scheduleSave() {

    dirty = true;

    clearTimeout(saveTimer);

    status("正在更新紀錄……");

    saveTimer = setTimeout(function() {

        saveJourney(false);

    }, 500);
}

saveBtn.addEventListener("click", function() {

    saveJourney(false);

});

/* ========================================
   前往下一站
======================================== */

function hasContent() {

    return (

        userNameInput.value.trim() !== "" ||

        currentAgeInput.value.trim() !== "" ||

        futureGoalInput.value.trim() !== "" ||

        rows.some(function(row) {

            return row.age !== "" ||
                   row.text !== "" ||
                   row.score !== "";

        })
    );
}

nextBtn.addEventListener("click", function(event) {

    event.preventDefault();

    if (hasContent() || dirty) {

        if (!saveJourney(true)) {

            const leave = confirm(

                "暫存未成功，建議先下載可編輯檔備份。" +
                "是否仍要前往下一站？"

            );

            if (!leave) return;

            dirty = false;
        }
    }

    window.location.href = nextBtn.href;

});

/* ========================================
   離開網頁時保留紀錄
======================================== */

window.addEventListener("pagehide", function() {

    if (dirty) {

        saveJourney(false);

    }

});

document.addEventListener("visibilitychange", function() {

    if (
        document.visibilityState === "hidden" &&
        dirty
    ) {

        saveJourney(false);

    }

});

window.addEventListener("beforeunload", function(event) {

    if (dirty && !saveJourney(false)) {

        event.preventDefault();

        event.returnValue = "";

    }

});

/* ========================================
   清除重畫
======================================== */

clearBtn.addEventListener("click", function() {

    if (!confirm(

        "確定清除本頁所有生命事件、未來目標及暫存紀錄？"

    )) {

        return;
    }

    clearTimeout(saveTimer);

    try {

        if (
            !window.LifeStorage ||
            !LifeStorage.clearPage("p5")
        ) {

            throw new Error("clear failed");
        }

        localStorage.removeItem(
            "lifeTrajectoryData"
        );

        dirty = false;
        selectedRow = null;
        draggingRow = null;
        activePointer = null;

        userNameInput.value = "";
        currentAgeInput.value = "";
        futureGoalInput.value = "";

        createInitialRows();
        renderRows();
        drawChart();

        status("已清除本頁紀錄");

    } catch (error) {

        status(
            "清除暫存失敗，請檢查瀏覽器設定。"
        );
    }

});

/* ========================================
   下載圖片及可編輯檔
======================================== */

function downloadLink(url, filename) {

    const link = document.createElement("a");

    link.href = url;
    link.download = filename;

    document.body.appendChild(link);

    link.click();

    link.remove();
}

function fileName() {

    const name =
        userNameInput.value.trim() || "我的";

    return name.replace(
        /[\\/:*?"<>|]/g,
        "_"
    );
}

function dateString() {

    return new Date().toISOString().slice(0, 10);
}

downloadBtn.addEventListener("click", function() {

    const image =
        getChartImage("image/png");

    downloadLink(

        image,

        fileName() +
        "生命軌跡圖_" +
        dateString() +
        ".png"

    );

});

exportJsonBtn.addEventListener("click", function() {

    const data = makeEditableData();

    const blob = new Blob(

        [JSON.stringify(data, null, 2)],

        { type: "application/json" }

    );

    const url = URL.createObjectURL(blob);

    downloadLink(

        url,

        fileName() +
        "生命軌跡圖_可編輯檔_" +
        dateString() +
        ".json"

    );

    setTimeout(function() {

        URL.revokeObjectURL(url);

    }, 1000);

});

/* ========================================
   舊版與新版資料相容
======================================== */

function normalizeData(data) {

    if (
        !data ||
        (
            !Array.isArray(data.eventRows) &&
            !Array.isArray(data.points)
        )
    ) {

        throw new Error("invalid data");

    }

    const source = Array.isArray(data.eventRows)
        ? data.eventRows
        : data.points;

    const normalizedRows = source.map(function(item) {

        if (!item || typeof item !== "object") {

            throw new Error("invalid event");

        }

        let age = item.age;

        if (age === undefined) {

            age =

                item.eventAge !== undefined &&
                item.eventAge !== null &&
                String(item.eventAge).trim() !== ""

                    ? item.eventAge

                    : item.xAge;
        }

        return {

            age: normalizedValue(age, 120),

            text: String(
                item.text ??
                item.eventText ??
                item.event ??
                ""
            ),

            score: normalizedValue(
                item.score ?? item.feeling,
                100
            )

        };
    });

    while (normalizedRows.length < 3) {

        normalizedRows.push(emptyRow());

    }

    return {

        rows: normalizedRows,

        userName: String(data.userName ?? ""),

        currentAge: normalizedValue(
            data.currentAge,
            120
        ),

        futureGoal: String(data.futureGoal ?? "")

    };
}

function applyData(data) {

    const normalized = normalizeData(data);

    rows = normalized.rows;

    userNameInput.value = normalized.userName;
    currentAgeInput.value = normalized.currentAge;
    futureGoalInput.value = normalized.futureGoal;

    selectedRow = null;
    draggingRow = null;
    activePointer = null;

    renderRows();
    drawChart();
}

/* ========================================
   匯入可編輯檔
======================================== */

importJsonBtn.addEventListener("click", function() {

    importJsonInput.click();

});

importJsonInput.addEventListener("change", async function() {

    const file = importJsonInput.files[0];

    if (!file) return;

    try {

        const data = JSON.parse(
            await file.text()
        );

        normalizeData(data);

        if (
            hasContent() &&
            !confirm("匯入將取代目前紀錄，確定繼續？")
        ) {

            return;

        }

        applyData(data);

        if (window.LifeStorage) {

            LifeStorage.uncomplete("p5");

        }

        dirty = true;

        if (saveJourney(false)) {

            status("✓ 已匯入並暫存，可繼續編輯");

        }

    } catch (error) {

        alert("匯入失敗，請確認檔案格式。");

    } finally {

        importJsonInput.value = "";

    }

});

/* ========================================
   載入先前暫存資料
======================================== */

function loadData() {

    createInitialRows();

    let loaded = false;

    try {

        let data = window.LifeStorage

            ? LifeStorage.load("p5")

            : null;

        if (!data) {

            const oldData =
                localStorage.getItem(
                    "lifeTrajectoryData"
                );

            if (oldData) {

                data = JSON.parse(oldData);

            }
        }

        if (data) {

            applyData(data);

            loaded = true;
        }

        renderRows();

        resizeCanvas();

        if (loaded) {

            status("✓ 已恢復先前的探索紀錄");

            saveJourney(false);
        }

    } catch (error) {

        renderRows();

        resizeCanvas();

        status(
            "無法讀取先前紀錄，可匯入可編輯檔。"
        );
    }
}

/* ========================================
   初始化
======================================== */

window.addEventListener("resize", resizeCanvas);

loadData();

if (document.fonts) {

    document.fonts.ready.then(function() {

        drawChart();

    });

}