import calfPhoto from "@/assets/image/home-calf.webp";
import socksPhoto from "@/assets/image/home-socks.webp";
import ledgerPhoto from "@/assets/image/home-ledger.webp";
import { blocksToDoc } from "@/lib/richText";
import type { BlogBlock, BlogPost } from "@/types";

/**
 * Articles are written in the admin. These three are shown only when the backend cannot be
 * reached, so the blog is never empty because of a server problem.
 */
const posts: (Omit<BlogPost, "doc"> & { body: BlogBlock[] })[] = [
  {
    slug: "how-to-read-our-hisaab",
    date: "2026-12-08",
    readMinutes: 4,
    category: { en: "Guide", hi: "गाइड" },
    author: { en: "Neh Sewa", hi: "नेह सेवा" },
    title: {
      en: "How to read our Hisaab: following every rupee",
      hi: "हमारा हिसाब कैसे पढ़ें: हर रुपये का पता",
    },
    excerpt: {
      en: "What the Hisaab page shows, how to find your own donation in it, and why we keep our accounts open.",
      hi: "हिसाब पेज पर क्या दिखता है, उसमें अपना दान कैसे खोजें, और हम खुला हिसाब क्यों रखते हैं।",
    },
    cover: {
      src: ledgerPhoto.src,
      art: "warm",
      alt: { en: "An old handwritten account book, open", hi: "हाथ से लिखी एक पुरानी, खुली हिसाब की किताब" },
    },
    body: [
      {
        type: "p",
        text: {
          en: "Giving is an act of trust. The Hisaab page is how we keep that trust: every rupee that comes in and every rupee that goes out is written down, with the bill wherever there is one.",
          hi: "दान भरोसे का काम है। हिसाब पेज उसी भरोसे को निभाने का तरीक़ा है: जो भी पैसा आता है और जो भी ख़र्च होता है, सब लिखा जाता है, और जहाँ बिल है वहाँ बिल भी।",
        },
      },
      { type: "h2", text: { en: "What you will see", hi: "इसमें क्या दिखेगा" } },
      {
        type: "ul",
        items: [
          {
            en: "Received: money that came in through UPI, grouped by date. Donor names are never shown unless the donor asks.",
            hi: "आया: UPI से आया पैसा, तारीख़ के हिसाब से। दानदाता का नाम तभी दिखता है जब वे ख़ुद कहें।",
          },
          {
            en: "Spent: each purchase, what it was for, how many items it bought and a link to the bill.",
            hi: "ख़र्च: हर ख़रीद, किस काम के लिए, कितनी चीज़ें आईं और बिल का लिंक।",
          },
          {
            en: "Balance: what is left for the next drive.",
            hi: "बाक़ी: अगली ड्राइव के लिए बची रक़म।",
          },
        ],
      },
      { type: "h2", text: { en: "How to check your own donation", hi: "अपना दान कैसे जाँचें" } },
      {
        type: "p",
        text: {
          en: "After you pay, keep the UTR number from your UPI app. When we confirm on WhatsApp, we mention the date. Your amount will be part of that day's Received entry.",
          hi: "भुगतान के बाद अपने UPI ऐप से UTR नंबर सँभाल कर रखें। WhatsApp पर पुष्टि करते समय हम तारीख़ बताते हैं। आपकी रक़म उसी दिन की 'आया' वाली एंट्री में शामिल होगी।",
        },
      },
      {
        type: "tip",
        text: {
          en: "If something does not add up, message us. A mistake pointed out is a mistake fixed, and we will correct the page.",
          hi: "अगर कुछ मेल न खाए, तो हमें मैसेज करें। ग़लती बताई जाए तो सुधारी जाती है, और हम पेज ठीक कर देंगे।",
        },
      },
      { type: "h2", text: { en: "Why we do it this way", hi: "हम ऐसा क्यों करते हैं" } },
      {
        type: "p",
        text: {
          en: "Neh Sewa is a private initiative, not a registered NGO. We cannot offer 80G receipts or audited reports. What we can offer is openness: plain numbers, real bills and photos from the ground.",
          hi: "नेह सेवा एक निजी पहल है, पंजीकृत NGO नहीं। हम 80G रसीद या ऑडिट रिपोर्ट नहीं दे सकते। जो हम दे सकते हैं, वह है खुलापन: सीधे आँकड़े, असली बिल और ज़मीन से फ़ोटो।",
        },
      },
      {
        type: "quote",
        text: {
          en: "Open accounts are not a favour to donors. They are the minimum.",
          hi: "खुला हिसाब दानदाताओं पर एहसान नहीं, यह सबसे ज़रूरी शर्त है।",
        },
      },
    ],
  },
  {
    slug: "giving-warm-clothes-in-winter",
    date: "2026-11-26",
    readMinutes: 4,
    category: { en: "Guide", hi: "गाइड" },
    author: { en: "Neh Sewa", hi: "नेह सेवा" },
    title: {
      en: "Giving warm clothes in winter: what really helps",
      hi: "सर्दियों में गरम कपड़े देना: असल में क्या काम आता है",
    },
    excerpt: {
      en: "Blankets, socks or coats? A short, practical guide to winter giving that keeps people warm and treats them with dignity.",
      hi: "कंबल, मोज़े या कोट? सर्दियों में दान की छोटी, काम की गाइड, जो गरमाहट भी दे और सम्मान भी रखे।",
    },
    cover: {
      src: socksPhoto.src,
      art: "vastra",
      alt: { en: "A pair of hand-knitted woollen socks", hi: "हाथ से बुने ऊनी मोज़ों की जोड़ी" },
    },
    body: [
      {
        type: "p",
        text: {
          en: "When the first cold wave arrives, many of us want to help at once. A little planning makes that help go much further.",
          hi: "पहली शीतलहर आते ही हम में से बहुत से लोग तुरंत मदद करना चाहते हैं। थोड़ी तैयारी से वही मदद कहीं ज़्यादा लोगों तक पहुँचती है।",
        },
      },
      { type: "h2", text: { en: "What helps the most", hi: "सबसे ज़्यादा क्या काम आता है" } },
      {
        type: "ul",
        items: [
          {
            en: "Thick blankets: the most useful single item for someone sleeping outside.",
            hi: "मोटे कंबल: खुले में सोने वाले के लिए सबसे ज़रूरी चीज़।",
          },
          {
            en: "Socks and caps: cheap and small, and they stop a lot of heat escaping from feet and head.",
            hi: "मोज़े और टोपी: सस्ते और छोटे, और पैरों व सिर से निकलने वाली गर्मी को रोकते हैं।",
          },
          {
            en: "Sweaters for children and elders, who feel the cold first.",
            hi: "बच्चों और बुज़ुर्गों के लिए स्वेटर, क्योंकि ठंड उन्हें सबसे पहले लगती है।",
          },
          {
            en: "Jackets or coats for people who work outdoors at night, like guards and rickshaw drivers.",
            hi: "रात में बाहर काम करने वालों के लिए जैकेट या कोट, जैसे चौकीदार और रिक्शा चालक।",
          },
        ],
      },
      { type: "h2", text: { en: "What to avoid", hi: "किन बातों से बचें" } },
      {
        type: "ul",
        items: [
          {
            en: "Torn, stained or very old clothes. They are hard to give with dignity.",
            hi: "फटे, दाग़ वाले या बहुत पुराने कपड़े। इन्हें सम्मान से देना मुश्किल होता है।",
          },
          {
            en: "Unwashed clothes. People rarely have a place to wash them.",
            hi: "बिना धुले कपड़े। लेने वालों के पास अक्सर धोने की जगह नहीं होती।",
          },
          {
            en: "Crowds. Handing out items from a vehicle often leads to pushing; going person to person is calmer.",
            hi: "भीड़। गाड़ी से सामान बाँटने पर धक्का-मुक्की होती है; एक-एक व्यक्ति तक जाना ज़्यादा शांत रहता है।",
          },
        ],
      },
      {
        type: "tip",
        text: {
          en: "If you give used woollens, wash and fold them, sort them by size into bags and write the size on each bag. It saves hours on the day of the drive.",
          hi: "अगर पुराने ऊनी कपड़े दे रहे हैं, तो उन्हें धोकर तह करें, नाप के हिसाब से थैलियों में रखें और हर थैली पर नाप लिख दें। ड्राइव वाले दिन घंटों बचते हैं।",
        },
      },
      { type: "h2", text: { en: "Giving with dignity", hi: "सम्मान के साथ देना" } },
      {
        type: "p",
        text: {
          en: "Ask before taking a photo. Never make people pose with what they received. A kind word matters as much as the blanket.",
          hi: "फ़ोटो लेने से पहले पूछें। किसी को सामान के साथ पोज़ देने के लिए न कहें। एक अपनापन भरी बात भी उतनी ही गरमाहट देती है जितना कंबल।",
        },
      },
    ],
  },
  {
    slug: "feeding-street-cows-safely",
    date: "2026-11-14",
    readMinutes: 3,
    category: { en: "Guide", hi: "गाइड" },
    author: { en: "Neh Sewa", hi: "नेह सेवा" },
    title: {
      en: "Feeding street cows safely: a short guide",
      hi: "सड़क की गायों को सुरक्षित तरीक़े से खिलाना: छोटी गाइड",
    },
    excerpt: {
      en: "What is good to give, what can make cows ill, and how to help through winter nights.",
      hi: "क्या खिलाना ठीक है, किससे गायें बीमार हो सकती हैं, और सर्दी की रातों में कैसे मदद करें।",
    },
    cover: {
      src: calfPhoto.src,
      art: "gau",
      alt: { en: "A cow eating in a shed", hi: "गौशाला में खाती एक गाय" },
    },
    body: [
      {
        type: "p",
        text: {
          en: "Feeding a cow on the street is one of the oldest acts of kindness in our homes. Done carelessly, it can also make the animal sick. A few simple rules keep it safe.",
          hi: "सड़क पर गाय को खिलाना हमारे घरों की सबसे पुरानी भलाई में से एक है। पर लापरवाही से खिलाया जाए तो गाय बीमार भी हो सकती है। कुछ आसान बातें ध्यान रखें।",
        },
      },
      { type: "h2", text: { en: "Good to give", hi: "क्या खिलाना ठीक है" } },
      {
        type: "ul",
        items: [
          {
            en: "Green fodder such as napier grass, berseem or chopped greens.",
            hi: "हरा चारा, जैसे नेपियर घास, बरसीम या कटी हुई हरी पत्तियाँ।",
          },
          {
            en: "Dry fodder (bhusa) mixed with a little chokar.",
            hi: "भूसा, उसमें थोड़ा चोकर मिलाकर।",
          },
          { en: "A small piece of gur in winter.", hi: "सर्दी में गुड़ का एक छोटा टुकड़ा।" },
          { en: "Clean water, if you can leave a tub.", hi: "साफ़ पानी, अगर आप एक टब रख सकें।" },
        ],
      },
      { type: "h2", text: { en: "Please avoid", hi: "इनसे बचें" } },
      {
        type: "ul",
        items: [
          {
            en: "Anything in a plastic bag. Cows swallow the bag along with the food.",
            hi: "प्लास्टिक की थैली में कुछ भी। गाय खाने के साथ थैली भी निगल जाती है।",
          },
          {
            en: "Stale or mouldy bread, rice or roti.",
            hi: "बासी या फफूँद लगी ब्रेड, चावल या रोटी।",
          },
          {
            en: "Sweets, salty snacks and leftover spicy food.",
            hi: "मिठाई, नमकीन और बचा हुआ मसालेदार खाना।",
          },
          {
            en: "A lot of roti at once; it can upset their stomach.",
            hi: "एक साथ बहुत सारी रोटियाँ; इससे पेट ख़राब हो सकता है।",
          },
        ],
      },
      {
        type: "tip",
        text: {
          en: "Empty the food on the ground or into a tub, never hand over the bag. Take the plastic back with you.",
          hi: "खाना ज़मीन पर या टब में डालें, थैली कभी न दें। प्लास्टिक अपने साथ वापस ले जाएँ।",
        },
      },
      { type: "h2", text: { en: "Winter covers", hi: "सर्दी के कवर" } },
      {
        type: "p",
        text: {
          en: "A gunny-bag cover, stitched double and tied loosely around the chest and belly, helps an old or weak cow through a cold night. It must never be tight, and it should come off during the day if it gets wet.",
          hi: "दोहरी सिली बोरी का कवर, जो छाती और पेट के पास ढीला बँधा हो, किसी बूढ़ी या कमज़ोर गाय को ठंडी रात से बचाता है। यह कभी कसा हुआ न हो, और भीग जाए तो दिन में उतार दें।",
        },
      },
      { type: "h2", text: { en: "When a cow is hurt", hi: "जब गाय घायल हो" } },
      {
        type: "p",
        text: {
          en: "Do not try to treat deep wounds yourself. Call a local vet or gaushala, keep the cow calm with some fodder, and stay until help arrives if you can.",
          hi: "गहरे घाव का इलाज ख़ुद करने की कोशिश न करें। स्थानीय पशु डॉक्टर या गौशाला को फ़ोन करें, थोड़ा चारा देकर गाय को शांत रखें, और हो सके तो मदद आने तक वहीं रुकें।",
        },
      },
    ],
  },
];

export const blogs: BlogPost[] = posts.map(({ body, ...post }) => ({
  ...post,
  doc: { en: blocksToDoc(body, "en"), hi: blocksToDoc(body, "hi") },
}));
