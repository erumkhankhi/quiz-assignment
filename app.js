const questions = Array.from({length: 30}).map((_, i) => ({
  question: `Question ${i + 1}?`,
  options: ['A', 'B', 'C', 'D'],
  answer: 'A'
}));

let currentUser = null;
let currentQuestionIndex = 0;
let score = 0;
let timer;
let timeLeft = 30 * 60;

function showLogin() {
  document.getElementById("register").classList.add("hidden");
  document.getElementById("login").classList.remove("hidden");
}

function registerUser() {
  const name = document.getElementById("regName").value;
  const email = document.getElementById("regEmail").value;
  const password = document.getElementById("regPassword").value;
  if (!name || !email || !password) return alert("All fields required.");
  let users = JSON.parse(localStorage.getItem("users") || "[]");
  if (users.some(u => u.email === email)) return alert("User already exists.");
  users.push({ name, email, password });
  localStorage.setItem("users", JSON.stringify(users));
  alert("Registered! You can log in now.");
  showLogin();
}

function loginUser() {
  const email = document.getElementById("loginEmail").value;
  const password = document.getElementById("loginPassword").value;
  let users = JSON.parse(localStorage.getItem("users") || "[]");
  let user = users.find(u => u.email === email && u.password === password);
  if (!user) return alert("Invalid credentials.");
  currentUser = user;
  startQuiz();
}

function startQuiz() {
  document.getElementById("login").classList.add("hidden");
  document.getElementById("quizSection").classList.remove("hidden");
  currentQuestionIndex = 0;
  score = 0;
  timeLeft = 30 * 60;
  renderQuestion();
  startTimer();
}

function renderQuestion() {
  const q = questions[currentQuestionIndex];
  let html = `<div class="question"><h3>${q.question}</h3>`;
  q.options.forEach(opt => {
    html += `<label><input type="radio" name="option" value="${opt}"> ${opt}</label><br>`;
  });
  html += `</div>`;
  document.getElementById("questionContainer").innerHTML = html;
}

function nextQuestion() {
  const selected = document.querySelector('input[name="option"]:checked');
  if (!selected) return alert("Please select an option.");
  if (selected.value === questions[currentQuestionIndex].answer) {
    score++;
  }
  currentQuestionIndex++;
  if (currentQuestionIndex >= questions.length) {
    finishQuiz();
  } else {
    renderQuestion();
  }
}

function startTimer() {
  timer = setInterval(() => {
    timeLeft--;
    const min = String(Math.floor(timeLeft / 60)).padStart(2, '0');
    const sec = String(timeLeft % 60).padStart(2, '0');
    document.getElementById("timer").innerText = `Time left: ${min}:${sec}`;
    if (timeLeft <= 0) {
      clearInterval(timer);
      finishQuiz();
    }
  }, 1000);
}

function finishQuiz() {
  clearInterval(timer);
  document.getElementById("quizSection").classList.add("hidden");
  document.getElementById("resultSection").classList.remove("hidden");

  const percentage = ((score / questions.length) * 100).toFixed(2);
  document.getElementById("resultText").innerText =
    `Score: ${score}/${questions.length} (${percentage}%)`;

  const attempts = JSON.parse(localStorage.getItem("attempts") || "[]");
  attempts.push({
    email: currentUser.email,
    score,
    total: questions.length,
    date: new Date().toLocaleString()
  });
  localStorage.setItem("attempts", JSON.stringify(attempts));
}

function viewPastResults() {
  document.getElementById("resultSection").classList.add("hidden");
  document.getElementById("pastAttemptsSection").classList.remove("hidden");

  const attempts = JSON.parse(localStorage.getItem("attempts") || "[]")
    .filter(a => a.email === currentUser.email);

  const list = document.getElementById("pastAttemptsList");
  list.innerHTML = "";
  if (attempts.length === 0) {
    list.innerHTML = "<li>No past attempts.</li>";
  } else {
    attempts.forEach(a => {
      const li = document.createElement("li");
      li.innerText = `${a.date}: ${a.score}/${a.total} (${(a.score / a.total * 100).toFixed(1)}%)`;
      list.appendChild(li);
    });
  }
}

function resetApp() {
  location.reload();
}
