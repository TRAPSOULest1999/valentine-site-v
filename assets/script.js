/**
 * Flow:
 * 1) Intro: "before you leave..." -> STAY / LEAVE
 * 2) 3 STAY messages -> STAY / LEAVE
 * 3) Ask the question -> YES / NO
 * 4) LEAVE at any time -> COME BACK / LEAVE
 * 5) COME BACK returns to where she left off
 * 6) NO cycles playful lines, then offers restart
 */

const princessName = "Princess Viola";

const storySteps = [
  {
    title: `Dear ${princessName}…`,
    text: "Before you leave… there’s something I want to tell you.",
    image: "./assets/images/1.gif",
  },
  {
    title: `Dear ${princessName}…`,
    text: "You make ordinary moments feel… better than they should.",
    image: "./assets/images/2.gif",
  },
  {
    title: `Dear ${princessName}…`,
    text: "I catch myself smiling at the thought of you. That’s unfair. 😭",
    image: "./assets/images/3.gif",
  },
  {
    title: `Dear ${princessName}…`,
    text: "Okay. One last thing. Promise you won’t laugh (too much).",
    image: "./assets/images/4.gif",
  },
];

const questionState = {
  title: `Dear ${princessName},`,
  text: "will you be my Valentine?",
  image: "./assets/images/1.gif",
};

const yesState = {
  title: "YES???",
  text: "Good. That’s the only timeline I wanted anyway. 💘",
  image: "./assets/images/yes.gif",
};

const comebackState = {
  title: "Wait—",
  text: "Before you go… can I steal 10 more seconds?",
  image: "./assets/images/3.gif",
};

const noResponses = [
  { title: "Hmm…", text: "That sounded like a ‘not yet’. Try again. 😌", image: "./assets/images/2.gif" },
  { title: "Okay…", text: "I respect it. But I’m not convinced. 😭", image: "./assets/images/4.gif" },
  { title: "Last chance—", text: "If you say no again, I’ll… dramatically restart. 🎭", image: "./assets/images/1.gif" },
];

let mode = "story";          // "story" | "question" | "comeback" | "final" | "noLoop"
let storyIndex = 0;          // 0..3
let savedMode = null;        // where we were before comeback
let savedStoryIndex = 0;
let noIndex = 0;

const titleEl = document.querySelector(".title");
const textEl = document.querySelector(".text");
const catEl = document.querySelector(".cat");

const primaryBtn = document.getElementById("primaryBtn");
const secondaryBtn = document.getElementById("secondaryBtn");
const resetBtn = document.getElementById("resetBtn");

function setButtons(primaryLabel, secondaryLabel, secondaryOutline = true) {
  primaryBtn.textContent = primaryLabel;
  secondaryBtn.textContent = secondaryLabel;

  if (secondaryOutline) secondaryBtn.classList.add("button--outline");
  else secondaryBtn.classList.remove("button--outline");
}

function render({ title, text, image }) {
  titleEl.textContent = title;
  textEl.textContent = text;
  catEl.src = image;
}

function showReset(show) {
  resetBtn.style.display = show ? "inline-block" : "none";
}

function goToStory(index) {
  mode = "story";
  storyIndex = Math.max(0, Math.min(index, storySteps.length - 1));
  render(storySteps[storyIndex]);
  setButtons("STAY", "LEAVE", true);
  showReset(false);
}

function goToQuestion() {
  mode = "question";
  render(questionState);
  setButtons("YES", "NO", true);
  showReset(false);
}

function goToComeback() {
  savedMode = mode;
  savedStoryIndex = storyIndex;

  mode = "comeback";
  render(comebackState);
  setButtons("COME BACK", "LEAVE", true);
  showReset(false);
}

function returnFromComeback() {
  if (savedMode === "question") {
    goToQuestion();
    return;
  }
  goToStory(savedStoryIndex);
}

function showFinalYes() {
  mode = "final";
  render(yesState);
  primaryBtn.style.display = "none";
  secondaryBtn.style.display = "none";
  showReset(true);
}

function handleNo() {
  // cycle through noResponses, then offer restart
  mode = "noLoop";
  const resp = noResponses[noIndex];

  render({
    title: resp.title,
    text: resp.text,
    image: resp.image,
  });

  noIndex++;

  if (noIndex >= noResponses.length) {
    // After last NO, we keep YES/NO but also show restart
    showReset(true);
    noIndex = 0;
  }
}

function resetAll() {
  mode = "story";
  storyIndex = 0;
  savedMode = null;
  savedStoryIndex = 0;
  noIndex = 0;

  primaryBtn.style.display = "inline-block";
  secondaryBtn.style.display = "inline-block";

  goToStory(0);
}

// Initial render
goToStory(0);

// Button handlers
primaryBtn.addEventListener("click", () => {
  if (mode === "story") {
    // progress through 3 story messages, then question
    if (storyIndex < storySteps.length - 1) {
      goToStory(storyIndex + 1);
    } else {
      goToQuestion();
    }
    return;
  }

  if (mode === "comeback") {
    // Come back
    returnFromComeback();
    return;
  }

  if (mode === "question" || mode === "noLoop") {
    // YES
    showFinalYes();
    return;
  }
});

secondaryBtn.addEventListener("click", () => {
  if (mode === "comeback") {
    // She insists on leaving
    titleEl.textContent = "Okay.";
    textEl.textContent = "No pressure. You can restart anytime.";
    showReset(true);
    return;
  }

  if (mode === "question" || mode === "noLoop") {
    // NO
    handleNo();
    // keep YES/NO buttons visible
    setButtons("YES", "NO", true);
    return;
  }

  // LEAVE from story
  goToComeback();
});

resetBtn.addEventListener("click", resetAll);
