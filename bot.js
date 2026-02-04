const TelegramBot = require('node-telegram-bot-api');
const TOKEN = "8302987168:AAEiR4wmbaRIboWAD6Z6PU3mYd-z3IHLz4c";
const bot = new TelegramBot(TOKEN, { polling: true });

const ADMIN_ID = 8190489608; // O'Z TELEGRAM ID INGIZ

let users = {};

const questions = [
  {
    q: "1️⃣ Svetoforning qizil chirog‘i nimani bildiradi?",
    options: ["Harakat", "To‘xtash", "Sekin yurish"],
    correct: 1
  },
  {
    q: "2️⃣ Piyodalar o‘tish joyi qanday belgilanadi?",
    options: ["Doira", "Zebra", "Uchburchak"],
    correct: 1
  },
  {
    q: "3️⃣ Tezlikni oshirish mumkin bo‘lmagan joy?",
    options: ["Magistral", "Maktab atrofi", "Shahar tashqarisi"],
    correct: 1
  },
  {
    q: "4️⃣ Qaysi tomondan quvib o‘tish mumkin?",
    options: ["O‘ng", "Chap", "Farqi yo‘q"],
    correct: 1
  },
  {
    q: "5️⃣ Burilishdan oldin nima qilish kerak?",
    options: ["Signal yoqish", "Tezlik oshirish", "To‘xtash"],
    correct: 0
  },
  {
    q: "6️⃣ Mast holda mashina haydash mumkinmi?",
    options: ["Ha", "Yo‘q", "Ba’zan"],
    correct: 1
  },
  {
    q: "7️⃣ Temiryo‘l kesishmasida birinchi kim o‘tadi?",
    options: ["Mashina", "Piyoda", "Poyezd"],
    correct: 2
  },
  {
    q: "8️⃣ Avtomobil hujjatisiz haydash mumkinmi?",
    options: ["Ha", "Yo‘q", "Faqat shaharda"],
    correct: 1
  },
  {
    q: "9️⃣ Qaysi belgi to‘xtash taqiqlanganini bildiradi?",
    options: ["STOP", "P", "🚫"],
    correct: 2
  },
  {
    q: "🔟 Qor yog‘ayotganda tezlik qanday bo‘lishi kerak?",
    options: ["Yuqori", "O‘rtacha", "Past"],
    correct: 2
  }
];

// START
bot.onText(/\/start/, (msg) => {
  const id = msg.chat.id;
  users[id] = { step: 0, score: 0, paid: false };
  bot.sendMessage(id, "🚗 Prava testiga xush kelibsiz!\n10 ta bepul savol.");
  sendQuestion(id);
});

function sendQuestion(id) {
  let user = users[id];

  if (user.step >= 10 && !user.paid) {
    return requestPayment(id);
  }

  if (user.step < questions.length) {
    let q = questions[user.step];
    bot.sendMessage(id, q.q, {
      reply_markup: {
        inline_keyboard: q.options.map((opt, i) => [{
          text: opt,
          callback_data: `ans_${i}`
        }])
      }
    });
  } else {
    bot.sendMessage(id, `🎉 Test tugadi!\nSizning balingiz: ${user.score}/${questions.length}`);
  }
}

// JAVOB BOSILGANDA
bot.on('callback_query', (query) => {
  const id = query.message.chat.id;
  const user = users[id];
  if (!user) return;

  if (query.data.startsWith("ans_")) {
    let answer = parseInt(query.data.split("_")[1]);
    let correct = questions[user.step].correct;

    if (answer === correct) {
      user.score++;
      bot.answerCallbackQuery(query.id, { text: "✅ To‘g‘ri!" });
    } else {
      bot.answerCallbackQuery(query.id, { text: "❌ Noto‘g‘ri" });
    }

    user.step++;
    sendQuestion(id);
  }

  if (query.data.startsWith("approve_")) {
    let uid = query.data.split("_")[1];
    users[uid].paid = true;
    bot.sendMessage(uid, "✅ To‘lov tasdiqlandi! Test davom etadi.");
    sendQuestion(uid);
  }
});

// TO‘LOV SO‘RASH
function requestPayment(id) {
  bot.sendMessage(id,
`🔒 Keyingi testlar pullik

💳 To‘lov: 30 000 so‘m
Karta: 5614 6865 0441 8651
Ism: SHEROZ MUHAMMADIYEV

To‘lovdan keyin chek rasmini yuboring 📸`);
}

// CHEK RASM
bot.on('photo', (msg) => {
  const id = msg.chat.id;

  bot.sendMessage(id, "⏳ Chek adminga yuborildi, tasdiq kutilmoqda.");

  bot.sendPhoto(ADMIN_ID, msg.photo[msg.photo.length - 1].file_id, {
    caption: `🧾 To‘lov cheki\nUser ID: ${id}`,
    reply_markup: {
      inline_keyboard: [
        [{ text: "✅ Tasdiqlash", callback_data: `approve_${id}` }]
      ]
    }
  });
});
