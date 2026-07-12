export function aiController() {
  return {
    skinScan: "POST /api/skin-scan",
    mentalChat: "POST /api/mental-health/chat",
    riskPredict: "POST /api/risk/predict",
    diseaseScan: "POST /api/disease/scan",
    ocrAnalyze: "POST /api/ocr/analyze",
    voiceStt: "POST /api/voice/stt",
    voiceTts: "POST /api/voice/tts"
  };
}
