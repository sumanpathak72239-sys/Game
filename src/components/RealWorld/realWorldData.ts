import { FlashcardItem } from '../../types';

export interface CurrencyItem {
  id: string;
  type: 'coin' | 'note';
  value: number;
  nameHi: string;
  nameEn: string;
  color: string;
  frontSvg?: string;
}

export const INDIAN_CURRENCIES: CurrencyItem[] = [
  { id: 'coin_1', type: 'coin', value: 1, nameHi: '₹1 का सिक्का', nameEn: '1 Rupee Coin', color: '#CBD5E1' },
  { id: 'coin_2', type: 'coin', value: 2, nameHi: '₹2 का सिक्का', nameEn: '2 Rupees Coin', color: '#94A3B8' },
  { id: 'coin_5', type: 'coin', value: 5, nameHi: '₹5 का सिक्का', nameEn: '5 Rupees Coin', color: '#F59E0B' },
  { id: 'coin_10', type: 'coin', value: 10, nameHi: '₹10 का सिक्का', nameEn: '10 Rupees Coin', color: '#D97706' },
  { id: 'coin_20', type: 'coin', value: 20, nameHi: '₹20 का सिक्का', nameEn: '20 Rupees Coin', color: '#B45309' },
  { id: 'note_10', type: 'note', value: 10, nameHi: '₹10 का नोट', nameEn: '10 Rupees Note', color: '#A16207' },
  { id: 'note_20', type: 'note', value: 20, nameHi: '₹20 का नोट', nameEn: '20 Rupees Note', color: '#CA8A04' },
  { id: 'note_50', type: 'note', value: 50, nameHi: '₹50 का नोट', nameEn: '50 Rupees Note', color: '#06B6D4' },
  { id: 'note_100', type: 'note', value: 100, nameHi: '₹100 का नोट', nameEn: '100 Rupees Note', color: '#8B5CF6' },
  { id: 'note_200', type: 'note', value: 200, nameHi: '₹200 का नोट', nameEn: '200 Rupees Note', color: '#F97316' },
  { id: 'note_500', type: 'note', value: 500, nameHi: '₹500 का नोट', nameEn: '500 Rupees Note', color: '#64748B' },
];

export const DAYS_OF_WEEK = [
  { id: 'mon', nameEn: 'Monday', nameHi: 'सोमवार', order: 1, color: '#3B82F6', icon: '🌙' },
  { id: 'tue', nameEn: 'Tuesday', nameHi: 'मंगलवार', order: 2, color: '#EF4444', icon: '🔴' },
  { id: 'wed', nameEn: 'Wednesday', nameHi: 'बुधवार', order: 3, color: '#10B981', icon: '🟢' },
  { id: 'thu', nameEn: 'Thursday', nameHi: 'गुरुवार', order: 4, color: '#F59E0B', icon: '🟡' },
  { id: 'fri', nameEn: 'Friday', nameHi: 'शुक्रवार', order: 5, color: '#EC4899', icon: '🌸' },
  { id: 'sat', nameEn: 'Saturday', nameHi: 'शनिवार', order: 6, color: '#6366F1', icon: '🪐' },
  { id: 'sun', nameEn: 'Sunday', nameHi: 'रविवार (छुट्टी!)', order: 7, color: '#F97316', icon: '☀️' },
];

export const MONTHS_OF_YEAR = [
  { id: 'jan', nameEn: 'January', nameHi: 'जनवरी', days: 31, season: 'सर्दी (Winter)', icon: '❄️' },
  { id: 'feb', nameEn: 'February', nameHi: 'फ़रवरी', days: 28, season: 'बसंत (Spring)', icon: '🌸' },
  { id: 'mar', nameEn: 'March', nameHi: 'मार्च', days: 31, season: 'होली का महीना', icon: '🎨' },
  { id: 'apr', nameEn: 'April', nameHi: 'अप्रैल', days: 30, season: 'गर्मी (Summer)', icon: '☀️' },
  { id: 'may', nameEn: 'May', nameHi: 'मई', days: 31, season: 'गर्मी (Summer)', icon: '🍦' },
  { id: 'jun', nameEn: 'June', nameHi: 'जून', days: 30, season: 'मानसून (Rain)', icon: '🌧️' },
  { id: 'jul', nameEn: 'July', nameHi: 'जुलाई', days: 31, season: 'बारिश (Monsoon)', icon: '☂️' },
  { id: 'aug', nameEn: 'August', nameHi: 'अगस्त', days: 31, season: 'राखी का महीना', icon: '🇮🇳' },
  { id: 'sep', nameEn: 'September', nameHi: 'सितम्बर', days: 30, season: 'शरद (Autumn)', icon: '🍂' },
  { id: 'oct', nameEn: 'October', nameHi: 'अक्टूबर', days: 31, season: 'दशहरा / दीवाली', icon: '🪔' },
  { id: 'nov', nameEn: 'November', nameHi: 'नवम्बर', days: 30, season: 'गुलाबी ठंड', icon: '🧣' },
  { id: 'dec', nameEn: 'December', nameHi: 'दिसम्बर', days: 31, season: 'कड़ाके की ठंड', icon: '⛄' },
];

export const DAILY_TOPICS: Record<string, { titleHi: string; titleEn: string; icon: string; items: FlashcardItem[] }> = {
  colors: {
    titleHi: 'रंगों की दुनिया',
    titleEn: 'Colors',
    icon: '🎨',
    items: [
      { id: 'c1', nameEn: 'Red', nameHi: 'लाल', pronunciationHi: 'लाल रंग', icon: '🔴', color: '#EF4444', factHi: 'सेब और टमाटर लाल होते हैं।' },
      { id: 'c2', nameEn: 'Blue', nameHi: 'नीला', pronunciationHi: 'नीला रंग', icon: '🔵', color: '#3B82F6', factHi: 'आसमान और समुद्र नीला होता है।' },
      { id: 'c3', nameEn: 'Green', nameHi: 'हरा', pronunciationHi: 'हरा रंग', icon: '🟢', color: '#10B981', factHi: 'पेड़ों की पत्तियाँ हरी होती हैं।' },
      { id: 'c4', nameEn: 'Yellow', nameHi: 'पीला', pronunciationHi: 'पीला रंग', icon: '🟡', color: '#F59E0B', factHi: 'सूरज और केला पीला होता है।' },
      { id: 'c5', nameEn: 'Orange', nameHi: 'नारंगी', pronunciationHi: 'नारंगी रंग', icon: '🟠', color: '#F97316', factHi: 'संतरा नारंगी रंग का होता है।' },
      { id: 'c6', nameEn: 'Purple', nameHi: 'बैंगनी', pronunciationHi: 'बैंगनी रंग', icon: '🟣', color: '#8B5CF6', factHi: 'बैंगन बैंगनी रंग का होता है।' },
      { id: 'c7', nameEn: 'Pink', nameHi: 'गुलाबी', pronunciationHi: 'गुलाबी रंग', icon: '🌸', color: '#EC4899', factHi: 'गुलाब का फूल गुलाबी होता है।' },
      { id: 'c8', nameEn: 'White', nameHi: 'सफ़ेद', pronunciationHi: 'सफ़ेद रंग', icon: '⚪', color: '#94A3B8', factHi: 'दूध और बर्फ़ सफ़ेद होती है।' },
      { id: 'c9', nameEn: 'Black', nameHi: 'काला', pronunciationHi: 'काला रंग', icon: '⚫', color: '#1E293B', factHi: 'रात का आसमान और बाल काले होते हैं।' },
      { id: 'c10', nameEn: 'Brown', nameHi: 'भूरा', pronunciationHi: 'भूरा रंग', icon: '🟤', color: '#78350F', factHi: 'चॉकलेट और मिट्टी भूरी होती है।' },
    ]
  },
  shapes: {
    titleHi: 'आकार (Shapes)',
    titleEn: 'Shapes',
    icon: '📐',
    items: [
      { id: 's1', nameEn: 'Circle', nameHi: 'गोल / वृत्त', pronunciationHi: 'गोल आकार', icon: '⚪', factHi: 'गेंद, सिक्का और रोटी गोल होती है।' },
      { id: 's2', nameEn: 'Square', nameHi: 'चौकोर / वर्ग', pronunciationHi: 'वर्ग आकार', icon: '⏹️', factHi: 'कैरम बोर्ड और लूडो पासा चौकोर होता है।' },
      { id: 's3', nameEn: 'Triangle', nameHi: 'त्रिकोण', pronunciationHi: 'त्रिकोण', icon: '🔺', factHi: 'समोसा और पिज्जा स्लाइस त्रिकोण होता है।' },
      { id: 's4', nameEn: 'Rectangle', nameHi: 'आयत', pronunciationHi: 'आयत', icon: '📱', factHi: 'मोबाइल फ़ोन और किताब आयताकार होती है।' },
      { id: 's5', nameEn: 'Star', nameHi: 'तारा', pronunciationHi: 'तारा', icon: '⭐', factHi: 'रात को चमकने वाले तारे 5 कोनों वाले होते हैं।' },
      { id: 's6', nameEn: 'Heart', nameHi: 'दिल का आकार', pronunciationHi: 'दिल', icon: '💖', factHi: 'प्यार और ख़ुशी का प्रतीक दिल है।' },
      { id: 's7', nameEn: 'Oval', nameHi: 'अंडाकार', pronunciationHi: 'अंडाकार', icon: '🥚', factHi: 'अंडा और तरबूज अंडाकार होते हैं।' },
    ]
  },
  animals: {
    titleHi: 'प्यारे जानवर',
    titleEn: 'Animals',
    icon: '🦁',
    items: [
      { id: 'a1', nameEn: 'Lion', nameHi: 'शेर', pronunciationHi: 'शेर जंगल का राजा', icon: '🦁', factHi: 'शेर जंगल का राजा कहलाता है।' },
      { id: 'a2', nameEn: 'Elephant', nameHi: 'हाथी', pronunciationHi: 'हाथी', icon: '🐘', factHi: 'हाथी की लम्बी सूंड और बड़े कान होते हैं।' },
      { id: 'a3', nameEn: 'Tiger', nameHi: 'बाघ', pronunciationHi: 'बाघ', icon: '🐅', factHi: 'बाघ हमारा राष्ट्रीय पशु है।' },
      { id: 'a4', nameEn: 'Dog', nameHi: 'कुत्ता', pronunciationHi: 'कुत्ता', icon: '🐶', factHi: 'कुत्ता वफ़ादार दोस्त होता है।' },
      { id: 'a5', nameEn: 'Cat', nameHi: 'बिल्ली', pronunciationHi: 'बिल्ली', icon: '🐱', factHi: 'बिल्ली म्याऊं-म्याऊं करती है।' },
      { id: 'a6', nameEn: 'Cow', nameHi: 'गाय', pronunciationHi: 'गौ माता', icon: '🐄', factHi: 'गाय हमें मीठा और सेहतमंद दूध देती है।' },
      { id: 'a7', nameEn: 'Monkey', nameHi: 'बंदर', pronunciationHi: 'बंदर', icon: '🐒', factHi: 'बंदर पेड़ों पर कूदते हैं और केला खाते हैं।' },
      { id: 'a8', nameEn: 'Horse', nameHi: 'घोड़ा', pronunciationHi: 'घोड़ा', icon: '🐴', factHi: 'घोड़ा बहुत तेज़ दौड़ता है।' },
    ]
  },
  fruits: {
    titleHi: 'स्वादिष्ट फल',
    titleEn: 'Fruits',
    icon: '🍎',
    items: [
      { id: 'f1', nameEn: 'Apple', nameHi: 'सेब', pronunciationHi: 'सेब', icon: '🍎', factHi: 'एक सेब रोज़ खाओ, डॉक्टर को दूर भगाओ।' },
      { id: 'f2', nameEn: 'Mango', nameHi: 'आम', pronunciationHi: 'आम फलों का राजा', icon: '🥭', factHi: 'आम फलों का राजा और भारत का राष्ट्रीय फल है।' },
      { id: 'f3', nameEn: 'Banana', nameHi: 'केला', pronunciationHi: 'केला', icon: '🍌', factHi: 'केला खाने से तुरंत ताक़त मिलती है।' },
      { id: 'f4', nameEn: 'Orange', nameHi: 'संतरा', pronunciationHi: 'संतरा', icon: '🍊', factHi: 'संतरे में भरपूर विटामिन C होता है।' },
      { id: 'f5', nameEn: 'Grapes', nameHi: 'अंगूर', pronunciationHi: 'अंगूर', icon: '🍇', factHi: 'अंगूर मीठे-खट्टे गुच्छों में उगते हैं।' },
      { id: 'f6', nameEn: 'Watermelon', nameHi: 'तरबूज', pronunciationHi: 'तरबूज', icon: '🍉', factHi: 'तरबूज में 90% पानी होता है।' },
      { id: 'f7', nameEn: 'Papaya', nameHi: 'पपीता', pronunciationHi: 'पपीता', icon: '🍈', factHi: 'पपीता पेट और आँखों के लिए बहुत अच्छा है।' },
    ]
  },
  vegetables: {
    titleHi: 'हरी सब्ज़ियाँ',
    titleEn: 'Vegetables',
    icon: '🥦',
    items: [
      { id: 'v1', nameEn: 'Potato', nameHi: 'आलू', pronunciationHi: 'आलू', icon: '🥔', factHi: 'आलू सभी सब्ज़ियों का राजा माना जाता है।' },
      { id: 'v2', nameEn: 'Tomato', nameHi: 'टमाटर', pronunciationHi: 'टमाटर', icon: '🍅', factHi: 'लाल टमाटर में बहुत सारे पोषक तत्व होते हैं।' },
      { id: 'v3', nameEn: 'Carrot', nameHi: 'गाजर', pronunciationHi: 'गाजर', icon: '🥕', factHi: 'गाजर खाने से आँखों की रोशनी तेज़ होती है।' },
      { id: 'v4', nameEn: 'Peas', nameHi: 'मटर', pronunciationHi: 'मटर', icon: '🫛', factHi: 'हरी मटर के छोटे-छोटे दाने बड़े मीठे होते हैं।' },
      { id: 'v5', nameEn: 'Spinach', nameHi: 'पालक', pronunciationHi: 'पालक', icon: '🥬', factHi: 'पालक में आयरन होता है जो ताक़तवर बनाता है।' },
      { id: 'v6', nameEn: 'Brinjal', nameHi: 'बैंगन', pronunciationHi: 'बैंगन', icon: '🍆', factHi: 'बैंगन के सिर पर सुंदर मुकुट होता है।' },
    ]
  },
  bodyparts: {
    titleHi: 'शरीर के अंग',
    titleEn: 'Body Parts',
    icon: '👀',
    items: [
      { id: 'b1', nameEn: 'Eyes', nameHi: 'आँखें', pronunciationHi: 'आँखें', icon: '👀', factHi: 'हम अपनी आँखों से दुनिया देखते हैं।' },
      { id: 'b2', nameEn: 'Ears', nameHi: 'कान', pronunciationHi: 'कान', icon: '👂', factHi: 'हम अपने कानों से मीठी बातें और संगीत सुनते हैं।' },
      { id: 'b3', nameEn: 'Nose', nameHi: 'नाक', pronunciationHi: 'नाक', icon: '👃', factHi: 'नाक से हम खुशबू और बदबू पहचानते हैं।' },
      { id: 'b4', nameEn: 'Mouth / Tongue', nameHi: 'मुँह और जीभ', pronunciationHi: 'जीभ', icon: '👅', factHi: 'जीभ से हमें खाने का स्वाद पता चलता है।' },
      { id: 'b5', nameEn: 'Hands', nameHi: 'हाथ', pronunciationHi: 'हाथ', icon: '🙌', factHi: 'हाथों से हम ताली बजाते हैं और लिखते हैं।' },
      { id: 'b6', nameEn: 'Legs', nameHi: 'पैर', pronunciationHi: 'पैर', icon: '🦵', factHi: 'पैरों से हम दौड़ते, कूदते और चलते हैं।' },
      { id: 'b7', nameEn: 'Teeth', nameHi: 'दाँत', pronunciationHi: 'दाँत', icon: '🦷', factHi: 'दाँतों से हम खाना चबाते हैं। रोज़ ब्रश करो!' },
    ]
  },
  traffic: {
    titleHi: 'ट्रैफ़िक बत्ती व नियम',
    titleEn: 'Traffic Lights',
    icon: '🚦',
    items: [
      { id: 't1', nameEn: 'Red Light (Stop)', nameHi: 'लाल बत्ती (रुको)', pronunciationHi: 'लाल बत्ती - रुको', icon: '🔴', factHi: 'लाल बत्ती जलने पर गाड़ियाँ रुक जाती हैं।' },
      { id: 't2', nameEn: 'Yellow Light (Wait)', nameHi: 'पीली बत्ती (तैयार हो)', pronunciationHi: 'पीली बत्ती - तैयार हो जाओ', icon: '🟡', factHi: 'पीली बत्ती का मतलब है चलने के लिए तैयार हो।' },
      { id: 't3', nameEn: 'Green Light (Go)', nameHi: 'हरी बत्ती (चलो)', pronunciationHi: 'हरी बत्ती - चलो', icon: '🟢', factHi: 'हरी बत्ती जलने पर आगे बढ़ो।' },
      { id: 't4', nameEn: 'Zebra Crossing', nameHi: 'ज़ेब्रा क्रॉसिंग', pronunciationHi: 'ज़ेब्रा क्रॉसिंग', icon: '🦓', factHi: 'सड़क हमेशा ज़ेब्रा क्रॉसिंग से पार करो।' },
      { id: 't5', nameEn: 'Helmet & Seatbelt', nameHi: 'हेलमेट और सीटबेल्ट', pronunciationHi: 'सुरक्षा नियम', icon: '🪖', factHi: 'बाइक पर हेलमेट और कार में सीटबेल्ट ज़रूरी है!' },
    ]
  },
  habits: {
    titleHi: 'अच्छी आदतें',
    titleEn: 'Good Habits',
    icon: '🌟',
    items: [
      { id: 'h1', nameEn: 'Brush Twice Daily', nameHi: 'दिन में 2 बार ब्रश', pronunciationHi: 'ब्रश करो', icon: '🪥', factHi: 'सुबह उठकर और रात को सोने से पहले ब्रश करें।' },
      { id: 'h2', nameEn: 'Wash Hands', nameHi: 'हाथ धोना', pronunciationHi: 'हाथ धोएं', icon: '🧼', factHi: 'खाना खाने से पहले साबुन से हाथ धोएं।' },
      { id: 'h3', nameEn: 'Wake Up Early', nameHi: 'सुबह जल्दी उठना', pronunciationHi: 'जल्दी उठो', icon: '🌅', factHi: 'सुबह जल्दी उठने से दिन ऊर्जावान रहता है।' },
      { id: 'h4', nameEn: 'Drink Pure Water', nameHi: 'खूब पानी पीना', pronunciationHi: 'पानी पियो', icon: '💧', factHi: 'दिनभर में 6 से 8 गिलास पानी पिएं।' },
      { id: 'h5', nameEn: 'Sleep on Time', nameHi: 'समय पर सोना', pronunciationHi: 'समय पर सोएं', icon: '😴', factHi: 'बच्चों को 8-9 घंटे की नींद ज़रूर लेनी चाहिए।' },
    ]
  },
  manners: {
    titleHi: 'जादुई शिष्टाचार',
    titleEn: 'Basic Manners',
    icon: '🤝',
    items: [
      { id: 'm1', nameEn: 'Please', nameHi: 'कृपया (Please)', pronunciationHi: 'कृपया', icon: '🙏', factHi: 'किसी से कुछ मांगते समय कृपया कहें।' },
      { id: 'm2', nameEn: 'Thank You', nameHi: 'धन्यवाद (Thank You)', pronunciationHi: 'धन्यवाद', icon: '💖', factHi: 'कोई मदद करे तो धन्यवाद ज़रूर बोलें।' },
      { id: 'm3', nameEn: 'Sorry', nameHi: 'माफ़ कीजिए (Sorry)', pronunciationHi: 'माफ़ कीजिए', icon: '🙇', factHi: 'गलती होने पर तुरंत सॉरी बोलें।' },
      { id: 'm4', nameEn: 'Sharing is Caring', nameHi: 'बाँटकर खाना', pronunciationHi: 'बाँटना सीखें', icon: '🎁', factHi: 'दोस्तों के साथ खिलौने और खाना शेयर करें।' },
    ]
  },
  weather: {
    titleHi: 'मौसम और ऋतुएँ',
    titleEn: 'Weather & Seasons',
    icon: '⛅',
    items: [
      { id: 'w1', nameEn: 'Sunny Day', nameHi: 'धूप वाला दिन', pronunciationHi: 'धूप', icon: '☀️', factHi: 'सूरज चमकता है और दिन गरम होता है।' },
      { id: 'w2', nameEn: 'Rainy Day', nameHi: 'बारिश का दिन', pronunciationHi: 'बारिश', icon: '🌧️', factHi: 'काले बादल आते हैं और छम-छम पानी बरसता है।' },
      { id: 'w3', nameEn: 'Cloudy Day', nameHi: 'बादल छाए रहना', pronunciationHi: 'बादल', icon: '☁️', factHi: 'आसमान में रुई जैसे सफ़ेद बादल तैरते हैं।' },
      { id: 'w4', nameEn: 'Windy Day', nameHi: 'तेज़ हवा', pronunciationHi: 'हवा', icon: '💨', factHi: 'हवा चलने पर पतंग उड़ाई जाती है।' },
      { id: 'w5', nameEn: 'Snowy / Winter', nameHi: 'बर्फ़बारी / सर्दी', pronunciationHi: 'बर्फ़', icon: '❄️', factHi: 'सर्दियों में स्वेटर और मफ़लर पहनते हैं।' },
    ]
  },
  household: {
    titleHi: 'घर की उपयोगी चीजें',
    titleEn: 'Household Objects',
    icon: '🏠',
    items: [
      { id: 'hh1', nameEn: 'Clock', nameHi: 'दीवार घड़ी', pronunciationHi: 'घड़ी', icon: '🕐', factHi: 'घड़ी हमें समय बताती है।' },
      { id: 'hh2', nameEn: 'Fan', nameHi: 'पंखा', pronunciationHi: 'पंखा', icon: '🪭', factHi: 'पंखा हमें ठंडी हवा देता है।' },
      { id: 'hh3', nameEn: 'Bed', nameHi: 'बिस्तर', pronunciationHi: 'बिस्तर', icon: '🛏️', factHi: 'बिस्तर पर हम आराम से सोते हैं।' },
      { id: 'hh4', nameEn: 'Chair & Table', nameHi: 'कुर्सी और मेज़', pronunciationHi: 'कुर्सी मेज़', icon: '🪑', factHi: 'कुर्सी पर बैठकर हम पढ़ाई करते हैं।' },
      { id: 'hh5', nameEn: 'Lamp', nameHi: 'टेबल लैंप', pronunciationHi: 'लैंप', icon: '💡', factHi: 'लैंप रात को पढ़ने में रोशनी देता है।' },
    ]
  },
  school: {
    titleHi: 'स्कूल की चीजें',
    titleEn: 'School Objects',
    icon: '🎒',
    items: [
      { id: 'sc1', nameEn: 'School Bag', nameHi: 'बस्ता / बैग', pronunciationHi: 'स्कूल बैग', icon: '🎒', factHi: 'बैग में हम अपनी किताबें और पेंसिल रखते हैं।' },
      { id: 'sc2', nameEn: 'Pencil', nameHi: 'पेंसिल', pronunciationHi: 'पेंसिल', icon: '✏️', factHi: 'पेंसिल से हम सुंदर अक्षर लिखते हैं।' },
      { id: 'sc3', nameEn: 'Eraser', nameHi: 'रबर / इरेज़र', pronunciationHi: 'इरेज़र', icon: '🧼', factHi: 'इरेज़र से हम गलतियाँ साफ़ करते हैं।' },
      { id: 'sc4', nameEn: 'Ruler', nameHi: 'स्केल / फुट्टा', pronunciationHi: 'स्केल', icon: '📏', factHi: 'स्केल से हम सीधी रेखा खींचते हैं।' },
      { id: 'sc5', nameEn: 'Book', nameHi: 'किताब', pronunciationHi: 'किताब', icon: '📚', factHi: 'किताबों से हमें नया ज्ञान मिलता है।' },
    ]
  }
};
