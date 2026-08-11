import { DrawingLesson } from '../../types';

export const DRAWING_LESSONS: DrawingLesson[] = [
  {
    id: 'lesson_apple',
    title: 'Apple',
    titleHi: 'सेब (Apple)',
    icon: '🍎',
    category: 'simple',
    steps: [
      {
        stepNumber: 1,
        instructionHi: 'पहले एक गोल या हल्का अंडाकार गोला बनाओ।',
        instructionEn: 'First draw a round circle shape.',
        path: 'M 100 60 C 50 60 40 160 100 170 C 160 160 150 60 100 60',
        color: '#EF4444',
      },
      {
        stepNumber: 2,
        instructionHi: 'अब ऊपर की तरफ एक छोटी डंडी (stem) खींचो।',
        instructionEn: 'Now draw a small stem on top.',
        path: 'M 100 60 C 100 35 110 30 115 25',
        color: '#78350F',
      },
      {
        stepNumber: 3,
        instructionHi: 'अब डंडी के साथ एक सुंदर हरा पत्ता बनाओ! 🍃',
        instructionEn: 'Now add a pretty green leaf!',
        path: 'M 115 35 C 135 25 150 40 115 45 Z',
        color: '#10B981',
      },
    ]
  },
  {
    id: 'lesson_ball',
    title: 'Ball',
    titleHi: 'गेंद (Ball)',
    icon: '⚽',
    category: 'simple',
    steps: [
      {
        stepNumber: 1,
        instructionHi: 'पहले एक बड़ा गोल circle बनाओ।',
        instructionEn: 'Draw a big round circle.',
        path: 'M 100 30 C 145 30 170 55 170 100 C 170 145 145 170 100 170 C 55 170 30 145 30 100 C 30 55 55 30 100 30',
        color: '#3B82F6',
      },
      {
        stepNumber: 2,
        instructionHi: 'अब गेंद के अंदर बाईं ओर एक घुमावदार रेखा खींचो।',
        instructionEn: 'Draw a curved line inside on the left.',
        path: 'M 75 35 C 45 65 45 135 75 165',
        color: '#EF4444',
      },
      {
        stepNumber: 3,
        instructionHi: 'अब दाईं ओर भी एक घुमावदार रेखा बनाओ!',
        instructionEn: 'Draw another curved line on the right!',
        path: 'M 125 35 C 155 65 155 135 125 165',
        color: '#F59E0B',
      },
    ]
  },
  {
    id: 'lesson_sun',
    title: 'Sun',
    titleHi: 'सूरज (Sun)',
    icon: '☀️',
    category: 'nature',
    steps: [
      {
        stepNumber: 1,
        instructionHi: 'बीच में एक गोल घेरा बनाओ।',
        instructionEn: 'Draw a circle in the center.',
        path: 'M 100 65 C 120 65 135 80 135 100 C 135 120 120 135 100 135 C 80 135 65 120 65 100 C 65 80 80 65 100 65',
        color: '#F59E0B',
      },
      {
        stepNumber: 2,
        instructionHi: 'अब चारों तरफ सूरज की किरणें (Rays) खींचो!',
        instructionEn: 'Now draw shining sun rays all around!',
        path: 'M 100 45 L 100 25 M 100 155 L 100 175 M 45 100 L 25 100 M 155 100 L 175 100 M 60 60 L 45 45 M 140 140 L 155 155 M 140 60 L 155 45 M 60 140 L 45 155',
        color: '#EA580C',
      },
      {
        stepNumber: 3,
        instructionHi: 'अब सूरज की प्यारी मुस्कान और दो आँखें बनाओ! 😊',
        instructionEn: 'Draw cute eyes and a cheerful smile!',
        path: 'M 88 95 A 2 2 0 1 1 88 94 M 112 95 A 2 2 0 1 1 112 94 M 88 112 Q 100 125 112 112',
        color: '#78350F',
      },
    ]
  },
  {
    id: 'lesson_flower',
    title: 'Flower',
    titleHi: 'फूल (Flower)',
    icon: '🌸',
    category: 'nature',
    steps: [
      {
        stepNumber: 1,
        instructionHi: 'पहले बीच में एक छोटा गोल बनाओ।',
        instructionEn: 'Draw a small center circle.',
        path: 'M 100 85 C 110 85 115 90 115 100 C 115 110 110 115 100 115 C 90 115 85 110 85 100 C 85 90 90 85 100 85',
        color: '#F59E0B',
      },
      {
        stepNumber: 2,
        instructionHi: 'अब चारों तरफ 5 सुंदर पंखुड़ियाँ बनाओ।',
        instructionEn: 'Draw 5 flower petals around the center.',
        path: 'M 100 85 C 80 50 120 50 100 85 M 115 90 C 150 75 150 115 115 105 M 110 115 C 135 150 95 150 100 115 M 85 105 C 50 115 50 75 85 90',
        color: '#EC4899',
      },
      {
        stepNumber: 3,
        instructionHi: 'अब नीचे सीधी डंडी और पत्ता बनाओ! 🌺',
        instructionEn: 'Draw stem and a leaf at the bottom!',
        path: 'M 100 125 L 100 180 M 100 150 Q 130 140 125 160 Q 105 160 100 150',
        color: '#10B981',
      },
    ]
  },
  {
    id: 'lesson_tree',
    title: 'Tree',
    titleHi: 'पेड़ (Tree)',
    icon: '🌳',
    category: 'nature',
    steps: [
      {
        stepNumber: 1,
        instructionHi: 'पहले पेड़ का भूरा तना (Trunk) बनाओ।',
        instructionEn: 'Draw the brown trunk of the tree.',
        path: 'M 85 180 L 90 110 L 110 110 L 115 180 Z',
        color: '#78350F',
      },
      {
        stepNumber: 2,
        instructionHi: 'अब ऊपर बादलों जैसा हरा घेरा बनाओ।',
        instructionEn: 'Draw fluffy green cloud leaves on top.',
        path: 'M 90 110 C 50 110 40 70 70 50 C 70 30 130 30 130 50 C 160 70 150 110 110 110 Z',
        color: '#10B981',
      },
    ]
  },
  {
    id: 'lesson_house',
    title: 'House',
    titleHi: 'घर (House)',
    icon: '🏠',
    category: 'objects',
    steps: [
      {
        stepNumber: 1,
        instructionHi: 'पहले नीचे एक चौकोर डिब्बा बनाओ।',
        instructionEn: 'Draw a square box for the house.',
        path: 'M 60 95 L 140 95 L 140 175 L 60 175 Z',
        color: '#3B82F6',
      },
      {
        stepNumber: 2,
        instructionHi: 'अब ऊपर त्रिकोण जैसी छत बनाओ।',
        instructionEn: 'Draw a triangular roof on top.',
        path: 'M 50 95 L 100 45 L 150 95 Z',
        color: '#EF4444',
      },
      {
        stepNumber: 3,
        instructionHi: 'अब घर का दरवाज़ा और खिड़की बनाओ! 🏡',
        instructionEn: 'Draw door and window!',
        path: 'M 88 175 L 88 130 L 112 130 L 112 175 M 100 70 Q 100 65 100 75',
        color: '#78350F',
      },
    ]
  },
  {
    id: 'lesson_fish',
    title: 'Fish',
    titleHi: 'मछली (Fish)',
    icon: '🐟',
    category: 'animals',
    steps: [
      {
        stepNumber: 1,
        instructionHi: 'मछली का अंडाकार शरीर बनाओ जो पीछे कटता हो।',
        instructionEn: 'Draw an oval body crossing at tail.',
        path: 'M 40 100 C 70 50 130 50 160 100 C 130 150 70 150 40 100',
        color: '#06B6D4',
      },
      {
        stepNumber: 2,
        instructionHi: 'पीछे त्रिकोण जैसी पूंछ (Tail) जोड़ो।',
        instructionEn: 'Add triangular fin tail at back.',
        path: 'M 160 100 L 185 75 L 185 125 Z',
        color: '#06B6D4',
      },
      {
        stepNumber: 3,
        instructionHi: 'अब छोटी आँख और पंख बनाओ! 🫧',
        instructionEn: 'Draw eye and small side fin!',
        path: 'M 65 92 A 2 2 0 1 1 65 91 M 95 90 C 115 95 115 115 95 110',
        color: '#1E293B',
      },
    ]
  },
  {
    id: 'lesson_kite',
    title: 'Kite',
    titleHi: 'पतंग (Kite)',
    icon: '🪁',
    category: 'objects',
    steps: [
      {
        stepNumber: 1,
        instructionHi: 'पहले एक चौकोर / डायमंड आकार बनाओ।',
        instructionEn: 'Draw diamond shape.',
        path: 'M 100 35 L 155 95 L 100 155 L 45 95 Z',
        color: '#8B5CF6',
      },
      {
        stepNumber: 2,
        instructionHi: 'बीच में सीधी और घुमावदार तीली खींचो।',
        instructionEn: 'Draw cross sticks inside kite.',
        path: 'M 100 35 L 100 155 M 45 95 Q 100 120 155 95',
        color: '#EF4444',
      },
      {
        stepNumber: 3,
        instructionHi: 'नीचे छोटी त्रिकोण पूंछ और धागा बनाओ! 🪁',
        instructionEn: 'Add bottom tail and thread!',
        path: 'M 90 155 L 110 155 L 100 175 Z M 100 175 Q 120 190 135 185',
        color: '#F59E0B',
      },
    ]
  },
  {
    id: 'lesson_cup',
    title: 'Cup',
    titleHi: 'कप (Cup)',
    icon: '☕',
    category: 'objects',
    steps: [
      {
        stepNumber: 1,
        instructionHi: 'पहले कप का शरीर बनाओ।',
        instructionEn: 'Draw cup base body.',
        path: 'M 60 70 L 65 150 C 65 165 135 165 135 150 L 140 70 Z',
        color: '#EC4899',
      },
      {
        stepNumber: 2,
        instructionHi: 'दाईं ओर पकड़ने वाला हैंडल बनाओ।',
        instructionEn: 'Draw cup handle on right.',
        path: 'M 140 85 C 165 85 165 135 136 135',
        color: '#EC4899',
      },
      {
        stepNumber: 3,
        instructionHi: 'ऊपर गरम चाय की भाप बनाओ! ☕',
        instructionEn: 'Draw hot steam swirls!',
        path: 'M 85 55 Q 90 40 85 25 M 115 55 Q 120 40 115 25',
        color: '#94A3B8',
      },
    ]
  },
  {
    id: 'lesson_icecream',
    title: 'Ice Cream',
    titleHi: 'आइसक्रीम (Ice Cream)',
    icon: '🍦',
    category: 'simple',
    steps: [
      {
        stepNumber: 1,
        instructionHi: 'नीचे त्रिकोण कोन (Cone) बनाओ।',
        instructionEn: 'Draw triangle cone at bottom.',
        path: 'M 65 95 L 135 95 L 100 175 Z',
        color: '#D97706',
      },
      {
        stepNumber: 2,
        instructionHi: 'कोन के ऊपर बड़ा गोल आइसक्रीम स्कूप बनाओ!',
        instructionEn: 'Draw round ice cream scoop on top!',
        path: 'M 60 95 C 45 50 155 50 140 95 Z',
        color: '#EC4899',
      },
      {
        stepNumber: 3,
        instructionHi: 'ऊपर एक लाल चेरी सजाओ! 🍒',
        instructionEn: 'Put a cute red cherry on top!',
        path: 'M 100 48 A 6 6 0 1 1 100 47 M 100 42 Q 108 30 112 32',
        color: '#EF4444',
      },
    ]
  },
  {
    id: 'lesson_star',
    title: 'Star',
    titleHi: 'तारा (Star)',
    icon: '⭐',
    category: 'simple',
    steps: [
      {
        stepNumber: 1,
        instructionHi: '5 कोनों वाला सुंदर चमकता तारा बनाओ!',
        instructionEn: 'Draw a 5-pointed shining star!',
        path: 'M 100 25 L 122 72 L 175 75 L 135 110 L 148 165 L 100 135 L 52 165 L 65 110 L 25 75 L 78 72 Z',
        color: '#F59E0B',
      },
    ]
  },
  {
    id: 'lesson_cat',
    title: 'Cute Cat Face',
    titleHi: 'बिल्ली का चेहरा (Cat Face)',
    icon: '🐱',
    category: 'animals',
    steps: [
      {
        stepNumber: 1,
        instructionHi: 'पहले एक गोल चेहरा बनाओ।',
        instructionEn: 'Draw round cat face.',
        path: 'M 100 65 C 145 65 160 95 160 120 C 160 160 140 170 100 170 C 60 170 40 160 40 120 C 40 95 55 65 100 65',
        color: '#F97316',
      },
      {
        stepNumber: 2,
        instructionHi: 'ऊपर दो त्रिकोण कान बनाओ।',
        instructionEn: 'Draw two triangular ears on top.',
        path: 'M 60 75 L 45 35 L 85 65 M 140 75 L 155 35 L 115 65',
        color: '#F97316',
      },
      {
        stepNumber: 3,
        instructionHi: 'अब आँखें, नाक, मूँछें और मुस्कान बनाओ! 😸',
        instructionEn: 'Draw eyes, nose, whiskers and smile!',
        path: 'M 75 110 A 3 3 0 1 1 75 109 M 125 110 A 3 3 0 1 1 125 109 M 100 125 L 95 120 L 105 120 Z M 95 125 Q 100 135 105 125 M 65 120 L 40 115 M 65 128 L 40 132 M 135 120 L 160 115 M 135 128 L 160 132',
        color: '#1E293B',
      },
    ]
  },
  {
    id: 'lesson_car',
    title: 'Car',
    titleHi: 'कार (Car)',
    icon: '🚗',
    category: 'objects',
    steps: [
      {
        stepNumber: 1,
        instructionHi: 'पहले कार का ढाँचा (Body) बनाओ।',
        instructionEn: 'Draw the car outline body.',
        path: 'M 40 130 L 60 130 L 75 90 L 125 90 L 140 130 L 165 130 L 165 155 L 40 155 Z',
        color: '#EF4444',
      },
      {
        stepNumber: 2,
        instructionHi: 'नीचे दो गोल पहिये (Wheels) जोड़ो।',
        instructionEn: 'Add two round wheels at the bottom.',
        path: 'M 65 155 A 12 12 0 1 1 65 154 M 140 155 A 12 12 0 1 1 140 154',
        color: '#1E293B',
      },
    ]
  },
  {
    id: 'lesson_bird',
    title: 'Bird',
    titleHi: 'चिड़िया (Bird)',
    icon: '🐦',
    category: 'animals',
    steps: [
      {
        stepNumber: 1,
        instructionHi: 'चिड़िया का गोल सिर और शरीर बनाओ।',
        instructionEn: 'Draw bird head and body.',
        path: 'M 75 80 C 75 55 105 55 105 80 C 105 90 145 105 145 140 C 145 165 85 165 75 140 Z',
        color: '#3B82F6',
      },
      {
        stepNumber: 2,
        instructionHi: 'चोंच, आँख और पंख बनाओ! 🕊️',
        instructionEn: 'Draw beak, eye and wing!',
        path: 'M 75 70 L 55 75 L 75 80 Z M 88 70 A 2 2 0 1 1 88 69 M 95 110 C 120 110 120 135 95 130',
        color: '#F59E0B',
      },
    ]
  }
];
