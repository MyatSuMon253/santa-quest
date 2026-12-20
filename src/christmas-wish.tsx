import { useLanguage } from "./language";
import type { GameId } from "./painter";

const MEMORIES = {
  circuit:
    "I’ll think of you every time the village lights come on. They’re my favorite sight on the way home.",
  market:
    "I’m glad you came to the night market with me. I’d have spent the whole budget on gingerbread!",
  bells:
    "I’m still humming the tune we played on the bells. Even the reindeer are tapping their hooves.",
  flight:
    "I saved you the best seat in the sleigh. Let’s fly under the northern lights again next Christmas.",
  frost:
    "The numbers in the snow will melt away, but I’ll remember our little game all winter.",
  sprint:
    "Thanks for steering me through those snowy trees. My boots are still full of snow!",
  magic:
    "I saved one of those golden stars you were catching. It’s shining over your window tonight.",
  build:
    "Your snowman made me smile. I waved to him on my way home to the North Pole.",
  run: "The reindeer are still talking about jumping those logs with you.",
  stack:
    "I’m glad we made time for cookies together. I saved the last one for you.",
  maze: "That little penguin made it home for Christmas because of you.",
  drop: "Flying over the rooftops with you was my favorite part of Christmas Eve.",
  match:
    "You found all six pairs! I could use your help with my drawer of Christmas socks.",
  catch:
    "Thanks for helping me catch those flying presents. Next year I’m tying them down!",
  lights:
    "Every time the lights twinkle on my tree, I’ll remember playing that little tune with you.",
  snow: "Those snowmen loved playing hide-and-seek with you. One is still behind my sleigh!",
} satisfies Record<GameId, string>;

const WISHES = [
  "This Christmas, I hope someone makes you feel as loved as you make your friends feel.",
  "I hope the new year brings you a lovely surprise just when you need it most.",
  "I wish you more evenings with your favorite people, laughing so hard you forget what started it.",
];

const MY_MEMORIES = {
  circuit:
    "ရွာလေးမှာ မီးတွေ လင်းလာတိုင်း မင်းကို သတိရနေမှာပါ။ အိမ်အပြန်လမ်းမှာ ဆန်တာ အကြိုက်ဆုံး ရှုခင်းလေးပဲကွယ်။",
  market:
    "ညဈေးကို အတူလိုက်လာပေးလို့ ဝမ်းသာတယ်။ မင်းသာ မပါရင် ဆန်တာတော့ ဂျင်းကွတ်ကီးတွေ ဝယ်ရင်း ပိုက်ဆံကုန်သွားမှာပဲ။",
  bells:
    "တို့နှစ်ယောက် အတူတီးခဲ့တဲ့ ခေါင်းလောင်းသံလေးကို အခုထိ ညည်းနေတုန်းပဲ။ သမင်လေးတွေတောင် ခြေထောက်နဲ့ စည်းချက်လိုက်နေကြတယ်။",
  flight:
    "စွတ်ဖားပေါ်က အကောင်းဆုံးနေရာကို မင်းအတွက် ချန်ထားတယ်။ နောက်ခရစ္စမတ်ကျရင်လည်း ရောင်စုံအလင်းတန်းတွေအောက်မှာ အတူပျံကြမယ်နော်။",
  frost: "နှင်းထဲက ဂဏန်းလေးတွေ အရည်ပျော်သွားလည်း တို့အတူ ကစားခဲ့တာကို တစ်ဆောင်းတွင်းလုံး သတိရနေမှာပါ။",
  sprint: "နှင်းဖုံးနေတဲ့ သစ်ပင်တွေကို ကူရှောင်ပေးလို့ ကျေးဇူးပါ။ ဆန်တာ့ဖိနပ်ထဲမှာတော့ နှင်းတွေ ပြည့်နေတုန်းပဲ။",
  magic:
    "မင်းဖမ်းခဲ့တဲ့ ရွှေကြယ်လေးတွေထဲက တစ်လုံးကို သိမ်းထားတယ်။ ဒီည မင်းရဲ့ပြတင်းပေါက်အပေါ်မှာ တောက်ပနေမှာပေါ့။",
  build:
    "မင်းလုပ်တဲ့ နှင်းလူရုပ်လေးကို မြင်တော့ ဆန်တာ ပြုံးမိတယ်။ မြောက်ဝင်ရိုးစွန်းကို အပြန်မှာ သူ့ကို လက်ပြနှုတ်ဆက်ခဲ့သေးတယ်။",
  run: "သမင်လေးတွေက မင်းနဲ့အတူ သစ်တုံးတွေ ခုန်ကျော်ခဲ့တဲ့အကြောင်း ပြောလို့ မပြီးသေးဘူး။",
  stack: "မင်းနဲ့အတူ ကွတ်ကီးတွေ ဆင့်ရတာ ပျော်လိုက်တာ။ နောက်ဆုံးတစ်ချပ်ကို မင်းအတွက် ချန်ထားတယ်နော်။",
  maze: "မင်းကြောင့် ပင်ဂွင်းလေး ခရစ္စမတ်အမီ အိမ်ပြန်ရောက်သွားပြီ။",
  drop: "ခရစ္စမတ်အကြိုညမှာ အပျော်ဆုံးအချိန်က မင်းနဲ့အတူ အိမ်ခေါင်မိုးတွေပေါ်က ပျံသန်းခဲ့တဲ့အချိန်ပဲ။",
  match: "အတွဲ 6 တွဲလုံး ရှာတွေ့သွားတာ တော်လိုက်တာ။ ဆန်တာ့ ခရစ္စမတ်ခြေအိတ်တွေကိုလည်း အတွဲရှာပေးပါဦး။",
  catch: "လွင့်ကျသွားတဲ့ လက်ဆောင်တွေ ကူဖမ်းပေးလို့ ကျေးဇူးပါ။ နောက်နှစ်တော့ သေချာချည်ထားမှပဲ။",
  lights:
    "ခရစ္စမတ်သစ်ပင်ပေါ်က မီးလေးတွေ မှိတ်တုတ်မှိတ်တုတ် လင်းတိုင်း မင်းနဲ့အတူ တီးခဲ့တဲ့ သံစဉ်လေးကို သတိရနေမှာပါ။",
  snow: "နှင်းလူရုပ်လေးတွေက မင်းနဲ့ တူတူပုန်းတမ်း ကစားရတာ သိပ်ပျော်ကြတယ်။ တစ်ရုပ်က ဆန်တာ့ စွတ်ဖားနောက်မှာ ပုန်းနေတုန်းပဲ။",
} satisfies Record<GameId, string>;

const MY_WISHES = [
  "မင်းက သူငယ်ချင်းတွေကို ချစ်ခင်ဂရုစိုက်ပေးသလို ဒီခရစ္စမတ်မှာ မင်းကိုလည်း ချစ်ခင်ဂရုစိုက်ပေးမယ့်သူတွေ အနားမှာ ရှိနေပါစေ။",
  "နှစ်သစ်မှာ မင်းအလိုအပ်ဆုံးအချိန်တိုင်း မမျှော်လင့်ထားတဲ့ ပျော်ရွှင်စရာလေးတွေ ကြုံရပါစေ။",
  "ဘာကြောင့် ရယ်မိမှန်းတောင် မမှတ်မိတော့တဲ့အထိ ချစ်ရသူတွေနဲ့ အတူ ရယ်မောရတဲ့ ညနေခင်းလေးတွေ ပိုများလာပါစေ။",
];

interface ChristmasWishProps {
  name: string;
  game: GameId;
  gift: number;
}

export function ChristmasWish({ name, game, gift }: ChristmasWishProps) {
  const { my, t } = useLanguage();
  return (
    <article className="rounded-2xl border-4 border-double border-[#d5a14b] bg-[#fff5da] px-4 py-4 text-[#292443]">
      <h1 className="text-[clamp(32px,9vw,42px)] leading-none my:text-xl my:font-bold my:leading-loose text-[#a42839]">
        {t("Merry Christmas,")}{" "}
        <bdi
          dir="auto"
          className="block font-sans text-2xl font-bold leading-relaxed [overflow-wrap:anywhere]"
        >
          {name}!
        </bdi>
      </h1>
      <div className="mt-2 space-y-2 font-sans text-[15px] leading-relaxed my:leading-loose">
        <p>{my ? MY_MEMORIES[game] : MEMORIES[game]}</p>
        <p>{my ? MY_WISHES[gift] : WISHES[gift]}</p>
      </div>
      <p className="mt-2 text-2xl my:text-base my:font-semibold text-[#12624d]">
        {t("With love, Santa")}
      </p>
    </article>
  );
}
