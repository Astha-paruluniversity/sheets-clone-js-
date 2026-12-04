/*
Features Phase 1.
1. User will be able to edit values in the cell.
2. Toolbar section: It will have standard tools using which user can style the cell's values.
3. Address Bar: User will be able to see the address of the currently selected cell.
4. Formula calculation: User will be able to enter arithmatic formula and the result will be calculated automatically.
5. Dependency tracking.

Features Phase 2.
1. There would an AI chatbot. It would give answers related to the Sheet only.
2. The chatbot would be a pop up and user can drag it anywhere in the UI.
3. Multielection of the cells and selected cells would be highlighted.


Data Str. and Model:
1. 2-Dimensional array.
2. There woulld be an Object for each cell.
{
    value: '',
    formula: '', 
    children:'',
    parents:''
}
*/

let rows = 1000;
let cols = 26;
let sheetDB = [];

function initDB() {
  for (let i = 0; i < rows; i++) {
    let row = [];
    for (let j = 0; j < cols; j++) {
      row.push({
        value: "",
        formula: "",
        children: [],
        parents: [],
      });
    }
    sheetDB.push(row);
  }
}

initDB();

let topRow = document.querySelector(".top-row");
let leftCol = document.querySelector(".left-col");
let cellsContainer = document.querySelector(".cells");

function generateHeaders() {
  for (let i = 0; i < cols; i++) {
    let cell = document.createElement("div");
    cell.textContent = String.fromCharCode(65 + i);
    topRow.appendChild(cell);
    cell.classList.add("cell");
  }
  for (let i = 0; i < rows; i++) {
    let cell = document.createElement("div");
    cell.textContent = i + 1;
    leftCol.appendChild(cell);
    cell.classList.add("cell");
  }
}

generateHeaders();
let selectedCell = null;
function generateCells() {
  for (let i = 0; i < rows; i++) {
    let rowDiv = document.createElement("div");
    rowDiv.classList.add("row");
    for (let j = 0; j < cols; j++) {
      let cell = document.createElement("div");
      cell.contentEditable = true;
      cell.classList.add("cell");
      cell.setAttribute("rid", i);
      cell.setAttribute("cid", j);
      cell.addEventListener("click", function (e) {
        selectedCell = e.target;
        let addressBar = document.querySelector("#address");
        let address = String.fromCharCode(65 + j) + (i + 1);
        addressBar.value = address;
      });
      rowDiv.appendChild(cell);
    }
    cellsContainer.appendChild(rowDiv);
  }
}

generateCells();

let boldBtn = document.querySelector("#bold");
let italicBtn = document.querySelector("#italic");
let underlineBtn = document.querySelector("#underline");
let clearBtn = document.querySelector("#clear");
let formulaInput = document.querySelector("#formula");
boldBtn.addEventListener("click", function () {
  if (!selectedCell) return;
  selectedCell.style.fontWeight =
    selectedCell.style.fontWeight === "bold" ? "normal" : "bold";
});

italicBtn.addEventListener("click", function () {
  if (!selectedCell) return;
  selectedCell.style.fontStyle =
    selectedCell.style.fontStyle === "italic" ? "normal" : "italic";
});

underlineBtn.addEventListener("click", function () {
  if (!selectedCell) return;
  selectedCell.style.textDecoration =
    selectedCell.style.textDecoration === "underline" ? "none" : "underline";
});

clearBtn.addEventListener("click", function () {
  formulaInput.value = "";
});

cellsContainer.addEventListener(
  "blur",
  function (e) {
    let cell = e.target;
    let rid = cell.getAttribute("rid");
    let cid = cell.getAttribute("cid");
    let value = cell.textContent;
    sheetDB[rid][cid].value = value;
  },
  true,
);

// A1 + B1
// ["A1, "+", B1];
// ["5", "+", "6"]
// "5 + 6"
function evaluateFormula(formula) {
  if (!formula) return;
  let tokens = formula.split(" ");
  for (let i = 0; i < tokens.length; i++) {
    if (/^[A-Z][0-9]+$/.test(tokens[i])) {
      let { rid, cid } = getRIDCID(tokens[i]);
      let value = sheetDB[rid][cid].value;
      tokens[i] = value;
    }
  }
  let expression = tokens.join(" ");
  console.log(expression);
  try {
    return eval(expression);
  } catch (e) {
    return "Error";
  }
}

formulaInput.addEventListener("keydown", function (e) {
  if (e.key === "Enter") {
    let formula = formulaInput.value;
    let address = document.querySelector("#address").value;
    if (!address) return;
    let value = evaluateFormula(formula);
    let { rid, cid } = getRIDCID(address);
    updateUI(rid, cid, value);
  }
});

function updateUI(rid, cid, value) {
  console.log(selectedCell);
  let cell = document.querySelector(`.cell[rid="${rid}"][cid="${cid}"]`);
  if (cell) cell.textContent = value;
  sheetDB[rid][cid] = value;
}
// A38438438
function getRIDCID(address) {
  let rid = Number(address.slice(1)) - 1;
  let cid = address.charCodeAt(0) - 65;
  return { rid, cid };
}

let aiBtn = document.getElementById("ai");
let aiModal = document.getElementById("aiModal");
let closeBtn = document.querySelector(".close");
let modalContent = document.querySelector(".modal-content");
let modalOffsetX = 0;
let modalOffsetY = 0;
let isDragging = false;
let isSelectingcells = false;
let startCell = null;
let startX = 0;
let startY = 0;
let aiMode = false;
let selectedCells = new Set();
let aiOutput = document.getElementById("aiOutput");
let submitBtn = document.getElementById("submitPrompt");
let promptArea = document.getElementById("aiPrompt");
let APIKEY = "";

modalContent.addEventListener("mousedown", function (e) {
  if (e.target.closest("textarea, button, .close, input")) return;
  isDragging = true;
  let rect = modalContent.getBoundingClientRect(e);
  modalOffsetX = e.clientX - rect.left;
  modalOffsetY = e.clientY - rect.top;
  e.preventDefault();
  console.log("mousedown");
});

document.addEventListener("mousemove", function (e) {
  if (!isDragging) return;
  modalContent.style.left = `${e.clientX - modalOffsetX}px`;
  modalContent.style.top = `${e.clientY - modalOffsetY}px`;
  console.log("moving");
});

document.addEventListener("mouseup", function () {
  isDragging = false;
});

aiBtn.addEventListener("click", function (e) {
  aiMode = !aiMode;
  if (aiMode) {
    aiModal.classList.add("open");
  } else {
    aiModal.classList.remove("open");
  }
});

closeBtn.addEventListener("click", function () {
  aiModal.classList.remove("open");
  aiMode = false;
});

cellsContainer.addEventListener("mousedown", function (e) {
  isSelectingcells = true;
  startCell = e.target;
  startX = e.clientX;
  startY = e.clientY;
});

document.addEventListener("mousemove", function (e) {
  if (!isSelectingcells) return;
  const moved =
    Math.abs(e.clientX - startX) > 5 || Math.abs(e.clientY - startY);
  if (!moved) return;
  highlightCell(e.target);
});

document.addEventListener("mouseup", function () {
  isSelectingcells = false;
  startCell = null;
});

function highlightCell(cell) {
  if (!cell.getAttribute("rid")) return;
  selectedCells.add(cell);
  cell.classList.add("selected-ai");
}

submitBtn.addEventListener("click", async function (e) {
  if (selectedCells.size === 0) {
    alert("please select at least 1 cell to get answers");
    return;
  }
  if (!promptArea.value.trim()) {
    alert("Please write an instruction.");
    return;
  }
  let cells = Array.from(selectedCells).map((cell) => {
    let rid = Number(cell.getAttribute("rid"));
    let cid = Number(cell.getAttribute("cid"));
    let address = String.fromCharCode(65 + cid) + (rid + 1);
    return { address, rid, cid, value: cell.textContent };
  });
  // console.log(cells);
  let question = promptArea.value.trim();
  try {
    let result = await processAI(cells, question);
    // console.log(result);
    aiOutput.textContent = result;
  } catch (error) {
    console.log(error);
  }
});

async function processAI(cells, question) {
  let prompt = `Process the spreadsheet based on the question:\n\nQuestion:${question}\n\nCells:\n${cells
    .map((cell) => `${cell.address}: ${cell.value}`)
    .join("\n")}\n\nRespond only with the final result.`;
  try {
    const response = await fetch(
      "https://openrouter.ai/api/v1/chat/completions",
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${APIKEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          model: "openai/gpt-4o-mini",
          messages: [{ role: "user", content: prompt }],
          tempreature: 0.2,
        }),
      },
    );
    const data = await response.json();
    return data.choices[0].message.content;
  } catch (error) {
    console.log(error);
  }
}
