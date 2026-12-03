export type FigureSpec = {
  name: string;
  range: number[];
  tour: ([number, number] | null)[];
  mount(
    host: { stage: HTMLElement; svg: SVGElement; read: { textContent: string | null } },
    value: number,
  ): { set(value: number): void; destroy(): void };
};
