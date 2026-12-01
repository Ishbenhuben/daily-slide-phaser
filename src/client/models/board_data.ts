export class BoardData {
  readonly width: number;
  readonly height: number;
  readonly colors: readonly number[];
  readonly coordinateColors: readonly (readonly number[])[];

  constructor(width: number, height: number, colors: readonly number[]) {
    if (!Number.isInteger(width) || width < 1) {
      throw new RangeError('Board width must be a positive integer');
    }
    if (!Number.isInteger(height) || height < 1) {
      throw new RangeError('Board height must be a positive integer');
    }
    if (colors.length === 0) {
      throw new RangeError('Board must have at least one color');
    }

    this.width = width;
    this.height = height;
    this.colors = [...colors];
    this.coordinateColors = Array.from({ length: height }, () =>
      Array.from({ length: width }, () => this.getRandomColor())
    );
  }

  getColorAt(column: number, row: number): number {
    if (
      !Number.isInteger(column) ||
      column < 0 ||
      column >= this.width ||
      !Number.isInteger(row) ||
      row < 0 ||
      row >= this.height
    ) {
      throw new RangeError('Board coordinate is out of bounds');
    }

    const color = this.coordinateColors[row]?.[column];
    if (color === undefined) {
      throw new Error('Board color data is missing for the requested coordinate');
    }

    return color;
  }

  hasSameCoordinateColors(other: BoardData): boolean {
    if (this.width !== other.width || this.height !== other.height) {
      return false;
    }

    return this.coordinateColors.every((row, rowIndex) =>
      row.every(
        (color, columnIndex) =>
          color === other.coordinateColors[rowIndex]?.[columnIndex]
      )
    );
  }

  private getRandomColor(): number {
    const color = this.colors[Math.floor(Math.random() * this.colors.length)];
    if (color === undefined) {
      throw new Error('Cannot choose a color from an empty palette');
    }

    return color;
  }
}
