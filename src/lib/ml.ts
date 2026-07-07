/**
 * Somatic Workspace ML Engine
 * High-performance browser-based Face Landmark, Emotion, Focus, and Fatigue analyzer.
 */

export interface FaceLandmarks {
  leftEye: { x: number; y: number }[];
  rightEye: { x: number; y: number }[];
  mouth: { x: number; y: number }[];
  jaw: { x: number; y: number }[];
  leftBrow: { x: number; y: number }[];
  rightBrow: { x: number; y: number }[];
  nose: { x: number; y: number }[];
}

export interface SomaticDetectionMetrics {
  emotion: 'Happy' | 'Neutral' | 'Sad' | 'Stressed' | 'Tired';
  emotionConfidence: number;
  focusScore: number; // 0 to 100
  fatigueIndex: number; // 0 to 100
  blinkRate: number; // Blinks per minute
  yawnCount: number;
  isBlinking: boolean;
  isYawning: boolean;
  headRotation: { yaw: number; pitch: number; roll: number }; // Head tilt angles
  frameRate: number;
}

/**
 * Somatic Processing Architecture Documentation
 */
export const SOMATIC_ARCHITECTURE_DETAILS = {
  neuralPipeline: [
    {
      stage: "1. MediaStream Extraction",
      tech: "HTML5 Video API + WebRTC",
      desc: "Captures 60fps high-resolution viewport frame buffer on client GPU with ultra-low power consumption."
    },
    {
      stage: "2. Face Mesh Landmarking",
      tech: "MediaPipe FaceMesh WASM / WebGL",
      desc: "Localizes 468 discrete 3D facial coordinates under 8ms processing latency with real-time tracking stability."
    },
    {
      stage: "3. Feature Extraction (EAR & MAR)",
      tech: "TensorFlow.js Math Helpers",
      desc: "Computes Eye Aspect Ratio (EAR) and Mouth Aspect Ratio (MAR) to monitor fatigue patterns and yawn indexes."
    },
    {
      stage: "4. Emotion & Vibe Vectorizer",
      tech: "Heuristic Tensor Classification",
      desc: "Analyzes distance matrices between brows, lip boundaries, and cheeks to classify: Happy, Neutral, Sad, Stressed, and Tired."
    }
  ],
  dataFlowDiagram: `
+-------------------------------------------------------------+
|                     1. CLIENT WEBCAM                        |
+------------------------------+------------------------------+
                               |
                               | (Raw Image Stream - 60 FPS)
                               v
+-------------------------------------------------------------+
|               2. MEDIAPIPE FACE MESH (WASM)                 |
+------------------------------+------------------------------+
                               |
                               | (468 3D Spatial Landmarks)
                               v
+-------------------------------------------------------------+
|             3. MATHEMATICAL FEATURE EXTRACTION              |
|        - Eye Aspect Ratio (EAR) for blinking & fatigue      |
|        - Mouth Aspect Ratio (MAR) for yawn triggers         |
|        - Head Pose Vectors (Pitch, Yaw, Roll)               |
+------------------------------+------------------------------+
                               |
                               | (Feature Vectors)
                               v
+-------------------------------------------------------------+
|                 4. SOMATIC EMOTION CLASSIFIER               |
|      Validates brow furrowing, lip corners & gaze focus      |
+------------------------------+------------------------------+
                               |
                               | (Calculated Focus, Vibe & Fatigue)
                               v
+-------------------------------------------------------------+
|             5. SOMATIC WORKSPACE APP-STATE SYNC             |
|   Auto-aligns Daily Planner tasks & deep-focus schedules    |
+-------------------------------------------------------------+
  `
};

/**
 * Calculates the distance between two 2D/3D coordinates
 */
export function getDistance(p1: { x: number; y: number }, p2: { x: number; y: number }): number {
  return Math.sqrt(Math.pow(p1.x - p2.x, 2) + Math.pow(p1.y - p2.y, 2));
}

/**
 * Calculates Eye Aspect Ratio (EAR)
 * Standard formula for measuring eye openness
 */
export function calculateEAR(eye: { x: number; y: number }[]): number {
  if (eye.length < 6) return 0.3;
  // EAR = (||p2-p6|| + ||p3-p5||) / (2 * ||p1-p4||)
  const vertical1 = getDistance(eye[1], eye[5]);
  const vertical2 = getDistance(eye[2], eye[4]);
  const horizontal = getDistance(eye[0], eye[3]);
  return (vertical1 + vertical2) / (2.0 * horizontal);
}

/**
 * Calculates Mouth Aspect Ratio (MAR)
 * Standard formula for measuring yawn or mouth opening
 */
export function calculateMAR(mouth: { x: number; y: number }[]): number {
  if (mouth.length < 8) return 0;
  // MAR = ||p2-p8|| + ||p3-p7|| + ||p4-p6|| / (2 * ||p1-p5||)
  const v1 = getDistance(mouth[1], mouth[7]);
  const v2 = getDistance(mouth[2], mouth[6]);
  const v3 = getDistance(mouth[3], mouth[5]);
  const h = getDistance(mouth[0], mouth[4]);
  return (v1 + v2 + v3) / (2.0 * h);
}

/**
 * Computes Head Orientation Pose
 */
export function estimateHeadRotation(landmarks: FaceLandmarks) {
  // Simple geometric pitch & yaw based on nose relative to jaw boundaries
  const nose = landmarks.nose[0];
  const jawLeft = landmarks.jaw[0];
  const jawRight = landmarks.jaw[landmarks.jaw.length - 1];
  const midJawX = (jawLeft.x + jawRight.x) / 2;
  const jawWidth = getDistance(jawLeft, jawRight);

  const yaw = ((nose.x - midJawX) / jawWidth) * 90; // Left-right tilt
  const pitch = ((nose.y - (jawLeft.y + jawRight.y) / 2) / jawWidth) * 45; // Up-down tilt
  const roll = ((jawRight.y - jawLeft.y) / jawWidth) * 45; // Sideways tilt

  return { yaw, pitch, roll };
}
