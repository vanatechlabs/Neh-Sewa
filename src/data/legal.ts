import type { L } from "@/types";

export interface LegalSection {
  id: string;
  title: L;
  body: L[];
}

export interface LegalDoc {
  updated: string;
  sections: LegalSection[];
}

/** Review these with your own situation in mind before going live. */
export const legal: Record<"privacy" | "terms" | "refund", LegalDoc> = {
  privacy: {
    updated: "2026-12-11",
    sections: [
      {
        id: "collect",
        title: { en: "What we collect", hi: "हम क्या जानकारी लेते हैं" },
        body: [
          {
            en: "When you fill a form, we receive only what you type: your name, phone number, city, optional email and message. For donations we also receive the UTR number and, if you choose to add it, a payment screenshot.",
            hi: "जब आप कोई फ़ॉर्म भरते हैं, तो हमें केवल वही मिलता है जो आप लिखते हैं: नाम, फ़ोन नंबर, शहर, वैकल्पिक ईमेल और संदेश। दान के समय UTR नंबर और, अगर आप चाहें तो, भुगतान का स्क्रीनशॉट भी।",
          },
        ],
      },
      {
        id: "why",
        title: { en: "Why we use it", hi: "हम इसका इस्तेमाल क्यों करते हैं" },
        body: [
          {
            en: "Only to match your payment, confirm it on WhatsApp, reply to your message or call you about a drive. Nothing else.",
            hi: "केवल आपका भुगतान मिलाने, WhatsApp पर पुष्टि करने, आपके संदेश का जवाब देने या ड्राइव के बारे में फ़ोन करने के लिए। और किसी काम के लिए नहीं।",
          },
        ],
      },
      {
        id: "where",
        title: { en: "Where it goes", hi: "जानकारी कहाँ जाती है" },
        body: [
          {
            en: "Form details are sent by email to the person who runs Neh Seva, through an email delivery service (Resend). We do not run a separate database, and we never sell or share your details with anyone.",
            hi: "फ़ॉर्म की जानकारी एक ईमेल सेवा (Resend) के ज़रिए नेह सेवा चलाने वाले व्यक्ति को ईमेल से भेजी जाती है। हमारा कोई अलग डेटाबेस नहीं है, और हम आपकी जानकारी किसी को न बेचते हैं, न देते हैं।",
          },
        ],
      },
      {
        id: "names",
        title: { en: "Your name on the site", hi: "साइट पर आपका नाम" },
        body: [
          {
            en: "If you tick “Keep my name private”, your name is never shown. Even otherwise, we do not publish a donor’s name without asking first.",
            hi: "अगर आप “मेरा नाम गुप्त रखें” चुनते हैं, तो आपका नाम कभी नहीं दिखेगा। वैसे भी, हम किसी दानदाता का नाम पूछे बिना नहीं छापते।",
          },
        ],
      },
      {
        id: "photos",
        title: { en: "Photos and videos", hi: "फ़ोटो और वीडियो" },
        body: [
          {
            en: "Photos at drives are taken only with consent. We never show identifiable children or people receiving help without their permission. If you want a photo of yourself removed, tell us and it will be taken down.",
            hi: "ड्राइव पर फ़ोटो केवल सहमति से ली जाती हैं। पहचाने जा सकने वाले बच्चों या मदद पाने वालों की फ़ोटो बिना अनुमति कभी नहीं दिखाई जाती। अगर आप अपनी कोई फ़ोटो हटवाना चाहें, तो बताइए, उसे हटा दिया जाएगा।",
          },
        ],
      },
      {
        id: "cookies",
        title: { en: "Cookies", hi: "कुकीज़" },
        body: [
          {
            en: "The site uses one cookie to remember your language, and your browser keeps a small note so the opening animation plays only once per visit. There are no advertising or tracking cookies.",
            hi: "साइट आपकी भाषा याद रखने के लिए एक कुकी इस्तेमाल करती है, और आपका ब्राउज़र एक छोटा सा नोट रखता है ताकि शुरुआती एनिमेशन हर विज़िट में एक ही बार चले। कोई विज्ञापन या ट्रैकिंग कुकी नहीं है।",
          },
        ],
      },
      {
        id: "choices",
        title: { en: "Your choices", hi: "आपके अधिकार" },
        body: [
          {
            en: "You can ask us at any time to show, correct or delete the details you sent. Use the phone number or email on the Contact page.",
            hi: "आप कभी भी कह सकते हैं कि आपकी भेजी जानकारी दिखाई जाए, ठीक की जाए या मिटा दी जाए। संपर्क पेज पर दिए फ़ोन या ईमेल का इस्तेमाल करें।",
          },
        ],
      },
      {
        id: "changes",
        title: { en: "Changes", hi: "बदलाव" },
        body: [
          {
            en: "If this policy changes, the date at the top of the page will change too.",
            hi: "अगर यह नीति बदलती है, तो पेज के ऊपर लिखी तारीख़ भी बदल जाएगी।",
          },
        ],
      },
    ],
  },
  terms: {
    updated: "2026-12-11",
    sections: [
      {
        id: "who",
        title: { en: "Who we are", hi: "हम कौन हैं" },
        body: [
          {
            en: "Neh Seva is a private initiative run by an individual. It is not a government body, a trust or a registered NGO, and donations do not qualify for an 80G tax receipt.",
            hi: "नेह सेवा एक व्यक्ति द्वारा चलाई जाने वाली निजी पहल है। यह कोई सरकारी संस्था, ट्रस्ट या पंजीकृत NGO नहीं है, और दान पर 80G टैक्स रसीद नहीं मिलती।",
          },
        ],
      },
      {
        id: "gifts",
        title: { en: "Donations are gifts", hi: "दान एक भेंट है" },
        body: [
          {
            en: "A donation is a voluntary gift for the cause you choose. It does not buy any goods or services for you.",
            hi: "दान आपकी चुनी हुई सेवा के लिए अपनी मर्ज़ी से दी गई भेंट है। इससे आपके लिए कोई सामान या सेवा नहीं ख़रीदी जाती।",
          },
          {
            en: "We use your gift for the cause you chose. If that need has already been met, we may use it for the closest similar need, and the Hisaab will say so.",
            hi: "हम आपका दान उसी सेवा में लगाते हैं जो आपने चुनी। अगर वह ज़रूरत पहले ही पूरी हो चुकी हो, तो उसे सबसे मिलती-जुलती ज़रूरत पर लगाया जा सकता है, और हिसाब में यह लिखा जाएगा।",
          },
        ],
      },
      {
        id: "payments",
        title: { en: "Payments", hi: "भुगतान" },
        body: [
          {
            en: "We accept payments only from Indian bank accounts and UPI, in rupees. We do not accept foreign currency or international payments.",
            hi: "हम केवल भारतीय बैंक खातों और UPI से, रुपयों में भुगतान लेते हैं। विदेशी मुद्रा या अंतरराष्ट्रीय भुगतान नहीं लिए जाते।",
          },
          {
            en: "We will never ask for your UPI PIN, OTP or card details. Do not share them with anyone who claims to be from Neh Seva.",
            hi: "हम कभी भी आपका UPI PIN, OTP या कार्ड की जानकारी नहीं माँगेंगे। नेह सेवा के नाम पर कोई माँगे, तो उसे न दें।",
          },
        ],
      },
      {
        id: "accuracy",
        title: { en: "Information on this site", hi: "साइट की जानकारी" },
        body: [
          {
            en: "We try to keep everything on this site correct. Item prices are local costs and may change with the season.",
            hi: "हम साइट की हर जानकारी सही रखने की कोशिश करते हैं। चीज़ों के दाम स्थानीय हैं और मौसम के साथ बदल सकते हैं।",
          },
        ],
      },
      {
        id: "content",
        title: { en: "Content", hi: "सामग्री" },
        body: [
          {
            en: "The text and design of this site belong to Neh Seva. Photos of people are shared with their consent and may not be reused elsewhere.",
            hi: "इस साइट का लेख और डिज़ाइन नेह सेवा का है। लोगों की फ़ोटो उनकी सहमति से लगी हैं, इन्हें कहीं और इस्तेमाल न करें।",
          },
        ],
      },
      {
        id: "liability",
        title: { en: "Limits", hi: "ज़िम्मेदारी की सीमा" },
        body: [
          {
            en: "The site is provided as it is. We are not responsible for losses caused by payment app errors, UPI IDs typed incorrectly by hand, or services run by others.",
            hi: "साइट जैसी है वैसी दी गई है। पेमेंट ऐप की गड़बड़ी, हाथ से ग़लत टाइप की गई UPI ID, या दूसरों की सेवाओं से हुए नुक़सान की ज़िम्मेदारी हमारी नहीं है।",
          },
        ],
      },
      {
        id: "law",
        title: { en: "Law", hi: "क़ानून" },
        body: [
          {
            en: "These terms are governed by the laws of India.",
            hi: "ये शर्तें भारत के क़ानून के तहत हैं।",
          },
        ],
      },
    ],
  },
  refund: {
    updated: "2026-12-11",
    sections: [
      {
        id: "overview",
        title: { en: "In short", hi: "संक्षेप में" },
        body: [
          {
            en: "Donations are voluntary gifts and are usually not refundable once they have been used for a drive. Genuine mistakes are always corrected.",
            hi: "दान अपनी मर्ज़ी की भेंट है, और ड्राइव में इस्तेमाल हो जाने के बाद आमतौर पर वापस नहीं होता। पर सच्ची ग़लतियाँ हमेशा ठीक की जाती हैं।",
          },
        ],
      },
      {
        id: "mistakes",
        title: { en: "Paid by mistake?", hi: "ग़लती से भुगतान हो गया?" },
        body: [
          {
            en: "If you paid the wrong amount or paid twice by mistake, message us within 7 days with the UTR number, date and amount.",
            hi: "अगर आपने ग़लत रक़म भेज दी या दो बार भुगतान हो गया, तो 7 दिन के अंदर UTR नंबर, तारीख़ और रक़म के साथ हमें मैसेज करें।",
          },
          {
            en: "Once we see the payment in the bank account, we refund the extra amount to the same UPI ID or bank account, usually within 7 working days.",
            hi: "बैंक खाते में भुगतान दिखने के बाद हम अतिरिक्त रक़म उसी UPI ID या बैंक खाते में लौटा देते हैं, आमतौर पर 7 कामकाजी दिनों में।",
          },
        ],
      },
      {
        id: "cannot",
        title: { en: "What we cannot refund", hi: "क्या वापस नहीं हो सकता" },
        body: [
          {
            en: "Amounts already spent on a drive, or payments we cannot find in our bank account.",
            hi: "जो रक़म किसी ड्राइव में ख़र्च हो चुकी हो, या जो भुगतान हमारे बैंक खाते में न मिले।",
          },
        ],
      },
      {
        id: "how",
        title: { en: "How to ask", hi: "कैसे कहें" },
        body: [
          {
            en: "Call, WhatsApp or email us using the details on the Contact page. Please include the UTR number, date, amount and the UPI app you used.",
            hi: "संपर्क पेज पर दी जानकारी से फ़ोन, WhatsApp या ईमेल करें। UTR नंबर, तारीख़, रक़म और आपने कौन सा UPI ऐप इस्तेमाल किया, यह ज़रूर बताएँ।",
          },
        ],
      },
    ],
  },
};
