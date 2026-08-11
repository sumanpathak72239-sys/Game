// Handwriting Recognition and Path Tracing Evaluator
// Compares user's canvas drawing against the target letter glyph for approximate accuracy

export interface EvaluationResult {
  score: number; // 0 to 100
  stars: number; // 1, 2, or 3
  feedbackHi: string;
  feedbackEn: string;
  isPassed: boolean;
}

export function evaluateCanvasDrawing(
  userCanvas: HTMLCanvasElement,
  char: string,
  category: string,
  difficulty: 'easy' | 'medium' | 'challenge'
): EvaluationResult {
  const width = userCanvas.width;
  const height = userCanvas.height;

  // Create an offscreen reference canvas to draw the ideal character
  const refCanvas = document.createElement('canvas');
  refCanvas.width = width;
  refCanvas.height = height;
  const refCtx = refCanvas.getContext('2d');

  if (!refCtx) {
    return {
      score: 85,
      stars: 3,
      feedbackHi: 'बहुत बढ़िया! ⭐',
      feedbackEn: 'Awesome Job! ⭐',
      isPassed: true,
    };
  }

  // Draw reference character in same bounds
  refCtx.fillStyle = '#000000';
  refCtx.textAlign = 'center';
  refCtx.textBaseline = 'middle';

  let fontSize = Math.min(width, height) * 0.65;
  if (char.length > 2) {
    fontSize = Math.min(width, height) * 0.38;
  }
  refCtx.font = `bold ${fontSize}px "Noto Sans Devanagari", "Bubblegum Sans", sans-serif`;
  refCtx.fillText(char, width / 2, height / 2 + 10);

  // Compare pixels in downsampled grid for fast & robust matching
  const userCtx = userCanvas.getContext('2d');
  if (!userCtx) {
    return { score: 80, stars: 3, feedbackHi: 'बहुत बढ़िया! ⭐', feedbackEn: 'Awesome Job! ⭐', isPassed: true };
  }

  const userImg = userCtx.getImageData(0, 0, width, height).data;
  const refImg = refCtx.getImageData(0, 0, width, height).data;

  let totalRefPixels = 0;
  let userHitRefPixels = 0;
  let totalUserPixels = 0;

  // Sample every 4th pixel for speed and fuzziness
  const step = 4;
  for (let y = 0; y < height; y += step) {
    for (let x = 0; x < width; x += step) {
      const idx = (y * width + x) * 4;
      const userAlpha = userImg[idx + 3];
      const refAlpha = refImg[idx + 3];

      const isUserDrawn = userAlpha > 40;
      const isRefDrawn = refAlpha > 40;

      if (isRefDrawn) {
        totalRefPixels++;
        if (isUserDrawn) {
          userHitRefPixels++;
        }
      }

      if (isUserDrawn) {
        totalUserPixels++;
      }
    }
  }

  // If child didn't draw anything
  if (totalUserPixels < 20) {
    return {
      score: 10,
      stars: 1,
      feedbackHi: 'स्क्रीन पर उंगली या पेंसिल से लिखो! 😊',
      feedbackEn: 'Trace the letter with your finger! 😊',
      isPassed: false,
    };
  }

  // Calculate coverage and precision
  const coverageRatio = totalRefPixels > 0 ? userHitRefPixels / totalRefPixels : 0.8;
  const densityRatio = Math.min(1.2, totalUserPixels / (totalRefPixels * 1.5 || 1));

  // Score calculation with generous child-friendly threshold
  let rawScore = (coverageRatio * 0.75 + Math.min(1, densityRatio) * 0.25) * 100;

  // Difficulty adjustments
  if (difficulty === 'easy') {
    rawScore = Math.min(100, rawScore * 1.4 + 20);
  } else if (difficulty === 'medium') {
    rawScore = Math.min(100, rawScore * 1.2 + 10);
  }

  const finalScore = Math.round(Math.min(100, Math.max(15, rawScore)));

  if (finalScore >= 60) {
    const praisesHi = ['बहुत बढ़िया! ⭐', 'शाबाश! बहुत सुंदर लिखा!', 'कमाल कर दिया! 🌟', 'अति सुंदर!'];
    const praisesEn = ['Great Job! ⭐', 'Super Tracing!', 'Wonderful Writing! 🌟', 'Excellent!'];
    const randIdx = Math.floor(Math.random() * praisesHi.length);
    return {
      score: finalScore,
      stars: 3,
      feedbackHi: praisesHi[randIdx],
      feedbackEn: praisesEn[randIdx],
      isPassed: true,
    };
  } else if (finalScore >= 35) {
    return {
      score: finalScore,
      stars: 2,
      feedbackHi: 'बहुत अच्छा प्रयास! 👏',
      feedbackEn: 'Very Good Effort! 👏',
      isPassed: true,
    };
  } else {
    return {
      score: finalScore,
      stars: 1,
      feedbackHi: 'एक बार फिर कोशिश करो। 😊',
      feedbackEn: 'Try one more time! 😊',
      isPassed: false,
    };
  }
}
