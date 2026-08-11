import { WritingItem, WritingStroke } from '../../types';

// Complete English Uppercase A-Z list
const ENGLISH_UPPER_DATA: Array<{ char: string; phonetic: string; hi: string; word: string; wordHi: string; emoji: string }> = [
  { char: 'A', phonetic: 'Ay', hi: 'ए', word: 'Apple', wordHi: 'सेब', emoji: '🍎' },
  { char: 'B', phonetic: 'Bee', hi: 'बी', word: 'Ball', wordHi: 'गेंद', emoji: '⚽' },
  { char: 'C', phonetic: 'See', hi: 'सी', word: 'Cat', wordHi: 'बिल्ली', emoji: '🐱' },
  { char: 'D', phonetic: 'Dee', hi: 'डी', word: 'Dog', wordHi: 'कुत्ता', emoji: '🐶' },
  { char: 'E', phonetic: 'Ee', hi: 'ई', word: 'Elephant', wordHi: 'हाथी', emoji: '🐘' },
  { char: 'F', phonetic: 'Eff', hi: 'एफ़', word: 'Fish', wordHi: 'मछली', emoji: '🐟' },
  { char: 'G', phonetic: 'Jee', hi: 'जी', word: 'Grapes', wordHi: 'अंगूर', emoji: '🍇' },
  { char: 'H', phonetic: 'Aitch', hi: 'एच', word: 'Hat', wordHi: 'टोपी', emoji: '🎩' },
  { char: 'I', phonetic: 'Eye', hi: 'आई', word: 'Ice Cream', wordHi: 'आइसक्रीम', emoji: '🍦' },
  { char: 'J', phonetic: 'Jay', hi: 'जे', word: 'Jug', wordHi: 'जग', emoji: '🫖' },
  { char: 'K', phonetic: 'Kay', hi: 'के', word: 'Kite', wordHi: 'पतंग', emoji: '🪁' },
  { char: 'L', phonetic: 'Ell', hi: 'एल', word: 'Lion', wordHi: 'शेर', emoji: '🦁' },
  { char: 'M', phonetic: 'Em', hi: 'एम', word: 'Monkey', wordHi: 'बंदर', emoji: '🐒' },
  { char: 'N', phonetic: 'En', hi: 'एन', word: 'Nest', wordHi: 'घोंसला', emoji: '🪺' },
  { char: 'O', phonetic: 'Oh', hi: 'ओ', word: 'Orange', wordHi: 'संतरा', emoji: '🍊' },
  { char: 'P', phonetic: 'Pee', hi: 'पी', word: 'Parrot', wordHi: 'तोता', emoji: '🦜' },
  { char: 'Q', phonetic: 'Cue', hi: 'क्यू', word: 'Queen', wordHi: 'रानी', emoji: '👑' },
  { char: 'R', phonetic: 'Arr', hi: 'आर', word: 'Rabbit', wordHi: 'खरगोश', emoji: '🐰' },
  { char: 'S', phonetic: 'Ess', hi: 'एस', word: 'Sun', wordHi: 'सूरज', emoji: '☀️' },
  { char: 'T', phonetic: 'Tee', hi: 'टी', word: 'Tree', wordHi: 'पेड़', emoji: '🌳' },
  { char: 'U', phonetic: 'You', hi: 'यू', word: 'Umbrella', wordHi: 'छाता', emoji: '☂️' },
  { char: 'V', phonetic: 'Vee', hi: 'वी', word: 'Van', wordHi: 'गाड़ी', emoji: '🚐' },
  { char: 'W', phonetic: 'Double-U', hi: 'डब्लू', word: 'Watch', wordHi: 'घड़ी', emoji: '⌚' },
  { char: 'X', phonetic: 'Ex', hi: 'एक्स', word: 'Xylophone', wordHi: 'जलतरंग', emoji: '🎶' },
  { char: 'Y', phonetic: 'Why', hi: 'वाई', word: 'Yacht', wordHi: 'नाव', emoji: '⛵' },
  { char: 'Z', phonetic: 'Zed', hi: 'ज़ेड', word: 'Zebra', wordHi: 'ज़ेबरा', emoji: '🦓' },
];

// Complete Hindi Swar
const HINDI_SWAR_DATA = [
  { char: 'अ', word: 'अनार', emoji: '🍎' },
  { char: 'आ', word: 'आम', emoji: '🥭' },
  { char: 'इ', word: 'इमली', emoji: '🫘' },
  { char: 'ई', word: 'ईख', emoji: '🎋' },
  { char: 'उ', word: 'उल्लू', emoji: '🦉' },
  { char: 'ऊ', word: 'ऊन', emoji: '🧶' },
  { char: 'ऋ', word: 'ऋषि', emoji: '🧘' },
  { char: 'ए', word: 'एड़ी', emoji: '🦶' },
  { char: 'ऐ', word: 'ऐनक', emoji: '👓' },
  { char: 'ओ', word: 'ओखली', emoji: '🥣' },
  { char: 'औ', word: 'औरत', emoji: '👩' },
  { char: 'अं', word: 'अंगूर', emoji: '🍇' },
  { char: 'अः', word: 'खाली', emoji: '✨' },
];

// Complete Hindi Vyanjan
const HINDI_VYANJAN_DATA = [
  { char: 'क', word: 'कबूतर', emoji: '🕊️' },
  { char: 'ख', word: 'खरगोश', emoji: '🐇' },
  { char: 'ग', word: 'गमला', emoji: '🪴' },
  { char: 'घ', word: 'घर', emoji: '🏠' },
  { char: 'ङ', word: 'खाली', emoji: '✨' },
  { char: 'च', word: 'चम्मच', emoji: '🥄' },
  { char: 'छ', word: 'छाता', emoji: '☂️' },
  { char: 'ज', word: 'जहाज', emoji: '🚢' },
  { char: 'झ', word: 'झंडा', emoji: '🇮🇳' },
  { char: 'ञ', word: 'खाली', emoji: '✨' },
  { char: 'ट', word: 'टमाटर', emoji: '🍅' },
  { char: 'ठ', word: 'ठठेरा', emoji: '🔨' },
  { char: 'ड', word: 'डमरू', emoji: '🪘' },
  { char: 'ढ', word: 'ढक्कन', emoji: '🫙' },
  { char: 'ण', word: 'बाण', emoji: '🏹' },
  { char: 'त', word: 'तरबूज', emoji: '🍉' },
  { char: 'थ', word: 'थर्मस', emoji: '🍶' },
  { char: 'द', word: 'दवात', emoji: '🖋️' },
  { char: 'ध', word: 'धनुष', emoji: '🏹' },
  { char: 'न', word: 'नल', emoji: '🚰' },
  { char: 'प', word: 'पतंग', emoji: '🪁' },
  { char: 'फ', word: 'फल', emoji: '🍎' },
  { char: 'ब', word: 'बस', emoji: '🚌' },
  { char: 'भ', word: 'भालू', emoji: '🐻' },
  { char: 'म', word: 'मछली', emoji: '🐟' },
  { char: 'य', word: 'यज्ञ', emoji: '🔥' },
  { char: 'र', word: 'रथ', emoji: '🛞' },
  { char: 'ल', word: 'लड्डू', emoji: '🟡' },
  { char: 'व', word: 'वक', emoji: '🦢' },
  { char: 'श', word: 'शलजम', emoji: '🧅' },
  { char: 'ष', word: 'षट्कोण', emoji: '⬡' },
  { char: 'स', word: 'सेब', emoji: '🍎' },
  { char: 'ह', word: 'हाथी', emoji: '🐘' },
  { char: 'क्ष', word: 'क्षत्रिय', emoji: '⚔️' },
  { char: 'त्र', word: 'त्रिशूल', emoji: '🔱' },
  { char: 'ज्ञ', word: 'ज्ञानी', emoji: '📚' },
];

// English Simple Words
const ENGLISH_WORDS_DATA = [
  { char: 'CAT', hi: 'कैट (बिल्ली)', word: 'Cat', emoji: '🐱' },
  { char: 'DOG', hi: 'डॉग (कुत्ता)', word: 'Dog', emoji: '🐶' },
  { char: 'SUN', hi: 'सन (सूरज)', word: 'Sun', emoji: '☀️' },
  { char: 'BALL', hi: 'बॉल (गेंद)', word: 'Ball', emoji: '⚽' },
  { char: 'TREE', hi: 'ट्री (पेड़)', word: 'Tree', emoji: '🌳' },
  { char: 'FISH', hi: 'फिश (मछली)', word: 'Fish', emoji: '🐟' },
  { char: 'BIRD', hi: 'बर्ड (चिड़िया)', word: 'Bird', emoji: '🐦' },
  { char: 'STAR', hi: 'स्टार (तारा)', word: 'Star', emoji: '⭐' },
  { char: 'BOOK', hi: 'बुक (किताब)', word: 'Book', emoji: '📖' },
  { char: 'CAR', hi: 'कार (गाड़ी)', word: 'Car', emoji: '🚗' },
  { char: 'MILK', hi: 'मिल्क (दूध)', word: 'Milk', emoji: '🥛' },
  { char: 'CUP', hi: 'कप (प्याला)', word: 'Cup', emoji: '☕' },
  { char: 'APPLE', hi: 'एप्पल (सेब)', word: 'Apple', emoji: '🍎' },
  { char: 'MOON', hi: 'मून (चाँद)', word: 'Moon', emoji: '🌙' },
  { char: 'HOME', hi: 'होम (घर)', word: 'Home', emoji: '🏠' },
];

// Hindi Simple Words
const HINDI_WORDS_DATA = [
  { char: 'घर', hi: 'घर (Home)', word: 'Home', emoji: '🏠' },
  { char: 'जल', hi: 'जल (Water)', word: 'Water', emoji: '💧' },
  { char: 'फल', hi: 'फल (Fruit)', word: 'Fruit', emoji: '🍎' },
  { char: 'कमल', hi: 'कमल (Lotus)', word: 'Lotus', emoji: '🪷' },
  { char: 'नल', hi: 'नल (Tap)', word: 'Tap', emoji: '🚰' },
  { char: 'बस', hi: 'बस (Bus)', word: 'Bus', emoji: '🚌' },
  { char: 'आम', hi: 'आम (Mango)', word: 'Mango', emoji: '🥭' },
  { char: 'कलम', hi: 'कलम (Pen)', word: 'Pen', emoji: '✒️' },
  { char: 'मटर', hi: 'मटर (Pea)', word: 'Pea', emoji: '🫛' },
  { char: 'तारा', hi: 'तारा (Star)', word: 'Star', emoji: '⭐' },
  { char: 'तितली', hi: 'तितली (Butterfly)', word: 'Butterfly', emoji: '🦋' },
  { char: 'पतंग', hi: 'पतंग (Kite)', word: 'Kite', emoji: '🪁' },
  { char: 'सेब', hi: 'सेब (Apple)', word: 'Apple', emoji: '🍎' },
  { char: 'मोर', hi: 'मोर (Peacock)', word: 'Peacock', emoji: '🦚' },
  { char: 'सूरज', hi: 'सूरज (Sun)', word: 'Sun', emoji: '☀️' },
];

// Numbers Data (0 to 20, 30, 40, 50, 60, 70, 80, 90, 100)
const NUMBERS_DATA = [
  { num: '0', hi: 'शून्य (Zero)', word: 'Zero', emoji: '⭕' },
  { num: '1', hi: 'एक (One)', word: 'One Sun', emoji: '☀️' },
  { num: '2', hi: 'दो (Two)', word: 'Two Ducks', emoji: '🦆' },
  { num: '3', hi: 'तीन (Three)', word: 'Three Butterflies', emoji: '🦋' },
  { num: '4', hi: 'चार (Four)', word: 'Four Clovers', emoji: '🍀' },
  { num: '5', hi: 'पाँच (Five)', word: 'Five Stars', emoji: '⭐' },
  { num: '6', hi: 'छह (Six)', word: 'Six Dice', emoji: '🎲' },
  { num: '7', hi: 'सात (Seven)', word: 'Seven Colors', emoji: '🌈' },
  { num: '8', hi: 'आठ (Eight)', word: 'Eight Octopus Legs', emoji: '🐙' },
  { num: '9', hi: 'नौ (Nine)', word: 'Nine Balloons', emoji: '🎈' },
  { num: '10', hi: 'दस (Ten)', word: 'Ten Fingers', emoji: '🔟' },
  { num: '11', hi: 'ग्यारह (Eleven)', word: 'Eleven', emoji: '🌟' },
  { num: '12', hi: 'बारह (Twelve)', word: 'Twelve', emoji: '🌟' },
  { num: '13', hi: 'तेरह (Thirteen)', word: 'Thirteen', emoji: '🌟' },
  { num: '14', hi: 'चौदह (Fourteen)', word: 'Fourteen', emoji: '🌟' },
  { num: '15', hi: 'पंद्रह (Fifteen)', word: 'Fifteen', emoji: '🌟' },
  { num: '16', hi: 'सोलह (Sixteen)', word: 'Sixteen', emoji: '🌟' },
  { num: '17', hi: 'सत्रह (Seventeen)', word: 'Seventeen', emoji: '🌟' },
  { num: '18', hi: 'अठारह (Eighteen)', word: 'Eighteen', emoji: '🌟' },
  { num: '19', hi: 'उन्नीस (Nineteen)', word: 'Nineteen', emoji: '🌟' },
  { num: '20', hi: 'बीस (Twenty)', word: 'Twenty', emoji: '🎯' },
  { num: '30', hi: 'तीस (Thirty)', word: 'Thirty', emoji: '🎯' },
  { num: '40', hi: 'चालीस (Forty)', word: 'Forty', emoji: '🎯' },
  { num: '50', hi: 'पचास (Fifty)', word: 'Fifty', emoji: '🪙' },
  { num: '60', hi: 'साठ (Sixty)', word: 'Sixty', emoji: '🪙' },
  { num: '70', hi: 'सत्तर (Seventy)', word: 'Seventy', emoji: '🪙' },
  { num: '80', hi: 'अस्सी (Eighty)', word: 'Eighty', emoji: '🪙' },
  { num: '90', hi: 'नब्बे (Ninety)', word: 'Ninety', emoji: '🪙' },
  { num: '100', hi: 'सौ (Hundred)', word: 'One Hundred', emoji: '💯' },
];

export const getAllWritingItems = (): WritingItem[] => {
  const items: WritingItem[] = [];

  // English Upper
  ENGLISH_UPPER_DATA.forEach(d => {
    items.push({
      id: `en_upper_${d.char}`,
      char: d.char,
      title: d.char,
      titleHi: `${d.hi} (${d.char})`,
      category: 'english-upper',
      pronunciationEn: d.phonetic,
      pronunciationHi: `${d.hi} (${d.word})`,
      meaningEn: `${d.char} for ${d.word}`,
      meaningHi: `${d.char} से ${d.word} (${d.wordHi})`,
      imageEmoji: d.emoji,
      strokes: [
        { id: 1, points: [{x:140, y:50}, {x:90, y:150}, {x:190, y:150}, {x:140, y:50}] }
      ]
    });
  });

  // English Lower
  ENGLISH_UPPER_DATA.forEach(d => {
    const lower = d.char.toLowerCase();
    items.push({
      id: `en_lower_${lower}`,
      char: lower,
      title: lower,
      titleHi: `छोटा ${lower}`,
      category: 'english-lower',
      pronunciationEn: d.phonetic.toLowerCase(),
      pronunciationHi: `छोटा ${d.hi} (${d.word})`,
      meaningEn: `${lower} for ${d.word}`,
      meaningHi: `${lower} से ${d.word}`,
      imageEmoji: d.emoji,
      strokes: [
        { id: 1, points: [{x:140, y:80}, {x:90, y:140}, {x:190, y:140}, {x:140, y:80}] }
      ]
    });
  });

  // English Words
  ENGLISH_WORDS_DATA.forEach(d => {
    items.push({
      id: `en_word_${d.char}`,
      char: d.char,
      title: d.char,
      titleHi: d.hi,
      category: 'english-words',
      pronunciationEn: d.word,
      pronunciationHi: d.hi,
      meaningEn: d.word,
      meaningHi: `${d.char} (${d.hi})`,
      imageEmoji: d.emoji,
      strokes: [
        { id: 1, points: [{x:60, y:110}, {x:140, y:110}, {x:220, y:110}] }
      ]
    });
  });

  // Hindi Swar
  HINDI_SWAR_DATA.forEach(d => {
    items.push({
      id: `hi_swar_${d.char}`,
      char: d.char,
      title: d.char,
      titleHi: `${d.char} (${d.word})`,
      category: 'hindi-swar',
      pronunciationEn: d.char,
      pronunciationHi: `${d.char} (${d.word})`,
      meaningEn: d.word,
      meaningHi: `${d.char} से ${d.word}`,
      imageEmoji: d.emoji,
      strokes: [
        { id: 1, points: [{x:80, y:65}, {x:140, y:65}, {x:80, y:115}, {x:140, y:165}, {x:80, y:165}] }
      ]
    });
  });

  // Hindi Vyanjan
  HINDI_VYANJAN_DATA.forEach(d => {
    items.push({
      id: `hi_vyanjan_${d.char}`,
      char: d.char,
      title: d.char,
      titleHi: `${d.char} (${d.word})`,
      category: 'hindi-vyanjan',
      pronunciationEn: d.char,
      pronunciationHi: `${d.char} (${d.word})`,
      meaningEn: d.word,
      meaningHi: `${d.char} से ${d.word}`,
      imageEmoji: d.emoji,
      strokes: [
        { id: 1, points: [{x:60, y:45}, {x:220, y:45}, {x:140, y:45}, {x:140, y:180}] }
      ]
    });
  });

  // Hindi Words
  HINDI_WORDS_DATA.forEach(d => {
    items.push({
      id: `hi_word_${d.char}`,
      char: d.char,
      title: d.char,
      titleHi: d.hi,
      category: 'hindi-words',
      pronunciationEn: d.word,
      pronunciationHi: d.hi,
      meaningEn: d.word,
      meaningHi: d.hi,
      imageEmoji: d.emoji,
      strokes: [
        { id: 1, points: [{x:40, y:45}, {x:240, y:45}, {x:100, y:110}, {x:180, y:110}] }
      ]
    });
  });

  // Numbers
  NUMBERS_DATA.forEach(d => {
    items.push({
      id: `num_${d.num}`,
      char: d.num,
      title: d.num,
      titleHi: d.hi,
      category: 'numbers',
      pronunciationEn: d.word,
      pronunciationHi: d.hi,
      meaningEn: d.word,
      meaningHi: d.hi,
      imageEmoji: d.emoji,
      strokes: [
        { id: 1, points: [{x:140, y:40}, {x:80, y:110}, {x:140, y:180}, {x:200, y:110}] }
      ]
    });
  });

  return items;
};

export const ALL_WRITING_ITEMS = getAllWritingItems();
