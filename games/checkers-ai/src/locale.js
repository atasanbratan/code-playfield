const strings = {
  en: {
    games:"← Games",bot:"NEURAL OPPONENT",you:"YOU",rules:"Rules",english:"English",
    russian:"Russian",difficulty:"Difficulty",depth:"DEPTH",nodes:"NODES",time:"TIME",restart:"New game",
    thinking:"The neural network is thinking…",turn:"Your move",capture:"Capture required",
    continue:"Continue jumping with this piece",won:"You won!",lost:"The AI wins",draw:"Draw — 40-move rule",
    error:"Engine unavailable. Try New game.",load:"Preparing neural network…",sound:"Sound",
    enRules:"Black opens. Men move and capture forward. Kings move one diagonal square. Captures mandatory.",
    ruRules:"White opens. Men capture both ways; kings fly. Promotion during a capture continues the jump.",
    levels:["Easy","Easy+","Medium","Medium+","Hard","Hard+","Expert","Expert+","Master","Maximum"]
  },
  ru: {
    games:"← Игры",bot:"НЕЙРОСЕТЬ",you:"ВЫ",rules:"Правила",english:"Английские",
    russian:"Русские",difficulty:"Сложность",depth:"ГЛУБИНА",nodes:"УЗЛЫ",time:"ВРЕМЯ",restart:"Новая игра",
    thinking:"Нейросеть думает…",turn:"Ваш ход",capture:"Взятие обязательно",
    continue:"Продолжите взятие этой шашкой",won:"Вы победили!",lost:"ИИ победил",draw:"Ничья — правило 40 ходов",
    error:"Ошибка движка. Начните новую игру.",load:"Загрузка нейросети…",sound:"Звук",
    enRules:"Чёрные начинают. Простые шашки ходят и бьют вперёд. Дамки ходят на одну клетку. Бить обязательно.",
    ruRules:"Белые начинают. Шашки бьют в обе стороны; дамки дальнобойные. При превращении взятие продолжается.",
    levels:["Лёгкий","Лёгкий+","Средний","Средний+","Сложный","Сложный+","Эксперт","Эксперт+","Мастер","Максимум"]
  }
};
export const t = key => strings[document.documentElement.lang][key];
export const $ = id => document.getElementById(id);
export function localize(lang) {
  document.documentElement.lang = lang;
  for (const node of document.querySelectorAll("[data-t]")) node.textContent = t(node.dataset.t);
  const previous = $("skill").value || "5";
  $("skill").replaceChildren(...t("levels").map((name,i) => new Option((i+1)+" · "+name,i+1)));
  $("skill").value = previous;
  $("sound").setAttribute("aria-label",t("sound"));
}
