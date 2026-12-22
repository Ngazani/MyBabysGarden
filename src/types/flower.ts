export type FlowerId =
  | "Your Gaze"
  | "Your Smile"
  | "Your Softness"
  | "Your Fire";

export interface FlowerMessage {
  id: FlowerId;
  name: string;
  message: string;
  accent: string;
}
