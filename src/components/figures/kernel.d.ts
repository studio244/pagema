declare const HL: {
  inject(root: Document): void;
  mk(tag: string, attrs: Record<string, string>, parent: Element): SVGElement;
  tour(stage: Element, stops: unknown, onStop?: (i: number) => void): { stop(): void };
  reducedMotion(): boolean;
};
export default HL;
