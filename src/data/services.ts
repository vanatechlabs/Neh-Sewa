import type { Service } from "@/types";

/**
 * The three kinds of seva. Text is in both languages.
 * To add your own photos, set `media.src` and the `photos[].src` paths.
 */
export const services: Service[] = [
  {
    slug: "ann-daan",
    cause: "ann",
    tone: "saffron",
    title: { en: "Ann Daan", hi: "अन्न दान" },
    short: {
      en: "Fresh, simple meals and dry ration for people who need them.",
      hi: "ज़रूरतमंदों के लिए ताज़ा, सादा खाना और सूखा राशन।",
    },
    intro: {
      en: "A plate of hot food can change how a hard day ends. We cook or buy simple, fresh meals and hand them out where the need is real: near hospitals, labour chowks, stations and settlements.",
      hi: "गरम खाने की एक थाली मुश्किल दिन को थोड़ा आसान बना देती है। हम सादा, ताज़ा खाना बनवाते या खरीदते हैं और वहाँ बाँटते हैं जहाँ सच में ज़रूरत है: अस्पतालों के पास, लेबर चौक, स्टेशन और बस्तियों में।",
    },
    problem: {
      en: "Many families, patients' attendants and daily-wage workers skip meals to save money. One missed meal looks small, but for children and elders it adds up quickly.",
      hi: "बहुत से परिवार, मरीज़ों के साथ आए लोग और दिहाड़ी मज़दूर पैसे बचाने के लिए खाना छोड़ देते हैं। एक वक़्त का खाना छूटना छोटी बात लगती है, पर बच्चों और बुज़ुर्गों के लिए यह जल्दी भारी पड़ता है।",
    },
    approach: [
      {
        en: "Each drive is planned for one place and one time, so food reaches people while it is still hot.",
        hi: "हर ड्राइव एक जगह और एक समय के लिए तय होती है, ताकि खाना गरम ही पहुँचे।",
      },
      {
        en: "Food is cooked fresh in a clean kitchen or bought from trusted local cooks.",
        hi: "खाना साफ़ रसोई में ताज़ा बनता है या भरोसेमंद स्थानीय हलवाई से लिया जाता है।",
      },
      {
        en: "Families who need more get a dry ration kit that lasts a few days.",
        hi: "जिन परिवारों को ज़्यादा ज़रूरत है, उन्हें कुछ दिनों का सूखा राशन किट मिलता है।",
      },
      {
        en: "Every purchase is listed in the Hisaab with its bill.",
        hi: "हर खरीद बिल के साथ हिसाब में लिखी जाती है।",
      },
    ],
    moneyGoes: [
      { en: "Rice, dal, atta, vegetables and oil", hi: "चावल, दाल, आटा, सब्ज़ी और तेल" },
      { en: "Cooking charges and clean plates", hi: "खाना बनवाने का ख़र्च और साफ़ पत्तल-दोने" },
      { en: "Dry ration kits for families", hi: "परिवारों के लिए सूखा राशन किट" },
      { en: "Aata (wheat flour) for families", hi: "परिवारों के लिए आटा" },
      { en: "Local transport to the drive spot", hi: "ड्राइव की जगह तक आने-जाने का किराया" },
    ],
    media: {
      art: "ann",
      alt: { en: "Saffron-toned art of a thali", hi: "केसरिया रंग में थाली का चित्र" },
    },
    photos: [
      { art: "ann", alt: { en: "Meal drive photo placeholder", hi: "भोजन ड्राइव की फ़ोटो की जगह" } },
      { art: "warm", alt: { en: "Ration kit photo placeholder", hi: "राशन किट की फ़ोटो की जगह" } },
      { art: "night", alt: { en: "Evening meal photo placeholder", hi: "शाम के भोजन की फ़ोटो की जगह" } },
    ],
    faqs: [
      {
        q: {
          en: "Can I sponsor a meal on a birthday or anniversary?",
          hi: "क्या मैं जन्मदिन या सालगिरह पर भोजन करवा सकता/सकती हूँ?",
        },
        a: {
          en: "Yes. Write the date and occasion in the message box when you donate. We will try to plan a drive around that day and send photos on WhatsApp.",
          hi: "हाँ। दान करते समय संदेश में तारीख़ और मौक़ा लिख दें। हम उसी दिन के आसपास ड्राइव रखने की कोशिश करेंगे और WhatsApp पर फ़ोटो भेजेंगे।",
        },
      },
      {
        q: { en: "What kind of food do you serve?", hi: "आप कैसा खाना बाँटते हैं?" },
        a: {
          en: "Simple vegetarian food such as dal, rice, roti and sabzi, or khichdi in winter. Nothing fancy, always fresh.",
          hi: "सादा शाकाहारी खाना, जैसे दाल, चावल, रोटी और सब्ज़ी, या सर्दियों में खिचड़ी। दिखावा नहीं, हमेशा ताज़ा।",
        },
      },
      {
        q: { en: "Can I give dry ration instead of money?", hi: "क्या पैसों की जगह सूखा राशन दे सकते हैं?" },
        a: {
          en: "Yes. Message us on WhatsApp first so we can tell you what is needed right now and where to drop it.",
          hi: "हाँ। पहले WhatsApp पर मैसेज करें ताकि हम बता सकें कि अभी किस चीज़ की ज़रूरत है और कहाँ देना है।",
        },
      },
    ],
  },
  {
    slug: "kapda-daan",
    cause: "vastra",
    tone: "maroon",
    title: { en: "Kapda Daan", hi: "कपड़ा दान" },
    short: {
      en: "Blankets, coats, sweaters and socks for cold nights.",
      hi: "ठंडी रातों के लिए कंबल, कोट, स्वेटर और मोज़े।",
    },
    intro: {
      en: "Winter nights are hard on people who sleep outside or under thin roofs. We buy new, warm clothing and blankets and hand them over in person, mostly late in the evening when the cold is worst.",
      hi: "सर्दी की रातें उन लोगों के लिए बहुत कठिन होती हैं जो खुले में या कच्ची छत के नीचे सोते हैं। हम नए गरम कपड़े और कंबल खरीदते हैं और खुद जाकर देते हैं, ज़्यादातर देर शाम, जब ठंड सबसे ज़्यादा होती है।",
    },
    problem: {
      en: "A thin shawl is not enough on a winter night. Children and elders feel the cold first, and many people cannot afford a proper blanket or a pair of socks.",
      hi: "सर्दी की रात में पतली शॉल काफ़ी नहीं होती। ठंड सबसे पहले बच्चों और बुज़ुर्गों को लगती है, और बहुत से लोग एक अच्छा कंबल या मोज़े तक नहीं ख़रीद पाते।",
    },
    approach: [
      {
        en: "New items are bought in bulk from local markets to get fair prices.",
        hi: "नया सामान स्थानीय बाज़ार से थोक में खरीदा जाता है, ताकि दाम सही मिलें।",
      },
      {
        en: "Sizes are matched to who needs them: children, women, men and elders.",
        hi: "नाप ज़रूरत के हिसाब से रखे जाते हैं: बच्चे, महिलाएँ, पुरुष और बुज़ुर्ग।",
      },
      {
        en: "Everything is handed over by hand, calmly, without crowding and without photos that embarrass anyone.",
        hi: "सब कुछ हाथ से, शांति से दिया जाता है, बिना भीड़ के और बिना ऐसी फ़ोटो के जिससे किसी को शर्म महसूस हो।",
      },
      {
        en: "Bills and counts go into the Hisaab.",
        hi: "बिल और गिनती हिसाब में दर्ज होती है।",
      },
    ],
    moneyGoes: [
      { en: "Warm blankets", hi: "गरम कंबल" },
      { en: "Sweaters, jackets and coats", hi: "स्वेटर, जैकेट और कोट" },
      { en: "Socks, caps and gloves", hi: "मोज़े, टोपी और दस्ताने" },
      { en: "Transport on night drives", hi: "रात की ड्राइव का किराया" },
    ],
    media: {
      art: "vastra",
      alt: { en: "Art of folded blankets in maroon tones", hi: "मरून रंग में तह किए कंबलों का चित्र" },
    },
    photos: [
      { art: "vastra", alt: { en: "Blanket drive photo placeholder", hi: "कंबल ड्राइव की फ़ोटो की जगह" } },
      { art: "night", alt: { en: "Night drive photo placeholder", hi: "रात की ड्राइव की फ़ोटो की जगह" } },
      { art: "warm", alt: { en: "Woollens photo placeholder", hi: "ऊनी कपड़ों की फ़ोटो की जगह" } },
    ],
    faqs: [
      {
        q: { en: "Do you accept used clothes?", hi: "क्या आप पुराने कपड़े लेते हैं?" },
        a: {
          en: "Clean woollens in good condition are welcome. Please message us on WhatsApp first. We do not hand out torn or dirty clothes.",
          hi: "साफ़ और अच्छी हालत के ऊनी कपड़े ले सकते हैं। पहले WhatsApp पर मैसेज करें। फटे या गंदे कपड़े हम नहीं बाँटते।",
        },
      },
      {
        q: { en: "When do winter drives happen?", hi: "सर्दियों की ड्राइव कब होती है?" },
        a: {
          en: "Mostly from November to February, in the evenings. Dates are shared on WhatsApp and under Recent Work.",
          hi: "ज़्यादातर नवंबर से फ़रवरी तक, शाम के समय। तारीख़ें WhatsApp पर और 'हाल का काम' में बताई जाती हैं।",
        },
      },
      {
        q: { en: "Can I join a night drive?", hi: "क्या मैं रात की ड्राइव में साथ चल सकता/सकती हूँ?" },
        a: {
          en: "Yes. Fill in the Volunteer form and we will call you before the next drive.",
          hi: "हाँ। वॉलंटियर फ़ॉर्म भरें, अगली ड्राइव से पहले हम आपको फ़ोन करेंगे।",
        },
      },
    ],
  },
  {
    slug: "gau-sewa",
    cause: "gau",
    tone: "leaf",
    title: { en: "Gau Sewa", hi: "गौ सेवा" },
    short: {
      en: "Fodder, warm gunny-bag covers and care for street cows.",
      hi: "बेसहारा गायों के लिए चारा, बोरी के गरम कवर और देखभाल।",
    },
    intro: {
      en: "Many cows live on the streets and eat whatever they find, including plastic. We bring them green fodder, stitch gunny-bag covers for cold nights and arrange basic care when one is hurt.",
      hi: "बहुत सी गायें सड़कों पर रहती हैं और जो मिले वही खा लेती हैं, प्लास्टिक तक। हम उनके लिए हरा चारा लाते हैं, ठंडी रातों के लिए बोरी के कवर सिलवाते हैं और चोट लगने पर ज़रूरी इलाज करवाते हैं।",
    },
    problem: {
      en: "Street cows often go hungry, eat plastic waste and shiver through winter nights. Injuries go untreated because no one feels responsible for them.",
      hi: "सड़क की गायें अक्सर भूखी रहती हैं, प्लास्टिक कचरा खाती हैं और सर्दी की रातें ठिठुरते हुए बिताती हैं। चोट लगने पर इलाज नहीं होता, क्योंकि कोई उनकी ज़िम्मेदारी नहीं लेता।",
    },
    approach: [
      {
        en: "We feed at fixed spots, so the same cows get food regularly.",
        hi: "हम तय जगहों पर चारा डालते हैं, ताकि उन्हीं गायों को रोज़ खाना मिले।",
      },
      {
        en: "Covers are stitched from clean gunny bags and tied loosely, never tight.",
        hi: "कवर साफ़ बोरियों से सिले जाते हैं और ढीले बाँधे जाते हैं, कभी कसकर नहीं।",
      },
      {
        en: "For injuries we call a local vet or gaushala and pay for the treatment.",
        hi: "चोट लगने पर हम स्थानीय पशु डॉक्टर या गौशाला को बुलाते हैं और इलाज का ख़र्च देते हैं।",
      },
      {
        en: "Every bill is shown in the Hisaab.",
        hi: "हर बिल हिसाब में दिखाया जाता है।",
      },
    ],
    moneyGoes: [
      { en: "Green fodder, chokar and gur", hi: "हरा चारा, चोकर और गुड़" },
      { en: "Gunny bags and stitching", hi: "बोरियाँ और सिलाई" },
      { en: "Vet visits and first aid", hi: "पशु डॉक्टर और प्राथमिक इलाज" },
      { en: "Carrying fodder to feeding spots", hi: "चारा पहुँचाने का किराया" },
    ],
    media: {
      art: "gau",
      alt: { en: "Art of green fodder and a cow bell", hi: "हरे चारे और गाय की घंटी का चित्र" },
    },
    photos: [
      { art: "gau", alt: { en: "Feeding photo placeholder", hi: "चारा खिलाने की फ़ोटो की जगह" } },
      { art: "warm", alt: { en: "Gunny cover photo placeholder", hi: "बोरी कवर की फ़ोटो की जगह" } },
      { art: "night", alt: { en: "Winter care photo placeholder", hi: "सर्दी में देखभाल की फ़ोटो की जगह" } },
    ],
    faqs: [
      {
        q: { en: "Do you run a gaushala?", hi: "क्या आपकी कोई गौशाला है?" },
        a: {
          en: "No. We help cows on the streets and support local gaushalas when needed. Neh Sewa does not own land or a shelter.",
          hi: "नहीं। हम सड़कों पर रहने वाली गायों की मदद करते हैं और ज़रूरत पड़ने पर स्थानीय गौशालाओं का साथ देते हैं। नेह सेवा के पास अपनी ज़मीन या गौशाला नहीं है।",
        },
      },
      {
        q: { en: "Is bread or roti good for cows?", hi: "क्या गायों को ब्रेड या रोटी देना ठीक है?" },
        a: {
          en: "A little fresh roti is fine, but stale bread, sweets and anything in plastic can make them ill. Green fodder is best.",
          hi: "थोड़ी ताज़ी रोटी ठीक है, पर बासी ब्रेड, मिठाई और प्लास्टिक में लिपटी चीज़ें उन्हें बीमार कर सकती हैं। हरा चारा सबसे अच्छा है।",
        },
      },
      {
        q: { en: "Can I feed cows with you?", hi: "क्या मैं आपके साथ गायों को चारा खिला सकता/सकती हूँ?" },
        a: {
          en: "Yes. Join a feeding morning through the Volunteer form.",
          hi: "हाँ। वॉलंटियर फ़ॉर्म भरकर किसी सुबह चारा खिलाने आइए।",
        },
      },
    ],
  },
];

export function getService(slug: string): Service | undefined {
  return services.find((s) => s.slug === slug);
}

export function getServiceByCause(cause: Service["cause"]): Service {
  const found = services.find((s) => s.cause === cause);
  if (!found) throw new Error(`Unknown cause: ${cause}`);
  return found;
}
