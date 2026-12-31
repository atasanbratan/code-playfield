import { roomStrings } from "./online/strings.js";
import { spectatorStrings } from "./spectator-locale.js";
import { archiveStrings } from "./archive-locale.js";
import { hudStrings } from "./hud-locale.js";
const strings = {
  en:{
    youOpen:"You move first",botOpens:"AI moves first",
    games:"Games",bot:"NEURAL OPPONENT",you:"YOU",rules:"Rules",english:"English",
    russian:"Russian",difficulty:"Difficulty",depth:"DEPTH",nodes:"NODES",time:"TIME",restart:"Restart match",
    thinking:"The neural network is thinking…",practiceThinking:"Choosing a legal move...",
    practiceBot:"PRACTICE BOT",practiceBadge:"PRACTICE",practiceDetail:"Random legal moves",
    turn:"Your move",capture:"Capture required",
    continue:"Continue jumping with this piece",won:"You won!",lost:"The AI wins",draw:"Draw — 40-move rule",
    error:"Engine unavailable. Restart the match.",load:"Preparing neural network…",sound:"Sound effects",music:"Music",
    enRules:"Black opens. Men move and capture forward. Kings move one diagonal square. Captures mandatory.",
    ruRules:"White opens. Men capture both ways; kings fly. Promotion during a capture continues the jump.",
    levels:["Beginner","Easy+","Medium","Medium+","Hard","Hard+","Expert","Expert+","Master","Maximum"],
    skillHints:["Random legal moves, no deep search.",
      "Relaxed match","Notice tactics","Develop your game","Challenge yourself",
      "Sharper play","Strong tactics","Deep calculation","Advanced strategy","Strongest search"],
    menuBack:"Menu",eyebrow:"THE STRATEGY CLUB",tagline:"A board, a rival, and your next move.",
    setup:"SET UP YOUR MATCH",gameMode:"Game mode",versusAI:"Vs AI",aiDetail:"Trained neural opponent",
    local:"2 players",localDetail:"Share this device",englishDetail:"Short kings · black first",
    russianDetail:"Flying kings · white first",play:"Play",newMatch:"New match",resume:"Resume match",
    playAgain:"Play again",changeSetup:"Change setup",mainMenu:"Main menu",
    savedMatch:"Resume, or replace with a new match",black:"BLACK",white:"WHITE",blackTurn:"Black to move",
    whiteTurn:"White to move",blackCapture:"Black must capture",whiteCapture:"White must capture",
    blackWon:"Black wins",whiteWon:"White wins",localBadge:"LOCAL"
  },
  ru:{
    youOpen:"Вы ходите первыми",botOpens:"ИИ ходит первым",
    games:"Игры",bot:"НЕЙРОСЕТЬ",you:"ВЫ",rules:"Правила",english:"Английские",
    russian:"Русские",difficulty:"Сложность",depth:"ГЛУБИНА",nodes:"УЗЛЫ",time:"ВРЕМЯ",restart:"Начать заново",
    thinking:"Нейросеть думает…",practiceThinking:"Выбор допустимого хода...",
    practiceBot:"УЧЕБНЫЙ БОТ",practiceBadge:"ТРЕНИРОВКА",practiceDetail:"Случайные допустимые ходы",
    turn:"Ваш ход",capture:"Взятие обязательно",
    continue:"Продолжите взятие этой шашкой",won:"Вы победили!",lost:"ИИ победил",draw:"Ничья — правило 40 ходов",
    error:"Ошибка движка. Начните заново.",load:"Загрузка нейросети…",sound:"Звуковые эффекты",music:"Музыка",
    enRules:"Чёрные начинают. Простые шашки ходят и бьют вперёд. Дамки ходят на одну клетку. Бить обязательно.",
    ruRules:"Белые начинают. Шашки бьют в обе стороны; дамки дальнобойные. При превращении взятие продолжается.",
    levels:["Новичок","Лёгкий+","Средний","Средний+","Сложный","Сложный+","Эксперт","Эксперт+","Мастер","Максимум"],
    skillHints:["Случайные допустимые ходы, без глубокого поиска.",
      "Спокойная игра","Учитесь видеть тактику","Развивайте игру","Бросьте себе вызов",
      "Более точная игра","Сильная тактика","Глубокий расчёт","Продвинутая стратегия","Самый сильный поиск"],
    menuBack:"Меню",eyebrow:"КЛУБ СТРАТЕГИИ",tagline:"Доска, соперник и ваш следующий ход.",
    setup:"НАСТРОЙКА ПАРТИИ",gameMode:"Режим игры",versusAI:"Против ИИ",aiDetail:"Обученная нейросеть",
    local:"2 игрока",localDetail:"На одном устройстве",englishDetail:"Короткая дамка · чёрные",
    russianDetail:"Дальняя дамка · белые",play:"Играть",newMatch:"Новая партия",resume:"Продолжить",
    playAgain:"Играть снова",changeSetup:"Настройки игры",mainMenu:"Главное меню",
    savedMatch:"Продолжите или начните новую партию",black:"ЧЁРНЫЕ",white:"БЕЛЫЕ",blackTurn:"Ход чёрных",
    whiteTurn:"Ход белых",blackCapture:"Чёрные должны взять",whiteCapture:"Белые должны взять",
    blackWon:"Чёрные победили",whiteWon:"Белые победили",localBadge:"ВДВОЁМ"
  }
};
export const t=key=>roomStrings[document.documentElement.lang][key]??
  hudStrings[document.documentElement.lang][key]??archiveStrings[document.documentElement.lang][key]??
  strings[document.documentElement.lang][key]??spectatorStrings[document.documentElement.lang][key];
export const $=id=>document.getElementById(id);
export function localize(lang){
  document.documentElement.lang=lang;
  for(const node of document.querySelectorAll("[data-t]"))node.textContent=t(node.dataset.t);
  for(const id of ["skill","black-skill","white-skill"]){
    const previous=$(id).value||"5";
    $(id).replaceChildren(...t("levels").map((name,i)=>new Option((i+1)+" · "+name,i+1)));
    $(id).value=previous;
  }
  $("sound").setAttribute("aria-label",t("sound"));
}
