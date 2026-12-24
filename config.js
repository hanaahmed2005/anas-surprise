// الملف ده لتعديل المحتوى فقط: الصورة، الذكريات، الأسئلة، والرسالة.
const CONFIG = {
  // 12:00 AM بتوقيت القاهرة يوم 1 يناير 2027
  openAt: "2027-01-01T00:00:00+02:00",

  // للمعاينة افتحي: index.html?preview=my-secret-123
  previewKey: "my-secret-123",

  // اختياري: ضعي ملف الموسيقى داخل المشروع واكتبي اسمه هنا
  music: "",

  // صورة واحدة فقط، ولن تظهر إلا في آخر مرحلة.
  // ضعي صورتكم داخل images وسمّيها us.jpg
  photo: "images/us.jpg",

  // غيّري الأسئلة والإجابات لاحقًا لتكون عن ذكرياتكم الحقيقية.
  guesses: [
    {
      clue: "إيه أكتر حاجة ممكن تخلّي يوم عادي يبقى مميز؟",
      options: ["وجود الشخص الصح", "إن اليوم يخلص بسرعة", "صورة حلوة وخلاص"],
      correct: 0
    },
    {
      clue: "لما نفتكر اللحظات الحلوة، إيه الأهم؟",
      options: ["المكان", "الشخص اللي شاركنا اللحظة", "الوقت"],
      correct: 1
    }
  ],

  code: {
    question: "سنة جديدة من 4 أرقام... اكتب الكود.",
    answer: "2027"
  },

  // الجملة السرية هتظهر كلمة كلمة بالترتيب الصحيح.
  secret: ["أحلى", "الذكريات", "لسه", "جاية"],

  // الرسالة الشخصية: سيبيها مؤقتًا وعدّليها لما تجهزي كلامك.
  letter: `Aaaaaanaaaas, Happy New Yeeeear! ❤️

I hope this year is an amazing one for you, full of beautiful memories, even better adventures, and everything you've been wishing for. I hope you get to travel to so many countries, and we get to watch and hear all about every trip you go on. And please, stay as annoying as you are 🙃 because we're definitely gonna keep annoying you too!

I'm really happy to have a friend like you, and so happy that this is our second year being friends, with all the beautiful memories we've made together. I hope we stay friends for many more years (هيديني واحده انطر ابلكاش قبل ما السنه تخلص).

But seriously, I'm genuinely happy and proud to have a friend like you. You're smart, respectful, always well-dressed, and have such a great taste. يخي شوف كيف هنقعد نعاكس فيه ها الولد الحلو 🤪

I hope you're always happy, and that this year, and all the years to come, bring you nothing but happiness and good things.

يلا كفايه عليك المسدج دي ! Thank youuu, my best friend! ♥️`
};
